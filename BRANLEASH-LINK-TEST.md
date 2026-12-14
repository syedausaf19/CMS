# CMS v14 — Branleash Link
- One account: same Supabase login + same business in SCMS, SCCMS, GADMS, BMS, CMS.
- Every page: floating Branleash Hub switcher. hub.html: app cards, data-flow map, send handoff, inbox, approve/done, locked cards show Subscribe; Branleash AI included, no separate subscription.
- SQL once: branleash-link-v1.sql (branleash_handoffs, RLS own-business, anon revoked).
- Honest: sign in once per app first time (browser security, no token in URL). BMS/CMS links live after their Vercel deploy; stale/wrong saved app addresses are ignored automatically.
- Upload flat to GitHub repo `cms` -> Commit -> Vercel deploy -> say done for backend verify (sw.js cms-v14).

- Google sign-in redirect: Supabase Authentication -> URL Configuration -> Redirect URLs must include https://cms-sigma-indol.vercel.app/** (do not change Site URL), otherwise Google login falls back to SCMS.
