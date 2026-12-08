// § lampeater jar: the Lampeater's trophy (3.05's second step, D-1028), made at the workbench
// from 1 Gloam Pearl, 2 Mimic Glass and 1 Wood, set down at home the shelf's way, and taken down whole
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRoom, SKY, tileAt } from '../src/core/room.js';
import { pageOf, pageWords, booked, TROPHY_HINT } from '../src/core/bestiary.js';
import { get } from '../src/core/registry.js';
import { makeState, makeAt, setDown, takeDown, panelBeside } from '../src/core/turn.js';
import { benchMakes, TAKE_ASKS, benchTabOf } from '../src/core/menu.js';
import { shownLine } from '../src/core/lines.js';

const WOODS = ['TTTTTT', 'T...TT', 'T....T', 'T....T', 'TTTTTT'];
const outside = (bag = [{ id: 'lampeaterJar', n: 1 }]) => ({ ...makeState(makeRoom(WOODS, SKY, 'woods'), { x: 2, y: 2 }), bag });
const PARTS = [{ id: 'gloamPearl', n: 1 }, { id: 'mimicGlass', n: 2 }, { id: 'wood', n: 1 }];

test("the Lampeater Jar is the BUILD tab's last slot: 1 Gloam Pearl, 2 Mimic Glass, 1 Wood, dim with too few; Make takes them", () => {
  const made = benchMakes(PARTS, 6, [], benchTabOf('build').makes).at(-1);
  assert.deepEqual(made, { item: 'lampeaterJar', cost: [{ id: 'gloamPearl', n: 1, have: 1 }, { id: 'mimicGlass', n: 2, have: 2 }, { id: 'wood', n: 1, have: 1 }], dim: false });
  assert.equal(benchMakes(PARTS.slice(1), 6, [], benchTabOf('build').makes).at(-1).dim, true);
  assert.equal(get('lampeaterJar').max, 1);
  assert.equal(get('lampeaterJar').sells, undefined); // never sold, so never lost to the peddler
  const bag = makeAt(outside([{ id: 'gloamPearl', n: 2 }, { id: 'mimicGlass', n: 2 }, { id: 'wood', n: 1 }]), 'lampeaterJar');
  assert.deepEqual(bag.bag, [{ id: 'gloamPearl', n: 1 }, { id: 'lampeaterJar', n: 1 }]);
  assert.equal(shownLine(bag).text, 'You make the Lampeater Jar.');
  assert.equal(shownLine(makeAt(outside([{ id: 'mimicGlass', n: 2 }, { id: 'wood', n: 1 }]), 'lampeaterJar')).text, 'You need 1 Pearl, 2 Glass, 1 Wood.');
});

test('it is set down on the surface as the jar tile, solid, and taken down whole', () => {
  const set = setDown(outside(), 0, 'right');
  assert.equal(tileAt(set.room, 3, 2).id, 'jarStand');
  assert.equal(get('jarStand').solid, true);
  assert.equal(shownLine(set).text, 'You set down the Lampeater Jar.');
  const back = takeDown(set, 3, 2);
  assert.deepEqual(back.bag, [{ id: 'lampeaterJar', n: 1 }]);
  assert.equal(tileAt(back.room, 3, 2).id, 'floor');
  assert.equal(shownLine(back).text, 'You take down the jar.');
});

test('bumped, day or night, it opens its ask card, Deconstruct jar?', () => {
  const set = setDown(outside(), 0, 'right');
  for (const turn of [0, 200]) assert.deepEqual(panelBeside({ ...set, turn }, 'right'), { x: 3, y: 2 });
  assert.equal(get('jarStand').panel, 'bed');
  assert.deepEqual(TAKE_ASKS.jarStand, ['Deconstruct jar?', 'Its eyes still follow you.']);
});

// § its Bestiary page done (D-1032): making the jar marks the Lampeater's page for good
test('the jar made marks its page done, its trophy under its own heading (D-1032)', () => {
  const made = makeAt(outside([{ id: 'gloamPearl', n: 1 }, { id: 'mimicGlass', n: 2 }, { id: 'wood', n: 1 }]), 'lampeaterJar');
  assert.ok(made.events.some((e) => e.type === 'make' && e.id === 'lampeaterJar'));
  const book = { lampeater: { met: 1, beaten: 1 } };
  assert.equal(pageOf({ lampeater: { met: 1, beaten: 0 } }, 'lampeater').trophy.text, TROPHY_HINT);
  assert.equal(pageOf(book, 'lampeater').trophy.text, 'Make the Lampeater Jar at the workbench, from 1 Gloam Pearl, 2 Mimic Glass and 1 Wood.');
  const done = booked(book, made.events);
  assert.deepEqual(done.lampeater, { met: 1, beaten: 1, trophy: true });
  assert.deepEqual(pageOf(done, 'lampeater').trophy, { made: true, text: 'The Lampeater Jar, made. This page is done.' });
  assert.match(pageWords(done, 'lampeater'), /Its trophy: The Lampeater Jar, made\. This page is done\. Esc/);
  assert.equal(booked(book, made.events, true), book, 'not after a dev jump');
  assert.equal(pageOf(book, 'rat').trophy, undefined, 'a creature with no trophy yet: no heading');
  assert.equal(booked(book, makeAt(outside([{ id: 'wood', n: 5 }, { id: 'ratTail', n: 2 }]), 'bed').events), book, 'other things made: no change');
});
