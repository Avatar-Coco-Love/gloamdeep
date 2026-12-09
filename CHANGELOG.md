# Changelog

Newest first. Every PR adds exactly one entry, and that entry is the
version bump. The same lines go, word for word, into the in-game Version
history, `src/core/history-0.3.js` (D-254, D-528).

Versions:
- `0.0.x`: pre-production (decisions, docs, art studies). No playable game.
- `0.1.x`: foundation. The first code, built up one small visible step at a time.
- `0.2.x`: stage 0.2, from step 32: places with character, a dive worth
  repeating, and stronger, slowly (D-159).
- `0.3.x`: stage 0.3, the world (D-168), from 0.3.0, once stage 0.2's
  last steps were done (D-528).
- `0.4.0`: when the way to depth 9 opens, chapter 1 done (D-954).
- Later minor versions (`0.5`…) are set when the build plan in
  `docs/PROGRESS.md` defines the next stage.
- `1.0.0`: the first release the owner calls finished.

Entry format:

```
## 0.0.2 (2026-10-18)
- One line per change, written so the owner can follow it.
- Decisions: D-008. Questions closed: Q-001.
```

## 0.3.470 (2026-12-09)
- Fixed: when the blow that beats the Lampeater also brings a level,
  its cutscene now ends on "Level 2. It fades. Something glows.", not
  only the level's line.
- Fixed: if poison takes your last heart on the step that picks up
  Leap, Leap's card now waits until you wake from the fall, instead of
  opening over it.
- Checked, kept as meant: a save made during the Lampeater's end
  cutscene doesn't play it again (D-1014).
- Decisions: D-1033.

## 0.3.469 (2026-12-08)
- The Lampeater's Bestiary page is done: under How to fight it, a new
  gold heading, Its trophy, says in grey where to make the Lampeater Jar
  and from what. Once you make the jar it says "The Lampeater Jar, made.
  This page is done.", for good.
- Decisions: D-1032.

## 0.3.468 (2026-12-08)
- Fixed: keys no longer stop working. After clicking a round button or
  a Dev Tools control, Space, Enter, the arrows and WASD go to the game
  again; Space on a round button reached with Tab waits a turn.
- Fixed: the map shows the start room at once on a new journey.
- Fixed: the browser tab shows a small lit lantern, and old lines no
  longer stay in the page's hidden text after they fade.
- Decisions: D-1031. Bugs fixed: B-015, B-018.
