// § the Gloam Pearl (D-1028): the Lampeater's material, a second sure find, 1 each time it is
// beaten, on the nearest open tile beside Leap's; taken into the bag; never bought by the peddler.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { get } from '../src/core/registry.js';
import { newJourney } from '../src/core/state.js';
import { bench } from '../src/core/bossbench.js';
import { step } from '../src/core/turn.js';
import { LAMPEATER_AT } from '../src/core/arena.js';
import { priceOf } from '../src/core/trade.js';
import { suresOf } from '../src/core/enemies.js';

const beaten = (seed = 1) => {
  const s = bench(newJourney(seed), 'middling'), boss = s.enemies.find((e) => e.id === 'lampeater');
  return step({ ...s, hero: { x: LAMPEATER_AT.x, y: LAMPEATER_AT.y + 1 }, enemies: [{ ...boss, health: 1, met: true }] }, 'up');
};

test('a bag material with its lines, not bought', () => {
  const e = get('gloamPearl');
  assert.deepEqual([e.kind, e.name, e.bag, e.max], ['item', 'Gloam Pearl', true, 20]);
  assert.equal(priceOf('gloamPearl'), 0);
  assert.deepEqual(suresOf(get('lampeater')), ['leapFind', 'gloamPearl']);
  assert.deepEqual(suresOf(get('warden')), ['wardenFist']);
});

test('beaten, exactly one pearl lies beside Leap\'s find, whatever the seed', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const s = beaten(seed), pearls = s.items.filter((it) => it.id === 'gloamPearl');
    assert.equal(pearls.length, 1, `seed ${seed}`);
    const [p] = pearls, d = Math.max(Math.abs(p.x - LAMPEATER_AT.x), Math.abs(p.y - LAMPEATER_AT.y));
    assert.equal(d, 1, `seed ${seed}: beside where it fell`);
    assert.ok(!(p.x === s.hero.x && p.y === s.hero.y));
  }
});

test('stepped on, it goes in the bag with its line', () => {
  const s = beaten(), p = s.items.find((it) => it.id === 'gloamPearl');
  assert.deepEqual([p.x, p.y], [LAMPEATER_AT.x - 1, LAMPEATER_AT.y]); // its first open side, to the left
  const took = step(step(s, 'left'), 'up');
  assert.deepEqual(took.hero, { x: p.x, y: p.y });
  assert.ok(!took.items.some((it) => it.id === 'gloamPearl'));
  assert.ok(JSON.stringify(took.bag).includes('gloamPearl'));
  assert.equal(took.line.id, 'gloamPearlTake');
});
