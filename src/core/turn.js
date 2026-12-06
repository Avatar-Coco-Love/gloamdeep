// § turn: the game state and the turn rules, as plain data (TECH.md,
// "Turn rules are pure functions"). Nothing moves until the player acts (D-016).
// It is the front door: the other turn files' rules are passed on from here, so
// the rest of the game imports them all from this one file (D-362):
// state.js (the state and world), endturn.js (wait and a turn's end),
// creatureturn.js (the creatures' turn), fall.js (a fall and the lost bag)
// and bagturn.js (the bag's buttons and panels).
import { bumpRunes } from './runedoor.js';
import { tileAt, withTile } from './room.js';
import { formOf } from './tiles.js';
import { get } from './registry.js';
import { guardWakes } from './relic.js';
import { say } from './lines.js';
import { enemyAt, hitEnemy, rings, sinks, skinned, suresOf, DROP_CHANCE, RARE_CHANCE } from './enemies.js';
import { dropOf, boonHit, healOf, rareChance } from './boon.js';
import { rng, seedFor } from './rng.js';
import { lightAt, openSide } from './lights.js';
import { mountAt } from './mount.js';
import { inDaylight } from './daytime.js';
import { takeStairs } from './stairs.js';
import { lampeaterBeaten, sealArena, hallWarns, doorAfterLeap } from './beaten.js';
import { follow } from './follow.js';
import { wakeStone } from './wake.js';
import { offEdge, walkOff } from './openings.js';
import { xpOf, gain } from './xp.js';
import { bagAdd, bagSize, isFlask, noRoom } from './bag.js';
import { note, fresh } from './events.js';
import { noteTaken } from './regrow.js';
import { spread, heap } from './spread.js';
import { DIRS, passTurn, maxHealth } from './state.js';
import { endTurn } from './endturn.js';
import { fleeOrStand } from './creatureturn.js';
import { fetchBag } from './fall.js';
import { sleep, tired } from './sleep.js';
import { fangMend } from './fang.js';
import { personAt } from './people.js';
import { dig, talk } from './rescue.js';
import { bumpKnot } from './spark.js';
import { toolFits, bumpsFor } from './gear.js';
import { bumpWater } from './fishing.js';
import { takePrize } from './prize.js';
import { driveOut } from './roost.js';
import { fallen } from './bones.js';
import { digsStump, digStump } from './shovel.js';
import { misses } from './stiff.js';
import { knocks, knockOf } from './fist.js';
import { leap as leapWith } from './leap.js';

export { DIRS, FIRST_START, HERO_HEALTH, maxHealth, makeState, makeWorld, newJourney, itemAt, toward } from './state.js';
export { wait } from './endturn.js';
export { nextMoves, creatureList } from './creatureturn.js';
export { startOver, fallView } from './fall.js';
export { sleepOut, canSleepOut, noSleepOut, warm, campAsks } from './sleepout.js';
import { noSleepOut, chased } from './sleepout.js';
import { litAt } from './sight.js';
import { hasGift, bumpGift, giftReady, laterGift } from './gift.js';
import { chats, bumpChat } from './chat.js';
export { sit, canSit, stoke, canStoke } from './fireside.js';
export { pour, makeFrom, makeAt, eat, hold, setDown, takeDown, shelve, canShelve, kindle, canKindle, plant, canPlant, pick, canPick, feed, canFeed, panelBeside, setSides, look, pourByItself, sortTheBag } from './bagturn.js';

