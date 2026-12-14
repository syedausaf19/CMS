# CMS v15 — Check / Honest Labels

Base: finalize-cms-v14.zip (76 flat files). v15 adds `licence.html` + this file = 78 flat files.
Service worker cache: `cms-v15`. Cache-busters updated to v15. No new SQL — social fields
use the existing `cms_customers.custom_fields` JSON; licence/white-label/views use the new
browser key `cms15_state` (defaults migrated, `cms4_db` key kept).

## What is new
1. Licence & White-Label Centre (`licence.html`, linked from sidebar, Subscription, Agency, Guide):
   Direct Single / Branleash Pack / Agency White-Label, unique BRL-CMS-XXXXXX ID,
   Trial/Active/Expired/Locked, start/expiry, trial once, unlimited team, agency client
   tiers as owner-set placeholders (no hard-coded final price), calculation + approval
   before test-mode checkout.
2. White-label: brand name, logo initials, colour, hide-Branleash toggle, live preview,
   client switcher + add-client local list with empty state. Custom domain/email: Coming Soon.
   Reseller commission vs white-label licence explained. Persisted in localStorage.
3. Social media customers: source channel (WhatsApp/Facebook/Instagram/TikTok/YouTube/
   LinkedIn/Website/Walk-in/Referral), handle, profile link, consent status + proof + date,
   last interaction, last customer message, conversation stage; 24h window Open/Closing/Closed
   computed from last customer message. Social Leads queue (Customers + Dashboard):
   new social leads, consent pending, window closing soon, follow-up due. Flow shown in UI:
   Comment/DM -> CMS record -> consent -> follow-up/pipeline -> SCMS calculation+approval ->
   result back CMS -> BMS order. Comment-to-DM / customer-initiated only; bulk DM prohibited.
   Consent cannot be marked Consented without a proof note. Fields in add/edit form,
   customer list and Customer 360.
4. Browser gaps: form shareable-link copy (browser/demo link, server public link Coming Soon),
   automation rule template gallery (welcome, no-reply, won->BMS handoff, ticket SLA;
   server runner Coming Soon), saved views + custom report presets, backup export/import JSON,
   honest cloud/team sync status panel.

## Honest connection-phase (not live, not faked)
- Real payment, wallet deduction, server licence enforcement.
- Server public form link + website embed; comment-to-DM capture after Meta verification.
- Automation server runner 24/7; live sending stays in SCMS after connections.
- Cloud/team sync for browser workspace, licence, white-label, saved views;
  separate cloud workspace per white-label client; custom domain/email sender.
- New v15 copy is English; other languages fall back to English for new strings
  until dictionaries are refreshed (existing translated copy unchanged).

## Rules kept
Prices owner-adjustable, never hard-coded. No cheap/sasta wording. Unlimited team.
Opt-in only with consent proof. Calculation + approval before send/spend. No bulk DM;
24-hour window rule. Branleash AI complementary, no separate subscription.
No owner-backend references on customer pages. CMS = customers only; sending = SCMS;
orders/accounts = BMS.

## User test (after upload)
1. Open Licence & White-Label: check licence ID/status, start trial once, enter an
   owner-set price, tick approval, confirm test checkout (no card charged).
2. White-label: type brand/initials/colour, toggle hide, check preview + sidebar, add a client.
3. Customers: add a social customer with consent pending; try Consented without proof
   (must be blocked); add proof; set last customer message 23 hours ago and check
   "closing soon" in the queue.
4. Forms: copy a shareable link and open it. Automation: use a template, save the rule.
5. Reports: save a view + preset, export backup JSON, check sync status panel.
