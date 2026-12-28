<?php
/**
 * Sendy API Handler
 */

if (!defined('ABSPATH')) {
    exit;
}

class QRNSS_Sendy_API
{

    private $installation_url;
    private $api_key;
    private $list_id;
    private $brand_id;
    private $trigger_cron;

    public function __construct()
    {
        $options = get_option('qrnss_settings');
        $this->installation_url = isset($options['installation_url']) ? trailingslashit($options['installation_url']) : '';
        $this->api_key = isset($options['api_key']) ? $options['api_key'] : '';
        $this->list_id = isset($options['list_id']) ? $options['list_id'] : '';
        $this->brand_id = isset($options['brand_id']) ? $options['brand_id'] : '';
        $this->trigger_cron = isset($options['trigger_cron']) ? $options['trigger_cron'] : false;
    }

    /**
     * Create and optionally send a campaign.
     * 
     * @param array $args
     * @return array|WP_Error
     */
    public function create_campaign($args)
    {
        if (empty($this->installation_url) || empty($this->api_key)) {
            return new WP_Error('qrnss_missing_config', __('Sendy settings are incomplete.', 'quillrush-newsletter-studio-for-sendy'));
        }

        $defaults = array(
            'from_name' => '',
            'from_email' => '',
            'reply_to' => '',
            'title' => '', // Subject
            'subject' => '', // Subject (Sendy uses 'subject' or 'title' depending on version/endpoint, usually 'subject' for creation)
            'plain_text' => '',
            'html_text' => '',
            'list_ids' => $this->list_id,
            'brand_id' => $this->brand_id, // Optional
            'query_string' => '', // Optional
            'send_campaign' => 0, // 0 for draft, 1 for send
            'api_key' => $this->api_key,
        );

        $body = wp_parse_args($args, $defaults);

        // Ensure subject is set
        if (empty($body['subject']) && !empty($body['title'])) {
            $body['subject'] = $body['title'];
        }

        $body = $this->ensure_unsubscribe_link($body);
        $body['html_text'] = self::expand_outlook_markers($body['html_text']);

        $endpoint = $this->installation_url . 'api/campaigns/create.php';

        $response = wp_remote_post($endpoint, array(
            'body' => $body,
            'timeout' => 60, // Increased timeout
            'sslverify' => apply_filters('qrnss_ssl_verify', true),
        ));

        if (is_wp_error($response)) {
            return $response;
        }

        $response_body = trim(wp_remote_retrieve_body($response));

        // Sendy signals success with a short confirmation line -- "Campaign created",
        // "Campaign created and now sending", or "Campaign scheduled" depending on the
        // send mode. Match those loosely (case-insensitive, whitespace-trimmed) so a
        // successful send isn't misread as an error over a trailing newline or a small
        // wording change between Sendy versions. Anything else is a real error message.
        if (false !== stripos($response_body, 'Campaign created') || false !== stripos($response_body, 'Campaign scheduled')) {

            // Auto-trigger Cron if enabled
            if ($this->trigger_cron) {
                $this->trigger_sendy_cron();
            }

            return array(
                'success' => true,
                'message' => $response_body,
            );
        } else {
            return new WP_Error('qrnss_sendy_error', $response_body);
        }
    }

    /**
     * Swap the builder's <!--qrnss:...--> markers for Outlook-only markup.
     *
     * Outlook on Windows ignores max-width and inline-block, so it needs real
     * tables for the 680px width and the two-column grid. This runs last because
     * wp_kses escapes tags inside HTML comments. The markup is fixed, so nothing
     * from the request ends up in it.
     *
     * @param string $html Email HTML.
     * @return string
     */
    private static function expand_outlook_markers($html)
    {
        $markup = array(
            'head'     => '<style>.qrnss-img { height: auto !important; }</style>',
            'wrap'     => '<table role="presentation" align="center" width="680" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff"><tr><td>',
            'wrap-end' => '</td></tr></table>',
            'row'      => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>',
            'row-end'  => '</tr></table>',
            'col'      => '<td valign="top" width="50%" style="padding: 8px;">',
            'col-end'  => '</td>',
        );

        $replace = array();
        foreach ($markup as $name => $tags) {
            $replace['<!--qrnss:' . $name . '-->'] = '<!--[if mso]>' . $tags . '<![endif]-->';
        }

        return strtr($html, $replace);
    }