// § step: (state, direction) → new state. Walking into something solid
// changes nothing and passes no turn, so the same state comes back (D-043).
// A passed turn burns oil while the lantern is lit (D-037, D-026). An item on
// the new tile is then picked up (pickUp). The oil lines look at the oil after
// both (D-096). Walking into an enemy attacks it (D-017), and into an unlit
// torch's wall lights it (D-121). Stepping onto a sleeping waystone's plate
// wakes it (D-591). Stepping onto stairs takes them, before the
// enemies left behind can act (D-132); one chasing near follows (D-925). Walking off an edge through an
// opening does the same, into the room beyond (D-197); elsewhere the edge is
// wall. Every passed turn ends with the enemies' turn (D-114), in the room
// the hero ends it in, but for the first step into a room (D-446). A tile walked onto is a `step` event (events.js).
export function step(state, dir) {
  state = doorAfterLeap(state); // a journey saved under Leap's card: its door sinks open now (D-992)
  const [dx, dy] = DIRS[dir];
  const x = state.hero.x + dx, y = state.hero.y + dy;
  if (offEdge(state.room, x, y)) {
    const out = walkOff(note(passTurn(state), 'step'), dir);
    return out ? endTurn(state, follow(state, hallWarns(out, state.place), state.hero)) : state; // the hallway's warning (D-956) // a creature chasing near comes after (follow.js, D-925)
  }
  const tile = tileAt(state.room, x, y);
  const flyer = tile.solid && tile.low && enemyAt(state, x, y); // one that flies, over water or a low thing: struck as on the floor, rod held or not (D-718, D-900)
  if (flyer) return attack(state, flyer);
  if (tile.solid) {
    if (tile.sleeps) return tired(state) && chased(state) ? say(state, 'sleepChased') : sleep(state, x, y); // the bed (D-488), not with a creature after the hero, free, as outside (D-856)
    if (tile.camps) return say(state, noSleepOut(state) ?? 'notTired'); // the bedroll from dusk: its ask opens instead (main.js), or why not, free (D-804)
    if (tile.dig) return dig(state, x, y); // rubble, freeing the one trapped behind it (D-491)
    if (tile.frees) return bumpKnot(state, x, y); // the knot of gloam: lit, it melts and the spark is free; dark, it holds (D-1024)
    if (minable(state.room, x, y)) return mine(state, x, y);
    if (tile.cast && state.tool === 'rod') return endTurn(state, bumpWater(state, x, y)); // the home pond or a cave pool: cast or pull, a turn (D-610, D-618)
    if (tile.prize) return takePrize(state, x, y); // a vault's prize on its plinth, a turn (D-896)
    if (tile.bump) return say(state, state.leap && tile.bumpLeap || tile.bump); // a bare bush: its line, free (D-531); the Gap's own once Leap is learnt (D-969)
    const runed = bumpRunes(state, x, y); // the rune wall from in front: lit, its line; dark, it sinks open (D-927, D-929)
    if (runed) return runed;
    return tile.mine?.edge ? say(state, tile.mine.edge) : lightTorch(state, x, y); // an edge tree: its line, free (D-321)
  }
  const foe = enemyAt(state, x, y);
  if (foe && !foe.pile) return attack(state, foe);
  const person = personAt(state, x, y);
  if (person?.leaves !== undefined) return talk(state, person); // freed and waiting: their waiting lines, free, and they leave `waits[1]` turns after (D-496)
  if (hasGift(person)) return bumpGift(state, person); // at home, a gift not yet given: given, or kept for a bump with room (D-1016)
  if (giftReady(state, person)) return laterGift(state, person); // a later gift, 3 days on: in their talk box, or kept for room (D-1018)
  if (chats(person)) return bumpChat(state, person); // at home with a talk box: its line, free; the box opens (main.js, D-1017)
  if (person) return say(state, get(person.id)[person.home ? 'home' : 'calls']); // a person speaks, free (D-490); at home, their home lines (D-492)
  if (digsStump(state, x, y)) return digStump(state, x, y); // the shovel held: a stump dug out, the hero staying put (D-926)
  let next = note(passTurn({ ...state, hero: { x, y } }), 'step');
  if (foe) next = scatter(next, foe, state.hero); // a pile of bones, scattered: its drop lies here, taken at once (D-731)
  for (const found of next.items.filter((it) => it.x === x && it.y === y)) next = pickUp(next, found); // a bag where you fell may share a tile
  next = guardWakes(next); // the locket taken wakes its warden (D-874)
  const down = takeStairs(next);
  return endTurn(state, down ? follow(next, down, next.hero) : wakeStone(sealArena(next))); // the arena's way in seals behind the hero (D-956); a creature chasing near comes after, down or up too (D-925)
}

// § leap (D-962): (state, dir) → the hero 2 tiles on, over the tile between, a turn; blocked, its line, free (leap.js)
export const leap = (state, dir) => leapWith(state, dir, step);

