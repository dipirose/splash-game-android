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

0. **Preflight** — `npm run preflight` prints every launch gate with ✓ / ! / ✗:
   privacy URL reachable, AdMob ids not the Google test ones, AAB, keystore,
   assets, www sync and lint. Fix every ✗ before uploading.
1. **Developer account** — [play.google.com/console](https://play.google.com/console) ($25 once)
2. **Privacy policy URL** (required) — the policy is finished and shown in the app
   (Settings → Privacy policy). The same text is in `store-assets/index.html`,
   `store-assets/privacy-policy.md` and the root `privacy.html`.
   Hosting is automated: `.github/workflows/deploy-pages.yml` publishes
   `privacy.html` to GitHub Pages on every push to `master` (the first run also
   enables Pages). Just commit + push, then check
   `https://dipirose.github.io/splash-game-android/privacy.html`.
   Paste that URL into Play Console → Store presence → Main store listing →
   Privacy policy. If the workflow cannot enable Pages, turn it on once in
   **Settings → Pages → Deploy from a branch → master / (root)**.
3. **Keystore** — exists in this checkout, do not lose it:
   - `android/splash-match.keystore` (alias `splashmatch`, 10,000 days, RSA 2048)
   - `android/keystore.properties` holds the store and key password

   Both are gitignored. **Copy both to a password manager or a safe drive now.**
   This key was generated on 2026-12-14 for the first upload. If the app has
   *already* been uploaded to Play with a different key, do **not** use this one:
   restore the original (or reset the upload key in Play Console → Setup → App
   signing) and rebuild, or Play will reject the update.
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
`android/app/src/main/java/com/splashmatch/game/PlayBillingPlugin.java`. All
products are created in Play Console → Monetize → Products → In-app products:

| Product id | Shop row | Grant | Type | Price |
| --- | --- | --- | --- | --- |
| `coins_chest` | Coin chest | 400 coins | consumable | $0.99 |
| `coin_vault` | Coin vault | 1600 coins | consumable | $4.99 |
| `gems_pouch` | Gem pouch | 120 gems | consumable | $1.99 |
| `gems_satchel` | Gem satchel | 420 gems | consumable | $4.99 |
| `gems_chest` | Gem chest | 1000 gems | consumable | $9.99 |
| `starter_pack` | Starter bundle | 600 coins, 80 gems, 3+3 boosters, 2 packs, 100 potions | one-time | $2.99 |
| `pass_premium` | Splash Pass premium | premium track (gems + packs) | one-time | $4.99 |
| `piggy_bank` | Piggy bank crack | all saved piggy coins | consumable | $1.99 |

Consumables are granted once per purchase token and then consumed, so they can be
bought again. `starter_pack` and `pass_premium` are one-time unlocks: the game
guards them with `starterBought` / `pass.premium`, acknowledges them with Google
Play (never consumes them), and `restorePurchases()` recovers them after a
reinstall without paying twice.

In a browser (no Capacitor) both paths fall back to the old pretend behaviour, so
the web build still works for screenshots and testing.

## Before you earn: what you must supply

1. **Your AdMob App ID and rewarded ad unit.** admob.google.com → add app
   `com.splashmatch.game` and create a *Rewarded* ad unit. Then run one command
   instead of editing two files:
   ```bash
   npm run set-admob -- --app ca-app-pub-…~… --unit ca-app-pub-…/… --live
   npm run build:release
   ```
   `--live` also flips `ADS.testing` to false. Use `--dry-run` first to see the
   changes without writing.
2. **The eight products.** Play Console → Monetize → Products → In-app products →
   create `coins_chest` $0.99, `coin_vault` $4.99, `gems_pouch` $1.99,
   `gems_satchel` $4.99, `gems_chest` $9.99, `starter_pack` $2.99,
   `pass_premium` $4.99 and `piggy_bank` $1.99, all Active. Ids must match the
   shop exactly.
4. **Test with a licence tester account** (Play Console → Setup → Licence testing).
   Test purchases cost nothing. Never tap your own live ads.
5. **Declare it in Play Console**: Ads = "contains ads", and in Data safety say the
   advertising ID is collected and shared for advertising.

## Before you upload: still to do

- [ ] Enable GitHub Pages and paste the URL into Play Console (step 2 above).
- [ ] Add your developer contact email in Play Console → Setup (it is also the
      contact listed in the privacy policy).
- [ ] Replace the AdMob **test** App ID (`AndroidManifest.xml`) and rewarded ad
      unit (`ADS.rewardedAdUnit` in `splash-match.html`) with your own, then set
      `ADS.testing: false`. Until then ads show but earn nothing.
- [ ] Create the eight in-app products listed above in
      Play Console → Monetize → Products → In-app products.
- [x] Privacy policy finished (in-app + hosted page + markdown), contact and date set.
- [x] `store-assets/listing.md` — listing copy and every Play Console answer.
- [x] Screenshots retaken from the current build (`01-board` … `07-story`).
- [x] In-app Settings shows the full policy instead of a placeholder line.
- [ ] Heart regen is 15 min. Most match-3 games use 20–30 min; 15 min gives fewer
      paid refills. Change it in `REWARDS` if you want more revenue.

## Play Store readiness sheet

`store-assets/listing.md` contains the exact text to paste for the store listing,
the content-rating answers, and the Data safety table. Short version:

| Item | State |
| --- | --- |
| Signed AAB | `android/app/build/outputs/bundle/release/app-release.aab` (versionCode 61) |
| Icon / feature graphic / screenshots | `store-assets/` |
| Privacy policy (in-app + web page) | done — hosted on GitHub Pages (`/privacy.html`) |
| Terms of use | done — `terms.html`, hosted (`/terms.html`) and in-app Settings → Terms of use |
| Ads + IAP declarations | answered in `store-assets/listing.md` |
| Target SDK 36, min SDK 24 | compliant |
| Upload key | generated — back it up |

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


Design reference: `DESIGN-DOCUMENT.md` (full game design, economy, architecture and test coverage).
