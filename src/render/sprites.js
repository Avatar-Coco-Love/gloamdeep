// § sprites: the 16 × 16 pixel pictures in `pictures.js` made into canvases and
// drawn; the pictures moved there at 0.3.72 (D-617), the creatures' to `pictures-creatures.js` (D-782),
// the finds' to `pictures-finds.js` (D-910).
import { CLOAKS, EYES, TRIMS, get } from '../core/registry.js';
import { DEFAULT_CLOTHES, DEFAULT_LAMP, DEFAULT_HEAD } from '../core/looks.js';
import { keep } from './wipe.js';
import { drawText, textWidth } from './font.js';
import {
  PAL, HERO, CLOTHES_ROWS, dressed,
  WOODS, BRANCHES, STUMPS, BERRY_BUSH,
  BARE_BUSH, WORKBENCH, CHEST, RUBBLE, PEDDLER, PEDDLER_FORWARD, BED, SHELF, MORTAR, LOCKET_SHELF, LOCKET_SHELF_COLOURS, LOCKET_SHELF_GLINT, LOCKET_ON_SHELF,
  GARDEN_BED, SPROUT, over, SPROUTED_BED, FLECKS, FED_BED, SMALL_BUSH, BERRY_BED, POUCH, BIG_BAG,
  LOSTBAG,
  LURE_WISP,
  CENTIPEDE,
  SPIT_GRUB,
  GLOW_LAMP,
  WARDEN,
  WARDEN_RAISED,
  WARDEN_STUCK,
  CAMPFIRE,
  CAMPFIRE_EMBERS,
  CAMPFIRE_ASHES,
  LAMPPOST,
  CAMP,
  CAMP_PICK,
  BRAZIER,
  BRAZIER_LIT,
  BRAZIER_COLOURS,
  SEALED_DOOR,
  OPEN_DOOR,
  OPEN_DOOR_COLOURS,
  PLINTH,
  PILLAR,
  SEAL_STONE,
} from './pictures.js';
import {
  FLASK, HERB, DUSKSTAR, GLOWCUP, TUFT, TUFT_OPEN, TUFT_EARTH, OILCAP, HEARTCAP, DEPOSIT, STONE, VEIN, COPPER_ORE, PICK, MOLE_CLAW_PICK, SHOVEL, ROD,
  ROD_HOOKED, BONE_HOOK, POND_MINNOW, BLIND_CAVEFISH, COPPER_WICK, BLADDER_TANK, HOMESTONE, GLASS_PANE, RAT_VEST, SHELL_VEST, RAT_TAIL,
  MOTH_DUST, STINGER, MIMIC_GLASS, GLOAM_WISP, VENOM_SAC, MIMIC_HEART, GLOAM_EYE, GLOAMBERRY,
  GLOAMBERRY_SEED, POTION, KNIFE, SPEAR, BAG_TORCH, WISP_CHARM, HEART_CHARM, WISP_GLASS, CENTIPEDE_LEG,
  ANTIDOTE, CENTIPEDE_CHARM, ECHO_CHARM, FANG_CHARM, GRUB_SKIN, GLOW_GLAND, LOCKET, LOCKET_COLOURS,
  LOCKET_GLINT, WARDEN_FIST, WARDEN_FIST_COLOURS, GLOW_DRAUGHT, SLOWBURN, MENDING_DRAUGHT,
  WARD_DRAUGHT, WARD_COLOURS, SPITPROOF_DRAUGHT, SPITPROOF_COLOURS, SHADE_DRAUGHT, SHADE_COLOURS,
  EMBER,
  LEAP_FIND,
} from './pictures-finds.js';
import {
  RAT, GLOAMLING, LAMPMOTH, FLASK_MIMIC, SCORPION, CAVE_SPIDER, SPIDER_SILK, BAT, BAT_WING, BAT_FANG, BAT_GUANO,
  MOLE, MOLE_MOUND, MOLE_FUR, MOLE_CLAW, SNAPCAP, SNAPCAP_GILL, HERB_MIMIC, BONE_RAT, BONE_PILE, OIL_TICK,
  TICK_SHELL, OIL_BLADDER, RAT_BONE, MIMIC_LEAF, SCORPION_COLOURS, BUNNY, BUNNY_FUR, SKULKER_CRAB, CRAB_SHELL,
  RIM_LURKER, LURKER_CLAW, FUR_BEDROLL, BEDROLL_LAID, LAMPEATER, LAMPEATER_COLOURS, GLOAM_PEARL, LAMPEATER_JAR, JAR_COLOURS, JAR_EYES,
} from './pictures-creatures.js';

function build(rows, mirror) {
  return Array.from({ length: 16 }, (_, i) => {
    let r = rows[i] || '';
    if (mirror) { r = (r + '........').slice(0, 8); r += [...r].reverse().join(''); }
    return (r + '................').slice(0, 16);
  });
}

// flash: the silhouette for a hit flash, white (ART-DIRECTION.md, "Sprites"),
// or the hostile red when the hero is bitten (D-118); pal: the colours, as PAL
// after(cv): drawn over it, every time it is painted. Painted again after a wipe (D-588).
function spriteCanvas(def, flash = null, pal = PAL, after = null) {
  const cv = document.createElement('canvas'), rows = build(def.rows, def.mirror);
  cv.width = cv.height = 16;
  const y = rows.findIndex((r) => [...r].some((ch) => pal[ch])), at = y >= 0 ? [[...rows[y]].findIndex((ch) => pal[ch]), y] : null;
  return keep(cv, () => {
    const c = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (!pal[ch]) return;
      c.fillStyle = flash || pal[ch]; c.fillRect(x, y, 1, 1);
    }));
    for (const [x, y, ch] of def.extra || []) { c.fillStyle = flash || pal[ch]; c.fillRect(x, y, 1, 1); }
    if (after) after(cv);
  }, at);
}