// § pick up: a flask goes into the bag, and stays on the floor when the bag
// has no room (D-247), or with its full line when it holds some (D-250, D-333);
// an oilcap the same, saying one of its lines as it goes in (D-296, D-297). A herb, hurt, heals, never above full, and is gone with its
// line (D-155); at full health it goes into the bag, silent (D-511). Any find with no
// room stays, with its kind's full line when one is carried, else "Your bag is full."
// (noRoom, H-02, D-864). A weapon goes
// into an empty hand with its line (D-252); with one held, into the bag, 1 a
// slot, with its `bagged` line, and with no room it stays, "Your bag is full."
// (D-479). A stack of one kind left over (D-934) goes in whole, what doesn't fit staying
// with its full line. Taken is a `take` event, a herb eaten an `eat`.
// Either way it goes on the room's taken list, to grow back (regrow.js, D-306).
function pickUp(state, found) {
  const entry = get(found.id), id = found.id;
  if (entry.fetch) return fetchBag(state, found);
  if (found.dropped) return takeBack(state, found);
  if (entry.learns) return note(say({ ...state, items: state.items.filter((it) => it !== found), [entry.learns]: true }, entry.says), 'learn', { id: entry.learns }); // Leap's find, used up: learnt, its card next (main.js, D-992)
  const gone = { items: state.items.filter((it) => it !== found), taken: noteTaken(state, found).taken };
  if (entry.ember) return note(say({ ...state, ...gone, foundEmbers: (state.foundEmbers || 0) + 1 }, entry.says), 'take', { id }); // 1 more ember for Growth (D-896)
  if (entry.hold && !state.held) return note(say({ ...state, ...gone, held: id }, entry.says), 'take', { id });
  if (entry.eatHurt && state.health < maxHealth(state)) return note(say({ ...state, ...gone, health: Math.min(maxHealth(state), state.health + healOf(state, entry)) }, entry.eats), 'eat', { id });
  if (entry.hold) {
    const bag = bagAdd(state.bag, id, undefined, bagSize(state));
    return bag ? note(say({ ...state, ...gone, bag }, entry.bagged), 'take', { id }) : say(state, 'bagFull');
  }
  if (entry.bag) {
    const want = found.n ?? 1, dev = found.spawned && isFlask(id) ? { devFlasks: (state.devFlasks || 0) + 1 } : {}; // a spawned flask is kept count of (D-720)
    let bag = state.bag, n = 0;
    for (let b; n < want && (b = bagAdd(bag, id, found.form, bagSize(state))); n++) bag = b; // a stack goes in whole, as much as fits (D-934)
    if (!n) return say(state, noRoom(state.bag, id));
    const items = n < want ? [...gone.items, { ...found, n: want - n }] : gone.items, next = { ...state, ...gone, items, bag, ...dev };
    return note(n < want ? say(next, noRoom(bag, id)) : entry.says ? say(next, entry.says) : next, 'take', { id });
  }
  return state;
}

// § take back: a stack the hero dropped goes back in whole, silent, never eaten
// or held, and never grows back; what doesn't fit stays, "Your bag is full.", or with
// room left, a one-of-a-kind piece's own line (D-546, H-18, D-864)
function takeBack(state, found) {
  let bag = state.bag, n = 0;
  for (let b; n < found.n && (b = bagAdd(bag, found.id, found.form, bagSize(state))); n++) bag = b;
  const line = noRoom(bag, found.id, bagSize(state));
  if (!n) return say(state, line);
  const items = state.items.filter((it) => it !== found), left = n < found.n ? [{ ...found, n: found.n - n }] : [];
  const next = note({ ...state, bag, items: [...items, ...left] }, 'take', { id: found.id });
  return left.length ? say(next, line) : next;
}

// § drop: Drop on bag slot i sets its whole stack down on the hero's tile, free,
// "You set it down." (D-546). It joins what already lies there, never swapped (D-936): a
// stack of its own kind left there, dropped or left over (D-934), grows by it; else it lies
// beside the rest, a tile holding several kinds (Q-110).
export function drop(state, i) {
  const s = state.bag[i];
  if (!s) return state;
  const { x, y } = state.hero, same = (it) => it.x === x && it.y === y && it.id === s.id && it.form === s.form && (it.dropped || it.once);
  const was = state.items.find(same), pile = { ...s, x, y, dropped: true, ...(was && { n: (was.n ?? 1) + s.n }) };
  const items = [...state.items.filter((it) => it !== was), pile];
  return say(fresh({ ...state, bag: state.bag.filter((o, j) => j !== i), items }), 'setDown');
}