    /**
     * Make sure both versions of the email carry Sendy's [unsubscribe] tag.
     *
     * The plain text is made by stripping the HTML, which drops the link, and
     * auto-drafts are plain post content with no footer. Every campaign goes
     * through here, so scheduled and retried ones are covered too.
     *
     * @param array $body Campaign fields for the Sendy API.
     * @return array
     */
    private function ensure_unsubscribe_link($body)
    {
        $label = __('Unsubscribe', 'quillrush-newsletter-studio-for-sendy');

        if (false === strpos($body['html_text'], '[unsubscribe]') && false === strpos($body['html_text'], '<unsubscribe')) {
            $company = trim((string) get_option('qrnss_footer_company_details', ''));
            $footer  = '<div style="padding: 24px 20px; text-align: center; font-size: 12px; line-height: 1.6; color: #64748b;">';
            if ('' !== $company) {
                $footer .= '<p style="margin: 0 0 10px;">' . wp_kses_post(nl2br($company)) . '</p>';
                $body['plain_text'] = rtrim($body['plain_text']) . "\n\n" . wp_strip_all_tags($company);
            }
            $footer .= '<a href="[unsubscribe]" style="color: #475569; text-decoration: underline;">' . esc_html($label) . '</a></div>';

            $body_end = strripos($body['html_text'], '</body>');
            $body['html_text'] = false === $body_end
                ? $body['html_text'] . $footer
                : substr_replace($body['html_text'], $footer, $body_end, 0);
        }

        if (false === strpos($body['plain_text'], '[unsubscribe]')) {
            $body['plain_text'] = rtrim($body['plain_text']) . "\n\n" . $label . ': [unsubscribe]';
        }

        return $body;
    }

    /**
     * Fetch all lists from Sendy for the configured brand.
     * Uses api/lists/get-lists.php (Sendy 4.x+).
     * Results are cached in a transient for 10 minutes.
     *
     * @param bool $force_refresh Bypass cache if true.
     * @return array Array of ['id' => ..., 'name' => ...]; empty array on failure.
     */
    /**
     * Fetch Amazon SES sending limits via the optional companion endpoint
     * (api/ses-quota.php) installed on the Sendy host. Cached for 5 minutes.
     * Returns null when the endpoint is absent or the call fails, so callers can
     * simply skip the SES panel when it isn't available.
     *
     * @param bool $force_refresh
     * @return array|null { max_24_hour, sent_last_24_hours, remaining_today, max_send_rate }
     */
    public function get_ses_quota($force_refresh = false)
    {
        if (empty($this->installation_url) || empty($this->api_key)) {
            return null;
        }

        $cache_key = 'qrnss_ses_quota_' . md5($this->installation_url);
        if (!$force_refresh) {
            $cached = get_transient($cache_key);
            if (is_array($cached)) {
                return $cached;
            }
        }

        $response = wp_remote_post($this->installation_url . 'api/ses-quota.php', array(
            'body'      => array('api_key' => $this->api_key),
            'timeout'   => 15,
            'sslverify' => apply_filters('qrnss_ssl_verify', true),
        ));

        if (is_wp_error($response) || 200 !== (int) wp_remote_retrieve_response_code($response)) {
            return null;
        }

        $data = json_decode(wp_remote_retrieve_body($response), true);
        if (!is_array($data) || !isset($data['max_24_hour'])) {
            return null;
        }

        $quota = array(
            'max_24_hour'        => (float) $data['max_24_hour'],
            'sent_last_24_hours' => (float) $data['sent_last_24_hours'],
            'remaining_today'    => (float) $data['remaining_today'],
            'max_send_rate'      => (float) $data['max_send_rate'],
        );
        set_transient($cache_key, $quota, 5 * MINUTE_IN_SECONDS);
        return $quota;
    }

