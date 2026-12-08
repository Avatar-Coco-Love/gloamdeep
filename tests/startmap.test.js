// § start map (B-018): a new journey's map shows the start at once, its ground and the hero, before a first turn or frame
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { floorPlan, markAt, roomsFound } from '../src/core/map.js';
import { newJourney } from '../src/core/state.js';
import { startOver } from '../src/core/fall.js';

const shownTiles = (p) => p.rooms.reduce((n, { room, seen }) => {
  for (let y = 0; y < room.rows; y++) for (let x = 0; x < room.cols; x++) if (markAt(room, seen, x, y)) n++;
  return n;
}, 0);

for (const seed of [1, 4127, 90210]) {
  test(`seed ${seed}: a new journey's start room is remembered in its daylight, the hero on it (D-209)`, () => {
    const s = newJourney(seed), p = floorPlan(s), here = p.rooms.find((r) => r.id === s.place);
    assert.equal(s.turn, 0);
    assert.ok(s.seen.every(Boolean), 'the whole start room remembered');
    assert.equal(roomsFound(p), 1, 'only the start room shows');
    assert.ok(shownTiles(p) > 0);
    assert.deepEqual(p.hero, { x: here.x + s.hero.x, y: here.y + s.hero.y });
    assert.equal(markAt(here.room, here.seen, s.hero.x, s.hero.y), 'floor', 'the hero stands on ground the map shows');
  });
}

test('a Hardcore start over begins with its start shown too (D-735)', () => {
  assert.ok(startOver(4127).seen.every(Boolean));
});
