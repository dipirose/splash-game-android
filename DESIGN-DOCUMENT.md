# Splash Match — Game Design Document

**Version:** 1.0 (build v61) · **Date:** 17 December 2026
**Platform:** Android (Capacitor 8 WebView), single HTML5 canvas build
**Package:** `com.splashmatch.game` · **Genre:** Match-3 puzzle with meta progression
**Theme:** Ocean crystal fairy tale — the Coral Court, the Tide Crystal and the Crystal Fairy

---

## 1. Vision

A calm, generous match-3 that feels like a premium fairy-tale jewel box: glossy, bright, sparkling crystal pieces on a deep-sea stage, wrapped around a story of rebuilding the **Coral Court** one hall at a time.

Structurally inspired by the modern match-3 meta (Royal Match / Royal Kingdom family): chapters, castle rebuilding, special-piece combos, card collection, weekly ladder, pass and daily rewards. **All content is original** — names, art, writing, icons, level layouts and economy are ours, drawn in code; no third-party assets, characters, text or branding.

Design pillars:
1. **Satisfying matches** — special pieces and pair-up combos that visibly clear large parts of the board.
2. **A readable fantasy** — story cards, a rebuilt court, a fairy who celebrates your best plays.
3. **Many small rewards** — coins, gems, potions, cups, cards, boosters across daily/weekly loops.
4. **Fair free play with optional spend** — every paid item has a gameplay path; no forced ads.

---

## 2. Core Loop

```
Map (chapter of 12 levels)
   ↓ pick a level
Pre-level screen: goal, power, boosters
   ↓
Play: swap gems → match 3+ → specials → cascades → combos
   ↓ win
Stars (1–3) + coins + cups + pass XP + event points + piggy fill
   ↓
Spend: rebuild Coral Court (stars) · cards (potions) · shop (coins/gems)
   ↓
Unlock next level / chapter story / new features
```

Retention loops: hearts (5, regen 15 min), daily calendar, Daily Challenge, Lucky Spin, Pearl Dive, daily and weekly quests, Tide Cups week, Splash Pass tiers, Clam Festival event points, piggy bank, star chests.

---

## 3. Board & Match Rules

- **Grid:** 8×8, 9 gem types (`ITEM_KINDS`: moon, rose, butterfly, leaf, crystal, star, key, lantern, dewdrop).
- **Match:** line up 3+ in a row/column by swapping adjacent gems. Invalid swaps bounce back.
- **Cascade:** cleared gems fall, new gems refill from the top; chained cascades escalate praise and can bank boosters.
- **Dead end:** if no valid move remains, the board auto-shuffles with the flying-piece animation.

### 3.1 Special pieces (all drawn in code)

| Piece | Made by | Effect |
|---|---|---|
| **Wave** | 4 in a line | Clears its whole row and column |
| **Puffer** | L or T match of 5 | Blasts the 3×3 area around it |
| **Splash** | 2×2 square | Storms both diagonals |
| **Pearl** | 5 in a line | Clears every gem of one colour |

### 3.2 Pair-up combos (swap two specials together)

| Combo | Pair | Effect |
|---|---|---|
| **Cross Blast** | Wave + Wave | Full row + full column |
| **Mega Blast** | Puffer + Puffer | 5×5 blast |
| **Tidal Star** | Splash + Splash | Both full diagonals + full row |
| **Big Cross** | Wave + Puffer | 3 rows + 3 columns |
| **Splash Cross** | Splash + Wave | Row, column and both diagonal arms |
| **Splash Blast** | Splash + Puffer | 3×3 blast plus both diagonal arms |
| **Double Pearl** | Pearl + Pearl | Clears the whole board |
| **Pearl Combo** | Pearl + Wave/Puffer/Splash | Turns the biggest colour into that special, detonates all |
| **Colour Storm** | Pearl + ordinary gem | Clears every gem of that colour |
| **Single special** | Special + ordinary gem | The special fires on its own |

Every special or combo activation summons the **Crystal Fairy** (glowing wand, star, sparkle fountain) and shows a banner with the combo name.

### 3.3 Blockers

