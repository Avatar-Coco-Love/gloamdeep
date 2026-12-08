# Bugs the owner noticed

Things the owner saw in play that look wrong, or ideas that came with
them (D-852). Each has its own number, B-001 on, never reused. Claude
looks into one at a time: finds the cause, offers 2 or 3 fixes with a
recommendation, and builds only the owner's pick. A fixed bug's entry
moves to `archive/BUGS-FIXED.md` word for word, with the version that
fixed it. The owner's ideas here are not decisions until picked.

Format: `B-xxx · date noticed · title`, then what the owner saw, in
their words where possible, and any ideas they gave.

---

## Found by the sixteenth audit's bug hunt (D-910)

Read in the code from 0.3.314 to 0.3.352 and checked with small scripts.
The owner picked all five as steps, in this order, each fix still the
owner's pick at its step. The fixes offered are the hunt's, the first
one recommended.

All five are fixed, 0.3.354 to 0.3.358, and kept in
`archive/BUGS-FIXED.md`.

## Found by the seventeenth audit's bug hunt (D-951)

Read in the code from 0.3.354 to 0.3.392 and checked with small scripts
and the code. Which to fix, and in what order, is the owner's pick; each
fix is still the owner's pick at its step. The fixes offered are the
hunt's, the first one recommended.

All three are fixed in 0.3.394 (D-952) and kept in
`archive/BUGS-FIXED.md`.

Seen but not confirmed: the Lampeater's drink, breath or burning ring may
show for one turn on coming back into the arena; a fall on the turn it
gets free loses the snuff it owed; the Boss tab replaces a real
journey's gear for good (a dev jump, D-948, maybe as meant).

## Found by the eighteenth audit (D-995)

F-9 found while measuring the light again, F-10 by the bug hunt over
the code from 0.3.394 to 0.3.432, both checked with small scripts.
Which to fix, and when, is the owner's pick; each fix is still the
owner's pick at its step. The fixes offered are Claude's and the hunt's,
the first one recommended. F-10 is fixed in 0.3.438 (D-1001), F-9 in
0.3.439 (D-1003), both kept in `archive/BUGS-FIXED.md`.

Seen but not confirmed: a beating blow that also brings a level shows
"Level N." in place of "The Lampeater fades. Something glows."
(`endturn.js:54`; the test allows it, maybe as meant); poison taking the
last heart on the step that picks up the find may open the card over
the fall; a save made during the cutscene never plays it again.

## Found at the roadmap's steps

None open.

## Found by Nori's playtest (D-1030)

Nori, Cody's assistant, played 0.3.466 on the web in a desktop browser,
mouse and keyboard, over three sessions, 2026-12-08. Of the 16 notes,
these four look real. None is confirmed in a browser yet. Which to fix,
and when, is the owner's pick.

**B-015 · 2026-12-08 · Keys stop working**
Movement keys and bump attacks do nothing. On depth 5, about 55 Space
presses next to enemies changed nothing; opening and closing the map
brought it back. In the Lampeater fight, one click on the picture did.
Seen in all three sessions. Likely cause, read in `src/input/input.js`:
Space goes to a button that has focus (the map button, a Dev Tools
button) instead of waiting, and the arrows move the Dev Tools oil slider
while it has focus.

**B-016 · 2026-12-08 · Clicking MAKE in the bag walks the hero**
Clicking the MAKE tab's label closes the bag, and the click walks the
hero (the turns went from 174 to 184). The Tab key switches tabs fine.

**B-017 · 2026-12-08 · Esc on the map opens the pause menu**
Esc with the map open goes to the Paused screen, and Esc then only
switches between the two. Only Resume gets back to the game.

**B-018 · 2026-12-08 · The map is blank on a new journey**
No hero dot and no ground on the map until the first move.

Seen but not confirmed, maybe the way the bot's browser runs: the
picture a step behind the text after a key, worst after chopping and
picking up; the Lampeater fight looking frozen after "The Lampeater
breathes on a brazier", one step a key while turns and oil go on; a
lower frame rate lighting its braziers; settings rows missing mouse
clicks; lines such as "It crashes down. Wood for the bag." shown about
20 times, and "You go up the stairs." staying and coming back; carried
counts not matching what was picked up; the map button gone in the
Lampeater fight; the Dev Tools panel staying open after a floor change,
and closing only on a second click. Thought as meant: the Journal's
Records count the whole profile, not the journey (Beaten 1, the steps,
the time); "Deepest, depth 0" and the waystone quest's line on every
depth after a Dev Tools jump. Small, Claude's: six canvas warnings
("willReadFrequently", `src/render/creatures.js:45`) and no favicon.
