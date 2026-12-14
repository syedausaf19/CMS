# CMS v9 — Protocol Finalisation + Micro-Level Check Report (14 Dec 2026)

Base: `finalize-cms-v8.zip` (76 flat files, hub + subscription lock + CMS icons)
→ `finalize-cms-v9.zip` (76 flat files, files directly inside, no folder).
Hub, lock and icon conventions unchanged. Local data key unchanged (no
customer data loss on upgrade).

## New in v9 (all real in this browser, nothing faked)
1. **Explainable lead scoring** — Customers → Recalculate scores; score from
   opt-in, source, phone/city, tag, lifetime value, open/won deals, recent
   activity, open tickets. Hot/Warm/Cold badge + Score reasons in Customer 360.
   Dashboard shows Hot leads. Adding a customer with an existing phone is
   blocked as a duplicate.
2. **Duplicate check + merge** — same normalised phone, or same name + city.
   Merge into first moves deals, tasks, tickets and timeline to the kept
   customer, keeps opt-in if either had it, keeps the higher lifetime value,
   combines tags, and logs the merge on the timeline.
3. **Import wizard** — Sources page: paste CSV (header row optional, quoted
   commas supported) → Preview import shows Rows ready / Duplicates skipped /
   Invalid rows skipped with the first rows → Confirm import. Nothing is
   imported until you confirm. Imported customers start with no opt-in.
4. **Activity reminders** — Dashboard + Tasks list overdue / today / next
   7 days; Snooze 1 day on any open task; optional browser reminders
   (honest note: they work while the app is open on this device).
5. **Weighted deal forecast** — stage probability (New 10% … Negotiation 75%,
   Won 100%, Lost 0%), Expected close date on new deals, weighted value per
   deal, Closing this month, Overdue close date badge, Forecast by stage in
   Reports + forecast CSV export.
6. **Global search** on Dashboard across customers, deals, tasks, tickets.
7. **Price badges** — Included in plan / Free / Premium / Credits /
   Coming Soon shown in the workspace and Guide. Prices stay owner-adjustable.
8. **Guide** — new CMS v9 section explaining scoring, merge, import wizard,
   reminders and forecast.

9. **Cart invoice bug fixed** — the hub script tag had been injected inside
   the invoice HTML string, breaking that script block in the browser and
   leaving cart.html without a proper hub/lock script. Invoice string cleaned,
   hub script restored before `</body>`.

## Language
15 languages, missing 0: LM_LANG 580 keys × 15 (50 new v9 strings translated
in all 14 other languages), phrase dictionaries 4,126 phrases × 14, missing 0
against the union, empty 0.

## Micro check (all verified by script + runtime smoke test)
- JS syntax: every .js file + every inline script passes `node --check`.
- Duplicate static IDs: 0. Broken local links: 0. Dead/undefined handlers: 0.
- Owner-panel reference in this public software: 0 (no such page/link/text).
- Sidebar: identical 29-link set and order on all 29 inner pages.
- XSS: user text escaped on render (smoke-tested with a script-tag name).
- Double-submit: guard on 37 pages, now also covering CMS workspace buttons
  (add/merge/import/confirm/snooze/recalculate etc.) — one tap = one action.
- Security headers in vercel.json: CSP, nosniff, Referrer-Policy,
  X-Frame-Options, HSTS, Permissions-Policy. `rel="noopener"` on _blank links.
- No secrets or service keys in the package. Spelling suspects: 0.
- Service worker cache `cms-v9`, manifest icons `?v=v9`, cache-bust `cms9`.
- Runtime smoke test: 28/28 checks pass (scoring, duplicate detect/merge,
  import preview/confirm incl. quoted commas + duplicate + invalid rows,
  snooze, forecast render, duplicate-phone block, XSS escape).

## SQL
`cms-v9.sql` is included (complete file: earlier schema + v9 additions).
Idempotent and additive only: stage/deal probability, score reasons +
last activity + phone digits, task remind/snooze, import preview counts,
new `cms_merge_log` audit table (23 cms_* tables total), value guards,
forecast/reminder indexes. RLS own-business on every table, anon revoked.
Run it once in Supabase SQL Editor; safe to re-run.

## Still honestly Coming Soon (connection phase, never faked)
Live WhatsApp/Email/SMS sending, server-side 24/7 automation runner, public
form links, contact extractor, payments/wallet deduction, monthly-report
email sending, cloud/team sync of the browser workspace. Opt-in only, full
calculation + approval before any send or spend. Bulk DM is never supported.

## Your steps
1. Upload the flat zip contents to the GitHub repo `cms` (replace all files).
2. Vercel deploy (automatic on upload, or Redeploy).
3. Run `cms-v9.sql` once in Supabase SQL Editor (safe to re-run).
4. Test: Dashboard (Hot leads, Weighted forecast, Global search) → Customers
   (Recalculate scores, Duplicate customers) → Sources (paste CSV → Preview
   import → Confirm import) → Deals (Expected close + Probability) → Tasks
   (reminders + Snooze 1 day) → Reports (Forecast by stage) → switch language
   (Urdu/Arabic) and check the new headings change.
5. Say "done" — the live `/sw.js` will be checked for `cms-v9`.