| Blocker | Behaviour |
|---|---|
| **Ice tile** | Crush by matching through the gem on it |
| **Crate** | One match beside it smashes it; gem sits behind a porthole |
| **Chain/wire** | Locks a gem; matches through it break it |
| **Statue** | Three hits, only from matches beside it |
| **Snowflake (stone)** | Decorative fixed tile; never breaks |
| **Chest** | Drops to the bottom row; cannot be swapped |
| **Balloon** | Coloured blocker; pops and clears its colour |
| **Kelp** | Floor overlay; grows every 3 player moves |

### 3.4 Level goals

- Collect N of a gem colour
- Break N ice tiles
- Deliver N treasure chests to the bottom
- Clear N kelp (spreads every 3 moves)
- Create N special pieces
- Clear N statues
- Reach a score target for up to 3 stars

Level 1–4 are scripted tutorial levels. From level 5 the generator uses:
- **Difficulty bands** by level number: `tutorial` ≤4, `easy` default, `normal` every 5th, `hard` every 10th, `super` every 25th.
- **Work W** grows slowly with campaign progress (`ramp = min(8, level/60)`).
- **Moves** = `clamp(round(W × movesPerWeight), 20, 42)` with `movesPerWeight` = tutorial 2.6, easy 2.15, normal 1.9, hard 1.7, super 1.55; levels 1–8 get a 24-move floor.
- **Pity assist:** after 2 losses on the same level, the next attempt starts with extra moves and a reduced goal.
- All levels are deterministic from the level number (seeded RNG) so level 247 is always level 247.

### 3.5 Boosters

| Booster | Use | Source |
|---|---|---|
| **Hammer** | Smash one gem | Shop 80 coins, quests, calendar, pass, starter, dive |
| **Shuffle** | Re-deal the board | Shop 60 coins, quests, calendar, pass |
| **Net** | +5 free moves this level | Shop 120 coins / rescue offer, events, pass |

Pre-level **equip** screen allows using bank boosters on the upcoming run.

---

## 4. Campaign & Progression

- **6,000 levels** across **500 chapters** of 12 levels; the first 4 chapters (48 levels) are hand-written, the rest generated with chapter name, emoji and featured blocker.
- **4 moods (themes):** Velvet Crown (default), Moonlit Pearl, Rose Champagne, Emerald Court, plus Royal Kingdom palette in the look table. Settings → Mood cycles them.
- **Feature gates** (unlock by reaching a level):
  boosters 3 · quests 4 · Coral Court 5 · Daily Challenge & Lucky Spin 6 · Splash Pass 7 · Tide Cups 8 · Clam Festival events 9 · Tide Cards 10.
- **Stars** 1–3 per level from score vs target; stars are spent to rebuild the Coral Court.
- Level map shows one chapter at a time with per-level difficulty band and star count, prev/next chapter navigation, and shortcuts to every system.

---

## 5. Story — "The Sunken Crown"

Narrative thread told through story cards:

