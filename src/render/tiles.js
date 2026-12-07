// § tiles: tile drawing, taken from style study 1 (drawFloor and drawWall,
// lines 182–239). Cobwebs are left out (step 8 choice, D-040).
import { hash } from '../core/noise.js';
import { isWall, tileAt } from '../core/room.js';
import { stairsFacing } from '../core/stairs.js';
import { TILE as T } from './screen.js';
import { drawRock, drawRockBeyond } from './rock.js';
import { drawSlab } from './slab.js';
import { drawWoods, drawTree, drawWoodsBeyond } from './woods.js';
import { drawDeposit, drawBranch, drawStump, drawBench, drawShadow, SPRITES, CAMPS } from './sprites.js';
import { campCorner } from '../core/camp.js';
import { formOf } from '../core/tiles.js';
import { get } from '../core/registry.js';
import { drawStandingStone, drawWaystonePath, drawWaystonePlate } from './waystone.js';
import { drawKnotBase } from './guide.js';

const px = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
// How many braziers burn in the room (D-893), and the vault door's 2 notches on the lintel above
// it, in a dark socket in the wall's cap, glowing violet one a lit brazier, the left first (D-895);
// a notch for each brazier in the room, the arena's 4 closer together (D-940)
const countIn = (room, id) => room.map.reduce((n, row) => n + row.split(get(id).letter).length - 1, 0);
const litIn = (room) => countIn(room, 'brazierLit');
const braziersIn = (room) => litIn(room) + countIn(room, 'brazier');
function drawNotches(c, room, x, y, n, all = 2) {
  const step = all > 2 ? 3 : 6, first = Math.floor(8 - (step * (all - 1) + 2) / 2);
  c.fillStyle = ink(room, '#2b303c'); c.fillRect(x * T + first - 1, y * T + 1, step * (all - 1) + 4, 4);
  for (let i = 0; i < all; i++) { c.fillStyle = n > i ? '#a58ce0' : '#0e0c16'; c.fillRect(x * T + first + i * step, y * T + 2, 2, 2); }
}
// An open door on the room's edge, the hallway's way into the arena, has no notches (D-940)
const onEdge = (room, x, y) => x === 0 || y === 0 || x === room.cols - 1 || y === room.rows - 1;
// The dungeon (D-228) is the crypt drawn deeper and bluer: each colour's red,
// green and blue times these, as in the step 59b mock-up (D-229)
const COLD = [0.72, 0.78, 0.95], cold = new Map();
const chill = (col) => '#' + COLD.map((f, k) => Math.round(parseInt(col.slice(1 + 2 * k, 3 + 2 * k), 16) * f).toString(16).padStart(2, '0')).join('');
const ink = (room, col) => (room.look !== 'dungeon' ? col : cold.get(col) || cold.set(col, chill(col)).get(col));

// § floor: crypt floor slab, with an optional split, grit and a rare crack
export function drawFloor(c, room, tx, ty) {
  const x0 = tx * T, y0 = ty * T;
  drawSlab(c, x0, y0, tx, ty, (col) => ink(room, col));
  const nearWall = isWall(room, tx - 1, ty) || isWall(room, tx + 1, ty) || isWall(room, tx, ty - 1) || isWall(room, tx, ty + 1);
  if (nearWall && hash(tx, ty, 6) < 0.3) { // moss
    const mx = 2 + Math.floor(hash(tx, ty, 7) * 9), my = 4 + Math.floor(hash(tx, ty, 8) * 8);
    for (const [dx, dy, col] of MOSS) px(c, x0 + mx + dx, y0 + my + dy, ink(room, col));
  }
  if (isWall(room, tx, ty - 1)) { // shade cast by the wall face above
    c.fillStyle = 'rgba(6,6,12,.45)'; c.fillRect(x0, y0, T, 2);
    c.fillStyle = 'rgba(6,6,12,.22)'; c.fillRect(x0, y0 + 2, T, 2);
  }
}
const MOSS = [[0, 0, '#3c6e3a'], [1, 0, '#3c6e3a'], [2, 0, '#6fb04e'], [1, -1, '#6fb04e'],
  [3, 1, '#3c6e3a'], [0, 1, '#3c6e3a'], [2, 1, '#3c6e3a'], [4, 1, '#6fb04e']];

