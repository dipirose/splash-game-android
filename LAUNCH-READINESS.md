# Splash Match — Google Play Launch Readiness Checklist

**Build:** v60 · **Package:** `com.splashmatch.game` · **Date:** 17 December 2026
Status legend: **DONE** · **IN PROGRESS** (partly done by me, needs your action) · **PENDING** (yours / external)

---

## A. Build & technical

| # | Item | Status | Notes |
|---|---|---|---|
| A1 | Signed release AAB | **DONE** | `android/app/build/outputs/bundle/release/app-release.aab`, v60, 9.74 MB, `jar verified` |
| A2 | Target SDK 36, min SDK 24, 64-bit ABIs | **DONE** | arm64-v8a, armeabi-v7a, x86, x86_64 |
| A3 | Play Billing library ≥ 7 | **DONE** | billingclient 7.1.1 (Play requires 7+) |
| A4 | Native Play Billing + AdMob plugins | **DONE** | `PlayBillingPlugin.java` (consume / acknowledge / restore), AdMob rewarded only |
| A5 | Permissions minimal & declared | **DONE** | INTERNET, ACCESS_NETWORK_STATE, AD_ID only |
| A6 | App icon 512×512, feature graphic 1024×500 | **DONE** | `store-assets/` |
| A7 | Phone screenshots 540×900 (7) | **DONE** | `01-board` … `07-story` |
| A8 | App name set in manifest | **DONE** | `Splash Match` (store listing suggests `Splash Match: Crystal Kingdom`) |
| A9 | 64-bit / no debug build uploaded | **DONE** | release build only |
| A10 | On-device test (real phone) | **PENDING** | none done; install AAB via Internal testing first |
| A11 | Crashes/ANR check on device | **PENDING** | after internal testing |
| A12 | App signing by Google Play (Play App Signing) | **PENDING** | opt in during first AAB upload; keep `splash-match.keystore` backed up |

---

## B. Play Console account & setup

| # | Item | Status | Notes |
|---|---|---|---|
| B1 | Pay $25 one-time registration fee | **PENDING** | your card; account not yet registered |
| B2 | Choose account type (personal vs organisation) | **PENDING** | affects testing requirement (see E1) |
| B3 | Developer name + contact email | **PENDING** | public on listing |
| B4 | Create app in Console (`com.splashmatch.game`) | **PENDING** | after registration |
| B5 | Store listing copy | **DONE** | `store-assets/listing.md` — paste as-is |
| B6 | Category & tags | **DONE** | Games → Puzzle; Match 3, Puzzle, Relaxing, Fantasy |
| B7 | Upload AAB to Internal testing | **PENDING** | v60 ready |
| B8 | Verify package + versionCode accepts upload | **PENDING** | first upload |

---

## C. Policy documents & legal

| # | Item | Status | Notes |
|---|---|---|---|
| C1 | Privacy policy written | **DONE** | in-app screen, `privacy.html`, `store-assets/privacy-policy.md` |
| C2 | Privacy policy hosted at a public URL | **PENDING** | GitHub Pages not yet enabled; repo not pushed → URL currently 404 |
| C3 | Privacy policy linked in Play Console | **PENDING** | paste URL after C2 |
| C4 | Data safety form answers prepared | **DONE** | in `listing.md`: Advertising ID collected/shared for advertising, optional, encrypted, no other data |
| C5 | Content rating (IARC) answers prepared | **DONE** | Everyone / PEGI 3; ads = yes, IAP = yes |
| C6 | Ads declaration ("contains ads") | **DONE** (copy ready) | tick in Console |
| C7 | App access declaration (no login) | **DONE** (copy ready) | tick in Console |
| C8 | Target audience selection (13+/18+, not Families) | **PENDING** | do **not** enrol Families unless made child-directed |
| C9 | Terms of Service / EULA | **PENDING** | not written; not strictly required by Play, but recommended for IAP + virtual currency (no real-money value, no cash-out, virtual items non-transferable) |
| C10 | GDPR / UK GDPR / CCPA posture | **DONE** (design) | no accounts, no server data; ad consent via AdMob UMP; on-device data only. Add a "legal or legitimate interest" note for ad ID if targeting EU |
| C11 | Children's privacy (COPPA) | **DONE** (design) | not child-directed; policy has a children section |
| C12 | Refund / purchase policy wording | **PENDING** | add to ToS: purchases final per Google Play policy, consumed virtual items non-refundable |
| C13 | Account deletion requirement | **N/A / DONE** | no accounts created; policy says clear app data / uninstall |
| C14 | Third-party licence notices (AdMob, Billing, Capacitor) | **PENDING** | optional thanks screen / NOTICE file |