// § attack: the hero swings the lantern at the foe and stays put (D-109),
// or the weapon held, which hits for its own `hit` (D-252). It passes a turn
// like a step, so oil burns (D-111). One that may flee flees or stands (D-301).
// The foe's line is said, and an oil line
// said on the same turn replaces it (D-112). A foe beaten is worth experience, its hearts and bite (D-245, D-371).
// It is a `hit` event, and a foe beaten a `beat` too, `unmet` when the Bestiary hadn't met it (D-630), `spawned` when the dev tools made it (D-720). A foe beaten may leave a drop (dropFrom).
// A weapon that hits `through` (the spear) hits the creature awake behind the foe too,
// in the line from the hero, for that much; the foe's line is the one said (D-479).
// A weapon that `knocks` (the Warden's Fist) knocks the foe still standing a tile back (knockBack, D-888).
// While stiff, 1 swing in 3 misses: a `miss` event, the turn passed, its line (stiff.js, D-759).
export const LANTERN_HIT = 1; // two hits kill the rat (D-110)
export const heroHit = (state) => ((state.held && get(state.held)?.hit) || LANTERN_HIT) + boonHit(state);
// The creature awake behind `foe`, seen from the hero, that the weapon held hits too, or null
export function behind(state, foe) {
  if (!(state.held && get(state.held)?.through)) return null;
  const e = enemyAt(state, 2 * foe.x - state.hero.x, 2 * foe.y - state.hero.y);
  return e && !e.asleep && !e.under && !e.pile ? e : null; // not one under the earth (D-726), nor a pile of bones (D-731)
}
function attack(state, foe) {
  if (foe.under) return say(state, get(foe.id).underSay); // under the earth, out of reach: its line, free (D-726)
  if (foe.asleep) return wake(state, foe);
  if (misses(state)) return endTurn(state, say(note(passTurn(state), 'miss', { id: foe.id, held: state.held }), 'stiffMiss')); // stiff: the swing goes wide, nothing hurt (D-759)
  const back = behind(state, foe), first = strike(state, foe, heroHit(state));
  const both = back ? strike(first.state, back, get(state.held).through + boonHit(state)) : null;
  const shove = knocks(state) && !first.beaten && !first.rang && !first.sank && !get(foe.id).sinks ? knockBack((both || first).state, foe) : null; // the Warden's Fist (fist.js, D-888); the light holds the Lampeater where it is (D-944)
  let next = note(passTurn((shove || both || first).state), 'hit', { id: foe.id, held: state.held, ...(first.rang && { rang: true }), ...(first.sank && { sank: true }) }); // rang off stone: no flash (D-937); sank into the gloam, nor (D-941)
  if (back) next = note(next, 'hit', { id: back.id, held: state.held, ...(both.sank && { sank: true }) }); // the one behind sank into the gloam too: no flash (F-7)
  if (shove?.into) next = note(next, 'hit', { id: shove.into.id, held: state.held, ...(shove.intoSank && { sank: true }) });
  const beaten = [[first.beaten, foe], [both?.beaten, back], ...(shove?.beaten || [])];
  for (const [id, e] of beaten) if (id) next = note(gain(next, xpOf(get(id))), 'beat', { id, ...(!e.met && { unmet: true }), ...(e.spawned && { spawned: true }), ...(e.ash && { ash: true }) }); // beaten in the dark, met too (D-630); one spawned, marked (D-720); one from a snuffed bowl too (D-949)
  let said = shove?.name ? say(next, 'foeSlamInto', get(foe.id).name.toLowerCase(), shove.name) : say(next, first.line);
  for (const [id, e] of beaten) if (id) said = fangMend(said, e); // the Fang Charm's heart back (D-809)
  return endTurn(state, lampeaterBeaten(said)); // the gloamlings crumble, Leap's find lying (D-953, D-992)
}
// § knock back (D-888): the Fist's foe, hit and standing, knocked a tile on (knockOf): onto a free
// tile it slides there; into a wall it loses 1, into a creature both lose 1, each as a hit of the
// hero's. → { state, name, into, beaten } with what it hit named, the creature hit, those beaten.
function knockBack(state, foe) {
  const e = enemyAt(state, foe.x, foe.y), way = e && !e.pile && knockOf(state, e);
  if (!way) return null;
  if (way.to) return { state: { ...state, enemies: state.enemies.map((o) => (o === e ? { ...o, ...way.to } : o)) } };
  const hurt = strike(state, e, 1), into = way.foe && strike(hurt.state, way.foe, 1);
  return { state: (into || hurt).state, name: way.wall || get(way.foe.id).name.toLowerCase(), into: way.foe, intoSank: !!into?.sank, beaten: [[hurt.beaten, e], [into?.beaten, way.foe]] };
}
// One creature hit for `damage`: the state with it hurt, fled or gone and its drop
// lying, the line it says, and its id when beaten
// A blow on stone rings off it, hurting nothing, `rang` (D-937); a `skin` takes its share of the rest.
function strike(state, foe, damage) {
  const entry = get(foe.id);
  if (rings(foe)) return { state, line: entry.rings, beaten: false, rang: true };
  if (sinks(foe, litAt(state, foe.x, foe.y))) return { state, line: entry.sinks, beaten: false, sank: true }; // into the Lampeater's gloam, unless caught in light (D-941, D-944)
  const hit = hitEnemy(state.enemies, foe, entry, skinned(foe, damage));
  const dead = hit.length < state.enemies.length;
  if (dead && entry.rises) return { state: { ...state, enemies: state.enemies.map((e) => (e === foe ? fallen(foe, entry) : e)) }, line: entry.falls, beaten: false }; // a pile of bones, not beaten yet (D-731)
  const { enemies, stands } = fleeOrStand(state, hit, foe);
  const items = dead ? dropFrom({ ...state, enemies: hit }, foe, entry) : state.items; // the fallen one's tile is free
  return { state: { ...state, enemies, items }, line: dead ? entry.die : stands ? entry.stands : entry.hurt, beaten: dead && foe.id };
}

