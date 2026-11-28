# InsureFlow PWA

A free installable web app, not a native APK/IPA. Existing cloud API, Supabase authentication, database, locale and theme are unchanged. Use fictional insurance data only.

## Build and deploy

- Run `npm.cmd test` in backend and `pnpm.cmd run build` in frontend.
- To test the production service worker locally, keep backend running and use `pnpm.cmd run preview` (port 4173). Add `http://localhost:4173/` to Supabase redirect URLs only if testing authentication on preview. Regular Vite dev mode deliberately does not register the worker.
- Commit the reviewed changes and push to main. Render serves the manifest and service worker over HTTPS. Check `/manifest.webmanifest` returns JSON with `application/manifest+json`; `/sw.js` returns JavaScript.
- Android Chrome: open the live URL, menu > Add to Home screen / Install app. iPhone Safari: Share > Add to Home Screen; enable Open as Web App if offered. Labels vary by OS version. Use regular browser mode, not private browsing.

## Acceptance checks

1. Install and open the app from the home screen. Confirm standalone display and icon.
2. Sign in using Google or an existing verified email/password. Test sign-out and a second account with fictional records. Google redirects and session handoff on iOS/Android must be tested on actual devices; if the login opens in the browser rather than returning to the installed app, use browser access until this is resolved.
3. Turn off connectivity and reopen the app. A network error/offline screen is expected; no offline business actions or local account-data cache is implemented.
4. Restore connectivity, reopen, check dashboard and legal pages. Confirm account isolation, light/dark and AZ/EN/RU.
5. Inspect DevTools Application > Manifest and Service Workers. No Cache Storage entries should be created by this worker. No API request is intercepted.

The worker uses network-only navigation and a generic offline fallback; it does not cache pages, assets, auth responses, or API data. Existing browser session storage is unchanged. Render free cold starts and provider limitations remain. Native Android/iOS packages need a separate auth/deep-link and release strategy; not included here.