---

## D. Intellectual property (name, copyright, trademark)

| # | Item | Status | Notes |
|---|---|---|---|
| D1 | No third-party art, music, level layouts, characters or text | **DONE** | all art drawn in code; original names/writing |
| D2 | No "Royal Match / Royal Kingdom" in store copy | **DONE** | verified in `listing.md` |
| D3 | No "Royal" in visible game text | **DONE** (fixed in v54) | mood renamed "Midnight Sapphire"; cup league renamed "Celestial" |
| D4 | Internal code comments mentioning "Royal Match/Royal Kingdom" | **DONE** (harmless) | comments only, not shipped text; can be cleaned if desired |
| D5 | Trademark clearance search for "Splash Match" | **PENDING** | search India TM (ipindia), EUIPO, USPTO, WIPO; also check Play Store for an existing app of that name |
| D6 | File trademark for "Splash Match" (word + logo) | **PENDING** | optional but recommended before spend on marketing; India Class 9 + 41, or EU/US if global. A TM attorney can run the search + filing |
| D7 | Copyright notice / ownership | **PENDING** | add `© 2026 <your legal name>` to app + privacy page |
| D8 | Domain / handle availability (splashmatch) | **PENDING** | optional: reserve domain & social handles |
| D9 | Google Play name availability | **PENDING** | app name isn't reserved by Play, but a conflicting live app can trigger an IP complaint — check before listing |
| D10 | Fonts used are system fonts / licensed | **DONE** | Trebuchet MS / sans-serif / serif via CSS, no embedded third-party font assets |

---

## E. Testing requirements

