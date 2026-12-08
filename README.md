[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![make.fun rank](https://make.fun/badge/best-soccer-game-20261207-1600/halcyon1803/saltwind-cup-v8/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![make.fun reward](https://make.fun/badge/best-soccer-game-20261207-1600/halcyon1803/saltwind-cup-v8/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

# SALTWIND CUP — dusk at the quay

A complete soccer game for the make.fun best-soccer-game bounty. Saltquay
(gold) vs Breakwater (teal-grey) in a cup final at dusk on the harbour:
a perspective pitch under lanterns, a tiered stadium bowl, a chant that
doubles with every goal — 3 goals and all 24,800 sing his name.

## How it plays

Arrows move ASH (#9). **X** passes (finds TAM, +1 momentum), **Z** shoots,
**SHIFT** dribbles past a man (−4 stamina). At 3/3 momentum the shot is a
power shot: a rising curler, 112 km/h, +22° rise, that bends into the top
corner past the diving keeper REN. The clock runs to 90′ and the match ends
with a full-time receipt: shots, passes, xG, saves, corners, fouls, Man of
the Match, and the cup run (QF 2–0 · SF 1–0 · Final 3–1).

## The four screenshots

1. **Kickoff** — ASH strikes under the lanterns; every goal doubles the chant.
2. **GOAL 21′** — confetti at its peak, replay inset, chant 6,200.
3. **POWER SHOT 68′** — the curving shot, ball mid-flight, REN mid-dive.
4. **CHAMPIONS** — the cup lift and the full-time receipt.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. `?shot=kickoff|goal|power|full` stages the four moments.
`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` (or `MAKEFUN_OUTPUT_DIR`).

Original game, art, sounds and names — no commercial game is copied.
