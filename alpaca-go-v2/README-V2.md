# Alpaca Go v2

A separate copy of the game, started 7 Dec 2026 from the FTUE build (`alpaca-go-ftue`).
The old folder `D3-Alpaca go` is kept as it was; new work happens here. One session edits at a time.

Run: serve this folder with any static server and open `index.html`.

## What v2 changes (balance, agreed 7 Dec 2026)
All numbers live in `src/data/balance-v2.js`. Rule: the FTUE is scripted for fun and keeps the original values; the real balance starts when Rosa gives Starry.

| Area | FTUE (until Rosa gives Starry) | After the FTUE |
|---|---|---|
| Training time | 15 s, then 30 s | 108 s |
| Training gain | +18 main / +7 side | +10 main / +4 side |
| Stat cap | by stars: 350 / 500 / 650 (+5 per Golden Horseshoe, max 10 per stat) | same |
| Carrots | original: 12 s, 4 per plot | grow 60 min, 3 per plot (Sweet 2 h / 2, Golden 4 h / 1) |
| Wool | original: 32 per shear | 12 per shear; regrows in 2 h (racing) or 6 h (retired) |
| Starter gift | Rosa gives 20 carrots with Starry | |
| Retirement grade | Clover is scripted to grade B | stat total + 40 per skill: E 700, D 1,000, C 1,500, B 2,200, A 2,900, S 3,250 |
| Foal stars | | the lower parent's stars, +1 chance from the lower grade: B 30%, A 60%, S 100% |
| Stud stars | | Captain 1, Biscuit 1, Sir Fluff 2 |

## After the FTUE (new in v2)
- Rosa gives Starry + 20 carrots, the guide teaches planting (60 min), then Rosa explains the real pace.
- **Hurdle Hop** (`src/ui/hurdle-hop.js`): George challenges the player; a home button opens it. It runs the normal race on the normal track. Every runner starts level (mid-pack seed); during the run the player gets JUMP and DUCK calls: a good tap is a burst of speed, a miss or a wrong tap slows the alpaca. Entry 1 Hop Ticket + 3 carrots; tickets +1 per 4 h, hold 3; 3 runs per alpaca a day. Rewards: Coach Whistles 3 / 2 / 1 (next training x3), Golden Horseshoe for 1st (+5 cap on a chosen stat). A custom track with real obstacles comes later.
- **Headline Cup**: each alpaca shows a tier for today's course (Star / Sprout / Fluff / Nappy) from the bands 680/560, 480/400, 330/280; the finishing place follows the tier. First-time medals pay gems (5 / 3 / 2, +10 for a full course).
- **Medal Book** (`src/ui/v2-ui.js`): home button; 7 courses x 3 medals, season 1.

## Not in v2 yet
Bars with medal lines on the Headline entry screen, special Headline entry, new gem prices and shop, Breeders' Card perks, buying Hop Tickets, cap bars on the training screen (letters and the gem skip are still there), Duke Velvet / Thunder Bloom / Pebble studs, final art.

## Files touched
`src/data/balance-v2.js` (new), `src/data/training.js`, `src/data/catalog.js`, `src/systems/training.js`, `src/systems/breeding-rank.js`, `src/ui/screens/training.js`, `src/ui/screens/shearing.js`, `src/ui/screens/farm.js`, `src/ui/screens/breeding.js`, `src/ui/ftue-gift.js`, `src/ui/original-onboarding.js`, `src/ui/hurdle-hop.js` (new), `src/ui/v2-ui.js` (new), `src/systems/headline-cup.js`, `src/ui/screens/headline-cup.js`.