export const SPRITES = { hero: spriteCanvas(HERO), flask: spriteCanvas(FLASK), herb: spriteCanvas(HERB), duskstar: spriteCanvas(DUSKSTAR), glowcup: spriteCanvas(GLOWCUP), oilcap: spriteCanvas(OILCAP), heartcap: spriteCanvas(HEARTCAP), potion: spriteCanvas(POTION), knife: spriteCanvas(KNIFE), spear: spriteCanvas(SPEAR), deposit: spriteCanvas(DEPOSIT), vein: spriteCanvas(VEIN), rubble: spriteCanvas(RUBBLE), peddler: spriteCanvas(PEDDLER), peddlerForward: spriteCanvas(PEDDLER_FORWARD), stone: spriteCanvas(STONE), copperOre: spriteCanvas(COPPER_ORE), pick: spriteCanvas(PICK), moleClawPick: spriteCanvas(MOLE_CLAW_PICK), shovel: spriteCanvas(SHOVEL), rod: spriteCanvas(ROD), rodHooked: spriteCanvas(ROD_HOOKED), boneHook: spriteCanvas(BONE_HOOK), furBedroll: spriteCanvas(FUR_BEDROLL), bedrollLaid: spriteCanvas(BEDROLL_LAID), pondMinnow: spriteCanvas(POND_MINNOW), blindCavefish: spriteCanvas(BLIND_CAVEFISH), copperWick: spriteCanvas(COPPER_WICK), bladderTank: spriteCanvas(BLADDER_TANK), homestone: spriteCanvas(HOMESTONE), glassPane: spriteCanvas(GLASS_PANE), ratVest: spriteCanvas(RAT_VEST), shellVest: spriteCanvas(SHELL_VEST), wispCharm: spriteCanvas(WISP_CHARM), heartCharm: spriteCanvas(HEART_CHARM), ratTail: spriteCanvas(RAT_TAIL), mothDust: spriteCanvas(MOTH_DUST), stinger: spriteCanvas(STINGER, null, { ...PAL, ...SCORPION_COLOURS[0] }), spiderSilk: spriteCanvas(SPIDER_SILK), caveSpider: spriteCanvas(CAVE_SPIDER), batWing: spriteCanvas(BAT_WING), batFang: spriteCanvas(BAT_FANG), batGuano: spriteCanvas(BAT_GUANO), bat: spriteCanvas(BAT), mole: spriteCanvas(MOLE), moleFur: spriteCanvas(MOLE_FUR), moleClaw: spriteCanvas(MOLE_CLAW), snapcap: spriteCanvas(SNAPCAP), snapcapGill: spriteCanvas(SNAPCAP_GILL), herbMimic: spriteCanvas(HERB_MIMIC), mimicLeaf: spriteCanvas(MIMIC_LEAF), boneRat: spriteCanvas(BONE_RAT), ratBone: spriteCanvas(RAT_BONE), oilTick: spriteCanvas(OIL_TICK), tickShell: spriteCanvas(TICK_SHELL), oilBladder: spriteCanvas(OIL_BLADDER), mimicGlass: spriteCanvas(MIMIC_GLASS), gloamWisp: spriteCanvas(GLOAM_WISP), venomSac: spriteCanvas(VENOM_SAC, null, { ...PAL, ...SCORPION_COLOURS[0] }), mimicHeart: spriteCanvas(MIMIC_HEART), gloamEye: spriteCanvas(GLOAM_EYE), bagTorch: spriteCanvas(BAG_TORCH), gloamberry: spriteCanvas(GLOAMBERRY), gloamberrySeed: spriteCanvas(GLOAMBERRY_SEED), berryBush: spriteCanvas(BERRY_BUSH), bareBush: spriteCanvas(BARE_BUSH), wood: spriteCanvas(WOODS[0]), workbench: spriteCanvas(WORKBENCH), chest: spriteCanvas(CHEST), bed: spriteCanvas(BED), gardenBed: spriteCanvas(GARDEN_BED), shelf: spriteCanvas(SHELF), mortar: spriteCanvas(MORTAR), locketShelf: spriteCanvas(LOCKET_SHELF, null, { ...PAL, ...LOCKET_SHELF_COLOURS }), sproutedBed: spriteCanvas(SPROUTED_BED), fedBed: spriteCanvas(FED_BED), berryBed: spriteCanvas(BERRY_BED), lostbag: spriteCanvas(LOSTBAG), pouch: spriteCanvas(POUCH), bigBag: spriteCanvas(BIG_BAG), rat: spriteCanvas(RAT), gloamling: spriteCanvas(GLOAMLING), lampmoth: spriteCanvas(LAMPMOTH), flaskMimic: spriteCanvas(FLASK_MIMIC), scorpion: spriteCanvas(SCORPION, null, { ...PAL, ...SCORPION_COLOURS[0] }), lureWisp: spriteCanvas(LURE_WISP), wispGlass: spriteCanvas(WISP_GLASS), centipede: spriteCanvas(CENTIPEDE), centipedeLeg: spriteCanvas(CENTIPEDE_LEG), antidote: spriteCanvas(ANTIDOTE), centipedeCharm: spriteCanvas(CENTIPEDE_CHARM), echoCharm: spriteCanvas(ECHO_CHARM), fangCharm: spriteCanvas(FANG_CHARM), spitGrub: spriteCanvas(SPIT_GRUB), grubSkin: spriteCanvas(GRUB_SKIN), glowGland: spriteCanvas(GLOW_GLAND), glowLamp: spriteCanvas(GLOW_LAMP), locket: spriteCanvas(LOCKET, null, { ...PAL, ...LOCKET_COLOURS }), warden: spriteCanvas(WARDEN), wardenFist: spriteCanvas(WARDEN_FIST, null, { ...PAL, ...WARDEN_FIST_COLOURS }), campfire: spriteCanvas(CAMPFIRE), campfireEmbers: spriteCanvas(CAMPFIRE_EMBERS), campfireAshes: spriteCanvas(CAMPFIRE_ASHES), bagCampfire: spriteCanvas(CAMPFIRE_ASHES), lamppost: spriteCanvas(LAMPPOST), bunny: spriteCanvas(BUNNY), bunnyFur: spriteCanvas(BUNNY_FUR), skulkerCrab: spriteCanvas(SKULKER_CRAB), crabShell: spriteCanvas(CRAB_SHELL), rimLurker: spriteCanvas(RIM_LURKER), lurkerClaw: spriteCanvas(LURKER_CLAW), glowDraught: spriteCanvas(GLOW_DRAUGHT), slowburn: spriteCanvas(SLOWBURN), mendingDraught: spriteCanvas(MENDING_DRAUGHT), wardDraught: spriteCanvas(WARD_DRAUGHT, null, { ...PAL, ...WARD_COLOURS }), spitproofDraught: spriteCanvas(SPITPROOF_DRAUGHT, null, { ...PAL, ...SPITPROOF_COLOURS }), shadeDraught: spriteCanvas(SHADE_DRAUGHT, null, { ...PAL, ...SHADE_COLOURS }), brazier: spriteCanvas(BRAZIER, null, { ...PAL, ...BRAZIER_COLOURS }), sealedDoor: spriteCanvas(SEALED_DOOR, null, { ...PAL, ...BRAZIER_COLOURS }), brazierLit: spriteCanvas(BRAZIER_LIT, null, { ...PAL, ...BRAZIER_COLOURS }), openDoor: spriteCanvas(OPEN_DOOR, null, { ...PAL, ...BRAZIER_COLOURS, ...OPEN_DOOR_COLOURS }), plinth: spriteCanvas(PLINTH, null, { ...PAL, ...BRAZIER_COLOURS }), ember: spriteCanvas(EMBER), leapFind: spriteCanvas(LEAP_FIND), pillar: spriteCanvas(PILLAR, null, { ...PAL, ...BRAZIER_COLOURS }), sealStone: spriteCanvas(SEAL_STONE, null, { ...PAL, ...BRAZIER_COLOURS }), lampeater: spriteCanvas(LAMPEATER, null, { ...PAL, ...LAMPEATER_COLOURS }), gloamPearl: spriteCanvas(GLOAM_PEARL, null, { ...PAL, ...LAMPEATER_COLOURS }), lampeaterJar: spriteCanvas(LAMPEATER_JAR, null, { ...PAL, ...JAR_COLOURS }) }; // keyed by registry id
// § camp: the miners' camp whole, 48 × 32, with the Stone Pick leaning on its crate and bare (D-770)
function campCanvas(withPick) {
  const cv = document.createElement('canvas');
  cv.width = 48; cv.height = 32;
  return keep(cv, () => {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 48, 32);
    CAMP.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (PAL[ch]) { c.fillStyle = PAL[ch]; c.fillRect(x, y, 1, 1); } }));
    if (withPick) c.drawImage(SPRITES.pick, ...CAMP_PICK);
  }, [15, 1]);
}
export const CAMPS = { minersCamp: campCanvas(true), minersCampBare: campCanvas(false) };
const DEFS = { duskstar: DUSKSTAR, glowcup: GLOWCUP, oilcap: OILCAP, heartcap: HEARTCAP, snapcap: SNAPCAP };
// § tones: a mushroom with its cap's colours shifted by its tone, hue in degrees and
// lightness in points (D-305); the spots, stem and outline stay. Each made once.
function shifted(hex, hue, light) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${(h * 60 + hue + 360) % 360} ${sat * 100}% ${Math.max(0, Math.min(100, l * 100 + light))}%)`;
}
const TONED = {};
const FORMS = { wood: WOODS.map((def) => spriteCanvas(def)), branch: BRANCHES.map((def) => spriteCanvas(def)), stump: STUMPS.map((def) => spriteCanvas(def)) };
// An item's or a bag slot's sprite: in its form (D-314) or tone (D-305), when it has one; the
// hero's, 'hero', as worn, for the bag card's weapon picture (D-907)
export function spriteOf(it) {
  if (it.id === 'hero') return worn;
  if (FORMS[it.id]) return FORMS[it.id][it.form] || FORMS[it.id][0];
  const def = DEFS[it.id];
  if (!it.tone || !def?.toned) return SPRITES[it.id];
  const key = `${it.id}/${it.tone.hue}/${it.tone.light}`;
  if (!TONED[key]) {
    const pal = { ...PAL };
    for (const ch of def.toned) pal[ch] = shifted(PAL[ch], it.tone.hue, it.tone.light);
    TONED[key] = spriteCanvas(def, null, pal);
  }
  return TONED[key];
}
const MOUND = spriteCanvas(MOLE_MOUND); // the mole under the earth (D-726)
const PILE = spriteCanvas(BONE_PILE); // a bone rat fallen into its pile of bones (D-731)
const FLASHES = { rat: spriteCanvas(RAT, '#ffffff'), gloamling: spriteCanvas(GLOAMLING, '#ffffff'), lampmoth: spriteCanvas(LAMPMOTH, '#ffffff'), flaskMimic: spriteCanvas(FLASK_MIMIC, '#ffffff'), scorpion: spriteCanvas(SCORPION, '#ffffff'), caveSpider: spriteCanvas(CAVE_SPIDER, '#ffffff'), bat: spriteCanvas(BAT, '#ffffff'), mole: spriteCanvas(MOLE, '#ffffff'), snapcap: spriteCanvas(SNAPCAP, '#ffffff'), herbMimic: spriteCanvas(HERB_MIMIC, '#ffffff'), boneRat: spriteCanvas(BONE_RAT, '#ffffff'), oilTick: spriteCanvas(OIL_TICK, '#ffffff'), lureWisp: spriteCanvas(LURE_WISP, '#ffffff'), centipede: spriteCanvas(CENTIPEDE, '#ffffff'), spitGrub: spriteCanvas(SPIT_GRUB, '#ffffff'), warden: spriteCanvas(WARDEN, '#ffffff'), bunny: spriteCanvas(BUNNY, '#ffffff'), skulkerCrab: spriteCanvas(SKULKER_CRAB, '#ffffff'), rimLurker: spriteCanvas(RIM_LURKER, '#ffffff'), lampeater: spriteCanvas(LAMPEATER, '#ffffff', { ...PAL, ...LAMPEATER_COLOURS }) };
// § sleeping (D-692): a creature that `sleeps` as itself, not in disguise, drawn asleep with its
// eyes dull: the warden's violet eye slit in its rock's darkest grey
const SLEEPING = { warden: spriteCanvas(WARDEN, null, { ...PAL, P: PAL.D }) };
// § raised (D-885): a creature with its own look while raised to strike, the warden's fists up;
// a scorpion's raised tail is its own sprite, trembling. Facing left, mirrored (RAISED_LEFT, below)
const RAISED = { warden: spriteCanvas(WARDEN_RAISED) };
// § stuck (D-937): the warden's fists sunk in the floor, open to blows (`open`), stooped
const STUCK = { warden: spriteCanvas(WARDEN_STUCK) };
// § facing left: an enemy's sprite mirrored, for one that walked left (D-158)
function mirrored(cv) {
  const out = document.createElement('canvas');
  out.width = out.height = 16;
  return keep(out, () => {
    const c = out.getContext('2d');
    c.save(); c.scale(-1, 1); c.drawImage(cv, -16, 0); c.restore();
  });
}
const LEFT = {}, LEFT_FLASHES = {};
for (const id of Object.keys(FLASHES)) { LEFT[id] = mirrored(SPRITES[id]); LEFT_FLASHES[id] = mirrored(FLASHES[id]); }
const RAISED_LEFT = Object.fromEntries(Object.entries(RAISED).map(([id, cv]) => [id, mirrored(cv)]));
const STUCK_LEFT = Object.fromEntries(Object.entries(STUCK).map(([id, cv]) => [id, mirrored(cv)]));
// § colours: a creature in its colour set, facing right and left (D-373); the first is its SPRITES one
const COLOURS = { scorpion: SCORPION_COLOURS.map((set) => spriteCanvas(SCORPION, null, { ...PAL, ...set })) };
const COLOURS_LEFT = Object.fromEntries(Object.entries(COLOURS).map(([id, all]) => [id, all.map(mirrored)]));
const dressedIn = (e, left) => (left ? COLOURS_LEFT : COLOURS)[e.id]?.[e.colour] ?? (left ? LEFT : SPRITES)[e.id];
// § looks: the hero in a cloak, eyes, trim, clothes (P3 to P6), lamp (D-702) and head (D-703), its four cloak shades, its eye
// colour and the lantern's cap and base swapped, its rows dressed; the outline and the flame stay.
// Each is made once, the first time it is worn or shown. The profile in play's is worn wherever
// the hero is drawn, and its bitten flash keeps the clothes', the lamp's and the head's shape.
const HEROES = {}, BITTEN = {};
export function heroIn(cloak, eyes, trim, clothes = DEFAULT_CLOTHES, lamp = DEFAULT_LAMP, head = DEFAULT_HEAD) {
  const key = `${cloak}/${eyes}/${trim}/${clothes}/${lamp}/${head}`;
  if (!HEROES[key]) {
    const [C, c, B, b] = (CLOAKS[cloak] ?? CLOAKS.teal).shades, e = (EYES[eyes] ?? EYES.bone).colour, [T, t] = (TRIMS[trim] ?? TRIMS.brass).shades;
    const def = dressed(clothes, lamp, head), pattern = CLOAKS[cloak]?.pattern ? (cv) => markPattern(cv, def, CLOAKS[cloak]) : null;
    HEROES[key] = spriteCanvas(def, null, { ...PAL, C, c, B, b, e, T, t }, pattern);
  }
  return HEROES[key];
}
// § patterns (D-515, D-533): the marks over a patterned cloak's pixels, as in the patterns'
// mock-up: each says, for a cloak pixel at x, y of the whole sprite, 0 (none), 1 (a mark) or 2 (a
// second mark); a mark takes the light side's colour on C and c and the dark side's on B and b.
const SIDE = { C: 0, c: 0, B: 1, b: 1 };
// camo's noise, written as the mock-up's, so the blotches fall where they did there
const patHash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
const blobs = (spots) => (x, y) => (spots.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) ? 1 : 0);
const MASKS = {
  zebra: (x, y) => ((y + (Math.abs(x - 7.5) >> 1)) % 3 === 0 ? 1 : 0), // stripes dipping into a V down the middle
  cow: blobs([[5, 3.5, 1.2, 1], [10, 6.5, 0.8, 1.1], [4.5, 9.5, 1.6, 1.4], [10.5, 12.2, 1.6, 1.3], [7, 13.5, 0.7, 0.6]]), // a few big patches, no two alike
  camo: (x, y) => { const n = patHash(x >> 1, (y + 1) >> 1); return n < 0.3 ? 1 : n > 0.72 ? 2 : 0; }, // blotches in 2 × 2 chunks
  // the second three (D-700), as in their mock-up
  tiger: (x, y) => ((y % 4 === 1 && Math.abs(x - 7.5) > 1.5) || (y % 4 === 2 && Math.abs(x - 7.5) > 3.5) ? 1 : 0), // stripes reaching in from both sides
  stars: (x, y) => { const n = patHash(x + 11, y + 5); return n < 0.1 ? 1 : n < 0.16 ? 2 : 0; }, // a scatter of single specks
  moth: (x, y) => { for (const cx of [5, 10]) { const dx = x - cx, dy = y - 10; if (!dx && !dy) return 2; if (dx * dx + dy * dy <= 2) return 1; } return 0; }, // two eyespots, a pale middle in each
};
function markPattern(cv, def, cloak) {
  const c = cv.getContext('2d'), mask = MASKS[cloak.pattern];
  build(def.rows, def.mirror).forEach((r, y) => [...r].forEach((ch, x) => {
    const m = ch in SIDE ? mask(x, y) : 0;
    if (!m) return;
    c.fillStyle = (m === 2 && cloak.second ? cloak.second : cloak.marks)[SIDE[ch]]; c.fillRect(x, y, 1, 1);
  }));
}
const bittenIn = (clothes, lamp = DEFAULT_LAMP, head = DEFAULT_HEAD) => (BITTEN[`${clothes}/${lamp}/${head}`] ??= spriteCanvas(dressed(clothes, lamp, head), PAL.p));
let worn = SPRITES.hero, wornBitten = bittenIn(DEFAULT_CLOTHES);
export function wearLook(cloak, eyes, trim, clothes, lamp, head) { worn = heroIn(cloak, eyes, trim, clothes, lamp, head); wornBitten = bittenIn(clothes, lamp, head); }
export const wornHero = () => worn; // the hero as they look now, for the waystone trip's sparks (D-1022)

// § shadow: a small dark oval under a sprite (study line 345)
export function drawShadow(c, x, y, w) {
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(x + 8 - w / 2, y + 14, w, 2);
  c.fillRect(x + 9 - w / 2, y + 16, w - 2, 1);
}

// § deposit: drawn on its tile 2 pixels up, on a wide shadow, as items are (D-311)
// a copper vein the same way, with its own sprite (D-480)
export function drawDeposit(c, tx, ty, sprite = SPRITES.deposit) {
  const x = tx * 16, y = ty * 16 - 2;
  drawShadow(c, x, y, 12);
  c.drawImage(sprite, x, y);
}

// § people: each drawn on its tile 2 pixels up, standing still on their shadow as the hero does
// (D-501). Facing forward; with the hero within 2 tiles and not in their column, turned to face
// the hero: drawn facing left, mirrored when the hero is to the right (D-490, D-501).
export const FACE_TILES = 2;
const PEOPLE_RIGHT = {};
export function personSprite(p, hero) {
  const near = Math.max(Math.abs(p.x - hero.x), Math.abs(p.y - hero.y)) <= FACE_TILES;
  if (!near || hero.x === p.x) return SPRITES[p.id + 'Forward'] ?? SPRITES[p.id];
  if (hero.x < p.x) return SPRITES[p.id];
  return (PEOPLE_RIGHT[p.id] ??= mirrored(SPRITES[p.id]));
}
export function drawPeople(c, people, hero) {
  for (const p of people || []) {
    const x = p.x * 16, y = p.y * 16;
    drawShadow(c, x, y, 8);
    c.drawImage(personSprite(p, hero), x, y - 2);
  }
}

// § branch: drawn flat on its tile in its look, on a shadow as wide as it (D-316)
export function drawBranch(c, tx, ty, form) {
  const x = tx * 16, y = ty * 16;
  drawShadow(c, x, y - 1, 14);
  c.drawImage(FORMS.branch[form] || FORMS.branch[0], x, y);
}

// § bench: the workbench set down, drawn on its tile 2 pixels up, on a wide shadow, as a deposit is (WB2, D-322);
// the stash chest set down the same way, with its own sprite (CH2, D-329)
export function drawBench(c, tx, ty, sprite = SPRITES.workbench) {
  const x = tx * 16, y = ty * 16 - 2;
  drawShadow(c, x, y, 14);
  c.drawImage(sprite, x, y);
}

// § stump: drawn flat on its tile in its look, on a soft shadow (W3, D-317)
export function drawStump(c, tx, ty, form) {
  const x = tx * 16, y = ty * 16;
  drawShadow(c, x, y - 1, 12);
  c.drawImage(FORMS.stump[form] || FORMS.stump[0], x, y);
}

const LYING_DROP = 3; // pixels the fallen hero sits lower, on the floor
// § hero: drawn 2 pixels up from its tile, on its shadow (ART-DIRECTION.md).
// `bitten`: flashing red just after a bite (D-118). `lying`: fallen, turned
// a quarter over onto the floor, a whole turn so the pixels stay crisp (D-234).
export function drawHero(c, x, y, bitten = false, lying = false) {
  const sprite = bitten ? wornBitten : worn;
  drawShadow(c, x, y, lying ? 12 : 8);
  if (!lying) { c.drawImage(sprite, x, y - 2); return; }
  c.save();
  c.translate(x + 8, y + LYING_DROP + 8);
  c.rotate(Math.PI / 2);
  c.drawImage(sprite, -8, -8);
  c.restore();
}

// § items: each item 2 pixels up from its tile, on its shadow. An item bobs
// 1 pixel every 0.7 s, each row in its own beat; still with reduced motion (study line 379, D-077).
// A mushroom is drawn in its own tone (D-305); a flower in its own, and mirrored when it `flip`s (D-763),
// rooted, as a herb and a mushroom are: on its tile, still, in its tuft (D-1007, D-1008).
// A tile holding several kinds shows one at a time, each with its count, the next every
// PILE_MS; still, the newest with an ember "+2" top left for the others (D-936).
export const PILE_MS = 1000;
export function drawItems(c, items, t, still) {
  const tiles = new Map();
  for (const it of items) {
    if (get(it.id)?.relic) { drawShadow(c, it.x * 16, it.y * 16, 8); continue; } // a relic is drawn over the light, drawRelics (D-692)
    const k = it.x + ',' + it.y;
    tiles.set(k, [...(tiles.get(k) || []), it]);
  }
  for (const pile of tiles.values()) {
    const it = still ? pile[pile.length - 1] : pile[Math.floor(t / PILE_MS) % pile.length];
    drawItem(c, it, t, still);
    if (still && pile.length > 1) moreCount(c, pile.length - 1, it.x * 16, it.y * 16);
  }
}
// A `rooted` kind, a flower, a herb or a mushroom, stands on its tile, still, its foot on the tile's
// bottom row in a tuft of earth, with no shadow (D-1007, D-1008); a herb's and a mushroom's tuft is
// open in the middle, so their own foot shows, and a mushroom's is earth alone, with no grass blades
const ROOTS = spriteCanvas(TUFT);
const OPEN_ROOTS = { herb: spriteCanvas(TUFT_OPEN), oilcap: spriteCanvas(TUFT_EARTH), heartcap: spriteCanvas(TUFT_EARTH) };
function drawItem(c, it, t, still) {
  const x = it.x * 16, y = it.y * 16, rooted = get(it.id)?.rooted, sprite = spriteOf(it);
  const bob = still || rooted ? 0 : Math.floor(t / 700 + it.y) % 2;
  if (!rooted) drawShadow(c, x, y, 8);
  if (it.flip) { c.save(); c.translate(x * 2 + 16, 0); c.scale(-1, 1); } // facing the other way (D-763)
  c.drawImage(sprite, x, rooted ? y + 15 - lowest(sprite) : y - 2 - bob);
  if (it.flip) c.restore();
  if (rooted) c.drawImage(OPEN_ROOTS[it.id] ?? ROOTS, x, y);
  if (it.n > 1) heapCount(c, it.n, x, y);
}
// A stack's count in its tile's bottom right corner, on dark, as a bag slot shows it (D-934)
function heapCount(c, n, x, y) {
  const s = String(n), w = textWidth(s);
  c.fillStyle = '#0e0c16'; c.fillRect(x + 15 - w - 2, y + 7, w + 2, 9);
  drawText(c, s, x + 15 - w - 1, y + 8, '#efe6cc');
}
// How many other kinds lie under the one shown, top left, in ember on dark (D-936)
function moreCount(c, k, x, y) {
  const s = '+' + k, w = textWidth(s);
  c.fillStyle = '#0e0c16'; c.fillRect(x, y, w + 2, 9);
  drawText(c, s, x + 1, y + 1, '#f39a3b'); // the cards' ember
}

// § enemies: on a shadow, standing still with no bob, each sprite moved down so its lowest pixel
// rests just above its shadow, as the rat's feet do; one that `flies` held a fixed FLY_LIFT
// higher (D-563). Asleep or shut, it bobs as the find it copies does (D-368, D-543); one that
// `sleeps` as itself stands still in its sleeping look (D-692).
// `hits`: the enemies flashing white just now, the spear's two at most (D-105, D-479). A hit that
// killed it still flashes it once, then it is gone (D-113).
// `at`: (enemy) → the tile it is shown on, part way along while it slides (D-128).
// One that walked left is drawn mirrored (D-158).
// A creature's sprite, facing the way it faces, for its plaque (D-357)
export const faceOf = (e) => dressedIn(e, e.facing === 'left');
// `hero`: where the hero stands; a snapcap is drawn shut, as the find it is `shutAs`, unless
// the hero stands beside it, four ways, where it can bite (D-543).
// `sunk`: { x, y, start } as a warden's fists sank, so it jolts down a pixel for JOLT_MS (D-937).
export function drawEnemies(c, enemies, t, still, hits = [], at = (e) => e, hero = null, sunk = null, crawl = null) {
  const struck = (e) => hits.some((h) => e.x === h.x && e.y === h.y);
  const jolts = (e) => !still && !!sunk && e.open && e.x === sunk.x && e.y === sunk.y && t >= sunk.start && t < sunk.start + JOLT_MS;
  const rising = (e) => (!still && crawl && e.ash && t < crawl.start + CRAWL_MS && crawl.at.some((p) => p.x === e.x && p.y === e.y) ? Math.max(0, (t - crawl.start) / CRAWL_MS) : 1);
  for (const e of enemies) {
    const k = rising(e);
    if (k < 1) { c.save(); c.globalAlpha *= 0.2 + 0.8 * k; } // it rises out of the cold bowl through the smoke (D-949)
    drawEnemy(c, e, k < 1 ? { x: at(e).x, y: at(e).y + (1 - k) * CRAWL_DROP } : at(e), t, still, struck(e), hero, jolts(e));
    if (k < 1) c.restore();
  }
  for (const h of hits) if (!enemies.some((e) => e.x === h.x && e.y === h.y)) drawEnemy(c, h, h, t, still, true, hero);
}
const beside = (e, hero) => !!hero && Math.abs(e.x - hero.x) + Math.abs(e.y - hero.y) === 1;
export const CRAWL_MS = 500, CRAWL_DROP = 0.3; // a gloamling's rise from a snuffed bowl: half a second, from a third of a tile low (D-949)
export const JOLT_MS = 120; // the stuck warden's jolt as its fists land (D-937, take C)
export function drawEnemy(c, e, p, t, still, flash, hero, jolt = false) {
  const x = Math.round(p.x * 16), y = Math.round(p.y * 16);
  if (e.asleep && !flash && !SLEEPING[e.id]) return drawItems(c, [{ id: get(e.id).looksLike, x: p.x, y: p.y }], t, still); // asleep, just like the find it copies (D-368)
  const shutAs = get(e.id)?.shutAs;
  if (shutAs && !flash && !beside(e, hero)) return drawItems(c, [{ id: shutAs, tone: e.tone, x: p.x, y: p.y }], t, still); // shut, a heartcap in its tone (D-543)
  if (e.under) return c.drawImage(MOUND, x, y - 2 + 15 - lowest(MOUND)); // under the earth, its mound (D-726)
  if (e.pile && !flash) return c.drawImage(PILE, x, y - 2 + 15 - lowest(PILE)); // a pile of bones, flat on the floor; a hit's flash shows the rat (D-731)
  drawShadow(c, x, y, 8);
  if (get(e.id)?.glows && !glowing) return; // one that glows is drawn over the light, drawGlows (D-649)
  const left = e.facing === 'left';
  const sprite = flash ? (left ? LEFT_FLASHES : FLASHES)[e.id] : e.asleep ? SLEEPING[e.id] : e.raised && RAISED[e.id] ? (left ? RAISED_LEFT : RAISED)[e.id] : e.open && STUCK[e.id] ? (left ? STUCK_LEFT : STUCK)[e.id] : e.tone ? spriteOf(e) : dressedIn(e, left); // a statue asleep (D-692), fists up (D-885), fists sunk (D-937)
  const shake = e.raised && !still ? (Math.floor(t / 90) % 2 ? 1 : -1) : 0; // a raised tail trembles (D-729), a warden's fists too (D-885)
  c.drawImage(sprite, x + shake, y - 2 + 15 - lowest(sprite) - (get(e.id)?.flies ? FLY_LIFT : 0) + (jolt ? 1 : 0));
}
const FLY_LIFT = 2; // pixels a flyer is held above its shadow (D-563)
// § glows (D-649): a creature with its own faint glow, the lure wisp, drawn after the light so it
// shows even out in the dark, though it lights no tiles: a thin dithered halo of the cold blues,
// slowly pulsing (steady with reduced motion), over the dark only ('lighten'), then its sprite
let glowing = false; // true while drawGlows draws
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const HALO = { reach: 9, inner: 'rgb(54,61,110)', outer: 'rgb(35,41,86)', dy: 5 }; // #5a66b8 and #3a4590 at 60%
// the spit grub's own halo, low round its body: venom's pale green and the moss green at 60% (D-688);
// the Lampeater's round its eyes, the wisp's halo turned violet (D-941)
const HALOS = { spitGrub: { reach: 8, inner: 'rgb(109,134,73)', outer: 'rgb(67,106,47)', dy: 11 }, lampeater: { reach: 9, inner: 'rgb(66,52,104)', outer: 'rgb(42,33,74)', dy: 7 } };
// § glowing eyes (D-941): one that `eyesGlow` is drawn under the light as any creature is, and only its
// eyes over the dark, after it: its pink eye pixels alone, where its sprite stands
const WARY_EYES = 0.5; // wary, its eyes at half their glow (D-977)
const GLOW_EYES = { lampeater: spriteCanvas({ ...LAMPEATER, rows: LAMPEATER.rows.map((row) => row.replace(/[^p]/g, '.')) }) };
// § burning (D-944, look A): one that `burns`, caught in light, drawn over the light: its gloam paled to
// the unusual things' violets, its eyes white-hot, and a ring of flame round it, its dashes creeping
// round (steady with reduced motion)
const BURNING = { lampeater: spriteCanvas(LAMPEATER, null, { ...PAL, ...LAMPEATER_COLOURS, 1: '#3a344b', 2: '#6e58a8', 3: '#a58ce0', p: '#efe6cc' }) };
const RING = { rx: 9, ry: 5, dy: 10, dots: 28, on: 4, off: 3, ms: 140, colours: ['#ffd66b', '#f39a3b'] };
function drawBurning(c, e, p, t, still) {
  const sprite = BURNING[e.id], x = Math.round(p.x * 16), y = Math.round(p.y * 16) - 2 + 15 - lowest(sprite);
  c.drawImage(sprite, x, y);
  const turn = still ? 0 : Math.floor(t / RING.ms);
  for (let i = 0; i < RING.dots; i++) {
    if ((i + turn) % (RING.on + RING.off) >= RING.on) continue;
    const a = (i / RING.dots) * Math.PI * 2;
    c.fillStyle = RING.colours[(i + turn) % 2];
    c.fillRect(Math.round(x + 8 + Math.cos(a) * RING.rx - 0.5), Math.round(y + RING.dy + Math.sin(a) * RING.ry - 0.5), 1, 1);
  }
}
// § flare (Q-112, D-957): in the cutscene the Lampeater's eyes flare white-hot, its halo widening, and
// its body shows in their glow, swelling taller once and settling (`swell`, none with reduced motion)
const FLARE = { reach: 0.6, body: 0.85, tall: 0.3 };
const HOT_EYES = { lampeater: spriteCanvas({ ...LAMPEATER, rows: LAMPEATER.rows.map((row) => row.replace(/[^p]/g, '.')) }, null, { ...PAL, p: '#efe6cc' }) };
function drawFlare(c, e, p, up, swell) {
  const body = SPRITES[e.id], w = body.width, h = Math.round(body.height * (1 + FLARE.tall * swell));
  const x = Math.round(p.x * 16), foot = Math.round(p.y * 16) - 2 + 15 - lowest(body) + body.height;
  c.save(); const a = c.globalAlpha; // as faint as it is drawn, in its end (D-1014)
  c.globalAlpha = a * FLARE.body * up; c.drawImage(body, x, foot - h, w, h);
  c.globalAlpha = a; c.drawImage(GLOW_EYES[e.id], x, foot - h, w, h);
  c.globalAlpha = a * up; c.drawImage(HOT_EYES[e.id], x, foot - h, w, h);
  c.restore();
}
// § drinking (D-946): one `drinking` at the light's edge, a thread of light from the middle of the lit
// tile it drinks from into its mouth, drawn over the dark: 1 pixel wide, sagging a little, flame and
// white-hot pixels creeping toward its mouth (steady with reduced motion)
const THREAD = { mouth: { x: 8, y: 10 }, sag: 2, on: 3, off: 2, ms: 120, colours: ['#ffd66b', '#fff5d6'] };
// Its breath (D-947): the same thread the other way, from its mouth to the brazier it breathes on, in
// its gloam's violets, the pixels creeping away from its mouth
const BREATH = ['#a58ce0', '#6e58a8'];
function drawThread(c, e, p, t, still, to = e.drinking, colours = THREAD.colours, out = false) {
  const ax = Math.round((p.x + to.x - e.x) * 16) + 8, ay = Math.round((p.y + to.y - e.y) * 16) + 8;
  const bx = Math.round(p.x * 16) + THREAD.mouth.x, by = Math.round(p.y * 16) + THREAD.mouth.y;
  const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), turn = still ? 0 : (out ? -1 : 1) * Math.floor(t / THREAD.ms);
  for (let i = 0; i <= n; i++) {
    const k = (i - turn) % (THREAD.on + THREAD.off); if ((k + THREAD.on + THREAD.off) % (THREAD.on + THREAD.off) >= THREAD.on) continue;
    const f = i / n, sag = Math.sin(f * Math.PI) * THREAD.sag;
    c.fillStyle = colours[f > 0.6 ? 1 : 0];
    c.fillRect(Math.round(ax + (bx - ax) * f), Math.round(ay + (by - ay) * f + sag), 1, 1);
  }
}
// `flare`: (e) → the cutscene's { flare, swell } for one whose eyes flare there, or null (D-957)
export function drawGlows(c, enemies, t, still, hits = [], at = (e) => e, burning = () => false, flare = null) {
  const glows = (e) => get(e.id)?.glows || get(e.id)?.eyesGlow;
  const struck = (e) => hits.some((h) => e.x === h.x && e.y === h.y);
  const all = [...enemies.filter(glows).map((e) => [e, at(e), struck(e)]),
    ...hits.filter((h) => glows(h) && !enemies.some((e) => e.x === h.x && e.y === h.y)).map((h) => [h, h, true])];
  if (!all.length) return;
  const pulse = still ? 1 : 0.85 + 0.15 * Math.sin(t / 1000 * 2.2);
  glowing = true;
  for (const [e, p, flash] of all) {
    const flared = (!flash && !burning(e) && flare?.(e)) || null, up = flared?.flare ?? 0;
    const halo = HALOS[e.id] ?? HALO, gx = Math.round(p.x * 16) + 8, gy = Math.round(p.y * 16) + halo.dy;
    const reach = Math.round(halo.reach * (1 + FLARE.reach * up)); // the halo widens as its eyes flare (D-957)
    c.save(); c.globalCompositeOperation = 'lighten';
    for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) {
      const d = Math.hypot(x, y); if (d > reach) continue;
      const f = (1 - d / reach) * Math.max(pulse, up);
      if (f * 3 < (BAYER[(gy + y) & 3][(gx + x) & 3] + 1) / 16 + 0.55) continue;
      c.fillStyle = f > 0.5 ? halo.inner : halo.outer; c.fillRect(gx + x, gy + y, 1, 1);
    }
    c.restore();
    if (e.drinking && !flash && !burning(e)) drawThread(c, e, p, t, still); // at the light's edge (D-946)
    if (e.breath && !flash && !burning(e)) drawThread(c, e, p, t, still, e.breath, BREATH, true); // breathing on a brazier (D-947)
    if (flared && up > 0) { drawFlare(c, e, p, up, flared.swell); continue; } // the cutscene's flare (D-957)
    if (BURNING[e.id] && burning(e)) { if (!flash) drawBurning(c, e, p, t, still); } // caught in light (D-944)
    else if (GLOW_EYES[e.id]) { const look = e.call ? { x: Math.sign(e.call.x - e.x), y: Math.sign(e.call.y - e.y) } : { x: 0, y: 0 }; if (!flash) { c.save(); if (e.wary) c.globalAlpha = WARY_EYES; c.drawImage(GLOW_EYES[e.id], Math.round(p.x * 16) + look.x, Math.round(p.y * 16) - 2 + 15 - lowest(SPRITES[e.id]) + look.y); c.restore(); } } // only its eyes (D-941), turned a pixel toward the bowl it calls from (D-974), dimmed while wary (D-977)
    else drawEnemy(c, e, p, t, still, flash, null);
  }
  glowing = false;
}
// § relics (D-692): a relic's own glow, drawn after the light the lure wisp's way, so it shows
// even out in the dark though it lights no tiles: a wider dithered halo of violet that swells and
// fades over 4 seconds, and a single glint sliding along the locket's top edge once every 5
// seconds; steady and without the glint with reduced motion. Then its sprite, bobbing as finds do.
// Centred on the locket's case, 21 pixels across and a little dimmer (D-717, look A; was 31, centred low)
const RELIC_HALO = { reach: 10, inner: 'rgb(78,64,112)', outer: 'rgb(46,37,78)', dx: 9, dy: 7, cut: 0.25 }; // the mock-up's violet, dimmed
const GLINT = '#fffbe8';
export function drawRelics(c, items, t, still) {
  const relics = items.filter((it) => get(it.id)?.relic);
  if (!relics.length) return;
  const pulse = still ? 0.92 : 0.8 + 0.2 * Math.sin(t / 1000 * (2 * Math.PI / 4));
  for (const it of relics) {
    const x = it.x * 16, y = it.y * 16, bob = still ? 0 : Math.floor(t / 700 + it.y) % 2;
    halo(c, x + RELIC_HALO.dx, y + RELIC_HALO.dy - bob, RELIC_HALO, pulse);
    c.drawImage(spriteOf(it), x, y - 2 - bob);
    const phase = ((t / 1000 + it.x * 0.7 + it.y * 1.3) % 5) / 0.9; // each relic's glint at its own time
    if (!still && phase < 1) {
      const [gx, gy] = LOCKET_GLINT[Math.min(LOCKET_GLINT.length - 1, Math.floor(phase * LOCKET_GLINT.length))];
      c.fillStyle = GLINT; c.fillRect(x + gx, y - 2 - bob + gy, 1, 1);
    }
  }
}
// § relics on the shelf (D-693): a shelf holding a relic glows the relics' way, its halo round
// the small locket on its top shelf, then the locket's pixels again over the dark so it shows
// at night, with its glint; the shelf itself stays as the light leaves it. No bob: it rests.
export function drawShelfRelics(c, room, t, still) {
  const mark = get('locketShelf').letter, pulse = still ? 0.92 : 0.8 + 0.2 * Math.sin(t / 1000 * (2 * Math.PI / 4));
  room.map.forEach((row, ty) => { for (let tx = row.indexOf(mark); tx >= 0; tx = row.indexOf(mark, tx + 1)) {
    const x = tx * 16, y = ty * 16;
    halo(c, x + 8, y + 5, RELIC_HALO, pulse);
    for (const ry in LOCKET_ON_SHELF) for (const rx in LOCKET_ON_SHELF[ry]) { c.fillStyle = LOCKET_SHELF_COLOURS[LOCKET_ON_SHELF[ry][rx]]; c.fillRect(x + +rx, y + +ry, 1, 1); }
    const phase = ((t / 1000 + tx * 0.7 + ty * 1.3) % 5) / 0.9;
    if (!still && phase < 1) { const [gx, gy] = LOCKET_SHELF_GLINT[Math.min(LOCKET_SHELF_GLINT.length - 1, Math.floor(phase * LOCKET_SHELF_GLINT.length))]; c.fillStyle = GLINT; c.fillRect(x + gx, y + gy, 1, 1); }
  } });
}
// § the jar's eyes (D-1028): a Lampeater Jar set down glows round its two pink eyes, then draws
// them again over the dark so they show at night, as the shelf's locket does. No bob: it rests.
const JAR_HALO = { reach: 5, inner: 'rgb(116,60,64)', outer: 'rgb(70,38,46)', cut: 0.25 }; // the eyes' pink, dimmed
export function drawJarEyes(c, room, t, still) {
  const mark = get('jarStand').letter, pulse = still ? 0.92 : 0.8 + 0.2 * Math.sin(t / 1000 * (2 * Math.PI / 4));
  room.map.forEach((row, ty) => { for (let tx = row.indexOf(mark); tx >= 0; tx = row.indexOf(mark, tx + 1)) {
    const x = tx * 16, y = ty * 16;
    halo(c, x + 7, y + 9, JAR_HALO, pulse); halo(c, x + 11, y + 9, JAR_HALO, pulse);
    c.fillStyle = PAL.p; for (const [ex, ey] of JAR_EYES) c.fillRect(x + ex, y + ey, 1, 1);
  } });
}
// a dithered round halo at (gx, gy), its colours over the dark only ('lighten'); `cut` thins its edge
export function halo(c, gx, gy, { reach, inner, outer, cut }, pulse) {
  c.save(); c.globalCompositeOperation = 'lighten';
  for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) {
    const d = Math.hypot(x, y); if (d > reach) continue;
    const f = (1 - d / reach) * pulse;
    if (f * 3 < (BAYER[(gy + y) & 3][(gx + x) & 3] + 1) / 16 + cut) continue;
    c.fillStyle = f > 0.5 ? inner : outer; c.fillRect(gx + x, gy + y, 1, 1);
  }
  c.restore();
}
// § globs (D-688): a Spit grub's glob in flight, drawn over the dark as a glow is: a ring of the
// grub's green halo, then a small ball of venom green with a bright core, outlined, a pixel above
// the tile's middle; the halo pulses with the glows, steady with reduced motion
const GLOB = ['.kkkk.', 'kJJVVk', 'kJVVVk', 'kVVVGk', 'kVVGGk', '.kkkk.'];
let globSprite = null;
export function drawGlobs(c, globs, t, still) {
  if (!globs?.length) return;
  if (!globSprite) globSprite = spriteCanvas({ mirror: false, rows: GLOB.map((r) => r.padEnd(16, '.')) });
  const halo = HALOS.spitGrub, pulse = still ? 1 : 0.85 + 0.15 * Math.sin(t / 1000 * 2.2);
  for (const g of globs) {
    const gx = g.x * 16 + 8, gy = g.y * 16 + 7;
    c.save(); c.globalCompositeOperation = 'lighten';
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, y); if (d > 6) continue;
      const f = (1 - d / 6) * pulse;
      if (f * 3 < (BAYER[(gy + y) & 3][(gx + x) & 3] + 1) / 16 + 0.55) continue;
      c.fillStyle = f > 0.5 ? halo.inner : halo.outer; c.fillRect(gx + x, gy + y, 1, 1);
    }
    c.restore();
    c.drawImage(globSprite, gx - 3, gy - 3);
  }
}
// the lowest row with a pixel in it, read once per sprite
const LOWEST = new WeakMap();
function lowest(sprite) {
  if (!LOWEST.has(sprite)) {
    const d = sprite.getContext('2d').getImageData(0, 0, 16, 16).data;
    let row = 15;
    while (row > 0 && !Array.from({ length: 16 }, (_, x) => d[(row * 16 + x) * 4 + 3]).some(Boolean)) row--;
    LOWEST.set(sprite, row);
  }
  return LOWEST.get(sprite);
}
