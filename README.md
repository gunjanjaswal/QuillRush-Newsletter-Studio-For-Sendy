<div align="center">

# 📧 Quillrush Newsletter Studio for Sendy

### Turn WordPress into a newsletter studio for Sendy + Amazon SES.

[![Version](https://img.shields.io/badge/version-1.10.3-2563eb?style=for-the-badge)](https://wordpress.org/plugins/quillrush-newsletter-studio-for-sendy/)
[![WordPress](https://img.shields.io/badge/WordPress-5.8%E2%80%937.2-21759b?style=for-the-badge&logo=wordpress&logoColor=white)](https://wordpress.org)
[![PHP](https://img.shields.io/badge/PHP-7.4%2B-777bb4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net)
[![Sendy](https://img.shields.io/badge/Sendy-Compatible-22c55e?style=for-the-badge)](https://sendy.co)
[![Amazon SES](https://img.shields.io/badge/Amazon%20SES-Required-ff9900?style=for-the-badge&logo=amazonaws&logoColor=white)](https://aws.amazon.com/ses/)
[![License](https://img.shields.io/badge/License-GPLv2-e74c3c?style=for-the-badge)](https://www.gnu.org/licenses/gpl-2.0.html)
[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Support-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/gunjanjaswal)

</div>

---

## 🎯 What it does

WordPress front-end for the **Sendy + Amazon SES** newsletter stack. Drag-and-drop your latest WordPress posts into a beautiful, fully-responsive HTML email. Choose between two ready-made layouts, pick the Sendy lists/segments to ship to, hit **Send Immediately**, **Save as Draft**, or **Schedule**, and the plugin talks straight to your self-hosted Sendy install, which forwards every message through Amazon SES.

No HTML coding. No external SaaS. No paid tier.

> ⚠️ **Requires a self-hosted [Sendy](https://sendy.co) install backed by [Amazon SES](https://aws.amazon.com/ses/).** This plugin is the WordPress UI. It does not replace Sendy or SES. If you don't have the stack set up yet, configure Sendy + SES first.

---

## 🚀 Features at a glance

<table>
<tr>
<td>🎨</td>
<td><b>Visual Builder</b>: drag posts in, see the rendered email update live in the right pane.</td>
</tr>
<tr>
<td>📨</td>
<td><b>Two newsletter formats per campaign:</b> <i>The Roundup</i> (subscriber-facing hero + grid) and <i>The Insider Brief</i> (editorial pitch for media & partners).</td>
</tr>
<tr>
<td>📋</td>
<td><b>Auto-fetched Sendy lists & segments</b>: pulled via the Sendy API (<code>get-lists.php</code>) and shown as checkboxes with active subscriber counts. Cached 10 min; one-click refresh.</td>
</tr>
<tr>
<td>🧠</td>
<td><b>Remembers your last selection</b>: the lists you sent to last time are pre-checked next time.</td>
</tr>
<tr>
<td>🔍</td>
<td><b>Infinite-scroll post search</b>: AJAX-loads posts in batches of 10 as you scroll.</td>
</tr>
<tr>
<td>🏷️</td>
<td><b>"In newsletter" badges</b>: posts that already went out in a sent newsletter show a badge with the date in the search results. Tick <b>Hide already featured</b> to leave them out while you pick stories.</td>
</tr>
<tr>
<td>🖼️</td>
<td><b>Smart hero image</b>: uses your uploaded banner if present, otherwise falls back to the first post's featured image.</td>
</tr>
<tr>
<td>📱</td>
<td><b>Mobile-first responsive layout</b>: 2 columns on desktop, single column on mobile, auto-height cards, no awkward whitespace.</td>
</tr>
<tr>
<td>📅</td>
<td><b>Three send modes</b>: Save as Draft in Sendy, Send Immediately, or Schedule for a future date/time.</td>
</tr>
<tr>
<td>🕐</td>
<td><b>Timezone-aware scheduling</b>: uses your WordPress timezone; displays current server time + zone next to the picker.</td>
</tr>
<tr>
<td>♻️</td>
<td><b>Auto-recovery for overdue campaigns</b>: if WP-Cron didn't fire on time, overdue campaigns are sent automatically when you next open the Campaigns screen.</td>
</tr>
<tr>
<td>🛠️</td>
<td><b>Retry on failure</b>: failed sends show the exact Sendy error + a one-click <b>Retry Send</b> button in the campaign's row. Once a campaign is sent, earlier failed attempts with the same title are moved to the trash.</td>
</tr>
<tr>
<td>📊</td>
<td><b>Amazon SES limits panel</b>: daily quota, sent in the last 24h, remaining today, and send rate, shown on the Create Newsletter screen. Needs the small companion file in <code>sendy-companion/</code> (see the FAQ).</td>
</tr>
<tr>
<td>✋</td>
<td><b>Large-send confirmation</b>: asks before a real send to a big audience (20,000+ by default, or more than your remaining SES quota). Adjust with the <code>qrnss_large_send_threshold</code> filter.</td>
</tr>
<tr>
<td>📝</td>
<td><b>Auto-draft on publish</b>: optionally create a draft Sendy campaign each time you publish a post. It's only ever a draft, so nothing goes out until you send it in Sendy.</td>
</tr>
<tr>
<td>⚙️</td>
<td><b>Optional cron trigger</b>: after each send, optionally hit <code>scheduled.php?i=BRAND_ID</code> on your Sendy host so queued campaigns process without a server-side cron.</td>
</tr>
<tr>
<td>✍️</td>
<td><b>Custom footer block</b>: extra text/HTML above the footer, displayed in a highlighted box. Supports anchor tags + auto <code>nl2br</code>.</td>
</tr>
<tr>
<td>🚪</td>
<td><b>Unsubscribe link in every email</b>: in the designed version and the plain-text version, including auto-drafts.</td>
</tr>
<tr>
<td>🏢</td>
<td><b>Company details</b>: optional company name, postal address and contact in the footer of both formats.</td>
</tr>
<tr>
<td>🌐</td>
<td><b>Social footer icons</b>: Instagram, LinkedIn, X (Twitter), YouTube.</td>
</tr>
<tr>
<td>🗃️</td>
<td><b>Campaign history</b>: every campaign is stored as a custom-post-type entry with Status / Scheduled For / Error columns.</td>
</tr>
<tr>
<td>🔒</td>
<td><b>WordPress-native security</b>: nonces on every action, capability checks (<code>manage_options</code>), <code>wp_safe_redirect</code> for all redirects.</td>
</tr>
</table>

---

## 📨 The two newsletter formats

| | 🗞️ The Roundup | ✉️ The Insider Brief |
|---|---|---|
| **Audience** | Subscribers / readers | Media, partners, collaborators |
| **Hero** | Banner image + first post as visual hero | Greeting + intro paragraph + centered hero with featured image |
| **Body** | 2-column grid of stories | Same 2-column grid under a "What Else We're Seeing" heading |
| **Callout** | None | "Why this matters" highlighted block |
| **CTA** | None | "For Media & Collaborations" block (HTML allowed) |
| **Highlighted box above footer** | Custom Footer Text | Centered About Us heading + body |
| **Header / dark footer** | Shared | Shared |
| **Copy editable from** | Custom Footer Text + Footer & Social settings | Settings → **The Insider Brief: Template Texts** |

Pick the format per-campaign on the Create Newsletter page (Design Settings → Newsletter Format).

---

## 📋 All settings, one place

Open **Quillrush Newsletter → Settings**. Three settings sections:

### 🔌 Sendy Connection Settings

| Field | Type | What it does |
|---|---|---|
| **Sendy Installation URL** | text | Base URL of your Sendy install (e.g. `https://sendy.yourdomain.com/`) |
| **API Key** | password | From Sendy → Settings → Your API Key |
| **Brand ID (Optional)** | text | From Sendy → Settings → Your Brand → ID. Required by some Sendy versions and used for auto-fetching lists |
| **Default From Name** | text | Pre-filled into every new campaign |
| **Default From Email** | email | Pre-filled into every new campaign |
| **Auto-Trigger Cron** | checkbox | After sending, hit `<sendy-url>/scheduled.php?i=BRAND_ID` so queued campaigns process without a system cron |
| **Show Article Excerpt** | checkbox | Insert a 20-word excerpt between the post title and the "Read More" button |
| **Auto-draft on publish** | checkbox | When you publish a post, create a draft Sendy campaign from it (post title as subject, post content as body, unsubscribe link at the end). Nothing is sent |
| **Auto-draft list ID** | text | Sendy list ID for auto-drafted campaigns. Leave blank to use your default list |

### 🎨 Footer & Social Settings

| Field | Type | What it does |
|---|---|---|
| **Footer Logo URL** | URL | Logo shown in the dark footer band |
| **Copyright Text** | text | Footer copyright line. `{year}` is replaced with the current year |
| **Custom Footer Text** | textarea (HTML) | Shown in a highlighted box above the footer in **The Roundup**. Newlines → `<br>` automatically |
| **Company Details** | textarea (HTML) | Company name, postal address and contact, shown above the unsubscribe link in both formats. Leave blank to show nothing |
| **"Read More Articles" Link** | URL | Optional link below the post grid |
| **Instagram URL** | URL | Social icon in footer |
| **LinkedIn URL** | URL | Social icon in footer |
| **X (Twitter) URL** | URL | Social icon in footer |
| **YouTube URL** | URL | Social icon in footer |

### ✉️ The Insider Brief: Template Texts

| Field | Type | Suggested use |
|---|---|---|
| **Greeting** | text | e.g. `Hi [First Name],` |
| **Intro Paragraph** | textarea (HTML) | Lead paragraph above the hero story |
| **Hero Section Label** | text | Small label above the hero (e.g. `Hero Story`) |
| **Grid Section Heading** | text | e.g. `🔍 What Else We're Seeing` |
| **"Why This Matters" Heading** | text | |
| **"Why This Matters" Body** | textarea (HTML) | |
| **Collaboration Heading** | text | e.g. `📩 For Media & Collaborations` |
| **Collaboration Body** | textarea (HTML) | CTA bullets + contact info |
| **About Us Heading** | text | |
| **About Us Body** | textarea (HTML) | Centered About block above the footer |

---

## 🏗️ How the builder is laid out

```
┌─────────────────────────────────────────────────────────────────┐
│  Quillrush Newsletter → Create Newsletter                        │
├──────────────────────────┬──────────────────────────────────────┤
│  LEFT COLUMN             │  RIGHT COLUMN                        │
│  ────────────────────    │  ───────────────────                 │
│  🎨 Design Settings      │                                      │
│     • Newsletter Format  │   ┌────────────────────────────┐    │
│     • Banner Image       │   │ 👁  Email Preview          │    │
│                          │   │                            │    │
│  ⚙  Campaign Settings    │   │  Live render of the email  │    │
│     • Subject Line       │   │  exactly as Sendy will     │    │
│     • From Name / Email  │   │  ship it.                  │    │
│     • List checkboxes    │   │                            │    │
│       (auto-fetched +    │   │  Updates as you add posts, │    │
│        subscriber counts)│   │  change banner, swap       │    │
│                          │   │  format, etc.              │    │
│  🔍 Add Posts            │   │                            │    │
│     Search + infinite    │   └────────────────────────────┘    │
│     scroll               │                                      │
│                          │                                      │
│  📰 Selected Posts       │                                      │
│     Drag to reorder      │                                      │
│                          │                                      │
│  🚀 Actions              │                                      │
│     ○ Save as Draft      │                                      │
│     ○ Send Immediately   │                                      │
│     ○ Schedule           │                                      │
│       (datetime picker)  │                                      │
│                          │                                      │
│  ☕ Support & Contact    │                                      │
└──────────────────────────┴──────────────────────────────────────┘
```

---

## 📅 Send modes

| Mode | What happens |
|---|---|
| **💾 Save as Draft in Sendy** | Plugin POSTs to Sendy's `api/campaigns/create.php` with `send_campaign=0`. Campaign appears in your Sendy dashboard as a draft for review. WordPress logs it as status: `draft`. |
| **🚀 Send Immediately** | POSTs to `api/campaigns/create.php` with `send_campaign=1`. Sendy queues + dispatches via SES. WordPress logs status: `sent`. If **Auto-Trigger Cron** is on, plugin also hits `scheduled.php?i=BRAND_ID`. |
| **⏰ Schedule** | WordPress stores the campaign as a `qrnss_campaign` post with status `scheduled`, and registers a one-off `wp_schedule_single_event` for the chosen datetime. When the event fires, plugin sends via Sendy. Datetime picker is timezone-aware and uses your WP timezone setting. |

### 🛟 Failure handling

Failed sends never silently disappear:

- 📋 Exact Sendy error in the campaign's **Error** column, with status *Failed*
- 🔁 One-click **Retry Send** button in the same row (CSRF-nonced)
- 🧹 Once a campaign has been sent, earlier failed attempts with the same title are moved to the trash when you open Campaigns. Failures that were never sent stay so you can retry them
- ♻️ **Auto-recovery**: overdue scheduled campaigns automatically send on next admin page-load (in case WP-Cron didn't fire)

---

## 📦 Installation

### From WordPress.org

1. **Plugins → Add New** → search for *Quillrush Newsletter Studio for Sendy* (or see the [plugin page](https://wordpress.org/plugins/quillrush-newsletter-studio-for-sendy/))
2. **Install Now → Activate**

### Final setup

1. Open **Quillrush Newsletter** in the admin sidebar.
2. Fill in **Sendy Installation URL**, **API Key**, and (recommended) **Brand ID**.
3. Hit **Save Settings**.
4. Go to **Quillrush Newsletter → Create Newsletter** and your Sendy lists appear as checkboxes with subscriber counts.

---

## 📖 Usage

1. **Pick a Newsletter Format**: *The Roundup* or *The Insider Brief*.
2. **Select a Banner** (optional): uses WordPress Media Library; falls back to the hero post's featured image if you skip it.
3. **Add Posts**: search the input, scroll for more (10 at a time), click **Add**.
   - 1st post = **Hero**, rest = **Grid items**.
   - Posts already sent in a newsletter show an **In newsletter** badge. Tick **Hide already featured** to hide them.
4. **Set Subject Line, From Name, From Email**: From fields pre-fill from your Settings defaults.
5. **Tick the lists & segments** you're shipping to, pulled live from Sendy. Send and Schedule need at least one ticked list; a draft can be saved without one.
6. **Choose Action**:
   - 💾 Save as Draft
   - 🚀 Send Immediately
   - ⏰ Schedule (datetime picker)
7. **Click Create Campaign**. Watch the right pane for the live preview.

---

## 🗄️ Campaign history (CPT)

Every campaign you create is stored as a `qrnss_campaign` custom-post-type entry. Admin columns:

| Column | Shows |
|---|---|
| **Title** | Subject line |
| **Status** | `draft` (grey) · `scheduled` (yellow) · `sent` (green) · `failed` (red) |
| **Scheduled For** | Datetime if scheduled |
| **Error** | Sendy error message if the send failed |

Status colours make it easy to scan history at a glance.

---

## 🔌 Sendy API calls

| Endpoint | When | What's sent |
|---|---|---|
| `api/subscribers/active-subscriber-count.php` | List cache refresh | `api_key`, `list_id` per list |
| `api/lists/get-lists.php` | Settings save + Create Newsletter screen (cached 10 min) | `api_key`, `brand_id` |
| `api/campaigns/create.php` | Save Draft / Send Immediately / Scheduled fire / Auto-draft on publish | `api_key`, `from_name`, `from_email`, `reply_to`, `title`, `subject`, `html_text`, `plain_text`, `list_ids`, `brand_id`, `send_campaign` |
| `scheduled.php` (your Sendy host) | Only if **Auto-Trigger Cron** is ticked | `i=BRAND_ID` query param to kick the Sendy queue |
| `api/ses-quota.php` (optional companion file) | Create Newsletter screen, only if you installed it | `api_key` |

All requests go straight to **your own self-hosted Sendy installation** at the URL you set in Settings. The plugin never talks to any third-party SaaS. Sendy itself fans out to Amazon SES from your host.

---

## 🧰 WP-Cron / production scheduling

WP-Cron only fires on page-loads. Low-traffic sites can miss scheduled sends.

**Recovery (automatic)**
The plugin detects overdue scheduled campaigns and auto-sends them on your next admin page-load, with a green success notice confirming the send.

**Recommended (deterministic)**
Replace WP-Cron with a real system cron:

```php
// wp-config.php
define( 'DISABLE_WP_CRON', true );
```

```cron
# Server cron, every minute
* * * * * wget -q -O - https://yourdomain.com/wp-cron.php?doing_wp_cron >/dev/null 2>&1
```

---

## 🛠️ Plugins-screen integration

- **Action links** (next to Deactivate): `Settings` · `Support on Ko-fi`
- **Row meta**: `Plugin Support` (wordpress.org/support/plugin/quillrush-newsletter-studio-for-sendy) · `Contact Developer` (mailto)

---

## 🆙 Migrating from a predecessor install

If you previously ran an earlier release line under a different option/CPT/meta prefix, the plugin **auto-migrates everything on first load**:

- ✅ All matching options → `qrnss_*` (including dynamic list-cache transients)
- ✅ Custom-post-type rows → `qrnss_campaign`
- ✅ Every legacy post-meta key → `_qrnss_*`
- ✅ Any pending legacy `*_send_scheduled_campaign` cron event → `qrnss_send_scheduled_campaign`
- ✅ Rewrite rules flushed

Each detected legacy prefix is guarded by a one-shot `qrnss_migrated_from_<prefix>` flag, so it runs at most once per install. Existing campaigns, drafts, scheduled sends, list-cache, and settings come across without manual intervention.

Steps:

1. **Deactivate** the previous plugin in WP Admin.
2. **Delete** it (your data lives in `wp_options` / `wp_posts` / `wp_postmeta`, not in the plugin folder, so this is safe).
3. **Install + Activate** Quillrush Newsletter Studio for Sendy.
4. Migration fires automatically on first load. You'll see your existing campaigns under the new top-level menu.

---

## ❓ FAQ

<details>
<summary><b>Why didn't my scheduled campaign send on time?</b></summary>

WP-Cron only runs on page-loads. The plugin auto-recovers overdue campaigns on next admin page-load. For deterministic timing, replace WP-Cron with a system cron (see [WP-Cron section](#-wp-cron--production-scheduling)).
</details>

<details>
<summary><b>Campaign stuck on "Preparing to send..." in Sendy?</b></summary>

That means Sendy's own cron isn't running. Either:

- Tick **Auto-Trigger Cron** in plugin settings (plugin hits `scheduled.php?i=BRAND_ID` after each send), or
- Add a server cron on the Sendy host:

```cron
*/5 * * * * php /path/to/sendy/scheduled.php > /dev/null 2>&1
```

</details>

<details>
<summary><b>Lists don't appear in Create Newsletter?</b></summary>

Check **Sendy Installation URL**, **API Key**, and **Brand ID** in Settings. The plugin fetches lists via `api/lists/get-lists.php` which requires the Brand ID on most Sendy versions. Use the **Refresh lists from Sendy** link to bust the 10-minute cache.
</details>

<details>
<summary><b>A campaign failed. How do I retry?</b></summary>

Open **Quillrush Newsletter → Campaigns** (admin sidebar). Failed campaigns show the exact Sendy error and a **Retry Send** button. The retry clears the previous error before re-sending.
</details>

<details>
<summary><b>Can I customise the editorial copy without touching code?</b></summary>

Yes. Every line of "The Insider Brief" (greeting, intro, hero label, grid heading, "Why this matters", collaboration block, About Us) lives under **Settings → The Insider Brief: Template Texts**. HTML allowed where appropriate.
</details>

<details>
<summary><b>Does every newsletter have an unsubscribe link?</b></summary>

Yes. Both formats have one in the footer, and the plain-text version has one too. Auto-drafts get one at the end. If you edit a draft inside Sendy, keep the `[unsubscribe]` tag: Sendy turns it into each subscriber's own link. To add your company name and postal address, fill in **Settings → Footer & Social Settings → Company Details**.
</details>

<details>
<summary><b>Does it work with WordPress 7.2 / PHP 7.4+?</b></summary>

Yes. Tested up to WordPress 7.2. WordPress 5.8 and PHP 7.4 minimum.
</details>

<details>
<summary><b>I sent to my whole list but only some subscribers received it?</b></summary>

Sendy locks in the recipient list the moment you hit Send, and it only counts subscribers who are confirmed and haven't bounced or unsubscribed, deduplicated by email. If an import was still running, or some addresses weren't confirmed yet, they get left out of that campaign for good, even if they appear in the list later. Before a big send, make sure the import has fully finished and the subscribers are confirmed in Sendy. To reach people added after a campaign went out, send again to just those new subscribers using a separate list or a segment.
</details>

<details>
<summary><b>My large campaign stopped before reaching everyone?</b></summary>

That's almost always the Amazon SES sending limit, not the plugin. SES caps how many emails you can send in any rolling 24-hour window (your `Max24HourSend`) and how many per second. Send a list bigger than that daily cap and SES refuses the rest until the window clears. Check your quota under **SES Console, Account dashboard** and request an increase if your lists are large. For a list in the hundreds of thousands, raise the daily quota first, then send. Sendy's cron keeps draining the queue as capacity frees up.
</details>

<details>
<summary><b>Any advice before sending to a big imported list?</b></summary>

Ramp up instead of sending everything at once, especially with a freshly imported list you've never mailed. Amazon SES watches your bounce and complaint rates and will pause your account if bounces cross roughly 5% or complaints cross 0.1%. Send a smaller batch first, check the SES reputation dashboard, then release the rest over a day or two. Clear out obviously dead addresses beforehand.
</details>

<details>
<summary><b>How do I see my Amazon SES sending limits in the plugin?</b></summary>

Upload `sendy-companion/ses-quota.php` (included with the plugin) into your Sendy install's `/api/` folder, so it's reachable at `https://your-sendy-url/api/ses-quota.php`. The Create Newsletter screen then shows a panel with your daily quota, sent in the last 24h, remaining today, and send rate, pulled live from your Amazon SES account. It's read-only and protected by your Sendy API key; without it, the plugin works exactly as before. Note: the quota AWS actually enforces can be lower than what you were approved for; SES raises it over time as your reputation builds.
</details>

---

## 🔒 Requirements

| | |
|---|---|
| **WordPress** | 5.8 or higher (tested up to 7.2) |
| **PHP** | 7.4 or higher |
| **Sendy** | Any reasonably recent self-hosted Sendy install |
| **Amazon SES** | Configured inside Sendy (out of scope for this plugin) |

---

## 📝 Changelog

### 1.10.3

- Security: the plugin now checks your Sendy server's SSL certificate before sending the API key.
- Note: if your Sendy server uses a self-signed or expired certificate, sending will stop until the certificate is fixed. Developers can turn the check off with `add_filter( 'qrnss_ssl_verify', '__return_false' );`

### 1.10.2
- **Fix:** newsletters now lay out properly in Outlook on Windows. The email is 680px wide, story cards sit side by side, images keep their size, and spacing and white button text show up.
- **Fix:** the template's Outlook-only code was being scrambled before sending. It's now added at the last step.

### 1.10.1
- **Fix:** newsletters no longer stretch across the whole window in Gmail on a computer. Both formats are now centred and at most 680px wide.
- **Fix:** shortened excerpts ended with extra dots ("…..."). Now they end with one "…".
- **Fix:** the plain-text version no longer starts with the template's styling code.

### 1.10.0
- **New:** a Company Details box under Settings, Footer & Social Settings. Your company name, postal address and contact show above the unsubscribe link in both formats. Blank by default.
- **Fix:** the plain-text version of a newsletter now has a working unsubscribe link. Before, it only had the word "Unsubscribe". Campaigns you already scheduled are covered too.
- **Fix:** auto-drafts made when you publish a post now end with an unsubscribe link, plus your company details if you filled them in.
- **Fix:** if Copyright Text is blank, the footer shows the year and your site name. Before, it showed another site's name.

### 1.9.2
- Moved the "Tested up to" value out of the main plugin file. It now lives only in readme.txt, as WordPress.org requires. No feature changes.

### 1.9.1
- Security: post titles and excerpts are now escaped in the Add Posts search results on the Create Newsletter screen.
- Security: the Campaigns list and campaign edit screens are now limited to administrators, the same as the rest of the plugin.
- Fix: the Sendy API key is no longer printed into the settings page. Leave the field blank to keep your saved key, or type a new one to replace it.

### 1.9.0
- **New:** posts that were in a sent newsletter now show an "In newsletter" badge with the date in the Add Posts search results, so you can see at a glance what your readers already got.
- **New:** a "Hide already featured" checkbox above the search results hides those posts while you pick stories.
- Tracking starts with campaigns sent after this update. Immediate sends, scheduled sends and retries all count. Drafts and failed sends don't.

### 1.8.4
- **Fixed:** Send and Schedule now need at least one ticked list. If no lists loaded from Sendy (for example a wrong API key or Brand ID), the builder tells you to check Settings instead of sending anyway. Before, it quietly used an old saved list ID, and Sendy failed with "One or more list IDs are invalid" or "List or segment ID(s) not passed".
- Saving a draft still works without a list.

### 1.8.3
- **Changed:** failed campaigns no longer show as a stack of notices at the top of the Campaigns screen that came back after closing them. The failure now shows only in the campaign's row, with a Retry Send button in the Error column.
- **New:** once a campaign has been sent, earlier failed attempts with the same title are moved to the trash automatically when you open Campaigns. This also clears out old failed attempts that were sent later. Failures that were never sent stay in the list so you can retry them.

### 1.8.2
- **Fixed:** the article grid now stacks into one column on phones in every mail app. Before, Gmail on Android (and other apps that strip email styles) showed two squeezed, cut-off columns. Desktop and Outlook still get two columns.

### 1.8.1
- Tested and confirmed compatible with WordPress 7.1.4.

### 1.8.0
- **New:** auto-draft on publish. Turn it on in Settings and each time you publish a post, Quillrush creates a draft Sendy campaign from it automatically, with the post title as the subject and the post content as the body. It is always a draft, so nothing is sent until you review and send it in Sendy, and you can point it at a specific list.

### 1.7.0
- **Amazon SES limits panel** on the Create Newsletter screen: daily quota, sent in the last 24h, remaining today, and send rate, in plain language, no AWS console needed. The large-send confirmation now uses the **real remaining quota**, warning you when a send won't fit in your SES 24-hour window.
- Powered by a small read-only **companion endpoint** (`sendy-companion/ses-quota.php`) you drop into your Sendy `/api/` folder. Protected by your Sendy API key. The panel simply doesn't appear if it isn't installed. (Heads-up: the quota AWS enforces can be lower than what you were approved for; SES ramps it up over time as reputation builds.)

### 1.6.6
- **Large-send confirmation.** When the selected lists add up to a big audience (20,000+ by default), the builder asks you to confirm before a real send, with a reminder to check your Amazon SES daily quota and list quality. Adjust the number or disable it via the `qrnss_large_send_threshold` filter (0 turns it off). Heads-up only; delivery pacing is unchanged, since Sendy and SES already throttle sending.

### 1.6.5
- **Fixed:** a failed **Send** no longer silently disappears. On a Sendy rejection the campaign is kept and shown under **Campaigns** as *Failed* with the exact error and a one-click **Retry Send**, instead of being hard-deleted with only a fleeting notice. Previously a failed send left no trace anywhere.
- **Tolerant Sendy response handling.** The success check is now whitespace-trimmed and case-insensitive and also recognises "Campaign scheduled", so a successful send isn't misreported as an error over a trailing newline or a minor wording change.
- **Clearer expired-session message.** When the security token has gone stale (newsletter screen left open too long), the builder now says to reload and try again instead of showing a generic "Connection error".

### 1.6.4
- **Docs:** new FAQ entries for large-list senders. Why a campaign's recipient count can come out lower than the list size (Sendy counts confirmed, de-duplicated, non-bounced subscribers and freezes the count at send time), why a big campaign can stop partway through (the Amazon SES daily sending quota), and how to warm up a freshly imported list without tripping SES bounce/complaint limits. No code changes.

### 1.6.3
- Dropped the jQuery UI datepicker. The scheduling field had been a normal date/time input for a while, but the plugin was still loading the datepicker library and the old code that drove it, none of which ran. One less script on the newsletter screen.

### 1.6.2
- **Security:** every `$_POST['campaign']` field is now sanitized individually before use (subject, from_name, from_email, plain_text, list_id, send_type, schedule_date). The `html_text` field is run through a dedicated email-safe `wp_kses` allowlist (tables, inline styles, images, anchors, headings, lists, but no `<script>`, `<iframe>`, `<form>`, or `on*` event attributes) before it is stored to `post_content` or sent to the Sendy API. New filter `qrnss_email_kses_allowed_html` lets third parties extend the allowlist.
- **Validation:** subject, from_email, and html_text must be non-empty; send_type must be one of `draft` / `send` / `schedule` or it falls back to `draft`.
- **Removed remote-loaded social icons.** The footer in the rendered newsletter and the admin preview no longer fetch Instagram/LinkedIn/X/YouTube logos from third-party CDNs. They now use self-contained styled letter-buttons (`IG`, `in`, `X`, `YT`). Plugin has zero remote-image dependencies and newsletters render identically in restricted email clients.

### 1.6.1
- Fix: removed the plugin's own injected "View details" row-meta link to prevent a duplicate entry, since WordPress auto-injects "View details" for wp.org-hosted plugins. Row meta is now `View details | Plugin Support | Contact Developer`.

### 1.6.0
- **WordPress 7.0 tested** and audited; PHP minimum bumped to 7.4.
- Added `Requires at least`, `Tested up to`, `Requires PHP` headers to the main plugin file.
- **Auto-migration on first load** (priority 1) for predecessor installs. Sweeps every legacy option, custom-post-type row, post-meta key, and pending scheduled cron event to the current `qrnss_*` namespace. Per-prefix `qrnss_migrated_from_<prefix>` guard flag so each migration path runs at most once per install.
- New **Support on Ko-fi** action link next to Deactivate on the Plugins screen.
- New **Plugin Support** + **Contact Developer** row-meta links.
- New "Support the developer" card on the settings screen with Ko-fi button, Plugin Support Forum, and Contact Developer mailto.
- Donate link set to Ko-fi.

### 1.5.2
- Fix: Infinite scroll in the "Add Posts" panel now triggers correctly. Scroll handler bound directly to the results container instead of delegated.

### 1.5.1
- Improvement: "About Us" body in The Insider Brief footer block now centered.
- Cleanup: Removed Buy Me A Coffee references and Support card from settings, builder, plugin row meta, and readme files.

### 1.5.0
- Feature: "Add Posts" panel supports infinite scroll. Older posts load automatically as you scroll (10 per batch).
- Internal: `qrnss_search_posts` AJAX endpoint accepts a `page` parameter and returns `{ posts, page, has_more }`.

### 1.4.x
- Auto-fetched Sendy lists with active subscriber counts. Cached 10 min.
- Pre-checks the lists used in the last send.
- Editorial format ("The Insider Brief") added alongside The Roundup.

### 1.3.x
- Scheduled sending with timezone-aware datetime picker.
- Failed-campaign retry. Auto-recovery for overdue campaigns.
- Fix: schedule datetime picker with proper z-index for calendar visibility.
- Fix: reply-to email correctly passed for all campaign types.
- Fix: resolved "cURL error 28: SSL connection timeout".
- Security: all inputs properly sanitized and validated.

### 1.0.0
- Initial release.

---

## 💖 Support

If this plugin saves you time or money, back the development on Ko-fi:

[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20on%20Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/gunjanjaswal)

Other ways to help:
- ⭐ Leave a review on the WordPress.org plugin page
- 💬 [Plugin Support Forum](https://wordpress.org/support/plugin/quillrush-newsletter-studio-for-sendy/)
- ✉️ [hello@gunjanjaswal.me](mailto:hello@gunjanjaswal.me)

---

## 📄 License

GPL-2.0-or-later, same as WordPress. See [LICENSE](https://www.gnu.org/licenses/gpl-2.0.html).

---

<div align="center">

**Built by [Gunjan Jaswal](https://gunjanjaswal.me)** · [gunjanjaswal.me](https://gunjanjaswal.me) · [hello@gunjanjaswal.me](mailto:hello@gunjanjaswal.me) · [GitHub](https://github.com/gunjanjaswal) · [Ko-fi](https://ko-fi.com/gunjanjaswal) · [WordPress.org](https://wordpress.org/plugins/quillrush-newsletter-studio-for-sendy/)

</div>