// § wall: a dark cap, light edges next to open ground, and a brick front face
// when the tile below is not a wall (ART-DIRECTION.md, "View")
export function drawWall(c, room, tx, ty) {
  const x0 = tx * T, y0 = ty * T, face = !isWall(room, tx, ty + 1);
  c.fillStyle = ink(room, '#1f222c'); c.fillRect(x0, y0, T, T);
  for (let i = 0; i < 6; i++) px(c, x0 + Math.floor(hash(tx, ty, 70 + i) * 16), y0 + Math.floor(hash(tx, ty, 80 + i) * (face ? 4 : 16)), ink(room, '#282c38'));
  c.fillStyle = ink(room, '#56607a');
  if (!isWall(room, tx - 1, ty)) c.fillRect(x0, y0, 1, face ? 5 : T);
  if (!isWall(room, tx + 1, ty)) c.fillRect(x0 + 15, y0, 1, face ? 5 : T);
  if (!isWall(room, tx, ty - 1)) c.fillRect(x0, y0, T, 1);
  if (!face) return;
  c.fillStyle = ink(room, '#6b7790'); c.fillRect(x0, y0 + 4, T, 1); // lip
  c.fillStyle = ink(room, '#2b303c'); c.fillRect(x0, y0 + 5, T, 11); // mortar
  COURSES.forEach(([cy, ch], i) => { // three brick courses, staggered per row and column
    const off = ((i + tx) % 2) ? 4 : 0;
    for (let bx = -8 + off; bx < 16; bx += 8) {
      const xa = Math.max(0, bx), xb = Math.min(15, bx + 6);
      if (xb < xa) continue;
      const dark = hash(tx * 3 + bx, ty * 5 + i, 90) < 0.25;
      c.fillStyle = ink(room, dark ? '#475064' : '#535d72'); c.fillRect(x0 + xa, y0 + cy, xb - xa + 1, ch);
      c.fillStyle = ink(room, dark ? '#58627a' : '#69748b'); c.fillRect(x0 + xa, y0 + cy, xb - xa + 1, 1);
    }
  });
  c.fillStyle = ink(room, '#16181f'); c.fillRect(x0, y0 + 15, T, 1); // base line
}
const COURSES = [[5, 3], [9, 3], [13, 2]]; // [top row, height]

// § stairs: the study's stairs down (drawStairs, lines 244–254): five violet-
// lipped steps narrowing into a dark pit (D-133). They sink toward the wall
// beside them, the top step at the floor (D-143). The stairs up narrow the
// same way but brighten toward the wall, rising to the light above.
// In grey rock and earth (D-167) the steps are pale stone a shade above the
// ground, and the opening around them is the ground's own colour, darker
// deeper down, inside a dark rim.
const STEP_SHADES = ['#6a7288', '#535a6e', '#3e4456', '#2c3040', '#1d2030'];
const STEP_LIPS = ['#b9a4ec', '#9682cf', '#6f5ea6', '#4b3f78', '#2f2850'];
const STAIR_LOOKS = {
  rock: { shades: ['#9aa3b6', '#7a8396', '#5a6276', '#3b4152', '#23262f'], ground: [0x36, 0x3b, 0x48], rim: '#14161d' },
  earth: { shades: ['#b09a7e', '#8e7a62', '#6c5b48', '#4a3d30', '#2a221b'], ground: [0x3d, 0x32, 0x29], rim: '#16110d' },
};
const OPENING_DIM = [0.78, 0.66, 0.55, 0.45, 0.36]; // the ground in the opening, by step, the floor side first
const dim = (rgb, f) => '#' + rgb.map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join('');
function drawSteps(c, room, tx, ty, up) {
  const x0 = tx * T, y0 = ty * T, dir = stairsFacing(room, tx, ty), look = STAIR_LOOKS[room.look];
  const shades = look ? look.shades : STEP_SHADES;
  const band = (p, m, size) => (dir === 'up' || dir === 'down' ? c.fillRect(x0 + m, y0 + p, T - 2 * m, size) : c.fillRect(x0 + p, y0 + m, size, T - 2 * m));
  c.fillStyle = look ? look.rim : '#0c0b12'; c.fillRect(x0, y0, T, T);
  for (let i = 0; i < 5; i++) { // i: 0 the step at the floor, 4 the one at the wall
    const m = 1 + i, k = up ? 4 - i : i;
    const a = dir === 'up' || dir === 'left' ? 12 - i * 3 : 1 + i * 3; // the step's 3 px band
    const lip = dir === 'up' || dir === 'left' ? a + 2 : a; // its edge on the floor side
    if (look) { c.fillStyle = dim(look.ground, OPENING_DIM[k]); band(a, 1, 3); } // the opening beside the step
    c.fillStyle = shades[k]; band(a, m, 3);
    c.fillStyle = STEP_LIPS[k]; band(lip, m, 1);
  }
}

