# InsureFlow Android demo

This is a Capacitor 8 bundled web build (no remote WebView URL). Android requests the existing HTTPS backend; no database or SMTP credentials enter the app. Android OAuth uses Chrome Custom Tabs, Supabase PKCE and an exact app callback; do not add wildcard redirects. The email/password login works natively; signup and password recovery open the hosted site in the system browser, then users return to the app and sign in. No public store publication or release signing is included. Use fictional insurance records only.

## Set up

1. From the frontend directory, install `@capacitor/core@8 @capacitor/android@8 @capacitor/app@8 @capacitor/browser@8` and dev dependencies `@capacitor/cli@8 @capacitor/assets` with pnpm. Build and run backend tests before deployment. Commit web/backend changes and the lockfile; the hosted API must be updated first.
2. In Supabase Authentication > URL Configuration add exactly `com.insureflow.demo://auth/callback` to allowed redirect URLs. Keep existing URLs, Google Cloud's existing Supabase callback and SMTP settings. Do not disclose private keys.
3. Install Android Studio (2025.2.1 or newer) and Android SDK Platform 36; Android SDK Build-Tools and Platform-Tools. Open Android Studio once to complete setup. Its bundled JDK is sufficient. No paid store account is necessary for local testing.
4. From frontend run `pnpm exec cap add android` once, then `node ../scripts/prepare-android.mjs`, `pnpm exec capacitor-assets generate --android --iconBackgroundColor "#006b49" --splashBackgroundColor "#f5f7fa" --splashBackgroundColorDark "#0b1018"`, `pnpm exec cap sync android`, and `pnpm exec cap open android`. If Android already exists skip add. The preparation script sets the exact intent filter and disables Android backup for the demo session storage; it copies the existing app icon as an asset source.
5. In Android Studio select Build > Generate App Bundles or APKs > Generate APKs (debug), or use the Gradle wrapper `./gradlew assembleDebug` with the configured SDK/JDK. Windows file: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`. Debug APK for your own device only. Do not distribute it as a production build. Use the Android Studio emulator/device test. A signed release would be a separate task.
6. Check light/dark system bars, gesture/3-button navigation, login with email, Google callback on warm and cold launch, signup/recovery via web, logout, two test accounts and their independent data, offline error behavior. If Google OAuth fails, inspect allowed redirect and manifest; do not disable verification or use embedded Google login. Browser/PWA system bar control differs by OS. APK is not yet built or device-tested in the packaging environment.

## Future work

Verified HTTPS Android App Links, hardened session storage, native email verification/recovery, production signing and review, and iOS native builds (Mac/Xcode). Existing PWA remains available on iOS. Never commit private signing keys, local SDK paths, or environment files.
