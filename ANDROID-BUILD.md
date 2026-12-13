# 🌊 Splash Match — Android Build & Play Store Guide

The entire game lives in `splash-match.html`. This project wraps it as a native
Android app with [Capacitor](https://capacitorjs.com), ready for Google Play.

---

## Project layout

```
splash-match.html        ← the whole game (single file)
package.json             ← Capacitor tooling + scripts
capacitor.config.json    ← appId com.splashmatch.game, portrait, https scheme
www/                     ← generated: the game copied here (don't edit)
scripts/sync-web.js      ← copies splash-match.html → www/index.html
scripts/make-icons.js    ← regenerates launcher icons + splash screens (zero deps)
scripts/make-feature-graphic.js ← regenerates the Play Store banner (zero deps)
android/                 ← native Android project (open in Android Studio)
store-assets/            ← Play Store 512px icon, 1024×500 feature graphic,
                           launcher previews, icon-preview.html
```

## Daily workflow

```bash
# edit the game in splash-match.html, then one of these:
npm run build:debug    # syncs, then builds a sideloadable debug APK (signed with the
                       # Android debug key) → android/app/build/outputs/apk/debug/app-debug.apk
npm run build:release  # syncs, then builds the signed Play bundle
                       # → android/app/build/outputs/bundle/release/app-release.aab

# or, to work inside Android Studio:
npm run sync           # copies game into www/ + android, regenerates config
npm run open:android   # opens Android Studio → press ▶ Run
```

Both build scripts (`scripts/build-android.js`) find the JDK and SDK themselves, so
there is no `JAVA_HOME` or `ANDROID_HOME` to paste. They also refuse to build when
the copied game does not match `www/index.html`, so the sync can never be forgotten.
Set `JAVA_HOME`, `ANDROID_HOME` or `SPLASH_TOOLS` to override the auto-detection.

`build:release` raises `versionCode` in `android/app/build.gradle` by one on every
run (Play rejects a repeat), and prints the new number. `versionName` is **not**
touched — raise it by hand when players should see a new version.

Or build an installable APK from the command line (needs JDK 17 + Android SDK):

```bash
cd android
./gradlew assembleDebug      # → android/app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # needs signing config (below)
```

> **Prereqs (one time).** Capacitor 8 compiles with **Java 21**, so JDK 17 will fail
> with *invalid source release: 21*. This machine is already set up — no Android
> Studio needed, the command-line SDK is enough:
>
> ```
> %LOCALAPPDATA%\SplashBuild\jdk-21.0.13.1+2          ← Temurin JDK 21
> %LOCALAPPDATA%\SplashBuild\android-sdk              ← platform 36, build-tools 36.0.0,
>                                                       platform-tools (sdkmanager)
> ```
>
> `android/local.properties` points at that SDK, so Gradle finds it without env vars.
> Set `JAVA_HOME` for each build (see below).

## Branding

- **App name:** Splash Match (`android/app/src/main/res/values/strings.xml`)
- **Package id:** `com.splashmatch.game` (set in `capacitor.config.json`)
- **Icons:** `npm run icons` regenerates all densities from pure code —
  velvet disc, gold hairline and the amethyst crystal cluster, matching the
  game's default *Velvet Crown* look. Edit `scripts/make-icons.js` to restyle.
- **Feature graphic:** `node scripts/make-feature-graphic.js` draws the
  1024×500 banner in the same velvet and crystal style
- **Splash screens:** generated into `drawable-port-*/splash.png` by the same script
- **Orientation:** portrait-locked in `AndroidManifest.xml`

## Play Store checklist (in order)

1. **Developer account** — [play.google.com/console](https://play.google.com/console) ($25 once)
2. **Privacy policy URL** (required) — put `store-assets/index.html` on GitHub Pages as the page
   (self-contained, no external files); the same text is kept in `store-assets/privacy-policy.md`.
   Replace the placeholder email in both before publishing.
3. **Keystore** — already made, do not lose it:
   - `android/splash-match.keystore` (alias `splashmatch`, 10,000 days, RSA 2048)
   - `android/keystore.properties` holds the store and key password

   Both are gitignored. **Copy both to a password manager or a safe drive now.**
   `android/app/build.gradle` already reads `keystore.properties`; if that file is
   missing the release build simply comes out unsigned. On a fresh machine:
   ```bash
   keytool -genkeypair -v -keystore android/splash-match.keystore -alias splashmatch \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
4. **Build the AAB** (Play requires AAB, not APK):
   ```bash
   npm run build:release
   # → android/app/build/outputs/bundle/release/app-release.aab
   ```
5. **Create the app** in Play Console: name *Splash Match*, category *Puzzle*,
   tagline, full description (draft below)
6. **Upload** the AAB → Production (or Internal testing first — recommended)
7. **Store listing assets:**
   - App icon: `store-assets/play-icon-512.png` ✓ (already generated)
   - Feature graphic 1024×500: `store-assets/feature-graphic-1024x500.png` ✓
     (regenerate anytime with `node scripts/make-feature-graphic.js`;
     `store-assets/feature-graphic-preview.html` shows it full-size in a browser)
   - 2–8 phone screenshots: `store-assets/screenshots/` ✓ (540×900, captured
     from the game on a fresh save: `01-board.png` gameplay, `02-menu.png`
     title, `03-map.png` level map, `04-kingdom.png` kingdom)
8. **Content rating questionnaire** (match-3, no user content → Everyone)
9. **Data safety form:** this build collects *no* data (all storage is on-device).
   Answer accordingly — "No data collected/shared".
10. **Pricing:** Free. Set up **Google Play Billing** before enabling real IAPs
    (the shop's `$0.99/$4.99` buttons are placeholders wired for simulation).

## Monetization: what is in the game today

All of it is **simulated**. The game earns nothing yet.

**Ad placements that already exist** (each calls `simulateAd()`, a fake 2-second
wait that then pays out):

| Where | Button | Reward |
| --- | --- | --- |
| Out of hearts | `📺 Watch ad → +1 ❤️` on the overlay | 1 heart |
| Shop | `Watch ad` on Refill hearts | 1 heart |
| Shop | `Watch ad` on +100 coins | `REWARDS.ad.coins` |
| Level lost | `📺 Free → +5 moves` rescue | 5 moves |

**Purchase placeholders** in the shop: Coin chest `$0.99` (`iapCoins1`) and
Coin vault `$4.99` (`iapCoins2`). They only add coins and print
"simulated purchase". Gems and coins are earned in game; nothing is bought.

## Steps to real ads (AdMob)

1. Create a **Google AdMob** account (admob.google.com) and add the app
   *Splash Match*, platform Android, package `com.splashmatch.game`.
2. AdMob gives you an **App ID** (`ca-app-pub-…~…`) and, per ad type, an
   **ad unit ID** (`ca-app-pub-…/…`). Make three units: one rewarded
   (hearts/coins/moves), one interstitial (between levels, optional) and
   one banner (optional).
3. Put the App ID in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
              android:value="ca-app-pub-…~…"/>   <!-- real ID -->
   ```
   and add `<uses-permission android:name="com.google.android.gms.permission.AD_ID"/>`.
4. `npm install @capacitor-community/admob`, then `npx cap sync android`.
   `scripts/sync-web.js` only copies the game, so the plugin is added by hand once.
5. In `splash-match.html`, make `simulateAd()` call the plugin's
   `AdMob.showRewardVideoAd()` and pay out only in the reward callback. Keep
   `simulateAd()` for the browser build: check for `window.Capacitor` and fall
   back. One function, one place to change.
6. Add a **consent screen** (Google UMP / `requestConsentInfo`). EU and UK users
   need it before any ad shows.
7. Test with AdMob **test ad unit IDs** first. Never tap your own live ads.
8. In Play Console fill **Ads → contains ads = Yes**, and in the **Data safety**
   form declare *Device or other IDs (advertising ID)* collected and shared for
   advertising. The old "no data collected" answer becomes wrong once AdMob is in.

## Steps to real purchases (Google Play Billing)

1. Upload the AAB to **Internal testing** first. Billing products cannot be made
   before the app exists in the console.
2. Play Console → **Monetize → Products → In-app products**. Create the products
   with the same IDs the game will request, for example
   `coins_chest` ($0.99) and `coins_vault` ($4.99). Set each to **Active**.
3. `npm install @capacitor-community/in-app-purchases` (or RevenueCat if you
   want one dashboard for the numbers), then `npx cap sync android`.
4. Wire the two shop buttons to `purchase({ productId })`. Give the coins only
   after the purchase is **acknowledged**, and call `consume()` so the same
   product can be bought again.
5. Add the licence testers (Play Console → Setup → Licence testing) and buy with
   a test account. Test purchases are free.
6. Optional but safer: verify the purchase token on a small server so a hacked
   client cannot grant free coins. Small games can start without it.

## Before you upload: still to do

- [ ] Decide the launch plan: **free with no ads** (hide the "Watch ad" buttons
      until AdMob is ready) or **wait for AdMob + Billing** and launch with both.
- [ ] Replace the shop text "placeholder for Play Billing" and "Ads are
      simulated placeholders" once the real SDKs are in.
- [ ] Privacy policy must mention AdMob and the advertising ID once ads are live.
- [ ] Heart regen is 15 min. Most match-3 games use 20–30 min; 15 min is generous
      and gives fewer paid refills. Change it in `REWARDS` if you want more revenue.

## Store listing draft

**Title:** Splash Match: Crystal Kingdom
**Short description:** Match crystal jewels and rebuild five royal kingdoms.
**Full description:**
Splash Match is a calm, rich match-3 set in a fairy-tale kingdom. Swap glossy
crystal jewels — a pearl moon, a rose, a butterfly, a leaf, a crystal cluster,
a star, a gold key, a lantern and a dewdrop — and watch the light move.
- 👑 Rebuild five royal kingdoms, one castle task at a time
- 🗓️ Daily gifts, piggy bank, star chests and a reward pass
- 🧱 Blockers that change the board: ice cages, crates, chains, statues,
  stone, grass, wire and balloons
- ⚡ Specials: wave, bomb charm and pearl, plus combos that clear the board
- 🔨 Boosters and extra-move rescues when a level is close

Plays offline. One calm puzzle at a time.

---

*Generated by Codebuff. Game code: single-file, dependency-free, save persists on device.*
