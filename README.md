# ◆ Saffron Ledger — Spice Route Card Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/TUHIN729/saffron-ledger-01/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/TUHIN729/saffron-ledger-01/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game for the desktop browser, built for the
[make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).
Out-trade five rival merchants in a spice bazaar: chain suits for bonuses, hold
three market stalls with guards and rush allies, read each rival's declared
intent, and draft a stronger deck after every win.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network request, no build step.

- **Suits** — ◆ Spice (red), ● Silk (violet), ■ Brass (gold), ▲ Herb (green):
  told apart by colour *and* shape. Playing two cards of the same suit in a row
  chains — the second gains +1/+1, or +1 effect for a spell.
- **Stalls** — three lanes, up to 3 allies each. Allies attack the opposite
  stall when you end your turn; a Guard must be fought first, and an empty
  stall lets allies hit the merchant's life directly.
- **Intent** — the banner tells you what the rival can afford next turn and
  which stall it threatens, so every hand is a decision: block, blast, or race.
- **The run** — five rivals with passives (extra health, extra power, mending),
  a 1-of-3 reward draft and an 8-life mend after each win. Lose once and the
  ledger closes.
- **Controls** — mouse, or keys `1`–`8` to pick a card, `Q`/`W`/`E` to choose
  a stall, `Space` to end the turn. Synthesised WebAudio coin, card and
  fanfare sounds; mutable from the top bar.

## Layout

- `game/index.html` — the page; loads `game/src/main.js` and `game/src/styles.css`
- `game/src/cards.js` — suits, the 24-card pool, starter deck, five rivals
- `game/src/engine.js` — decks, stalls, suit chains, combat, rival AI, intent
- `game/src/render.js` — table, both hands, title / reward / win / loss screens
- `game/src/audio.js` — live-synthesised sound, no audio files
- `game/src/main.js` — screens, input, turn flow, screenshot staging (`?shot=`)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (table, title, win, loss)

## Licence

MIT — see `LICENSE`.
