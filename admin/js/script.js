jQuery(document).ready(function ($) {
    const selectedPosts = [];
    let bannerUrl = '';
    let layoutType = 'custom';

    // Render Sendy lists fetched automatically by the server.
    const knownLists = qrnss_ajax.known_lists || [];
    const rememberedLists = (qrnss_ajax.remembered_lists || []).map(String);
    const $listInput = $('#qrnss-list-id');

    const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    const formatCount = (n) => {
        if (n === null || n === undefined) return '';
        return Number(n).toLocaleString();
    };

    if (knownLists.length > 0) {
        let listHtml = '<div class="qrnss-list-checkboxes" style="max-height: 200px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; border-radius: 4px; background: #fff; margin-top:5px;">';
        knownLists.forEach(list => {
            const isChecked = rememberedLists.indexOf(String(list.id)) !== -1;
            const countLabel = (list.count !== null && list.count !== undefined)
                ? ` <span style="color:#646970;">(${formatCount(list.count)} subscribers)</span>`
                : '';
            listHtml += `
                <label style="display:block; margin-bottom: 5px;">
                    <input type="checkbox" name="qrnss_target_lists" value="${escapeHtml(list.id)}"${isChecked ? ' checked' : ''}> ${escapeHtml(list.name)}${countLabel}
                </label>
            `;
        });
        listHtml += '</div>';
        $listInput.after(listHtml);
    } else {
        $('#qrnss-list-empty-notice').show();
    }

    // Banner Image Upload
    $('#qrnss-upload-banner').on('click', function (e) {
        e.preventDefault();
        const image_frame = wp.media({
            title: 'Select Banner Image',
            multiple: false,
            library: { type: 'image' },
            button: { text: 'Use Banner' }
        });

        image_frame.on('select', function () {
            const uploaded_image = image_frame.state().get('selection').first().toJSON();
            bannerUrl = uploaded_image.url;
            $('#qrnss-banner-url').val(bannerUrl);
            $('#qrnss-banner-preview').html(`<img src="${bannerUrl}" style="max-width:100%; height:auto;">`);
            $('#qrnss-remove-banner').show();
            $('#qrnss-upload-banner').text('Change Banner');
            updatePreview();
        });

        image_frame.open();
    });

    $('#qrnss-remove-banner').on('click', function (e) {
        e.preventDefault();
        bannerUrl = '';
        $('#qrnss-banner-url').val('');
        $('#qrnss-banner-preview').empty();
        $(this).hide();
        $('#qrnss-upload-banner').text('Select Banner');
        updatePreview();
    });

    // Layout / Format Change
    $('input[name="qrnss_layout"]').on('change', function () {
        layoutType = $(this).val();
        updatePreview();
    });
    $('#qrnss-format').on('change', function () {
        layoutType = $(this).val();
        updatePreview();
    });

    // Search Posts
    let currentQuery = '';
    let currentPage = 1;
    let hasMorePosts = true;
    let isLoadingPosts = false;

    // "Hide already featured" filter above the search results. Hidden items stay
    // in the DOM; the container class hides them so later pages follow suit.
    const i18n = qrnss_ajax.i18n || {};
    $('#qrnss-post-results').before(
        `<label style="display:block; margin-top:10px;"><input type="checkbox" id="qrnss-hide-featured"> ${escapeHtml(i18n.hide_featured || 'Hide already featured')}</label>`
    );
    $('#qrnss-hide-featured').on('change', function () {
        $('#qrnss-post-results').toggleClass('qrnss-hide-featured', this.checked);
        fillHiddenGap();
    });

    // With featured posts hidden the list may be too short to scroll, which
    // would stop infinite scroll. Load the next page in that case.
    function fillHiddenGap() {
        if ($('#qrnss-hide-featured').is(':checked')) {
            $('#qrnss-post-results').trigger('scroll');
        }
    }

    function featuredBadgeHtml(post) {
        if (!post.featured_on) return '';
        const label = escapeHtml(i18n.featured_on || 'In newsletter: %s').replace('%s', () => escapeHtml(post.featured_on));
        return `<span class="qrnss-featured-badge" style="display:inline-block; margin-left:6px; padding:1px 6px; border-radius:3px; background:#f0f6fc; color:#2271b1; font-size:11px; font-weight:normal; vertical-align:middle;">${label}</span>`;
    }

    $('#qrnss-search').on('input', function () {
        const query = $(this).val();
        // Allow empty query to reset to recent posts, otherwise wait for 3 chars
        if (query.length > 0 && query.length < 3) return;
        currentQuery = query;
        currentPage = 1;
        hasMorePosts = true;
        loadPosts(query, 1, false);
    });

    // Infinite scroll inside the results container.
    // Scroll events don't bubble, so bind directly (not via delegation).
    $('#qrnss-post-results').on('scroll', function () {
        if (isLoadingPosts || !hasMorePosts) return;
        const el = this;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
            loadPosts(currentQuery, currentPage + 1, true);
        }
    });

    // Add Post to selection
    $(document).on('click', '.qrnss-add-post', function (e) {
        e.preventDefault();
        const postId = $(this).data('id');
        const title = $(this).data('title');
        const thumbnail = $(this).data('thumbnail');
        const excerpt = $(this).data('excerpt');
        const link = $(this).data('link');
        const content = $(this).data('content');

        if (selectedPosts.some(p => p.id === postId)) return;

        selectedPosts.push({ id: postId, title, thumbnail, excerpt, link, content });
        renderSelectedPosts();
        updatePreview();

        // Change clicked button to "Remove"
        $(this).removeClass('qrnss-add-post button-small')
            .addClass('qrnss-remove-post-from-search button-link-delete')
            .text('Remove');
    });

    // Remove Post
    $(document).on('click', '.qrnss-remove-post', function (e) {
        e.preventDefault();
        const postId = $(this).data('id');
        const index = selectedPosts.findIndex(p => p.id === postId);
        if (index > -1) {
            selectedPosts.splice(index, 1);
            renderSelectedPosts();
            updatePreview();

            // Re-render search list to update button state if the item is visible there
            // Or simpler: find the button in search results and reset it
            const $searchBtn = $(`.qrnss-remove-post-from-search[data-id="${postId}"]`);
            if ($searchBtn.length) {
                const post = $searchBtn.data('post-obj');
                // We need to restore the "Add" button. 
                // Since we don't have the full post object easily here unless we store it, 
                // we can just reload the search or manually swap classes/text if we kept the data.
                // A simpler way: just trigger a re-render of the current search results if we have them?
                // Let's just swap the button appearance.
                $searchBtn.removeClass('qrnss-remove-post-from-search button-link-delete')
                    .addClass('qrnss-add-post button-small')
                    .text('Add');
            }
        }
    });

    // Remove Post via Search Result Button (New Handler)
    $(document).on('click', '.qrnss-remove-post-from-search', function (e) {
        e.preventDefault();
        const postId = $(this).data('id');
        const index = selectedPosts.findIndex(p => p.id === postId);
        if (index > -1) {
            selectedPosts.splice(index, 1);
            renderSelectedPosts();
            updatePreview();

            // Swap this button back to Add
            $(this).removeClass('qrnss-remove-post-from-search button-link-delete')
                .addClass('qrnss-add-post button-small')
                .text('Add');
        }
    });

    // Toggle Schedule Options
    $('input[name="qrnss_send_type"]').on('change', function () {
        if ($(this).val() === 'schedule') {
            $('#qrnss-schedule-options').slideDown();
        } else {
            $('#qrnss-schedule-options').slideUp();
        }
    });

    // Create Campaign
    $('#qrnss-create-campaign').on('click', function (e) {
        e.preventDefault();
        const $btn = $(this);
        $btn.prop('disabled', true).text('Processing...');

        const campaignData = {
            subject: $('#qrnss-subject').val(),
            from_name: $('#qrnss-from-name').val(),
            from_email: $('#qrnss-from-email').val(),
            html_text: $('#qrnss-preview-content').html(),
            // Only the lists ticked in the builder. There is no hidden fallback list.
            list_id: $('input[name="qrnss_target_lists"]:checked').map(function () { return $(this).val(); }).get().join(','),
            send_type: $('input[name="qrnss_send_type"]:checked').val(),
            schedule_date: $('#qrnss-schedule-datetime').val(),
            // Lets the server mark these posts as featured once the campaign is sent.
            post_ids: selectedPosts.map(p => p.id)
        };

        campaignData.plain_text = $('<div>').html(campaignData.html_text).find('style, title').remove().end().text();

        // Basic validation for schedule
        if (campaignData.send_type === 'schedule' && !campaignData.schedule_date) {
            alert('Please select a date and time for scheduling.');
            $btn.prop('disabled', false).text('Create Campaign');
            return;
        }

        // Sending or scheduling needs at least one ticked list. Drafts can be saved without one.
        if (campaignData.send_type !== 'draft' && !campaignData.list_id) {
            alert(knownLists.length === 0
                ? 'No lists were loaded from Sendy, so there is nothing to send to. Check your Sendy URL, API Key and Brand ID in Settings, then click "Refresh lists from Sendy".'
                : 'Tick at least one list to send to.');
            $btn.prop('disabled', false).text('Create Campaign');
            return;
        }

        // Large-send warning. For real sends (not drafts), confirm first when the
        // combined audience is large, or when it won't fit in what's left of your
        // Amazon SES 24-hour quota (when the SES companion endpoint is installed).
        // Sendy and SES still throttle actual delivery -- this is a heads-up.
        if (campaignData.send_type !== 'draft') {
            const threshold = parseInt(qrnss_ajax.large_send_threshold, 10) || 0;
            const selectedIds = String(campaignData.list_id || '').split(',').map(s => s.trim()).filter(Boolean);
            let total = 0, haveCounts = false;
            selectedIds.forEach(function (id) {
                const match = knownLists.find(l => String(l.id) === id);
                if (match && match.count !== null && match.count !== undefined) {
                    total += parseInt(match.count, 10) || 0;
                    haveCounts = true;
                }
            });

            const quota = qrnss_ajax.ses_quota || null;
            const remaining = quota ? Math.floor(quota.remaining_today) : null;
            const overQuota = haveCounts && remaining !== null && total > remaining;
            const isLarge = haveCounts && threshold > 0 && total >= threshold;

            if (isLarge || overQuota) {
                let msg = 'You are about to send to about ' + formatCount(total) + ' recipients.\n\n';
                if (quota) {
                    msg += 'Amazon SES right now: ' + formatCount(quota.max_24_hour) + '/day limit, '
                         + formatCount(quota.sent_last_24_hours) + ' sent in the last 24h, '
                         + (remaining < 0 ? ('over by ' + formatCount(Math.abs(remaining))) : (formatCount(remaining) + ' left')) + '.\n\n';
                    if (overQuota) {
                        msg += 'This send is bigger than what is left in your SES 24-hour window, so SES will pause the rest until the window frees up.\n\n';
                    }
                } else {
                    msg += 'Large sends can hit your Amazon SES daily quota, and sending to a cold or unverified list '
                         + 'can raise bounce and complaint rates and hurt deliverability.\n\n';
                }
                msg += 'Continue?';
                if (!window.confirm(msg)) {
                    $btn.prop('disabled', false).text('Create Campaign');
                    return;
                }
            }
        }

        $.ajax({
            url: qrnss_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'qrnss_create_campaign',
                nonce: qrnss_ajax.nonce,
                campaign: campaignData
            },
            success: function (response) {
                $btn.prop('disabled', false).text('Create Campaign');
                if (response.success) {
                    alert(response.data.message);
                    if (window.confirm('Reload page to create another?')) {
                        window.location.reload();
                    }
                } else {
                    alert('Error: ' + response.data.message);
                }
            },
            error: function (jqXHR) {
                $btn.prop('disabled', false).text('Create Campaign');
                // A stale security nonce (page left open too long) makes WordPress
                // reject the request with 403 / "-1" before it ever reaches Sendy.
                // Tell the user to reload rather than showing a vague error.
                if (jqXHR && (jqXHR.status === 403 || $.trim(jqXHR.responseText) === '-1')) {
                    alert('Your session expired. Please reload this page and send again.');
                } else {
                    alert('Connection error. Please try again.');
                }
            }
        });
    });

    function postItemHtml(post) {
        const isSelected = selectedPosts.some(p => p.id === post.id);
        const btnHtml = isSelected
            ? `<button class="button button-link-delete qrnss-remove-post-from-search" data-id="${post.id}">Remove</button>`
            : `<button class="button button-small qrnss-add-post"
                                data-id="${post.id}"
                                data-title="${escapeHtml(post.title)}"
                                data-thumbnail="${escapeHtml(post.thumbnail)}"
                                data-excerpt="${escapeHtml(post.excerpt)}"
                                data-link="${escapeHtml(post.link)}">Add</button>`;
        return `
            <div class="qrnss-post-item${post.featured_on ? ' qrnss-is-featured' : ''}" style="display:flex; align-items:center; margin-bottom:10px; border-bottom:1px solid #eee; padding-bottom:10px;">
                <img src="${escapeHtml(post.thumbnail)}" alt="" style="width:50px; height:50px; object-fit:cover; margin-right:10px; border-radius:4px;">
                <div style="flex-grow:1;">
                    <strong>${post.title}</strong>${featuredBadgeHtml(post)}
                    <div style="margin-top:5px;">${btnHtml}</div>
                </div>
            </div>`;
    }

    function appendPostList(posts) {
        if (!posts || posts.length === 0) return;
        const html = posts.map(postItemHtml).join('');
        $('#qrnss-post-results').append(html);
    }

    function renderPostList(posts) {
        let html = '';
        if (posts.length === 0) {
            html = '<p>No posts found.</p>';
        } else {
            posts.forEach(post => {
                const isSelected = selectedPosts.some(p => p.id === post.id);
                let btnHtml = '';

                if (isSelected) {
                    btnHtml = `<button class="button button-link-delete qrnss-remove-post-from-search" data-id="${post.id}">Remove</button>`;
                } else {
                    btnHtml = `<button class="button button-small qrnss-add-post"
                                data-id="${post.id}"
                                data-title="${escapeHtml(post.title)}"
                                data-thumbnail="${escapeHtml(post.thumbnail)}"
                                data-excerpt="${escapeHtml(post.excerpt)}"
                                data-link="${escapeHtml(post.link)}">Add</button>`;
                }

                html += `
                    <div class="qrnss-post-item${post.featured_on ? ' qrnss-is-featured' : ''}" style="display:flex; align-items:center; margin-bottom:10px; border-bottom:1px solid #eee; padding-bottom:10px;">
                        <img src="${escapeHtml(post.thumbnail)}" alt="" style="width:50px; height:50px; object-fit:cover; margin-right:10px; border-radius:4px;">
                        <div style="flex-grow:1;">
                            <strong>${post.title}</strong>${featuredBadgeHtml(post)}
                            <div style="margin-top:5px;">${btnHtml}</div>
                        </div>
                    </div>
                `;
            });
        }
        $('#qrnss-post-results').html(html);
    }

    function renderSelectedPosts() {
        let html = '';
        selectedPosts.forEach(post => {
            html += `
                <div class="qrnss-selected-item" style="display:flex; justify-content:space-between; align-items:center; padding:8px; background:#f0f0f1; margin-bottom:5px; border-radius:4px;">
                    <span style="font-weight:500;">${post.title}</span>
                    <a href="#" class="qrnss-remove-post" data-id="${post.id}" style="color:#d63638; text-decoration:none; font-size:13px;">Remove</a>
                </div>
            `;
        });
        $('#qrnss-selected-list').html(html);
    }

    // Outlook on Windows only honours padding on table cells, so every padded
    // block is a one-cell table instead of a div.
    function boxOpen(style) {
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate;"><tr><td style="font-family: Arial, Helvetica, sans-serif; ${style}">`;
    }
    const boxClose = '</td></tr></table>';

    // <!--qrnss:...--> markers become Outlook-only markup when the campaign is sent
    // (see QRNSS_Sendy_API::expand_outlook_markers). Writing that markup here
    // doesn't work: wp_kses escapes the tags inside HTML comments.
    function updatePreview() {
        let html = '';
        const settings = qrnss_ajax.settings || {};

        // 1. Template Wrapper & Styles
        // Gmail drops the <style> block, so the width limit has to be inline on .container too.
        html += `
        <!DOCTYPE html>
        <html lang="en">
        <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Newsletter</title>
            <style type="text/css">
            body { margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Poppins', sans-serif; }
            table, td { border-collapse: collapse; }
            .container { width: 100%; max-width: 680px; margin: auto; background-color: #ffffff; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 34px rgba(0, 0, 0, 0.10); }
            a { text-decoration: underline; color: #2271b1; }
            
            /* Mobile Responsive */
            @media screen and (max-width: 600px) {
                .qrnss-col {
                    display: block !important;
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .qrnss-card-table {
                    height: auto !important;
                }
            }
            </style>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f1f5f9;">
        <div style="background-color: #f1f5f9; padding: 20px 0; font-family: Arial, Helvetica, sans-serif;">
        <!--qrnss:head--><!--qrnss:wrap-->
        <div class="container" style="width: 100%; max-width: 680px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; overflow: hidden;">
        `;

        // 2. Banner (Integrated into Hero)
        const currentBanner = bannerUrl || '';

        // BRANCH: editorial format renders its own body
        if (layoutType === 'editorial') {
            html += renderEditorialBody(currentBanner, settings);
            html += renderFooter(settings, 'editorial');
            $('#qrnss-preview-content').html(html);
            return;
        }

        // 3. Hero Section
        if (selectedPosts.length > 0) {
            const heroPost = selectedPosts[0];
            html += `
            ${boxOpen('padding: 26px 30px;')}
                ${boxOpen('background-color: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb; text-align: center;')}
                    ${(currentBanner || heroPost.thumbnail) ? `<a href="${heroPost.link}" style="text-decoration:none;"><img src="${currentBanner || heroPost.thumbnail}" width="618" style="width: 100%; height: auto; display: block; border-top-left-radius: 12px; border-top-right-radius: 12px;" /></a>` : ''}
                    ${boxOpen('padding: 22px; text-align: center;')}
                        <h2 style="margin-top: 0; margin-bottom: ${settings.show_article_excerpt == '1' ? '12px' : '20px'}; color: #0f172a; text-align: center;">${heroPost.title}</h2>
                        ${settings.show_article_excerpt == '1' && heroPost.excerpt ? `<p style="color: #475569; font-size: 15px; line-height: 1.6; text-align: center; margin-top: 0; margin-bottom: 22px;">${heroPost.excerpt}</p>` : ''}

                        <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: auto;">
                            <tr>
                                <td style="background: #0f172a; border-radius: 10px; padding: 12px 22px; text-align: center;">
                                    <a href="${heroPost.link}" style="color: #ffffff; font-size: 14px; text-decoration: none; display: block; font-weight: 600;">Read More</a>
                                </td>
                            </tr>
                        </table>
                    ${boxClose}
                ${boxClose}
            ${boxClose}
            `;
        }

        // 4. Grid Section
        const gridPosts = selectedPosts.slice(1);
        if (gridPosts.length > 0) {
            html += `${boxOpen('padding: 0 30px;')}<div style="font-size:0; text-align:center;">`;

            for (let i = 0; i < gridPosts.length; i += 2) {
                html += '<!--qrnss:row-->';

                // Column 1
                html += renderGridItem(gridPosts[i]);

                // Column 2 (if present)
                if (i + 1 < gridPosts.length) {
                    html += renderGridItem(gridPosts[i + 1]);
                }

                html += '<!--qrnss:row-end-->';
            }
            html += `</div>${boxClose}`;
        }

        // 5. Read More
        if (settings.more_articles_link) {
            html += `
           <div style="text-align: center; margin: 14px 0;">
                <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin: auto;">
                    <tr>
                        <td style="background: #0f172a; border-radius: 10px; padding: 12px 22px;">
                            <a href="${settings.more_articles_link}" style="color: #ffffff; font-size: 14px; text-decoration: none; font-weight: 600;">Read More Articles</a>
                        </td>
                    </tr>
                </table>
           </div>`;
        }

        html += renderFooter(settings, 'custom');
        $('#qrnss-preview-content').html(html);
    }

    function renderFooter(settings, format) {
        let html = '';

        // Highlighted box above the dark footer.
        // - Default formats: shows "Custom Footer Text" (centered, as before).
        // - Editorial format: shows the About Us heading + body in the same box,
        //   but left-aligned (heading not centered) per request.
        if (format === 'editorial') {
            const aboutHeading = settings.editorial_about_heading || '';
            const aboutBody    = settings.editorial_about_body || '';
            if (aboutHeading || aboutBody) {
                html += `
                 ${boxOpen('padding: 20px 30px; text-align: center; background-color: #f8fafc; border-top: 1px solid #e2e8f0;')}
                     ${aboutHeading ? `<h3 style="margin:0 0 8px; color:#0f172a; font-size:16px; text-align:center;">${aboutHeading}</h3>` : ''}
                     <div style="font-size: 14px; color: #475569; line-height: 1.6; text-align:center;">
                         ${aboutBody}
                     </div>
                 ${boxClose}`;
            }
        } else if (settings.footer_custom_text) {
            html += `
             ${boxOpen('padding: 20px 30px; text-align: center; background-color: #f8fafc; border-top: 1px solid #e2e8f0;')}
                 <div style="font-size: 14px; color: #475569; line-height: 1.6;">
                     ${settings.footer_custom_text}
                 </div>
             ${boxClose}`;
        }

        const footerLogo = settings.footer_logo || '';
        const copyright = (settings.footer_copyright || '').replace(/{year}/g, new Date().getFullYear());

        html += `
        ${boxOpen('background-color: #0f172a; padding: 32px 20px 40px; text-align: center; color: #cbd5e1; border-top: 1px solid #1e293b;')}
            ${footerLogo ? `<a href="${qrnss_ajax.site_url}" style="text-decoration:none;"><img src="${footerLogo}" width="110" style="width: 110px; margin-bottom: 20px;" /></a>` : ''}
            <div style="margin-bottom: 20px;">
                ${settings.social_instagram ? `<a href="${settings.social_instagram}" style="display:inline-block; width:30px; height:30px; line-height:30px; border-radius:50%; background:#334155; color:#ffffff; text-align:center; text-decoration:none; font-family:Arial, sans-serif; font-size:13px; font-weight:bold; margin:0 4px;">IG</a>` : ''}
                ${settings.social_linkedin ? `<a href="${settings.social_linkedin}" style="display:inline-block; width:30px; height:30px; line-height:30px; border-radius:50%; background:#334155; color:#ffffff; text-align:center; text-decoration:none; font-family:Arial, sans-serif; font-size:13px; font-weight:bold; margin:0 4px;">in</a>` : ''}
                ${settings.social_twitter ? `<a href="${settings.social_twitter}" style="display:inline-block; width:30px; height:30px; line-height:30px; border-radius:50%; background:#334155; color:#ffffff; text-align:center; text-decoration:none; font-family:Arial, sans-serif; font-size:14px; font-weight:bold; margin:0 4px;">X</a>` : ''}
                ${settings.social_youtube ? `<a href="${settings.social_youtube}" style="display:inline-block; width:30px; height:30px; line-height:30px; border-radius:50%; background:#334155; color:#ffffff; text-align:center; text-decoration:none; font-family:Arial, sans-serif; font-size:11px; font-weight:bold; margin:0 4px;">YT</a>` : ''}
            </div>
            <div>
                <p style="margin: 0 0 10px; font-size: 14px; color: #94a3b8;">${copyright}</p>
                <p style="margin: 0; font-size: 12px; color: #64748b;">You're receiving this email because you are subscribed.</p>
                ${settings.footer_company_details ? `<p style="margin: 12px 0 0; font-size: 12px; line-height: 1.6; color: #94a3b8;">${settings.footer_company_details}</p>` : ''}
                <div style="margin-top: 15px;">
                    <a href="[unsubscribe]" style="color: #ffffff; text-decoration: underline; font-size: 13px;">Unsubscribe</a>
                </div>
            </div>
        ${boxClose}
        </div>
        <!--qrnss:wrap-end-->
        </div>
        </body>
        </html>`;

        return html;
    }

    function renderEditorialBody(currentBanner, settings) {
        let html = '';
        const heroPost = selectedPosts[0];
        const otherPosts = selectedPosts.slice(1);

        // Optional banner at the top of the card
        if (currentBanner) {
            html += `
            ${boxOpen('padding: 26px 30px 0;')}
                <img src="${currentBanner}" width="620" style="width: 100%; height: auto; display: block; border-radius: 12px;" />
            ${boxClose}`;
        }

        html += boxOpen('padding: 26px 30px; color: #0f172a; font-size: 15px; line-height: 1.7;');

        // Greeting
        if (settings.editorial_greeting) {
            html += `<p style="margin: 0 0 16px; font-weight: 600;">${settings.editorial_greeting}</p>`;
        }

        // Intro
        if (settings.editorial_intro) {
            html += `<div style="margin: 0 0 22px; color: #334155;">${settings.editorial_intro}</div>`;
        }

        // Hero story (centered, with featured image)
        if (heroPost) {
            const heroLabel = settings.editorial_hero_label
                ? `<div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 10px; text-align:center;">${settings.editorial_hero_label}</div>`
                : '';
            const heroImage = heroPost.thumbnail
                ? `<a href="${heroPost.link}" style="text-decoration:none; display:block;"><img src="${heroPost.thumbnail}" alt="" width="578" style="width:100%; height:auto; display:block; border-radius:10px; margin-bottom:16px;" /></a>`
                : '';
            html += `
            <div style="margin-bottom:24px;">${boxOpen('background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:20px; text-align:center; font-size:15px; line-height:1.7;')}
                ${heroLabel}
                ${heroImage}
                <h2 style="margin:0 0 10px; color:#0f172a; font-size:20px; text-align:center;"><a href="${heroPost.link}" style="color:#0f172a; text-decoration:none;">${heroPost.title}</a></h2>
                ${heroPost.excerpt ? `<p style="margin:0 0 16px; color:#475569; font-size:14px; text-align:center;">${heroPost.excerpt}</p>` : ''}
                <table align="center" border="0" cellpadding="0" cellspacing="0" style="margin:auto;">
                    <tr><td style="background:#0f172a; border-radius:8px; padding:10px 22px; text-align:center;">
                        <a href="${heroPost.link}" style="color:#ffffff; font-size:13px; text-decoration:none; display:block; font-weight:600;">Read More</a>
                    </td></tr>
                </table>
            ${boxClose}</div>`;
        }

        // "What else" / other stories — same 2-column grid as The Roundup
        if (otherPosts.length > 0) {
            if (settings.editorial_grid_heading) {
                html += `<h3 style="margin:24px 0 16px; color:#0f172a; font-size:18px; text-align:center;">${settings.editorial_grid_heading}</h3>`;
            }
            html += `<div style="font-size:0; text-align:center; margin-bottom:8px;">`;
            for (let i = 0; i < otherPosts.length; i += 2) {
                html += '<!--qrnss:row-->';
                html += renderGridItem(otherPosts[i]);
                if (i + 1 < otherPosts.length) {
                    html += renderGridItem(otherPosts[i + 1]);
                }
                html += '<!--qrnss:row-end-->';
            }
            html += `</div>`;
        }

        // Why this matters
        if (settings.editorial_why_heading || settings.editorial_why_body) {
            html += `<div style="margin: 24px 0;">${boxOpen('padding: 18px 20px; background-color:#fef9c3; border-left:4px solid #eab308; border-radius:8px;')}`;
            if (settings.editorial_why_heading) {
                html += `<h3 style="margin:0 0 8px; color:#713f12; font-size:16px;">${settings.editorial_why_heading}</h3>`;
            }
            if (settings.editorial_why_body) {
                html += `<div style="color:#713f12; font-size:14px; line-height:1.6;">${settings.editorial_why_body}</div>`;
            }
            html += `${boxClose}</div>`;
        }

        // Collaboration / CTA
        if (settings.editorial_collab_heading || settings.editorial_collab_body) {
            html += `<div style="margin: 24px 0;">${boxOpen('padding: 18px 20px; background-color:#ecfeff; border-left:4px solid #06b6d4; border-radius:8px;')}`;
            if (settings.editorial_collab_heading) {
                html += `<h3 style="margin:0 0 8px; color:#155e75; font-size:16px;">${settings.editorial_collab_heading}</h3>`;
            }
            if (settings.editorial_collab_body) {
                html += `<div style="color:#155e75; font-size:14px; line-height:1.6;">${settings.editorial_collab_body}</div>`;
            }
            html += `${boxClose}</div>`;
        }

        // (About Us is now rendered inside renderFooter() for the editorial format,
        //  in the same highlighted box that "Custom Footer Text" uses for The Roundup.)

        html += boxClose;
        return html;
    }

    function renderGridItem(post) {
        const settings = qrnss_ajax.settings || {};
        return `
        <!--qrnss:col-->
        <div class="qrnss-col" style="display:inline-block; width:100%; max-width:280px; vertical-align:top; box-sizing:border-box; padding:8px; font-size:14px;">
            <table class="qrnss-card-table" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0; border-radius:12px; width: 100%; table-layout: fixed; background-color: #ffffff;">
                <tbody>
                    <tr>
                        <td align="center" valign="middle" style="height: 180px; overflow: hidden; vertical-align: middle; padding: 0; background-color: #f1f5f9; border-top-left-radius:12px; border-top-right-radius:12px;">
                            ${post.thumbnail ?
                `<a href="${post.link}" style="text-decoration:none; display:block;"><img class="qrnss-img" alt="" src="${post.thumbnail}" width="280" style="display:block; width: 100%; height: 180px; object-fit: cover; margin: 0 auto; border-top-left-radius:12px; border-top-right-radius:12px;" /></a>`
                : `<div style="height: 180px; display: flex; align-items: center; justify-content: center; color: #94a3b8;">No Image</div>`
            }
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:12px; text-align:center; vertical-align: top; font-family: Arial, Helvetica, sans-serif;" valign="top">
                            <h3 style="font-size:15px; margin:0 0 ${settings.show_article_excerpt == '1' ? '6px' : '10px'}; color:#0f172a; line-height: 1.3; min-height: 40px;"><a href="${post.link}" style="color:#0f172a; text-decoration:none;">${post.title}</a></h3>
                            ${settings.show_article_excerpt == '1' && post.excerpt ? `<p style="font-size:12px; color:#475569; line-height:1.4; margin:0 0 10px;">${post.excerpt}</p>` : ''}

                            <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:auto;">
                                <tbody>
                                    <tr>
                                        <td style="background:#0f172a; border-radius:6px; padding:8px 18px; text-align:center;">
                                            <a href="${post.link}" style="color:#ffffff; font-size:13px; text-decoration:none; display:block; font-weight:600;">Read More</a>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <!--qrnss:col-end-->`;
    }



    // Initial load of posts
    loadPosts('', 1, false);

    function loadPosts(query, page, append) {
        if (isLoadingPosts) return;
        isLoadingPosts = true;

        if (!append) {
            $('#qrnss-post-results').html('<p style="padding:10px; color:#64748b;">Loading…</p>');
        } else {
            $('#qrnss-post-results').append('<p class="qrnss-loading-more" style="padding:10px; text-align:center; color:#64748b;">Loading more…</p>');
        }

        $.ajax({
            url: qrnss_ajax.ajax_url,
            type: 'POST',
            data: {
                action: 'qrnss_search_posts',
                nonce: qrnss_ajax.nonce,
                query: query,
                page: page
            },
            success: function (response) {
                $('.qrnss-loading-more').remove();
                if (response.success) {
                    const payload = response.data || {};
                    const posts = payload.posts || [];
                    hasMorePosts = !!payload.has_more;
                    currentPage = payload.page || page;
                    if (append) {
                        appendPostList(posts);
                    } else {
                        renderPostList(posts);
                    }
                    if (!hasMorePosts && append) {
                        $('#qrnss-post-results').append('<p style="padding:10px; text-align:center; color:#94a3b8; font-size:12px;">No more posts</p>');
                    }
                }
            },
            complete: function () {
                isLoadingPosts = false;
                fillHiddenGap();
            }
        });
    }
});