- **Chapter openings:** 12 hand-written openings (The Shattered Tide, A Court Under Coral, The Hollow Tide, The Frost Garden, The Starlight Gate, The Sunken Crown, The Lantern Fleet, The Mirror Lagoon, The Kraken's Garden, The Silver Tide, The Last Lighthouse, The Court Reborn); later chapters get a generated intro naming the chapter and its featured blocker.
- Auto-shows the first time you enter a chapter (first two levels), and can be re-read from the menu ("Court Story"), the map ("Story") and the Coral Court screen.
- **Castle beats:** restoring each castle triggers a short story card once ("Restored · Coral Bay — Coral Bay lives again"), with hand-written lines for named castles and a generated line for the rest.
- Tone: warm, whimsical, fairy-tale; no violence.

---

## 6. Meta Systems

### 6.1 Coral Court (castle rebuilding)
- Three worlds, 8 castles: **Coral Court** (Coral Bay, Turtle Shore, Starfish Reef), **Frost Court** (Icicle Gate, Snowfall Court, Glacier Keep), **Ember Court** (Lava Bastion, Cinder Court); each castle is a chain of build tasks costing stars (first castle tasks cost 3–10★, rising later).
- Built progress is drawn on a canvas scene: the keep grows, windows light, towers rise, a flag unfurls.
- **Rewards:** each castle restored pays coins, +1 hammer, +1 shuffle, +6 gems, +6 potions and its story beat; finishing a whole court pays a bigger coin bonus, a Net, +2 hammers, +2 shuffles, +1 card pack and +15 potions and unlocks the next world.

### 6.2 Tide Cards 🃏
- **12 cards in 3 sets:** Coral Court (Coral Crown, Tide Pearl, Shell Key, Reef Lantern), Frost Garden (Frost Moon, Glacier Bloom, Snow Star, Winter Leaf), Starlight Court (Star Crown, Moon Key, Lantern Wish, Sky Dew).
- **Packs:** 3 cards; cost 40 potions (or open a stored pack, or one free pack a day via rewarded ad). First visit gives a free welcome pack.
- **Duplicates upgrade cards:** copy 1 owns the card, copies 2–4 add ★ → ★★ → ★★★; a maxed card melts into 10 potions.
- **Set bonus:** completing all 4 cards of a set pays +1 pack and +25 potions.
- **Set powers** unlock at 2/4 cards and upgrade at 6 set stars (★★).

### 6.3 Court Powers
| Power | Set | Base (2/4 cards) | ★★ (6+ set stars) |
|---|---|---|---|
| 🌊 **Tide Step** | Frost Garden | +2 starting moves | +3 starting moves |
| 🪸 **Coral Blessing** | Coral Court | Start the level with a Wave piece | (same) |
| ⭐ **Star Harvest** | Starlight Court | +25% win coins | +35% win coins |

One power can be equipped at a time from the pre-level screen.

### 6.4 Tide Cups 🏆 — weekly league
- **5 leagues:** Shell → Coral → Pearl → Sapphire → Royal, each with **5 named rivals** and its own pace and weekly reward.
- Win: +20 cups (+5 per star won); loss: −6. Rivals advance after every win with per-rival pace and jitter.
- Standings board: sorted 6 rows (You + 5 rivals) with ▲ promote / • stay / ▼ demote markers.
- **Top 3 promote, bottom 2 demote**, middle two stay; settlement happens automatically when the week rolls (Monday) and pays the league's coins/potions/packs.
- **Weekly chest** unlocks at cup thresholds (Shell 20, Coral 120, Pearl 300, Sapphire 600, Royal 1000) and pays that tier's coins, potions and packs once per week.

### 6.5 Potions 🧪
- Second soft currency. Sources: cups chests, cup weekly settlement, daily/weekly quests, Lucky Spin slice, castle and court completion, duplicate cards, Pearl Dive, Clam Festival.
- Sinks: card packs (40), trading 30 potions → 100 coins in the shop.

### 6.6 Quests, Pass, Events
- **Daily Quests:** 3 picked each day from the pool (win levels, stars, specials, cascades, boosters, collect charms, open card packs, earn Tide Cups); each pays 40 coins + 1 hammer + 5 potions.
- **Weekly Quests:** 3 per week (bigger targets); each pays 100 coins + 2 gems + 12 potions.
- **Splash Pass:** 60 tiers from win XP (60 XP per win + 20 per star). Each tier pays a coin amount rising with the tier (15 + 6×tier) plus a rotating booster (hammer / shuffle / net); every 5th tier pays 3 gems; every 10th is a premium slot: 1 Net, and when Premium is active also +15 gems and a card pack. Premium unlock is a one-time IAP.
- **Clam Festival event:** event points per win; milestone rewards at 5 and 12 points pay coins, 25 points pays 24 h unlimited lives.
- **Daily calendar:** 7-day streak rewards (coins, hammer, shuffle, net, 200-coin day-7 prize).
- **Piggy bank:** fills +10 coins per win up to 300; crack for 40 gems or $1.99.
- **Star chests:** total-star milestones at 20, 50, 100, 200, 350.
- **Win streak:** +15 coins per consecutive win after the first, capped at +60 (5 wins).
- **Daily Challenge:** deterministic seeded board, one attempt a day, pays 200 coins + hammer + shuffle.

### 6.7 Side Games
**Lucky Spin** (wheel): free spin daily; extra spins for 100 coins or a rewarded ad. 8 slices — 25/50/100 coins, hammer, shuffle, net, 12 potions, 300-coin jackpot.

**Pearl Dive** (timing): tap when the sweeping light is inside the golden bubble; three rounds at increasing speed and shrinking bubble width. Rewards: 3/3 = 160 coins + 12 potions + 1 card pack + 1 hammer; 2/3 = 70 coins + 5 potions + 1 hammer; otherwise 25 coins + 2 potions. Free once per day, plus one extra dive via rewarded ad.

---

## 7. Economy & Monetization

Currency sources and sinks:

| Currency | Sources | Sinks |
|---|---|---|
| **Coins** | Win (36–70 by level), streaks, calendar, quests, cups, events, star chests, piggy, spin, dive, pearl potions trade, IAP | Boosters, extra spins, net rescue, shop |
| **Gems** | Pass tiers, weekly quests, castles, courts, IAP | Converters (coins, hearts, boosters, 60-min unlimited), daily gem deal, piggy crack |
| **Potions** | Quest claims, cups, dive, spin, castles, card duplicates, IAP | Card packs, 30 → 100 coins |
| **Cups** | Wins | Weekly league, chest thresholds |
| **Hearts** | 1 per 15 min, ads, gems, 24h unlimited event mile, calendar | 1 per level attempt |

### 7.1 In-app products (Google Play Billing; `IAP_DEFS` in `splash-match.html`)

| Product id | Offer | Grant | Type | Price |
|---|---|---|---|---|
| `coins_chest` | Coin chest | 400 coins | consumable | $0.99 |
| `coin_vault` | Coin vault | 1600 coins | consumable | $4.99 |
| `gems_pouch` | Gem pouch | 120 gems | consumable | $1.99 |
| `gems_satchel` | Gem satchel | 420 gems | consumable | $4.99 |
| `gems_chest` | Gem chest | 1000 gems | consumable | $9.99 |
| `starter_pack` | Starter bundle | 600 coins, 80 gems, 3 hammers, 3 shuffles, 2 card packs, 100 potions | one-time | $2.99 |
| `pass_premium` | Premium Splash Pass | premium tier rewards | one-time | $4.99 |
| `piggy_bank` | Piggy crack | all saved piggy coins | consumable | $1.99 |

Consumables are granted once per purchase token then consumed; one-time products are acknowledged and restored via `restorePurchases()`. A pending purchase never pays out.

### 7.2 Rewarded ads (Google AdMob; opt-in only)
- **Shop:** +100 coins; +1 heart.
- **On loss:** free +5 moves rescue.
- **On win:** double win coins.
- **Tide Cards:** one free pack per day.
- **Lucky Spin:** one extra spin per day.
- **Pearl Dive:** one extra dive per day.

### 7.3 Gem sinks / shop rows
- 8 gems → 240 coins; 5 gems → +5 hearts; 6 gems → hammer + shuffle; 8 gems → 60 min unlimited play.
- Daily gem deal: 40 gems → 300 coins, 2 hammers, 1 card pack (once a day).
- Coin shop: hammer 80, shuffle 60, net 120; card pack 40 potions; 30 potions → 100 coins.

### 7.4 Live-ops hooks present
Daily/weekly reset keys, event points system, rotating daily gem deal, ad-pack/ad-spin/ad-dive daily flags, starter offer hidden after purchase, premium pass banner.

---

## 8. Visual & Audio Direction

- **Art:** all game pieces and UI icons are vector/canvas-drawn in code. Token sprites are cached at 288 px with a crystal finish: diagonal ice sheen, facet lines, cool rim tint, inner glow, shine and glints.
- **Palette:** deep violet/indigo night-ocean background with gold, pearl and turquoise accents; four selectable moods via CSS variables (`--gold`, `--ink`, `--panel`, `--glow`, …).
- **Tokens:** glossy crystal gems — moon, rose, butterfly, leaf, crystal cluster, star, gold key, lantern, dewdrop.
- **Special pieces:** Wave (crest), Puffer (spiny bomb), Splash (droplet burst), Pearl (glossy pearl).
- **Fairy:** "Crystal Fairy" — blonde waves, leaf crown, pearl wings, coral bodice, teal skirt, glowing star wand; drawn live on the FX canvas, flies in from the side on specials and combos with sparkle fountain and fireflies.
- **Effects:** match flashes, shockwaves, radial rays, rainbow shimmer, streaks, ink bursts, glows, fairy-dust sparkles, floating score text, fireflies, animated shuffle (pieces fly out and re-deal).
- **UI:** glassy pills and gold-gradient buttons; overlay screens for shop, court, cards, cups, quests, pass, spin, dive, story, settings, privacy.
- **Audio:** procedural Web Audio `sfx` (select, swap, invalid, match, special, boom, crack, hammer, win, lose) plus an optional music loop; haptics toggle.
- **Performance:** token sprite cache, single rAF loop, capped DPR 2, safe-area insets, resize handling.

---

## 9. Technical Architecture

| Layer | Details |
|---|---|
| **Shell** | Capacitor 8 Android wrapper loading `www/index.html` (single-file HTML + CSS + JS, no framework, no external assets) |
| **Rendering** | `#game` canvas for board/FX, `#fxCanvas` overlay for fairy/fireflies, DOM for HUD and overlays |
| **State** | Module-scoped variables in an IIFE; debug hook `window.__game` exposes getters and test helpers |
| **Persistence** | `localStorage` key `splashMatchSave1`, SAVE_VERSION 10 with stepwise migrations from v2 → v10; corrupt saves quarantined; newer saves never overwritten; purchase tokens stored to prevent double-grant |
| **Ads/IAP** | `AdMob` and `PlayBilling` Capacitor plugins with browser simulation fallback; `ADS` constants (`rewardedAdUnit`, `testing`); `store-preflight.js` checks test IDs |
| **Build** | `scripts/build-android.js` (release/debug), `sync-web.js` copies `splash-match.html` → `www/index.html`; signed AAB with `keystore.properties` (gitignored), versionCode auto-increment |
| **Level gen** | deterministic `mulberry32` seeded by level number; chapter names from adjective/noun tables with hand-written first 4 chapters |
| **Screens** | `overlay` (menu), `preOverlay`, `mapOverlay`, `kingdomOverlay`, `shopOverlay`, `questsOverlay`, `passOverlay`, `cupsOverlay`, `cardsOverlay`, `spinOverlay`, `diveOverlay`, `storyOverlay`, `rewardOverlay`, `settingsOverlay`, `privacyOverlay`, `pauseOverlay` |
| **Android back** | `BACK_LAYERS` priority stack closes the top overlay; in play opens pause |

### Save shape (v10)
`unlocked, stars, muted, bank, coins, lives, lastHeartTs, spentStars, piggy, starChests, cal, settings, tut, quests, pass, dailyCh, event, unlimitedUntil, stats, selectedWorld, spin, losses, gems, weekly, tipsSeen, paidTokens, winStreak, potions, cups {week, points, claimed, scored, league, lastResult}, cards, cardPacks, cardBonuses, powerEquipped, storySeen, starterBought, adPackDay, adSpinDay, dealDay, dive, adDiveDay`

---

## 10. Privacy & Compliance

- Single-player, **no servers, no accounts, no analytics, no personal data collected**. Progress stays on device.
- Privacy policy in-app (Settings → Privacy policy), hosted page (`privacy.html`), and markdown copy; lists on-device data, AdMob advertising ID use, Google Play Billing token handling, children's section, choices, contact.
- Terms of Use in-app (Settings → Terms of use) and hosted (`terms.html`): personal licence, virtual items (no real-world value, no trading/cash-out), Google Play purchases, refunds, liability, governing law, third-party notices.
- Third-party component notices in `NOTICE.md` (Capacitor, Capacitor AdMob plugin, Google AdMob, Play Billing, AndroidX); all game art/sound original and code-drawn.
- Ads are rewarded/opt-in only. EEA/UK consent requested before ads.
- Hosted at GitHub Pages: `https://dipirose.github.io/splash-game-android/privacy.html` and `/terms.html` (workflow `.github/workflows/deploy-pages.yml`).
- Store listing copy and Play Console answers in `store-assets/listing.md`; data safety and content-rating answers prepared.

---

## 11. Test Coverage (v60 regression run; v61 adds in-app Terms text only — script syntax checked)

Automated in-browser playtest against the live build (all passed):

- Build/load: save v10 loads, 41 save keys, menu shows all 10 entries (Court, Shop, Quests, Pass, Cups, Cards, Daily, Spin, Dive, Story), 0 errors.
- Board: 3 hint moves spend 3 moves; `busy` is cleared on level launch (fix made this session for a mid-animation freeze).
- Combos: Cross Blast, Mega Blast, Tidal Star, Big Cross, Splash Cross, Splash Blast, Double Pearl, Pearl Combo, single special — all fire and summon the fairy.
- Boosters: hammer decrements and clears, shuffle re-deals and decrements, net grants 5 free moves and decrements.
- Win: pays coins + cups; double-win rewarded ad pays again.
- Shop: gem pouch +120 gems; starter bundle hidden after purchase; earlier run verified starter bundle payouts, gem pack, daily deal, piggy purchase and premium pass.
- Cards: duplicate upgrades card stars; overlay opens; ★★ powers verified earlier (Tide Step +3 moves, Star Harvest ×1.35).
- Cups: 6-row league board; chest claim, promotion/relegation and settlement verified earlier.
- Pearl Dive: round starts, tap registers, 3/3 run paid 160 coins + 12 potions + 1 pack + 1 hammer earlier.
- Castle story beat: fires once per castle and is recorded in `storySeen`.
- Migration: v8-shaped save loads and upgrades cleanly to v10.
- All 6,000 levels audited offline (one board each), plus every 25th level ×5 (1,200 more boards): 0 dead boards, 0 openings with fewer than 5 legal swaps, 0 starting 3-matches, 0 ice on blockers, 0 kelp on stone, 0 statues with fewer than 2 matchable sides, and never more than 12 immovable cells.
- The opening check now re-runs after ice/chest placement: chests overwrite two top-row cells and could otherwise drop a board to 3–4 legal moves at launch.
- Full 6,000-level bot playthrough (`__game.startSimJob`): every level generated and played to a win/loss, 0 stuck boards, 0 runtime errors, 0 openings under 5 moves. The greedy bot cleared 3,605/6,000 (60%) — a conservative floor: it has no lookahead, does not save boosters or Court powers, and handles kelp poorly (1,654 of 2,395 bot losses were kelp objectives). Only 2 of 6,000 sampled runs made zero objective progress (levels 1297 and 5043, both kelp + ice); both cleared in 1/10 re-runs, so they are hard rolls, not dead boards.

---

## 12. Known Limitations & Roadmap

**Deliberately deferred / not yet built**
- Seasonal live-ops events beyond the Clam Festival; subscription product; rotating offers beyond the daily gem deal.
- Card trading (only duplicate upgrades exist).
- Potion-funded castle restoration tiers beyond star tasks.
- Full visual/audio polish pass, localization, cloud save.
- Hardware device testing (none performed yet — browser/canvas testing only).
- Play Console account steps pending: registration payment, live AdMob IDs + `ADS.testing=false`, creating the 8 IAP products, developer contact email, hosting privacy URL, internal test upload.
- 5,952 levels are generated, not hand-balanced one by one; first 48 are authored and levels 1–100 tuned by autoplay.

**Balance notes**
- A hint-following bot that ignores ice tiles still loses levels 4, 20, 25, 30; a human who targets ice should pass. Further tuning may be needed after real device playtests.

---

## 13. File Map

| Path | Purpose |
|---|---|
| `splash-match.html` | Entire game (CSS, SVG icons, markup, script) — source of truth |
| `www/index.html` | Synced copy loaded by Capacitor / hosted preview |
| `android/` | Capacitor Android project (manifest, Gradle, `PlayBillingPlugin.java`, keystore) |
| `scripts/sync-web.js` | Copies game to `www/` |
| `scripts/build-android.js` | Debug/release build, bumps versionCode, signs AAB |
| `scripts/store-preflight.js` | Launch checklist (privacy URL, AdMob IDs, products, AAB, assets) |
| `scripts/set-admob-ids.js` | Writes live AdMob IDs and flips `ADS.testing` |
| `store-assets/listing.md` | Store copy, content rating, data safety answers |
| `store-assets/privacy-policy.md`, `privacy.html`, `terms.html` | Privacy policy and Terms of Use copies |
| `NOTICE.md` | Third-party component licences and notices |
| `.github/workflows/deploy-pages.yml` | Publishes `privacy.html` + `terms.html` to GitHub Pages |
| `store-assets/icons/`, `icon-guide.html`, `game-icons-guide.png`, `combos-sheet.png` | Icon art guide and combo sheet |
| `store-assets/screenshots/01…07` | Store screenshots (board, menu, map, court, cards, cups, story) |
| `ANDROID-BUILD.md` | Build, signing, monetization and launch runbook |