// § drop: the items with a beaten foe's `sure` find, always (the warden's Fist, D-888), and what it `drops`, about 1 time in 2 (D-453), on the
// tile where it fell, beside whatever already lies there (D-727). The coin is seeded, as a
// flee's is, from the seed, the turn and its tile (D-474), so a replay drops the same.
// Its `rare` one has a coin of its own from the same seed, about 1 in 10; with both,
// the rare lies on the nearest open tile (D-476); Keen Eye makes the part 3 in 4 (D-596); a worn charm makes it about 1 in 5 (D-486), Lucky Find adds 15 in 100 (D-599). It never grows back, so it lies there until taken (D-474).
function dropFrom(state, foe, entry) {
  if (foe.ash) return state.items; // one from a snuffed bowl drops nothing (D-949)
  const r = rng(seedFor(state.seed ^ state.turn, foe.x * 64 + foe.y + 4096));
  const ids = [...suresOf(entry), entry.drops && r() < dropOf(state, DROP_CHANCE) && entry.drops, entry.rare && r() < rareChance(state, RARE_CHANCE) && entry.rare].filter(Boolean);
  const at = spread(state, foe.x, foe.y, ids.length, 'stack');
  return [...state.items, ...ids.map((id, i) => ({ id, ...at[i] }))];
}

// § scatter (D-731): the hero steps onto a pile of bones (bones.js) and it is gone for good:
// beaten now, with its experience, its `beat` event and its drop on the tile, and its `scatters`
// line. A `scatter` event too, for its rattle. `from`: where the hero stepped from, so the drop
// lies on the pile's own tile, under the hero, as if dropped before the step.
function scatter(state, foe, from) {
  const entry = get(foe.id), enemies = state.enemies.filter((e) => e !== foe);
  const next = { ...state, enemies, items: dropFrom({ ...state, hero: from, enemies }, foe, entry) };
  const beat = note(gain(next, xpOf(entry)), 'beat', { id: foe.id, ...(!foe.met && { unmet: true }), ...(foe.spawned && { spawned: true }), ...(foe.ash && { ash: true }) });
  return fangMend(say(note(beat, 'scatter', { id: foe.id }), entry.scatters), foe); // the Fang Charm's heart back (D-809)
}

// § wake: bumping a creature asleep in disguise wakes it, with no harm and no
// sound. It passes a turn like a step; the creature stirs and does nothing that
// turn, so the hero has a step's start (D-368). It is a `wake` event.
function wake(state, foe) {
  const { asleep, ...woken } = foe, enemies = state.enemies.map((e) => (e === foe ? { ...woken, stirs: true } : e));
  return endTurn(state, say(note(passTurn({ ...state, enemies }), 'wake', { id: foe.id }), get(foe.id).wakes));
}

// § light a torch: walking into the wall of an unlit torch, from the tile it
// faces, lights it for good (D-121). It passes a turn like a step (D-122);
// the hit's rules for lines apply (D-124). With the lantern off nothing
// happens and no turn passes, but the line says why (D-122). Lit, it is a `torch` event.
function lightTorch(state, x, y) {
  const torch = lightAt(state, x, y), entry = torch && get(torch.id);
  if (!entry?.lightsTo) return state;
  const side = openSide(mountAt(state.room, x, y), x, y);
  if (!side || side.x !== state.hero.x || side.y !== state.hero.y) return state;
  if (!state.lit) return say(state, 'lanternDark');
  const lights = state.lights.map((l) => (l === torch ? { ...l, id: entry.lightsTo } : l));
  return endTurn(state, note(say(passTurn({ ...state, lights }), 'torchLit'), 'torch'));
}

