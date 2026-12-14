# CMS v14 — Honesty Cleanup (14 Dec 2026)

Base: `finalize-cms-v13.zip` (76 flat files) → `finalize-cms-v14.zip`
(76 flat files, same filenames). Wording only — no new features, no new
SQL, data keys unchanged. Guide heading updated from stale "CMS v10" to
CMS v14; forbidden positioning word removed from services.html
(neutral wording; price is the owner's decision). Cache bumped to
cms-v14, cache-busters updated. Upload finalize-cms-v14.zip flat to repo
`cms`, say done, verify /sw.js shows cms-v14. Not live until uploaded.

---
# CMS v13 — Huge Icons Fix (14 Dec 2026)

Root cause: support.js icon runtime created inline SVG icons with no
width/height and no CSS sizing for .rail-ic/.btn-ic/.h-ic/.stat-ic, so each
icon expanded to fill its sidebar link/button (giant sidebar + search icons).
Fix: explicit 20x20 SVG size, static icon CSS in every page head (sidebar
22px, button 18px, heading chip 36px, stat 24px, empty 36px, language 18px),
same CSS injected by support.js as fallback, rail tooltip styled, duplicate
Dashboard nav icon removed. Cache bumped to cms-v13. No new SQL, data key
unchanged. Upload finalize-cms-v13.zip flat to repo `cms`, say done, verify
/sw.js shows cms-v13.

---
# CMS v12 — Deep Micro Audit + Fix Report (14 Dec 2026)

Base: `finalize-cms-v11.zip` (76 flat files; live was cms-v9, v10/v11 not
uploaded) → `finalize-cms-v12.zip` (76 flat files, same filenames).
Local data key `cms4_db` unchanged — no customer data loss on upgrade.
Full report: `cms-v12-micro-audit-2026-12-14.md` (delivered with the zip).

## Top fixes
1. Trial-reset loophole closed: repeat checkout no longer restarts the
   14-day trial (expiry is anchored to the first trial start; a used trial
   saves the order as expired until payment is connected).
2. Google sign-in redirect: manifest id is now the unique absolute CMS URL,
   stale/wrong saved Hub app addresses are deleted, CMS branleashUrl no
   longer points at SCMS. Supabase step still needed: add
   `https://cms-sigma-indol.vercel.app/**` to Redirect URLs (Site URL unchanged).
3. Team: seat limit (1 + paid seats / trial 3) and the $5 Extra Team Seat
   add-on removed — unlimited team users on every plan. Fixed a crash
   (undefined `tier`) that broke the team list.
4. Identity: Home/Services/Subscription/Guide/Approvals no longer sell SCMS
   campaigns inside CMS; CMS features only, sending = SCMS. Identity banner
   translated in all 14 dictionary languages.
5. Opt-in discipline: Add Customer opt-in asks permission confirmation,
   consented-without-opt-in blocked, sample uploaded customer no longer
   opted in, Inbox reply blocked without opt-in or outside the 24h window.
6. Approval safety: final Approvals decision re-checks the calculation and
   the current opted-in count; stale approvals are blocked.
7. Import: headerless first row no longer eaten, email column kept,
   5,000-row truncation shown, Sources shell import now previews with
   duplicate/invalid counts and confirms before importing.
8. Score reasons now include Base score (reasons add up); scores refresh on
   every render; forecast table/export exclude Won/Lost; snooze 7 days;
   delete confirmations; corrupt local data backed up before reseed.

## Verified
- JS syntax: 22 JS files + 214 inline scripts, 0 fail.
- Duplicate IDs 0, broken internal links 0, dead handlers 0, button types
  and input labels/aria-labels complete, manifest + service worker on all
  38 pages, cache `cms-v12`.
- Runtime smoke test 17/17 (opt-in, duplicate, import preview/confirm,
  calculation-before-approval, stale approval, snooze, XSS escape).
- Dictionaries: 4,158 phrases × 14 languages, equal counts.
- No admin/owner-panel reference, no forbidden positioning words, no secrets.

## SQL
No new SQL in v12. `cms-v10.sql` is included unchanged in schema — run once
only if never run; safe to re-run. `branleash-link-subscription-v1.sql`
once for the subscription lock if not already run.

## Still honestly Coming Soon
Live WhatsApp/Email/SMS sending, server 24/7 automation, public form links,
payments/wallet deduction, cloud/team sync of the browser workspace.
Subscription lock is client-side, fail-open until the link SQL is run.

## Your steps
1. Supabase → Authentication → URL Configuration → Redirect URLs: add
   `https://cms-sigma-indol.vercel.app/**` (do not change Site URL).
2. Upload the flat zip contents to GitHub repo `cms` (replace all files).
3. Vercel deploy (automatic, or Redeploy).
4. Test: Google sign-in returns to CMS → Hub → Customers → Segments →
   Sources import → Team → language switch.
5. Say "done" — live `/sw.js` will be checked for `cms-v12`.
