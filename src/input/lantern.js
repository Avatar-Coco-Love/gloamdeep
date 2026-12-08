// § lantern button: the on-screen lantern switch, big and round in the room's
// bottom right corner (D-080, D-199, D-377, D-381, D-384). Thin layer: a tap or
// click only calls onSwitch(); show(lit) redraws its icon and tells screen
// readers whether it is on; hide(on) takes it away on the title screen; area()
// and fade(alpha) are for its corner's fade (D-442).
import { drawLanternIcon } from '../render/hud.js';
import { BUTTON as SIZE, BUTTON_GAP as GAP, MAP_DISC as DISC, PAD_DISC, LANTERN, ARC, wrenchLow } from '../render/screen.js';
import { onWipe } from '../render/wipe.js';

// § place: the button's spot (D-199, D-377, D-381, D-383, D-384): slot 0 the
// lantern, 1 the pause button, 2 the round map (D-205), 3 the bag (D-247), 4
// the quick slot, 5 the arrow pad (D-406), 6 the moon (D-758), 7 the boon button (B-007), 8 the leap button (D-962), -1 the dev wrench. On the room, which fills the screen: the
// round map in the top right corner, pause left of it and the wrench left of
// pause, clear of the glass panel top left, or under pause on a screen so narrow
// the panel at its widest would come too close (D-682); the lantern in the bottom right
// corner, under the thumb, and the bag and the quick slot on an arc around it,
// the quick slot to its left and the bag up and left; the arrow pad in the bottom
// left corner, the round map's twin; the moon, outside at night, straight above the lantern,
// a wider ring than the arc's so it clears the bag (D-758); the boon button on that ring, up and left, clear
// of the bag, the quick slot and the moon (B-007); the leap button left of the quick slot, on a
// wider ring, clear of it and the boon button (D-962). `canvas` is the room's.
// Placed again whenever the page or the room changes size; then(top, left,
// picture) hears where it went.
const ON_ARC = { 3: 120, 4: 180, 6: 90, 7: 150, 8: 180 }; // degrees round from the lantern's right, up
const RING = { 6: 100, 7: 100, 8: 116 }; // from the lantern's middle, where not the arc's (D-758)
export function keepPlaced(canvas, button, slot, then) {
  const place = () => {
    const r = canvas.getBoundingClientRect(), s = button.style;
    const right = r.right - GAP, row = right - DISC - GAP - SIZE; // pause's left edge
    const mx = right - LANTERN / 2, my = r.bottom - GAP - LANTERN / 2; // the lantern's middle
    let top, x;
    if (slot === 0) { top = r.bottom - GAP - LANTERN; x = right - LANTERN; }
    else if (slot === 5) { top = r.bottom - GAP - PAD_DISC; x = r.left + GAP; }
    else if (ON_ARC[slot]) {
      const a = ON_ARC[slot] * Math.PI / 180;
      const out = RING[slot] ?? ARC;
      top = Math.round(my - out * Math.sin(a) - SIZE / 2); x = Math.round(mx + out * Math.cos(a) - SIZE / 2);
    } else { top = r.top + GAP; x = slot === 2 ? right - DISC : slot < 0 ? row - GAP - SIZE : row; }
    const box = canvas.parentElement;
    if (slot < 0 && wrenchLow(x, box.getBoundingClientRect().left, box.clientWidth, box.clientHeight)) { top += SIZE + GAP; x = row; }
    s.top = top + 'px'; s.left = x + 'px';
    then?.(top, x, r);
  };
  const watch = new ResizeObserver(place);
  watch.observe(document.documentElement); watch.observe(canvas);
}

// § fading: a placed button `size` px wide, and where it sits in `canvas`'s pixels,
// for its corner's fade (D-383, D-442): area() is the spot, fade(alpha) sets how see-through
export function keepFading(canvas, button, slot, size, then) {
  let area = { x: 0, y: 0, w: 0, h: 0 }, faded = 1;
  keepPlaced(canvas, button, slot, (top, left, r) => {
    const per = canvas.width / r.width; // canvas pixels a screen pixel
    area = { x: (left - r.left) * per, y: (top - r.top) * per, w: size * per, h: size * per };
    then?.(top, left, r);
  });
  return {
    area: () => area,
    fade(alpha) { if (alpha !== faded) { faded = alpha; button.style.opacity = alpha < 1 ? alpha : ''; } },
  };
}

export function createLanternButton(canvas, { onSwitch }) {
  const button = document.createElement('button');
  button.id = 'lantern-button';
  button.type = 'button';
  button.title = 'Lantern (L)';
  button.setAttribute('aria-label', 'Lantern');
  const icon = document.createElement('canvas');
  icon.width = icon.height = 5;
  button.append(icon);
  button.addEventListener('click', (ev) => { onSwitch(); if (ev.detail) button.blur(); }); // a tap or click lets go of the focus; Enter keeps it (in play Space waits a turn, B-015)
  document.body.append(button);

  const { area, fade } = keepFading(canvas, button, 0, LANTERN);

  let shown = null;
  onWipe(() => { shown = null; }); // drawn again on the next frame (D-588)
  return {
    area, fade, // its corner's fade (D-442)
    hide(on) { button.style.display = on ? 'none' : ''; },
    show(lit) {
      if (lit === shown) return;
      shown = lit;
      drawLanternIcon(icon.getContext('2d'), lit);
      button.setAttribute('aria-pressed', String(lit));
    },
  };
}
