// § keys in play (B-015): Space, Enter, the arrows and WASD reach the game, not a button or the dev
// oil slider the mouse left focused, nor (Space and the arrows) a round button reached with Tab;
// a dev tool reached with Tab keeps them (H-38), and text boxes keep every key
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInput, letsGo } from '../src/input/input.js';

// A stand-in element: what it is (a CSS selector it matches), inside the dev panel or not
function el(is, { dev = false, type } = {}) {
  const e = { type, blurred: false, blur() { e.blurred = true; } };
  e.closest = (sel) => (sel.split(',').some((s) => s.trim() === is || (s.trim() === 'input' && is.startsWith('input')) || (dev && s.includes('#dev-panel'))) ? e : null);
  return e;
}
const button = (o) => el('button', o), slider = (o) => el('input[type=range]', { type: 'range', ...o }), text = () => el('input', { type: 'search' });

test('in play, a clicked button or slider lets go of every game key', () => {
  for (const key of [' ', 'enter', 'arrowup', 'd']) {
    assert.equal(letsGo(button(), key, true, true), true, key);
    assert.equal(letsGo(slider({ dev: true }), key, true, true), true, key);
    assert.equal(letsGo(button({ dev: true }), key, true, true), true, key);
  }
});

test('in play, a round button reached with Tab lets go of Space and the arrows, and Enter presses it', () => {
  assert.equal(letsGo(button(), ' ', true, false), true);
  assert.equal(letsGo(button(), 'arrowleft', true, false), true);
  assert.equal(letsGo(button(), 'enter', true, false), false);
});

test('a dev tool reached with Tab keeps its keys (H-38)', () => {
  assert.equal(letsGo(button({ dev: true }), ' ', true, false), false);
  assert.equal(letsGo(slider({ dev: true }), 'arrowleft', true, false), false);
});

test('text boxes, nothing focused, and every screen off play keep things as they are', () => {
  assert.equal(letsGo(text(), ' ', true, true), false);
  assert.equal(letsGo({ closest: () => null }, ' ', true, true), false);
  assert.equal(letsGo(button(), ' ', false, true), false);
});

// The keydown itself: the focused button let go, and the key the game's
function rig(playing) {
  const on = {};
  globalThis.addEventListener = (k, fn) => { (on[k] ??= []).push(fn); };
  const send = (k, ev) => { for (const fn of on[k] ?? []) fn(ev); };
  const area = { addEventListener: () => {} }, got = [], note = (n) => (...a) => { got.push([n, ...a]); };
  createInput(area, {}, { onDir: note('dir'), onPoint: note('point'), onLantern: note('lantern'), onWait: note('wait'), onChoose: note('choose'), onPause: note('pause'), onMap: note('map'), onBag: note('bag'), onFloor: note('floor'), onType: () => false, onTab: () => false, playing: () => playing });
  const press = (key, target) => { let stopped = false; send('keydown', { key, repeat: false, target, preventDefault: () => { stopped = true; } }); return stopped; };
  const click = (target) => { send('pointerdown', {}); send('focusin', { target }); }; // a press that focuses it
  const tab = (target) => { send('keydown', { key: 'Tab', shiftKey: false, repeat: false, target: { closest: () => null }, preventDefault: () => {} }); send('focusin', { target }); };
  return { got, press, click, tab };
}

test('in play, Space on a clicked map button waits a turn and lets go of the focus', () => {
  const r = rig(true), b = button();
  r.click(b);
  assert.equal(r.press(' ', b), true); // the button isn't pressed as well
  assert.deepEqual(r.got, [['wait']]);
  assert.equal(b.blurred, true);
});

test('in play, an arrow on the clicked dev oil slider steps the hero, not the slider', () => {
  const r = rig(true), s = slider({ dev: true });
  r.click(s);
  assert.equal(r.press('ArrowLeft', s), true);
  assert.deepEqual(r.got, [['dir', 'left']]);
  assert.equal(s.blurred, true);
});

test('in play, the dev oil slider reached with Tab keeps the arrows (H-38)', () => {
  const r = rig(true), s = slider({ dev: true });
  r.tab(s);
  assert.equal(r.press('ArrowLeft', s), false);
  assert.deepEqual(r.got, []);
  assert.equal(s.blurred, false);
});

test('off play, Space on a focused button still presses it', () => {
  const r = rig(false), b = button();
  r.tab(b);
  assert.equal(r.press(' ', b), false);
  assert.deepEqual(r.got, []);
  assert.equal(b.blurred, false);
});
