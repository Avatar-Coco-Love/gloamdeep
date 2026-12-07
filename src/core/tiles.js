// § tiles: every tile kind, keyed by id (D-040, D-048). `letter` is how a
// room map writes it. registry.js gathers this table with the other kinds. A tile
// the hero built and set down is `made`: the map shows it in wood brown, not as a wall (D-898). A solid
// tile that is `low` (water, what the hero built, bushes, fallen branches, rubble, plinths and
// braziers) is flown over by a creature that `flies` (D-718, D-900).
import { DAY_TURNS } from './daytime.js';
import { hash } from './noise.js';

// The stairs' glow: the art's stairs violet (#a58ce0), faint (D-134), and since
// D-194 half as bright, reaching 1 tile: the stairs and a touch beside them.
const GLOW = { reach: 1, cr: 0.325, cg: 0.275, cb: 0.44 };

// A burning campfire's glow (D-757): the torch's colour (lights.js), blazing reaching 3 tiles as a
// torch does, embers 2
const FIRE_COLOUR = { cr: 1.2, cg: 0.78, cb: 0.42 };
const FIRE = { blazing: { reach: 3, ...FIRE_COLOUR }, embers: { reach: 2, ...FIRE_COLOUR } };

export const TILES = {
  wall: { id: 'wall', kind: 'tile', letter: '#', name: 'Wall', solid: true, blocksLight: true },
  // A still pool's water (D-500): solid until the hero can swim (Q-039), light passing over it
  // Bumped with the rod in the Tool slot (`cast`), it is fished: the home pond and every cave pool (D-610, D-618)
  water: { id: 'water', kind: 'tile', letter: '~', name: 'Water', solid: true, low: true, blocksLight: false, cast: true },
  floor: { id: 'floor', kind: 'tile', letter: '.', name: 'Floor', solid: false, blocksLight: false },
  // One round tree a tile, in the woods (D-209): solid, and the view stops at it.
  // Chopped as a deposit is mined (W3, D-317): 4 bumps fell it for 3 Wood, but never
  // on the room's edge (`inner`), where a bump says its `edge` line, free (D-321), and it
  // `leaves` a stump, in the stump's look. It grows back on that stump (`on`), its own
  // tile, after 3 days, out of sight, even where it cuts the room (D-924). `fallsFull`: with no
  // room in the bag the fourth bump fells it all the same, the wood on the floor (D-924). `chops`: each bump a chop, and the last plays the sound
  // it names, a chop, a creak and a crash (render/sound.js, D-842).
  tree: { id: 'tree', kind: 'tile', letter: 'T', name: 'Tree', solid: true, blocksLight: true, regrow: 3 * DAY_TURNS, near: 0, on: 'stump',
    mine: { hits: 4, chips: ['treeHack', 'treeChips', 'treeGroan'], drops: 'wood', n: 3, breaks: 'treeTake', full: 'woodFull', fallsFull: true, leaves: 'stump', inner: true, edge: 'treeEdge' }, chops: 'treeFall' },
  // What a felled tree leaves (W3, D-317): walked over, light passes over it; one of
  // `forms` looks, picked by its tile (a clean cut, splintered, mossy with roots).
  stump: { id: 'stump', kind: 'tile', letter: 'S', name: 'Stump', solid: false, blocksLight: false, forms: 3 },
  // The first cave's mouth on a woods edge, with a rock either side (D-211). Walking
  // off the edge from the mouth goes into the cave, as through any opening (D-197).
  // One of its `looks`, picked by the seed (mouthOf, D-744): the broken seal, as it leads into
  // the crypt (D-745). `caveLooks`, the small arch and the craggy cave, wait for later cave mouths.
  caveMouth: { id: 'caveMouth', kind: 'tile', letter: 'M', name: 'Cave mouth', solid: false, blocksLight: false, looks: ['seal'], caveLooks: ['arch', 'craggy'] },
  outcrop: { id: 'outcrop', kind: 'tile', letter: 'R', name: 'Rock', solid: true, blocksLight: true },
  // A round boulder on a cave floor (D-282, D-311): solid, but light passes over it.
  // Bumped `mine.hits` times, a turn each, with its `chips` lines, it breaks to floor and
  // `drops` goes into the bag with its `breaks` line (turn.js, O2). Broken, it grows
  // back after 3 days, out of sight, as things picked do, within `near` steps of where
  // it stood (regrow.js, O3, D-313). `clinks`: stone, each bump a clink and the break a
  // crumble (render/sound.js, D-825), as the copper vein and rubble do.
  deposit: { id: 'deposit', kind: 'tile', letter: 'O', name: 'Deposit', solid: true, blocksLight: false, regrow: 3 * DAY_TURNS, near: 2,
    mine: { hits: 3, chips: ['depositChip', 'depositCrack'], drops: 'stone', breaks: 'stoneTake' }, clinks: true },
  // A copper vein, a boulder flecked with copper, one in each Cave room from depth 3 (D-480):
  // mined as a deposit is, but only with the pick it `needs` in the Tool slot (D-552); without, its `hard`
  // line, free. 4 bumps give a Copper Ore; it grows back after 6 days, slower than stone.
  vein: { id: 'vein', kind: 'tile', letter: 'V', name: 'Copper vein', solid: true, blocksLight: false, regrow: 6 * DAY_TURNS, near: 2,
    mine: { hits: 4, chips: ['veinChip', 'veinChip2', 'veinCrack'], drops: 'copperOre', breaks: 'copperOreTake', needs: 'pick', hard: 'veinHard' }, clinks: true },
  // A fallen branch on the woods floor (W2, D-316): mined as a deposit is, but 2 bumps
  // give `n` Wood. It lies in one of `forms` looks, picked by its tile (formOf), and the
  // Wood it gives takes that look. With room for fewer than `n`, the rest lies on its
  // tile as a stick that never grows back (`once`); with none, its `full` line, free.
  // `chops` as a tree does, and as it snaps a last chop and a light knock (D-843).
  branch: { id: 'branch', kind: 'tile', letter: 'F', name: 'Fallen branch', solid: true, low: true, blocksLight: false, regrow: 3 * DAY_TURNS, near: 2, forms: 3,
    mine: { hits: 2, chips: ['branchCreak'], drops: 'wood', n: 2, breaks: 'branchTake', full: 'woodFull' }, chops: 'branchSnap' },
  // A gloamberry bush in the woods (step 13b, D-531): solid, light passing over it. One
  // bump picks its `n` 2 Gloamberries and `leaves` it bare, on its own tile; the bare bush
  // fills again there (`on`) 300 turns later, out of sight. With no room, its `full` line, free.
  berryBush: { id: 'berryBush', kind: 'tile', letter: 'G', name: 'Gloamberry bush', solid: true, low: true, blocksLight: false, regrow: DAY_TURNS, near: 0, on: 'bareBush',
    mine: { hits: 1, chips: [], drops: 'gloamberry', n: 2, breaks: 'gloamberryTake', full: 'gloamberryFull', leaves: 'bareBush' } },
  // A picked gloamberry bush (D-531): solid, light passing over it; a bump says its `bump` line, free.
  bareBush: { id: 'bareBush', kind: 'tile', letter: 'H', name: 'Bare bush', solid: true, low: true, blocksLight: false, bump: 'bushBare' },
  // A workbench set down on the surface (WB2, D-322): solid like a tree, but light
  // passes over it, as over a deposit. Bumping it opens its `panel` (WB3, D-323), where
  // Deconstruct `takes` it back into the bag as the item `workbench`.
  bench: { id: 'bench', kind: 'tile', letter: 'W', name: 'Workbench', solid: true, low: true, made: true, blocksLight: false, panel: 'bench', takes: { item: 'workbench', says: 'benchTake' } },
  // A stash chest set down on the surface, the bench's way (CH2, D-329): solid like a
  // tree, light passing over it; bumping it opens its panel, 12 slots (CH3, D-330),
  // where Deconstruct chest `takes` it back into the bag, only when empty (CH5).
  stash: { id: 'stash', kind: 'tile', letter: 'C', name: 'Stash Chest', solid: true, low: true, made: true, blocksLight: false, panel: 'chest', takes: { item: 'chest', says: 'chestTake', empty: 'chestNotEmpty' } },
  // A bed set down on the surface, the bench's way (D-488): solid, light passing over it.
  // Bumped at night it `sleeps` (sleep.js); by day it opens its ask card, Deconstruct bed?,
  // where Yes `takes` it back into the bag.
  bedstead: { id: 'bedstead', kind: 'tile', letter: 'B', name: 'Bed', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', sleeps: true, takes: { item: 'bed', says: 'bedTake' } },
  // The Fur Bedroll set down on the surface, the bed's way (D-804): solid, light passing over it.
  // Bumped from dusk it `camps`: Sleep here until morning? as the moon button asks, with no creature
  // after the hero (sleepout.js); by day its ask card, Roll up the bedroll?, `takes` it back.
  bedroll: { id: 'bedroll', kind: 'tile', letter: 'f', name: 'Fur Bedroll', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', camps: true, takes: { item: 'furBedroll', says: 'bedrollTake' } },
  // A garden bed set down on the surface, the bed's way (garden step 2, D-565): solid, light
  // passing over it. Bumped, it opens the bed's card (D-566): Plant `plants` a Gloamberry
  // Seed from the bag, turning it into the sprout's tile; Deconstruct `takes` it back. A
  // `garden` tile's card shows Plant and Deconstruct, not Yes and No.
  plot: { id: 'plot', kind: 'tile', letter: 'P', name: 'Garden Bed', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', garden: true, takes: { item: 'gardenBed', says: 'gardenBedTake' },
    plants: { seed: 'gloamberrySeed', into: 'sprout', says: 'gardenBedPlant' } },
  // A garden bed with a seed planted, a sprout showing (garden step 3, D-566). Its card's
  // Deconstruct gives back the bed and `also` the seed, when the bag has room for it.
  // It `grows` into the grown bed a day of turns after planting, every turn counting (garden.js, D-567).
  sprout: { id: 'sprout', kind: 'tile', letter: 'Q', name: 'Garden Bed', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', garden: true, takes: { item: 'gardenBed', says: 'gardenBedTake', also: 'gloamberrySeed' },
    grows: { into: 'berryBed', turns: DAY_TURNS }, feeds: { item: 'batGuano', into: 'fedSprout', says: 'gardenBedFeed' } },
  // A sprout fed 1 Bat Guano from its card's Feed (garden step 6, D-569), a few dark flecks on its
  // soil: it grows in half the time, counted from planting, the same clock. Once is enough, so
  // Feed is dim on it; picked, it goes back to a plain sprout that needs feeding again.
  fedSprout: { id: 'fedSprout', kind: 'tile', letter: 'J', name: 'Garden Bed', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', garden: true, fed: true, takes: { item: 'gardenBed', says: 'gardenBedTake', also: 'gloamberrySeed' },
    grows: { into: 'berryBed', turns: DAY_TURNS / 2 } },
  // The sprout grown, a small gloamberry bush in the bed, its berries ripe (garden step 4,
  // D-567). The same card; taken down, it gives back the bed and the seed, as the sprout does.
  // Its card's Pick `picks` its `n` 3 Gloamberries, the bed going back `into` a sprout that
  // grows again (garden step 5, D-568); with no room, the wild bush's `full` line.
  berryBed: { id: 'berryBed', kind: 'tile', letter: 'K', name: 'Garden Bed', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', garden: true, takes: { item: 'gardenBed', says: 'gardenBedTake', also: 'gloamberrySeed' },
    picks: { drops: 'gloamberry', n: 3, into: 'sprout', says: 'gardenBedPick', full: 'gloamberryFull' } },
  // The relic shelf set down on the surface, the bed's way (D-690): solid, light passing over
  // it. Bumped, day or night, it opens the bed's ask card, Deconstruct shelf?, its note
  // "Nothing on it yet.", where Yes `takes` it back into the bag. Bumped with the locket in
  // the bag, it asks Set the locket on the shelf? instead, where Yes `shelves` it (D-693).
  relicShelf: { id: 'relicShelf', kind: 'tile', letter: 'L', name: 'Shelf', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', takes: { item: 'shelf', says: 'shelfTake' },
    shelves: { relic: 'locket', into: 'locketShelf', says: 'locketShelfSet' } },
  // The shelf with the locket on it (D-693): it stays there for good. Bumped, it asks
  // Deconstruct shelf?, "The locket rests here."; Yes gives back the shelf and `also` the
  // locket, `both` or neither: with no room for both, "Your bag is full." and they stay.
  // It shows the locket small on its top shelf, with the relics' glow (drawRelics).
  locketShelf: { id: 'locketShelf', kind: 'tile', letter: 'N', name: 'Shelf', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', relic: 'locket', takes: { item: 'shelf', says: 'shelfTake', also: 'locket', both: true } },
  // The Lampeater Jar set down on the surface, the shelf's way (D-1028): solid, light passing over
  // it. Bumped, day or night, it opens the bed's ask card, Deconstruct jar?, where Yes `takes` it
  // back into the bag. Its two pink eyes glow in the dark (drawJarEyes).
  jarStand: { id: 'jarStand', kind: 'tile', letter: 'v', name: 'Lampeater Jar', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', takes: { item: 'lampeaterJar', says: 'lampeaterJarTake' } },
  // The Mortar and Pestle set down on the surface, the bed's way (D-786): solid, light passing
  // over it. Bumped, day or night, it opens the workbench's card under its `title`, listing its
  // `makes`, each once all its parts have been held (D-826); Deconstruct `takes` it back.
  mortarStand: { id: 'mortarStand', kind: 'tile', letter: 'e', name: 'Mortar and Pestle', solid: true, low: true, made: true, blocksLight: false, panel: 'bench', title: 'MORTAR', makes: ['glowDraught', 'slowburn', 'mendingDraught', 'wardDraught', 'spitproofDraught', 'shadeDraught'], at: 'at the mortar', takes: { item: 'mortar', says: 'mortarTake' } },
  // A torch's stone foot, set down from the bag anywhere (D-478): solid like the bench,
  // light passing over it, with a lit torch on it (mount.js) until it burns out.
  torchStand: { id: 'torchStand', kind: 'tile', letter: 'I', name: 'Torch', solid: true, low: true, made: true, blocksLight: false },
  // A heap of fallen rock (D-490): solid, light passing over it, so a person trapped
  // behind it is seen. It rings the peddler on depth 3. Dug by hand, `dig.hits` bumps a
  // turn each, it clears to floor and gives nothing, freeing the person beside it
  // (rescue.js, D-491); it never comes back.
  rubble: { id: 'rubble', kind: 'tile', letter: 'U', name: 'Rubble', solid: true, low: true, blocksLight: false,
    dig: { hits: 3, chips: ['rubbleDig', 'rubbleShift'], breaks: 'rubbleClear' }, clinks: true },
  // A knot of gloam holding the spark (D-1024): solid, low, light passing over it, in depth 2's
  // room with the stairs up (spark.js). Bumped with the lantern lit it melts to floor and the
  // spark is free; dark, it holds. Never comes back.
  gloamKnot: { id: 'gloamKnot', kind: 'tile', letter: 'u', name: 'Gloam knot', solid: true, low: true, blocksLight: false, frees: true },
  // The waystone's tiles (D-579, D-587), set by its plan (landmarks.js): a tall standing
  // stone on each 2 × 2 corner, solid and blocking light like rock; flagstones on the cross
  // and the plate in its middle, walked on. The plate wakes as the hero steps on it (D-591), and a
  // woken one takes the hero to another (D-593).
  standingStone: { id: 'standingStone', kind: 'tile', letter: 'Y', name: 'Waystone', solid: true, blocksLight: true },
  waystonePath: { id: 'waystonePath', kind: 'tile', letter: 'X', name: 'Waystone', solid: false, blocksLight: false },
  // Asleep, the plate `wakes` when the hero steps on it (D-591): its rune lit violet for good,
  // with the stairs' faint glow, the same in every room (wake.js)
  waystonePlate: { id: 'waystonePlate', kind: 'tile', letter: 'Z', name: 'Waystone', solid: false, blocksLight: false, wakes: 'wokenPlate' },
  wokenPlate: { id: 'wokenPlate', kind: 'tile', letter: 'A', name: 'Waystone', solid: false, blocksLight: false, glow: GLOW },
  // Stepping onto stairs takes them (D-130); they glow a faint, steady violet once found (D-134, D-194).
  stairsDown: { id: 'stairsDown', kind: 'tile', letter: '>', name: 'Stairs down', solid: false, blocksLight: false, leads: 'down', arrive: 'stairsUp', line: 'stairsDown', glow: GLOW },
  stairsUp: { id: 'stairsUp', kind: 'tile', letter: '<', name: 'Stairs up', solid: false, blocksLight: false, leads: 'up', arrive: 'stairsDown', line: 'stairsUp', glow: GLOW },
  // § campfire (D-757, Q-088's first step): a ring of stones round a fire, one in one of
  // Hearthwood's 8 rooms outside home, the seed picking the room and how lit it is. Solid,
  // light passing over it; a burning one lights round it with its `glow` (stairs.js), blazing as
  // far as a torch, embers less, and stays as it is. Cold ashes
  // bumped open the bed's ask card, Light the fire?, where Yes `kindles` it into embers for one
  // turn's oil, `oil` (oil.js), Yes grey with an empty lantern (campfire.js). A burning one
  // bumped says its first words and opens Sit by the fire? (D-844), where Yes `sits`: `heal`
  // hearts back, never above full, stiff ended, Warmed for `warm` turns (D-845), the fire one
  // level down, its `into`; Yes grey with full hearts, not stiff and Warmed as long already.
  // Embers also `stoke`: Add wood on the card spends 1 Wood, a turn, and makes them blazing.
  campfire: { id: 'campfire', kind: 'tile', letter: 'D', name: 'Campfire', solid: true, blocksLight: false, panel: 'bed', says: 'campfireHigh', fire: true, glow: FIRE.blazing, sits: { into: 'campfireEmbers', heal: 2, warm: 60, says: 'campfireSat' } },
  campfireEmbers: { id: 'campfireEmbers', kind: 'tile', letter: 'E', name: 'Campfire', solid: true, blocksLight: false, panel: 'bed', says: 'campfireCoals', fire: true, glow: FIRE.embers, sits: { into: 'campfireAshes', heal: 1, warm: 30, says: 'campfireSat' }, stokes: { item: 'wood', into: 'campfire', says: 'campfireFed' } },
  campfireAshes: { id: 'campfireAshes', kind: 'tile', letter: 'a', name: 'Campfire', solid: true, blocksLight: false, panel: 'bed', says: 'campfireAshes', fire: true, kindles: { into: 'campfireEmbers', says: 'campfireLit' } },
  // § your own campfire (D-853): one the hero built and set down (items.js `bagCampfire`), three
  // twins of the levels above, the same pictures and rules, each `into` its own twin, with their
  // own words on the card (menu.js). Cold, Take up on its card `takes` it back into the bag whole.
  ownCampfire: { id: 'ownCampfire', kind: 'tile', letter: 'g', name: 'Campfire', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', says: 'campfireHigh', fire: true, glow: FIRE.blazing, sits: { into: 'ownEmbers', heal: 2, warm: 60, says: 'campfireSat' } },
  ownEmbers: { id: 'ownEmbers', kind: 'tile', letter: 'h', name: 'Campfire', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', says: 'campfireCoals', fire: true, glow: FIRE.embers, sits: { into: 'ownAshes', heal: 1, warm: 30, says: 'campfireSat' }, stokes: { item: 'wood', into: 'ownCampfire', says: 'campfireFed' } },
  ownAshes: { id: 'ownAshes', kind: 'tile', letter: 'i', name: 'Campfire', solid: true, low: true, made: true, blocksLight: false, panel: 'bed', says: 'campfireAshes', fire: true, kindles: { into: 'ownEmbers', says: 'campfireLit' }, takes: { item: 'bagCampfire', says: 'ownCampfireTake' } },
  // § lamppost (D-769, the first landmark): an old Lightkeeper's lamppost, its lamp long cold,
  // one a seed in one of Hearthwood's 8 rooms outside home (lamppost.js). Solid, light passing it,
  // as the campfire; bumped, it says its words, free.
  lamppost: { id: 'lamppost', kind: 'tile', letter: 'b', name: 'Lamppost', solid: true, blocksLight: false, bump: 'lamppost' },
  // § miners' camp (D-770, the second landmark): a slumped tent and a crate, the old pick leaning on
  // it, 3 × 2 tiles, one a seed in one of Hearthwood's mountain rooms (camp.js). Solid, light passing
  // it, as the campfire. Bumped, it says its first words and asks Take the pick?, No picked; Yes
  // `takes` the Stone Pick into the bag, every tile of the camp turning bare; bare, its words, free.
  minersCamp: { id: 'minersCamp', kind: 'tile', letter: 'c', name: "Miners' camp", solid: true, blocksLight: false, panel: 'bed', says: 'minersCamp',
    takes: { item: 'pick', into: 'minersCampBare', says: 'campPickTaken' } },
  minersCampBare: { id: 'minersCampBare', kind: 'tile', letter: 'd', name: "Miners' camp", solid: true, blocksLight: false, bump: 'minersCamp' },
  // § brazier and sealed door (L1, D-891, D-892): a vault's two cold braziers, crypt-stone fire
  // bowls on a foot with a violet band, solid, light passing over them as over the campfire; and
  // its sealed door, a stone slab in the wall with a flame rune and a notch for each brazier, solid,
  // blocking light. A cold brazier bumped with the lantern lit opens the bed's ask card, Light the
  // brazier?, its `says` on the text line, where Yes `kindles` it for `oil` turns' oil, grey with
  // less (D-893); with the lantern out (`lit`) it says its words instead, a sentence a bump, free.
  // Lit, the torch's flame burns in its bowl, its glow a campfire's embers', and a bump says its
  // words; the door's notches, on the lintel above it, glow one a lit brazier (render). Once both
  // burn, the slab sinks away: the open door, walked through, light passing, its notches still
  // glowing, for good (D-895).
  brazier: { id: 'brazier', kind: 'tile', letter: 'j', name: 'Brazier', solid: true, low: true, blocksLight: false, bump: 'brazier', panel: 'bed', lit: true, says: 'brazierCold', kindles: { into: 'brazierLit', says: 'brazierCatches', oil: 5 } },
  brazierLit: { id: 'brazierLit', kind: 'tile', letter: 'l', name: 'Brazier', solid: true, low: true, blocksLight: false, bump: 'brazierLit', fire: true, glow: FIRE.embers },
  sealedDoor: { id: 'sealedDoor', kind: 'tile', letter: 'k', name: 'Sealed door', solid: true, blocksLight: true, bump: 'sealedDoor' },
  openDoor: { id: 'openDoor', kind: 'tile', letter: 'm', name: 'Open door', solid: false, blocksLight: false },
  // § plinth (L1 step 4, D-896): the vault's prize, on a small crypt-stone plinth with the
  // brazier's violet band at the vault's heart, solid, light passing over it. The prize is the
  // room's `prize` (vault.js): a rare material, drawn on its top, or an ember, its own tile, that
  // glows faintly 1 tile round in the torch's warm colour. Bumped, it is taken, a turn (prize.js);
  // bare, it says its words, a sentence a bump, free.
  plinth: { id: 'plinth', kind: 'tile', letter: 'n', name: 'Plinth', solid: true, low: true, blocksLight: false, prize: true },
  plinthEmber: { id: 'plinthEmber', kind: 'tile', letter: 'o', name: 'Plinth', solid: true, low: true, blocksLight: false, prize: true, fire: true, glow: { reach: 1, ...FIRE_COLOUR } },
  plinthBare: { id: 'plinthBare', kind: 'tile', letter: 'p', name: 'Plinth', solid: true, low: true, blocksLight: false, bump: 'plinthBare' },
  // § pillar and seal stone (the Lampeater, step 1, D-940): the arena's and its hallway's round
  // pillars in the crypt's stone, solid, casting a shadow as a wall does; and the old seal's slabs, a
  // flame rune cut in each, plain floor to walk on, ringing the stairs down and running up the
  // hallway's middle (arena.js)
  pillar: { id: 'pillar', kind: 'tile', letter: 'q', name: 'Pillar', solid: true, blocksLight: true },
  sealStone: { id: 'sealStone', kind: 'tile', letter: 'r', name: 'Seal stone', solid: false, blocksLight: false },
  // § gap (the escape's first step, D-963): where the floor gave way round the stairs down once the
  // Lampeater is beaten (beaten.js), kept unused (D-967); from depth 5 to 8, a line before one dead
  // end's cache (leapgap.js, D-968). No step into it, its line, free; low, so a leap carries over it
  // (leap.js); light passing over it
  gap: { id: 'gap', kind: 'tile', letter: 's', name: 'Gap', solid: true, low: true, blocksLight: false, bump: 'gapBump', bumpLeap: 'gapLeap' },
  // § archway (the place beyond, step 2, D-970): a dark archway in a wall of the corner past the
  // Gap, and back in the room beyond. Stepped onto, it goes through, as stairs do (beyond.js)
  archway: { id: 'archway', kind: 'tile', letter: 't', name: 'Archway', solid: false, blocksLight: false, leads: 'beyond', arrive: 'archway', line: 'archway' },
};

// A tile kind's look at x, y, of its `forms`, the same each time (W2): 0 when it has one
export const formOf = (tile, x, y) => Math.floor(hash(x, y, 31) * (tile.forms || 1));

// Anything outside the map counts as wall, so rooms are always closed in.
export const OUTSIDE = '#';
