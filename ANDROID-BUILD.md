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
9. **Data safety form:** progress stays on the device, but ads collect the
   advertising ID. Answer: *Device or other IDs — collected and shared, for
   advertising*.
10. **Pricing:** Free, with ads and in-app purchases (see the monetization
    section below). Tick **Ads → contains ads**.

## Monetization: how it works now

Ads and purchases are wired to Google. They run on Google's **test ids**, so they
work end to end but earn **nothing** until you paste your own ids.

**Ad placements** (each calls `showRewardAd()`, which shows a real AdMob rewarded
video in the Android app and a fake 2-second wait in the browser):

| Where | Button | Reward |
| --- | --- | --- |
| Out of hearts | `📺 Watch ad → +1 ❤️` on the overlay | 1 heart |
| Shop | `Watch ad` on Refill hearts | 1 heart |
| Shop | `Watch ad` on +100 coins | `REWARDS.ad.coins` |
| Level lost | `📺 Free → +5 moves` rescue | 5 moves |

The coins are paid only in the AdMob `onRewarded` callback, once per ad.

**Purchases**: Google Play Billing through a small native plugin,
`android/app/src/main/java/com/splashmatch/game/PlayBillingPlugin.java`. Two
products, both consumable:

| Product id | Shop row | Coins | Price |
| --- | --- | --- | --- |
| `coins_chest` | Coin chest | `REWARDS.iap.chestCoins` (400) | $0.99 |
| `coin_vault` | Coin vault | `REWARDS.iap.vaultCoins` (1600) | $4.99 |

Coins are added only after Google Play returns a purchase, then the purchase is
consumed so it can be bought again. Anything bought but not delivered (app closed
mid-purchase) is re-granted by `restorePurchases()` when the app opens, and by the
"Restore purchases" link in the shop.

In a browser (no Capacitor) both paths fall back to the old pretend behaviour, so
the web build still works for screenshots and testing.

## Before you earn: what you must supply

1. **Your AdMob App ID.** admob.google.com → add app `com.splashmatch.game` → copy
   `ca-app-pub-…~…` into `android/app/src/main/AndroidManifest.xml`
   (`com.google.android.gms.ads.APPLICATION_ID`).
2. **Your rewarded ad unit.** AdMob → Ad units → create a *Rewarded* unit → paste
   `ca-app-pub-…/…` into `ADS.rewardedAdUnit` near the top of `splash-match.html`,
   then set `ADS.testing: false`.
3. **The two products.** Play Console → Monetize → Products → In-app products →
   create `coins_chest` at $0.99 and `coin_vault` at $4.99, both Active. Ids must
   match the shop exactly.
4. **Test with a licence tester account** (Play Console → Setup → Licence testing).
   Test purchases cost nothing. Never tap your own live ads.
5. **Declare it in Play Console**: Ads = "contains ads", and in Data safety say the
   advertising ID is collected and shared for advertising.

## Before you upload: still to do

- [ ] Replace the placeholder email in `store-assets/privacy-policy.md` and
      `store-assets/index.html`, host that page, and use its URL in Play Console.
- [ ] Retake `store-assets/screenshots/02-menu.png` (it shows the old legend text).
- [ ] Heart regen is 15 min. Most match-3 games use 20–30 min; 15 min gives fewer
      paid refills. Change it in `REWARDS` if you want more revenue.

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