    public function get_lists($force_refresh = false)
    {
        if (empty($this->installation_url) || empty($this->api_key) || empty($this->brand_id)) {
            return array();
        }

        $cache_key = 'qrnss_lists_' . md5($this->installation_url . '|' . $this->brand_id);

        if (!$force_refresh) {
            $cached = get_transient($cache_key);
            if (is_array($cached)) {
                return $cached;
            }
        }

        $endpoint = $this->installation_url . 'api/lists/get-lists.php';

        $response = wp_remote_post($endpoint, array(
            'body' => array(
                'api_key'        => $this->api_key,
                'brand_id'       => $this->brand_id,
                'include_hidden' => 'no',
            ),
            'timeout'   => 20,
            'sslverify' => apply_filters('qrnss_ssl_verify', true),
        ));

        if (is_wp_error($response)) {
            return array();
        }

        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        $lists = array();
        if (is_array($data)) {
            foreach ($data as $item) {
                if (isset($item['id']) && isset($item['name'])) {
                    $list_id = (string) $item['id'];
                    $lists[] = array(
                        'id'    => $list_id,
                        'name'  => (string) $item['name'],
                        'count' => $this->fetch_subscriber_count($list_id),
                    );
                }
            }
        }

        if (!empty($lists)) {
            set_transient($cache_key, $lists, 10 * MINUTE_IN_SECONDS);
        }

        return $lists;
    }

    /**
     * Fetch active subscriber count for a specific list ID.
     * Returns an integer, or null if the call fails / response isn't numeric.
     */
    private function fetch_subscriber_count($list_id)
    {
        if (empty($this->installation_url) || empty($this->api_key) || empty($list_id)) {
            return null;
        }

        $response = wp_remote_post($this->installation_url . 'api/subscribers/active-subscriber-count.php', array(
            'body' => array(
                'api_key' => $this->api_key,
                'list_id' => $list_id,
            ),
            'timeout'   => 15,
            'sslverify' => apply_filters('qrnss_ssl_verify', true),
        ));

        if (is_wp_error($response)) {
            return null;
        }

        $body = trim(wp_remote_retrieve_body($response));
        return is_numeric($body) ? (int) $body : null;
    }

    /**
     * Get subscriber count (simple test method)
     */
    public function get_subscriber_count()
    {
        if (empty($this->installation_url) || empty($this->api_key) || empty($this->list_id)) {
            return false;
        }

        $endpoint = $this->installation_url . 'api/subscribers/active-subscriber-count.php';

        $body = array(
            'api_key' => $this->api_key,
            'list_id' => $this->list_id
        );

        $response = wp_remote_post($endpoint, array(
            'body' => $body,
            'timeout' => 20,
            'sslverify' => apply_filters('qrnss_ssl_verify', true),
        ));

        if (is_wp_error($response)) {
            return false;
        }

        return wp_remote_retrieve_body($response);
    }
    /**
     * Trigger Sendy's scheduled.php script
     */
    private function trigger_sendy_cron()
    {
        if (empty($this->installation_url)) {
            return;
        }

        $cron_url = $this->installation_url . 'scheduled.php';

        // Append Brand ID if available (as requested by user for multi-brand setups)
        if (!empty($this->brand_id)) {
            $cron_url = add_query_arg('i', $this->brand_id, $cron_url);
        }

        // Non-blocking request
        wp_remote_get($cron_url, array(
            'blocking' => false,
            'timeout' => 0.01,
            'sslverify' => apply_filters('qrnss_cron_ssl_verify', apply_filters('qrnss_ssl_verify', true)),
        ));
    }
}