// § room: draw every tile of a room, by registry id (D-048), or a rock
// room whole, as its edges don't keep to the tiles (D-164), or the woods whole
// (D-209), its cave mouth and rocks with it (D-211). A tree spawned elsewhere
// stands on that room's floor; a rock spawned elsewhere is a wall, a cave mouth a dark pit.
const WOODS = ['floor', 'tree', 'caveMouth', 'outcrop', 'water']; // the pond at home too (D-503)
const DRAW = {
  wall: drawWall, floor: drawFloor, outcrop: drawWall,
  water: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) { c.fillStyle = '#25324f'; c.fillRect(x * T, y * T, T, T); } }, // drawn with the rock (D-500) or the woods (D-503); a plain pool elsewhere, set by dev tools
  tree: (c, room, x, y) => { drawFloor(c, room, x, y); drawTree(c, room, x, y); },
  caveMouth: (c, room, x, y) => { c.fillStyle = '#0c0b12'; c.fillRect(x * T, y * T, T, T); },
  // On the rock's own floor in a cave (D-310); a deposit spawned elsewhere stands on that room's floor
  deposit: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y); },
  vein: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.vein); }, // a deposit's way (D-480)
  // On the woods' grass; a branch spawned elsewhere lies on that room's floor (D-316)
  branch: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBranch(c, x, y, formOf(get('branch'), x, y)); },
  // On the woods' grass, where a tree was felled; elsewhere on that room's floor (W3, D-317)
  stump: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawStump(c, x, y, formOf(get('stump'), x, y)); },
  // On the woods' grass, drawn up 2 pixels resting on a 12-pixel shadow as a deposit is; elsewhere on that room's floor (D-531, D-532)
  berryBush: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.berryBush); },
  bareBush: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.bareBush); },
  // On the woods' grass, where it was set down; elsewhere on that room's floor (WB2, D-322)
  bench: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y); },
  stash: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.chest); }, // the bench's way (CH2, D-329)
  gloamKnot: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) drawFloor(c, room, x, y); drawKnotBase(c, x, y); }, // its threads; their violet edges and the spark each frame (guide.js, D-1024)
  rubble: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.rubble); }, // a deposit's way (D-490)
  bedroll: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.bedrollLaid); }, // the bed's way (D-804)
  bedstead: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.bed); }, // the bench's way (D-488)
  mortarStand: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.mortar); }, // the bed's way (D-786)
  relicShelf: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.shelf); }, // the bed's way (D-690)
  jarStand: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.lampeaterJar); }, // the shelf's way (D-1028); its eyes drawn by drawJarEyes
  locketShelf: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.locketShelf); }, // the locket on it (D-693); its glow drawn over the light, drawShelfRelics
  plot: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.gardenBed); }, // the bed's way (D-565)
  sprout: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.sproutedBed); }, // a seed planted in it (D-566)
  fedSprout: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.fedBed); }, // guano on its soil (D-569)
  berryBed: (c, room, x, y) => { if (room.look !== 'woods') drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.berryBed); }, // grown (D-567)
  // On the room's own ground; its stone foot is drawn with the torches, before the light (D-478)
  torchStand: (c, room, x, y) => { if (!['rock', 'earth', 'woods'].includes(room.look)) drawFloor(c, room, x, y); },
  // The home waystone (D-589): on the woods' grass or a cave's rock, drawn whole first, as a deposit
  // is; elsewhere on that room's floor. Its flagstones' rounded corners show that ground (D-620)
  standingStone: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawStandingStone(c, room, x, y); },
  waystonePath: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawWaystonePath(c, x, y, room); },
  waystonePlate: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawWaystonePlate(c, x, y, false, room); },
  wokenPlate: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawWaystonePlate(c, x, y, true, room); }, // its rune lit (D-591)
  campfire: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfire); }, // its flames after the light (D-757)
  campfireEmbers: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfireEmbers); },
  campfireAshes: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfireAshes); },
  ownCampfire: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfire); }, // your own, the same pictures (D-853)
  ownEmbers: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfireEmbers); },
  ownAshes: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.campfireAshes); },
  lamppost: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.lamppost); }, // the dead lamppost (D-769)
  minersCamp: (c, room, x, y) => drawCamp(c, room, x, y, CAMPS.minersCamp), // the miners' camp, the pick on its crate (D-770)
  minersCampBare: (c, room, x, y) => drawCamp(c, room, x, y, CAMPS.minersCampBare), // and once the pick is taken
  brazier: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.brazier); }, // a vault's cold brazier, as the campfire stands (D-892)
  brazierLit: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawDeposit(c, x, y, SPRITES.brazierLit); }, // lit, its flame after the light (campfire.js, D-893)
  sealedDoor: (c, room, x, y) => { drawWall(c, room, x, y); c.drawImage(SPRITES.sealedDoor, x * T, y * T); drawNotches(c, room, x, y, litIn(room), braziersIn(room)); }, // a vault's sealed door: the wall, its slab in the face (D-892), a notch glowing a lit brazier (D-893), on the lintel (D-895)
  openDoor: (c, room, x, y) => { drawWall(c, room, x, y); c.drawImage(SPRITES.openDoor, x * T, y * T); if (!onEdge(room, x, y)) drawNotches(c, room, x, y, braziersIn(room), braziersIn(room)); }, // sunk open, every notch glowing for good (D-895); none on the room's edge (D-940)
  plinth: (c, room, x, y) => drawPlinth(c, room, x, y, room.prize && SPRITES[room.prize.id]), // the vault's plinth, its rare material on its top (D-896)
  plinthEmber: (c, room, x, y) => drawPlinth(c, room, x, y, SPRITES.ember), // the ember on it, glowing faintly (tiles.js in core, D-896)
  plinthBare: (c, room, x, y) => drawPlinth(c, room, x, y, null), // its prize taken (D-896)
  pillar: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); drawBench(c, x, y, SPRITES.pillar); }, // the arena's pillar, standing as the bench does (D-940)
  sealStone: (c, room, x, y) => { if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y); c.drawImage(SPRITES.sealStone, x * T, y * T); }, // the old seal's slab, flat on the floor (D-940)
  gap: drawGap, // where the floor gave way round the stairs (D-963)
  archway: drawArchway, // the way through to the place beyond (D-970)
  stairsDown: (c, room, x, y) => drawSteps(c, room, x, y, false),
  stairsUp: (c, room, x, y) => drawSteps(c, room, x, y, true),
};
const OWN_GROUND = ['rock', 'earth', 'woods']; // looks drawn whole under their tiles (D-164, D-165, D-209)
// § gap (D-963): where the floor gave way, a black drop; below standing ground, the drop's far face,
// its stone falling away into the dark under a ragged broken edge
function drawGap(c, room, tx, ty) {
  const x0 = tx * T, y0 = ty * T;
  c.fillStyle = '#07060a'; c.fillRect(x0, y0, T, T);
  if (tileAt(room, tx, ty - 1).id === 'gap') return;
  c.fillStyle = ink(room, '#3a4050'); c.fillRect(x0, y0, T, 2);
  c.fillStyle = ink(room, '#2b303c'); c.fillRect(x0, y0 + 2, T, 3);
  c.fillStyle = ink(room, '#1d2030'); c.fillRect(x0, y0 + 5, T, 3);
  c.fillStyle = '#07060a';
  for (let i = 0; i < T; i++) { const d = Math.floor(hash(tx * T + i, ty, 41) * 3); if (d) c.fillRect(x0 + i, y0 + 8 - d, 1, d); }
}
// § archway (D-970): a round-topped opening in the wall, dark all the way in, its stone rim a shade
// lighter. In rock and earth the rock is drawn whole and left clear here, as for stairs, so the
// tile is filled with the look's rim first; in brick, the wall first
const ARCH = [[6, 9], [5, 10], [4, 11]]; // the opening's first three rows, from y 3: its rounded top
function drawArchway(c, room, tx, ty) {
  const x0 = tx * T, y0 = ty * T, look = STAIR_LOOKS[room.look];
  if (look) { c.fillStyle = look.rim; c.fillRect(x0, y0, T, T); } else drawWall(c, room, tx, ty);
  const rim = look ? look.shades[2] : ink(room, '#6b7790'), row = (y) => ARCH[y - 3] || [3, 12];
  for (let y = 2; y < T; y++) { // the rim, one pixel round the opening
    const [a, b] = row(Math.max(3, y + 1)); c.fillStyle = rim; c.fillRect(x0 + a - 1, y0 + y, b - a + 3, 1);
  }
  for (let y = 3; y < T; y++) { // the dark, deepest at the top
    const [a, b] = row(y); c.fillStyle = y < 8 ? '#030305' : y < 12 ? '#07060a' : '#0e0c14'; c.fillRect(x0 + a, y0 + y, b - a + 1, 1);
  }
}
// § camp: the miners' camp drawn whole from its top-left tile, 2 pixels up on a wide shadow as a
// deposit is; its other tiles draw only the floor under it, off the woods (D-770)
// § plinth (D-896): the vault's floor, the plinth, and its prize, if any, sitting on its top
const PRIZE_UP = 6; // the prize drawn this many pixels up, onto the plinth's top
function drawPlinth(c, room, x, y, prize) {
  if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y);
  drawDeposit(c, x, y, SPRITES.plinth);
  if (prize) c.drawImage(prize, x * T, y * T - PRIZE_UP);
}
function drawCamp(c, room, x, y, sprite) {
  if (!OWN_GROUND.includes(room.look)) drawFloor(c, room, x, y);
  const at = campCorner(room, x, y);
  if (at.x !== x || at.y !== y) return;
  drawShadow(c, x * T + 16, y * T + 12, 44);
  c.drawImage(sprite, x * T, y * T - 2);
}
// `mouth`: the cave mouth's look, the seed's (mouthOf, D-744); the small arch when not given
// Returns, in the woods, the grass and rock under the trees, for patchRoom (F-9)
export function drawRoom(c, room, mouth = 'arch') {
  const woods = room.look === 'woods';
  const ground = woods ? drawWoods(c, room, mouth) : undefined;
  const rock = room.look === 'rock' || room.look === 'earth'; // D-164, D-165
  if (rock) drawRock(c, room);
  for (let y = 0; y < room.rows; y++) for (let x = 0; x < room.cols; x++) {
    const id = tileAt(room, x, y).id;
    if (woods ? !WOODS.includes(id) : !rock || id !== 'floor' && id !== 'wall') DRAW[id](c, room, x, y);
  }
  return ground;
}

// A tile drawn over the woods' own picture, as drawRoom does: for patchRoom (repaint.js, F-9)
export function drawOver(c, room, x, y) { const id = tileAt(room, x, y).id; if (!WOODS.includes(id)) DRAW[id](c, room, x, y); }

// § beyond: past a small room's edge its rock, brick or trees go on, `mx`
// tiles left and right and `my` up and down, a passage straight out from each
// doorway (D-403). `wide` is the room widened by openings.js; `c` is as big as
// all that, the room's own tiles left clear for drawRoom.
export function drawBeyond(c, wide, mx, my) {
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  if (wide.look === 'woods') return drawWoodsBeyond(c, wide, mx, my);
  if (wide.look === 'rock' || wide.look === 'earth') return drawRockBeyond(c, wide, mx, my);
  c.save(); c.translate(mx * T, my * T);
  for (let y = -my; y < wide.rows + my; y++) for (let x = -mx; x < wide.cols + mx; x++) {
    if (x < 0 || y < 0 || x >= wide.cols || y >= wide.rows) DRAW[tileAt(wide, x, y).id](c, wide, x, y);
  }
  c.restore();
}
