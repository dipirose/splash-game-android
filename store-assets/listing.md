# Splash Match — Play Store listing copy

Copy these into **Play Console → Grow → Store presence → Main store listing**.

## App details

| Field | Value |
| --- | --- |
| App name | Splash Match: Crystal Kingdom |
| Package name | `com.splashmatch.game` |
| Category | Games → Puzzle |
| Tags | Match 3, Puzzle, Relaxing, Fantasy |
| Contact email | your developer email (Play Console → Setup) |
| Website | `https://dipirose.github.io/splash-game-android/privacy.html` |
| Privacy policy | `https://dipirose.github.io/splash-game-android/privacy.html` |
| Terms of use | `https://dipirose.github.io/splash-game-android/terms.html` |

## Short description (80 characters max)

```
Match crystal jewels, rebuild the Coral Court, and ride the tidal combos.
```

## Full description (4,000 characters max)

```
Splash Match is a calm, rich match-3 set in a fairy-tale kingdom under the sea.
Swap glossy crystal jewels — a pearl moon, a rose, a butterfly, a leaf, a crystal
cluster, a star, a gold key, a lantern and a dewdrop — and watch the light move.

Match 4 in a row to summon a Wave that clears its whole row and column. Match a
2×2 square for a Splash gem that storms both diagonals. L and T shapes forge a
Puffer bomb, and five in a row hatches a Pearl that clears every jewel of one
colour. Pair two specials together for screen-filling combos, and chain cascades
for escalating praise and banked boosters.

• 6,000 levels across 12-level chapters, from a gentle start to super-hard
• A story thread through 500 chapters — wake the Tide Crystal and rebuild the
  Coral Court one hall at a time
• Collect 12 Tide Cards in 3 sets; duplicates upgrade cards to ★★ and unlock stronger Court powers such as
  +2/+3 starting moves, a free Wave piece, or +25%/+35% win coins
• Two side games: Lucky Spin and Pearl Dive — time the sweep to collect pearls for coins, potions, card packs and hammers
• Climb the weekly Tide Cups league — Shell to Celestial, 5 rivals a week, top 3 go
  up and bottom 2 go down — and open chests for coins, potions and card packs
• Earn potions from castles, challenges and duplicate cards; spend them on
  card packs or trade them for coins
• Blockers that reshape the board: ice, crates, chains, statues, stone, wire,
  balloons and spreading kelp
• Four moods — Velvet Crown, Moonlit Pearl, Rose Champagne, Emerald Court
• Daily Challenge, daily gifts, piggy bank, star chests, daily and weekly
  challenges, a 60-tier pass and a lucky spin
• Win-streak bonuses, cascade praise and a sparkling crystal fairy who celebrates
  your best matches
• Boosters and extra-move rescues when a level is close

Plays offline. One calm puzzle at a time.

Splash Match is an original game. All artwork is drawn in code; no third-party
characters or assets are used.
```

## Graphics

| Asset | File | Status |
| --- | --- | --- |
| App icon (512×512 PNG) | `store-assets/play-icon-512.png` | ready |
| Feature graphic (1024×500) | `store-assets/feature-graphic-1024x500.png` | ready |
| Phone screenshots (2–8, 540×900) | `store-assets/screenshots/01-board.png` … `07-story.png` | ready |

Regenerate graphics any time:

```bash
node scripts/make-icons.js
node scripts/make-feature-graphic.js
```

## Categorization answers

- **App or game:** Game
- **Category:** Puzzle
- **Tags:** Match 3, Puzzle, Relaxing, Fantasy
- **Ads:** contains ads (rewarded video via Google AdMob)
- **In-app purchases:** yes (coin, gem and starter bundles; premium pass; piggy bank)

## Content rating questionnaire (IARC)

Answer honestly; the expected outcome is **Everyone / PEGI 3**:

- Violence, blood, sexuality, nudity, profanity, drugs, gambling: **No**
- User-generated content, chat, sharing location: **No**
- Ads: **Yes** (rewarded video, opt-in by tap)
- In-app purchases: **Yes**
- Privacy policy URL: the Pages link above

## Data safety form

Answer these exactly; they match the privacy policy and the code:

| Question | Answer |
| --- | --- |
| Does your app collect or share any of the required user data types? | **Yes** |
| Data type | **Device or other IDs → Advertising ID** |
| Collected / shared | **Collected and shared** |
| Purpose | **Advertising or marketing** |
| Is this data encrypted in transit? | **Yes** |
| Is this data required or optional? | **Optional** (only when the player chooses a rewarded ad) |
| Is data processing ephemeral? | **No** |
| Other data types (location, contacts, photos, messages, financial info, health, app activity, app info & performance) | **No** — the app stores progress locally on the device and does not collect it |
| Purchases | Handled entirely by Google Play; the app receives only a purchase token and does not collect financial info |
| Does your app allow users to request data deletion? | **Yes** — clear app data or uninstall (explain in the free-text box) |
| Committed to the Play Families policy? | Only if you target children — otherwise **No** |

## App content declarations

- **Ads:** Yes
- **App access:** All functionality is available without login — no credentials needed
- **Content rating:** complete the IARC questionnaire (Everyone)
- **Target audience:** 13+ (or 18+); do **not** opt into the Families programme unless you want child-directed treatment
- **News app:** No
- **COVID-19 contact tracing:** No
- **Data safety:** as above

## Release notes (versionName 1.0)

```
First release. 6,000 match-3 levels, crystal specials, kingdom rebuilding,
daily challenges, quests, a 60-tier pass and a lucky spin.
```
