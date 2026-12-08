// § input: keys, taps, swipes and holds, turned into "step this way" (D-042),
// the L key, which switches the lantern (D-080), the J key, which gets a leap ready (D-962), Space, which waits a turn (D-085),
// Enter, which picks the chosen menu line (D-177), Esc or P, which open and close the pause menu (D-187), M, which opens and closes the map (D-205), I, which opens and closes the bag (D-247),
// < and > or Page Up and Page Down, which turn it a floor (D-206), and Tab, which frames the next creature's plaque (CL2).
// Thin layer: it only reports a direction, a tap point in game pixels, the switch or a wait.
import { setWay } from '../core/way.js';

const KEYS = {
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
};
const SWIPE_PX = 24; // a finger moving this far (CSS px) is a swipe, not a tap
const DRAG_PX = 8; // on a grid that scrolls, this far starts a drag (D-1011)
const HOLD_MS = 250; // a still finger held this long walks to the tile under it, as a tap does (D-408)

// § focus (B-015): in play, Space, Enter, the arrows and WASD never stay with a button or the dev
// oil slider the mouse left focused, nor Space and the arrows with a round button reached with
// Tab: it lets go of the focus and the key is the game's. A dev tool reached with Tab keeps them,
// Space pressing it and the arrows moving the slider (H-38); Enter still presses a round button
// reached with Tab. Text boxes keep every key. el: the key's target; key: ev.key, lower case;
// clicked: true when a press focused it, not Tab (Chrome counts a clicked slider as :focus-visible
// once an arrow moves it, so the press is watched instead).
const LOOSE = { closest: () => null }; // a key's target once its focus is let go
export function letsGo(el, key, playing, clicked) {
  if (!playing || !el?.closest?.('button, input[type=range]')) return false;
  return clicked || (key !== 'enter' && !el.closest('#dev-panel, #dev-button'));
}