// § mine: walking into a deposit bumps it, a turn each, like a hit, with its
// `chips` line in turn (O2). The room keeps each one's bumps in `chips`, by
// tile. The last bump breaks it to floor, or to what it `leaves` (a tree, a
// stump, W3), and its `n` (one unless said) drops go into the bag with its
// `breaks` line, in the tile's look when it has `forms` (else what it leaves);
// with no room for one, its `full` line is said, free, and it holds. With room
// for fewer than `n`, the rest lies as one stack on its tile, or the nearest open
// one, never to grow back (W2, D-316; W3, D-317; one stack, D-934).
// Broken, it goes on the room's taken list, to grow back (regrow.js, O3); its
// cracks, before that, stay until it breaks.
// Each bump is a `chip` event, and the drops a `take`. One that `needs` a tool (a
// copper vein, the pick, D-480) is bumped only with it in the Tool slot (D-552),
// or one that works `as` it (D-810); without, its `hard` line, free. A tool `quick`
// on the tile breaks it in its own count of bumps (bumpsFor, D-810).
function mine(state, x, y) {
  const tile = tileAt(state.room, x, y), { chips, drops, n: count = 1, breaks, full, leaves = 'floor', needs, hard } = tile.mine;
  if (needs && !toolFits(state, needs)) return say(state, hard);
  const hits = bumpsFor(state, tile.id, tile.mine.hits);
  const key = `${x},${y}`, n = (state.room.chips?.[key] ?? 0) + 1;
  const { [key]: was, ...rest } = state.room.chips ?? {};
  if (n < hits) {
    const room = { ...state.room, chips: { ...rest, [key]: n } };
    return endTurn(state, driveOut(say(note(passTurn({ ...state, room }), 'chip', { id: tile.id, n }), chips[n - 1]), x, y)); // a flyer in the tree driven out (D-922)
  }
  const after = get(leaves), looks = tile.forms ? tile : after.forms ? after : null;
  const form = looks ? formOf(looks, x, y) : undefined;
  let bag = state.bag, taken = 0;
  for (let more; taken < count && (more = bagAdd(bag, drops, form, bagSize(state))); taken++) bag = more;
  if (!taken && !tile.mine.fallsFull) return say(state, full || get(drops).full); // a tree falls all the same, its wood on the floor (D-924)
  const room = { ...withTile(state.room, x, y, after), chips: rest };
  const left = heap({ ...state, room }, x, y, drops, count - taken, after.solid, form); // never on a bare bush (D-531); one stack (D-934)
  const passed = passTurn({ ...state, room, bag, items: [...state.items, ...left] });
  const broke = note(noteTaken(passed, { id: tile.id, x, y }), 'chip', { id: tile.id, n, broke: true });
  const next = taken ? note(broke, 'take', { id: drops }) : broke;
  return endTurn(state, driveOut(say(next, taken ? breaks : full || get(drops).full), x, y, true)); // one still in, out onto the stump (D-922)
}

// Whether the solid tile at x, y can be mined: it has `mine`, and one only `inner`
// (a tree, W3) is off the room's edge, which stays its wall
function minable(room, x, y) {
  const m = tileAt(room, x, y).mine;
  return !!m && !(m.inner && (x === 0 || y === 0 || x === room.cols - 1 || y === room.rows - 1));
}

// § switch: the lantern on or off, whenever the player likes. It is free:
// no turn passes and no oil burns (D-015, D-080, D-081). A `lantern` event, on a list of its own.
export const switchLantern = (state) => note(fresh({ ...state, lit: !state.lit }), 'lantern', { lit: !state.lit });
// With the lantern set to By itself (D-210): out as the hero comes into daylight,
// or dawn comes, lit again as they leave it, or dusk falls (D-217); else the state
// as it is. Only at that change, so the player's own switch between holds. It is
// free, like the switch, and adds a `lantern` event to the turn's.
export function followDaylight(before, after) {
  const was = inDaylight(before), now = inDaylight(after);
  return was === now || after.lit === was ? after : note({ ...after, lit: was }, 'lantern', { lit: was });
}
