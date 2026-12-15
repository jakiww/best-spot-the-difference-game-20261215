# Lantern Market — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jakiww/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jakiww/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

Two near-identical pictures, a handful of quiet changes. Study both
panels and click a difference in either one — a gold ring marks the
find and the counter ticks down: "3 of 7 found · 4 remain".

Three hand-painted procedural scenes raise the difficulty:

- **Night Market** — 5 differences: a crescent moon, a lantern that
  changed colour, a sign that now says PIE, a vanished jar, a cat
  that slipped away.
- **Harbor at Dusk** — 7 differences among sails, gulls, barrels and
  a lighthouse lamp gone dark.
- **Garden Festival** — 10 subtler changes: bunting, kite bows,
  golden apples, one blue flower, an eaten sandwich.

Wrong clicks cost 5 seconds and shake the frame. Hints are limited
to three per level with a 12-second cooldown, and point a labelled
pulsing ring at one unfound difference. The timer bar carries a tick
every 30 seconds, turns red and pulses under 20. Every find lands
with a gold ring on both panels and a toast naming what changed;
finds chained within 8 seconds raise the chime. Score rewards finds
(100 each) and leftover time (2 per second); a hint costs 40.

| Level | Scene | Differences | Clock |
| --- | --- | --- | --- |
| 1 | Night Market | 5 | 2:30 |
| 2 | Harbor at Dusk | 7 | 3:00 |
| 3 | Garden Festival | 10 | 4:00 |

Controls: click either picture · H hint · P pause · R restart ·
M mute · 1/2/3 jump into a level from the menu. Sound is a small
WebAudio synth; the game runs fully offline from `game/index.html`.
`main.ts` validates the four screenshots, hands the game in and
writes the judge's dossier.