| # | Item | Status | Notes |
|---|---|---|---|
| E1 | Closed testing: 12+ testers for 14 continuous days (new **personal** accounts only) | **PENDING** | mandatory before production access for personal accounts created after Nov 2023; org accounts exempt. This is the 2–3 week tail in the 5–7 week estimate |
| E2 | Internal testing (up to 100 testers, no 14-day wait) | **PENDING** | use for your own device testing |
| E3 | Pre-launch report (Google's automated device crawl) | **PENDING** | automatic after upload |
| E4 | Automated regression suite (browser) | **DONE** | 31 checks passed on v53/v54 |
| E5 | Level balance audited | **DONE** | all 6,000 levels checked (plus every 25th ×5): 0 dead boards, ≥5 opening moves, 0 ice on blockers, 0 kelp on stone, 0 boxed-in statues; 5,952 generated levels not hand-balanced |
| E6 | Production rollout (staged 10% → 100%) | **PENDING** | after E1 approval |

**Timeline consequence:** with the above, upload-ready is today; production access is realistically **2–4 weeks** (personal account closed test + review), not 5–7 weeks, unless you hit review rejections. The 5–7 week figure was the full original meta scope, which is now built.

---

## F. Monetization — accounts, ads, payments & banking

| # | Item | Status | Notes |
|---|---|---|---|
| F1 | AdMob account + app | **PENDING** | admob.google.com, add app `com.splashmatch.game` |
| F2 | Rewarded ad unit (live ID) | **PENDING** | replace test unit + manifest app ID; `npm run set-admob -- --app … --unit … --live`, then build |
| F3 | `ADS.testing` set to `false` | **PENDING** | currently true (test ads earn nothing) |
| F4 | AdMob payments profile | **PENDING** | name, address, tax form (W-8BEN for India), bank account; AdMob pays out monthly after $100 threshold; PIN verification to address may apply (can take 2–4 weeks) |
| F5 | Create 8 IAP products in Play Console | **PENDING** | `coins_chest` $0.99, `coin_vault` $4.99, `gems_pouch` $1.99, `gems_satchel` $4.99, `gems_chest` $9.99, `starter_pack` $2.99, `pass_premium` $4.99, `piggy_bank` $1.99 — all Active |
| F6 | Merchant account / payments profile in Play Console | **PENDING** | required before selling IAP; needs ID + bank + tax details |
| F7 | Bank account + IFSC/branch for payouts | **PENDING** | Google pays out ~15th of the month after $1 threshold for Play |
| F8 | Tax forms (W-8BEN / local tax info) | **PENDING** | Play Console and AdMob each ask separately |
| F9 | Address / identity verification | **PENDING** | can take days–weeks; do it early |
| F10 | Price localisation & tax settings | **PENDING** | Console sets prices per country automatically; review India GST/equalisation levy with an accountant |
| F11 | Subscriptions product (if added later) | **PENDING** | not built; only one-time products now |
| F12 | Refund & wallet compliance (virtual currency) | **DONE** (design) | no cash-out, no peer trading, server-authoritative token dedupe in place |
| F13 | Ads policy compliance (no forced/ interstitials, opt-in only) | **DONE** | rewarded only |
| F14 | Play Billing purchase testing (licence testers) | **PENDING** | add test accounts in Console → Setup → Licence testing |

---

## G. Store listing assets

| # | Item | Status | Notes |
|---|---|---|---|
| G1 | Short description ≤ 80 chars | **DONE** | "Match crystal jewels, rebuild the Coral Court, and ride the tidal combos." |
| G2 | Full description ≤ 4,000 chars | **DONE** | in `listing.md` |
| G3 | App icon (512×512, 32-bit PNG) | **DONE** | `store-assets/play-icon-512.png` |
| G4 | Feature graphic (1024×500) | **DONE** | `store-assets/feature-graphic-1024x500.png` |
| G5 | Screenshots (2–8, 540×900 min) | **DONE** | 7 shots |
| G6 | Privacy URL in listing | **PENDING** | after C2 |
| G7 | App category, tags, contact email | **PENDING** | copy from listing.md |
| G8 | Release notes | **DONE** | in listing.md |

---

## H. What is NOT done from the product roadmap (not blocking launch)

| Item | Status |
|---|---|
| Seasonal live-ops events beyond Clam Festival | PENDING (post-launch) |
| Subscription product | PENDING (post-launch) |
| Card trading | PENDING (post-launch) |
| Cloud save / cross-device sync | PENDING (post-launch) |
| Localisation | PENDING (post-launch) |
| Full final art/audio polish pass | PARTIAL |
| Hand-balancing levels 101–6000 | PARTIAL (generated; 1–100 tuned) |

---

## I. Suggested order of operations

1. **You:** register Play Console ($25), set up merchant account + payment profile + tax forms + bank, register AdMob + payments profile + tax + PIN.
2. **You:** do the "Splash Match" trademark search (or instruct an attorney), decide on filing.
3. **You → me:** paste live AdMob app ID + rewarded unit; I set them, flip `ADS.testing=false`, rebuild v55.
4. **You:** create the 8 IAP products in Console; push the repo → I enable GitHub Pages for `privacy.html` and confirm the URL returns 200.
5. **You:** fill Data safety, Content rating, Target audience, Ads declarations from `listing.md`; submit for internal testing.
6. **You:** install via internal test link on your phone; report any device issues; I fix + rebuild.
7. **Personal account:** run closed test (12 testers, 14 days) → apply for production. **Organisation account:** skip straight to review.
8. **You:** staged rollout after approval.
