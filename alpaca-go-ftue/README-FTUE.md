# Alpaca Go — FTUE playable (first part)

Built 7 Dec 2026 (night) by Claude. A separate copy of the game code, so nothing in the
main game (`src/`, original mode, Codex's d3 mode) was changed.

## How to play
- Online: https://nyummunjuri.github.io/1d-prototype/alpaca-go-ftue/ (phone sideways).
- Local: in the game folder run `npm start`, open http://127.0.0.1:4205/ftue/, press New Game.
   - Save is separate from the main game (`alpaca-go:original:v1:ftue`).
   - To start over: Main menu → New Game, or clear the site data.

## What is in it (FTUE beats 1–4)
1. Clover is a veteran: Debut, Snow Peak and Meadow Mile already won. Only the Mud Run is left.
2. Guide: feed (carrot) → care (Pet) → train **Power** → open the Mud Run → START.
3. Clover wins the Mud Run (scripted 1st), then retires right away (Rosa pop-up).
4. The guide teaches shearing on retired Clover → Rosa gives **Starry** (pop-up).

## Changes vs the plan (for tonight)
- One Power session is enough (Clover starts Power 185 / Guts 180). Plan: 2 Power + 1 Guts.
- George: one AI runner is renamed "Grumble (George)". He is in the race but not forced to 2nd.
- The AI runner "Starry" is renamed "Stardust" (the gift alpaca is Starry).
- Rosa pop-ups use a placeholder circle (no portrait art yet).
- Not built yet: Stud Board tiers + free first foal, buying training slot 2, 2 racers,
  partner chip, Training Rush, Headline teaching.

## Files
- `ftue/index.html` — same page, `<base href="../">` so art/models come from the main folder.
- `ftue/src/` — copy of `src/` at 0.9.3 (commit 0beba78) plus:
  - `state/ftue-player.js` (new) — FTUE start state, Starry
  - `ui/ftue-gift.js` (new) — retire + gift beats, Rosa pop-ups
  - `app/features.js` — FTUE player, own save key
  - `ui/original-onboarding.js` — Power/Mud Run texts, no farming lessons
  - `systems/career.js` — Mud Run win scripted for Clover
  - `race/simulation.js` — 2 runner names
When the FTUE is approved, these changes can be merged back into `src/` file by file.

## Update 7 Dec (morning)
- Title: text logo (the loading art is no longer reused), no white panel behind New Game.
- Training: stat icons fly from the alpaca into the stat cell, +1 per landing, stamp at the end.
- Tutorial: purple tooltip with a tail next to its target + spotlight ring.
- Story beats: Rosa / George dialogue (layered portraits blink and talk), movie bars.
- Career screen: cup tiles (won = cream + trophy), detail card, Train / Wait / Past / Retire states.
- Race prep shows 100% Win for the scripted Mud Run.
