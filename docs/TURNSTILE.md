# InsureFlow Turnstile V1

This adds a real Cloudflare Turnstile widget to the active Supabase email authentication form (sign in, sign up, recovery email request and confirmation resend). Supabase performs server-side CAPTCHA verification. No secret is added to the app. No database migrations or additional npm dependencies. Google OAuth and authenticated password updates remain unchanged. CAPTCHA does not protect all workspace API routes.

## Install before enforcing CAPTCHA

Run `node PATH/apply-update.mjs --dry-run` then `node PATH/apply-update.mjs` from the repository root. Stop dev servers first. Run backend `npm.cmd test` and frontend `pnpm.cmd run build`. Commit only reviewed source files; never commit .env or keys.

Use a separate test Supabase project if available, and an eligible Cloudflare account / authorized administrator. In Cloudflare Turnstile, create a Managed widget, allow the exact hostnames of the test app (localhost for local testing) and production app (insureflow-demo.onrender.com). Do not use dummy keys for live protection. Copy the public Site Key into backend/.env as `TURNSTILE_SITE_KEY=...` and into the Render service Environment with the same name. Leave AUTH_MODE and Supabase database credentials unchanged. For different projects use matching site keys and secrets. Restart backend locally or redeploy Render. No VITE_ build variable is needed. The widget uses the existing public `/api/auth/config` endpoint.

Before enforcing on shared/live Supabase, verify the updated frontend is deployed wherever email authentication is used, widget displays successfully, and a fresh token is obtained. Coordinate enabling server enforcement with deploy: old clients will otherwise fail. In Supabase Dashboard > Authentication > Bot and Abuse Protection (settings may move), enable CAPTCHA protection, select Turnstile and paste the matching **Secret Key** there only. Never paste it in chat, .env.example, frontend or GitHub. Save. Reload auth pages. If dev and live use the same Supabase project, CAPTCHA affects both immediately. Prefer staged test project and a controlled deployment window.

## Required live verification

- Sign in with valid and invalid credentials; on retry a fresh challenge is required.
- Register with a fictional test account; confirm email and test resend after cooldown.
- Request password recovery, follow email link, change password. Authenticated password update itself is unchanged.
- Expired challenge, blocked script/network failure and manual retry: no email auth request without current token when configured.
- Confirm Supabase rejects a missing, expired or reused token using authorized test environment / provider logs, not just disabled UI. Never publish tokens.
- Google OAuth, logout and account isolation still work. Mobile 320px and larger, dark/light, keyboard navigation, all locales. The widget uses the browser language for Azerbaijani; surrounding status is localized.
- Update published privacy notice to disclose Cloudflare Turnstile as appropriate before public deployment. Cloudflare privacy link is displayed with the challenge.

If there is an activation issue, use an authorized admin to coordinate rollback of Supabase CAPTCHA enforcement and the site-key configuration; do not disable existing email confirmation or other safeguards. A missing site key keeps pre-existing behavior only when provider enforcement is not enabled. Server enforcement is the source of truth. Do not claim production protection until verified.

Official references: https://supabase.com/docs/guides/auth/auth-captcha and https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/