// onHover(x, y) as the mouse moves with no button down (D-604); onDir(dir, how) for keys and swipes, how being 'swipe' for a swipe (the Swipe switch, D-189, D-408); onPoint(x, y, held) for taps, and
// once for a finger or button held still, held then true, in game pixels; onHold([x, y]) as a held
// finger slides, and onHold(null) when it lifts (Tap: Step keeps stepping toward it, D-449);
// onLantern() for the L key; onLeap() for the J key; onWait() for Space, which repeats while held, like the arrows, where repeats() allows;
// onChoose() for Enter; onPause() for Esc and P; onMap() for M; onBag() for I; onFloor(way) for < and > or Page Up and Page Down; onTab() for Tab, which returns true when it used the key; onType(key) for digits and Backspace (the seed pad, D-191), R, T and B (the Seed Explorer, D-214), C (the bag's Make, D-309), X (the bag's Drop, D-546) and letters (the name pad, D-272; P, M, I, L and WASD act as usual when it is shut),
// which returns true when it used the key.
// holds() true where a still press may become a hold: only in play, so off it a slow tap is still a tap (D-661).
// repeats() true where a held Space repeats: only in play, so off it one press picks once, as Enter does (D-669).
// onWheel(by) for a mouse wheel's notch, by 1 down or -1 up, which returns true when it used it (D-701).
// guarded(x, y), in CSS px, true where a tap or held finger reports nothing: round the arrow pad (D-422); a swipe from there still steps.
// grabs(x, y), in game px, true where a press may drag what is under it, a scrolling grid (D-1011): there a
// sideways move is still a swipe, but an up or down one reports onScroll('move', x, y, t) as it goes and
// onScroll('up', x, y, t) when it lifts; onScroll('down', ...) as it presses, and onScroll('let', ...) for
// a lift with no drag, a tap then only where that returns false (a touch that stopped a glide isn't one).
// playing() true in play, where the game's keys never stay with a button or slider (B-015); holds() by default, true only there.
// kind() the way of playing last used: 'touch', 'mouse' or 'keyboard' (How to play opened on it, D-193, till Basics came first, D-507).
export function createInput(area, canvas, { onDir, onPoint, onHover = () => {}, onHold = () => {}, onLantern, onLeap = () => {}, onWait, onChoose, onPause, onMap, onBag, onFloor, onType, onTab, onWheel = () => false, grabs = () => false, onScroll = () => false, holds = () => true, repeats = () => true, guarded = () => false, playing = holds }) {
  let kind = 'touch'; // phone first, until something is pressed
  // § what focused it (B-015): a press, or a key such as Tab
  let pressing = false, clicked = null;
  addEventListener('pointerdown', () => { pressing = true; }, true);
  addEventListener('keydown', () => { pressing = false; }, true);
  addEventListener('focusin', (ev) => { clicked = pressing ? ev.target : null; });
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    kind = 'keyboard'; setWay(kind);
    const key = ev.key.toLowerCase(), dir = KEYS[key];
    let at = ev.target; // where the key goes: nowhere in particular once its focus is let go (B-015)
    if ((dir || key === ' ' || key === 'enter') && letsGo(at, key, playing(), at === clicked)) { at.blur(); at = LOOSE; }
    if ((/^[0-9a-z]$/.test(key) || key === 'backspace') && !at.closest('input')) {
      if (onType(key)) { ev.preventDefault(); return; }
      if (/^[0-9rtb]$/.test(key) || key === 'backspace') return;
    }
    if (key === 'l' && !ev.repeat) { ev.preventDefault(); onLantern(); return; }
    if (key === 'j' && !ev.repeat) { ev.preventDefault(); onLeap(); return; }
    if ((key === 'escape' || key === 'p') && !ev.repeat) { ev.preventDefault(); onPause(); return; }
    if (key === 'm' && !ev.repeat && !at.closest('input')) { ev.preventDefault(); onMap(); return; }
    if (key === 'i' && !ev.repeat && !at.closest('input')) { ev.preventDefault(); onBag(); return; }
    if (key === 'tab' && !ev.shiftKey && !at.closest('button, input') && onTab()) { ev.preventDefault(); return; }
    const way = { '<': 'up', pageup: 'up', '>': 'down', pagedown: 'down' }[key];
    if (way && !at.closest('input')) { ev.preventDefault(); onFloor(way); return; }
    if (key === 'enter' && !ev.repeat && !at.closest('button, input')) { ev.preventDefault(); onChoose(); return; }
    if (key === ' ' && !at.closest('button')) { ev.preventDefault(); if (!ev.repeat || repeats()) onWait(); return; } // Space on a focused button presses it
    if (!dir || (key.startsWith('arrow') && at.type === 'range')) return; // arrows on the dev oil slider move it
    ev.preventDefault();
    onDir(dir);
  });

  let press = null; // { id, x0, y0, x, y, swiped, held, timer }
  const gamePoint = (p) => {
    const r = canvas.getBoundingClientRect();
    return [(p.x - r.left) / r.width * canvas.width, (p.y - r.top) / r.height * canvas.height];
  };
  const end = () => { if (press) { clearTimeout(press.timer); if (press.held) onHold(null); if (press.dragging) onScroll('up', ...gamePoint(press), performance.now()); } press = null; };

  area.addEventListener('pointerdown', (ev) => {
    kind = ev.pointerType === 'mouse' ? 'mouse' : 'touch'; setWay(kind);
    if (press || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    area.setPointerCapture(ev.pointerId);
    press = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, swiped: false, held: false, guard: guarded(ev.clientX, ev.clientY) };
    if (!press.guard && grabs(...gamePoint(press))) { press.grab = true; onScroll('down', ...gamePoint(press), ev.timeStamp); }
    press.timer = setTimeout(() => { if (press && !press.swiped && !press.guard && holds()) { press.held = true; onPoint(...gamePoint(press), true); } }, HOLD_MS);
  });
  area.addEventListener('pointermove', (ev) => {
    if (!press && ev.pointerType === 'mouse') { onHover(...gamePoint({ x: ev.clientX, y: ev.clientY })); return; } // the mouse over a mark (D-604)
    if (!press || ev.pointerId !== press.id) return;
    press.x = ev.clientX; press.y = ev.clientY;
    if (press.held) { onHold(gamePoint(press)); return; }
    const dx = press.x - press.x0, dy = press.y - press.y0;
    if (press.dragging) { onScroll('move', ...gamePoint(press), ev.timeStamp); return; }
    if (press.grab && !press.swiped && Math.abs(dy) > Math.abs(dx) && Math.hypot(dx, dy) >= DRAG_PX) { press.dragging = true; onScroll('move', ...gamePoint(press), ev.timeStamp); return; }
    if (press.swiped || press.held || Math.hypot(dx, dy) < SWIPE_PX) return;
    press.swiped = true;
    onDir(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), 'swipe');
  });
  area.addEventListener('pointerup', (ev) => {
    if (!press || ev.pointerId !== press.id) return;
    if (press.dragging) { press.dragging = false; onScroll('up', ...gamePoint(press), ev.timeStamp); end(); return; }
    if (press.grab && onScroll('let', ...gamePoint(press), ev.timeStamp)) { end(); return; }
    if (!press.swiped && !press.held && !press.guard) { onPoint(...gamePoint(press)); ghost = ev.pointerType !== 'mouse'; }
    end();
  });
  // § wheel (D-701): this much turning is a notch, as the map's zoom (mapview.js)
  let turned = 0;
  area.addEventListener('wheel', (ev) => {
    turned += ev.deltaY * (ev.deltaMode === 1 ? 33 : 1); // some browsers count lines, not pixels
    if (Math.abs(turned) < 100) return;
    if (onWheel(turned > 0 ? 1 : -1)) ev.preventDefault();
    turned = 0;
  }, { passive: false });
  // § ghost click: after a finger's tap a phone sends a click where it lifted, which would
  // press a button the tap just brought back there (the bag's cross over the round map,
  // D-385). That one click is dropped; the next finger down clears it.
  let ghost = false;
  addEventListener('pointerdown', () => { ghost = false; }, true);
  addEventListener('click', (ev) => {
    if (!ghost) return;
    ghost = false;
    if (!area.contains(ev.target)) { ev.preventDefault(); ev.stopPropagation(); }
  }, true);
  area.addEventListener('pointercancel', end);

  return { kind: () => kind };
}
