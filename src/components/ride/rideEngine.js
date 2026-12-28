import { cardOpacity, clamp, layoutFor, isTall, linger, nightAt } from './rideMath';

/**
 * Drives the ride: scroll position in, transforms and opacities out.
 *
 * Kept outside React because it writes styles every frame. The rules that keep
 * it smooth:
 *   - per frame it only writes `transform` and `opacity`, and reads nothing from
 *     the page but `scrollY`. Pieces are shown and hidden only as they come and go;
 *   - it runs only while something is moving, and stops when the maxi has
 *     caught up with the scrollbar;
 *   - the road is long, so the scene is cut into pieces and those far off
 *     screen are not drawn (a single picture would be too large for a phone);
 *   - the browser scrolls. Nothing here blocks the wheel, touch or keys, and
 *     any scrolling that is not ours ends a ride started by a button.
 */

/** How quickly the maxi catches up, in ms. A mouse wheel jumps, a finger does not. */
const CATCH_UP = { wheel: 95, touch: 40 };
const px = (v) => `${v.toFixed(2)}px`;

export const createRide = (root, { onStop, onFit }) => {
  const $ = (sel) => root.querySelector(sel);
  const $$ = (sel) => [...root.querySelectorAll(sel)];
  const stage = $('.rd-stage');
  const cards = $$('.rd-stop');
  const far = $('.rd-far');
  const mid = $('.rd-mid');
  const fore = $('.rd-fore');
  const worlds = $$('.rd-world');
  const pieces = $$('.rd-piece').map((el) => ({ el, at: Number(el.dataset.at), width: Number(el.dataset.width), night: el.classList.contains('night'), shown: null }));
  const dashes = $('.rd-dashes');
  const vans = $$('.rd-van');
  const vanBody = $$('.rd-van-body');
  const wheels = $$('.rd-wheel');
  const skies = $$('.rd-sky');
  const nightEls = $$('.rd-shade, .rd-shade-van, .rd-world.night, .rd-van-lights, .rd-stars');
  const shades = new Set($$('.rd-shade, .rd-shade-van'));
  const sun = $('.rd-sun');
  const moon = $('.rd-moon');
  const line = $('.rd-line-done');
  const last = cards.length - 1;
  const catchUp = window.matchMedia?.('(pointer: coarse)').matches ? CATCH_UP.touch : CATCH_UP.wheel;

  let L = null;
  let size = { w: 0, h: 0 };
  let top = 0;
  let span = 1;
  let shown = -1;
  let target = 0;
  let stop = -1;
  let frame = 0;
  let before = 0;
  let trip = null;

  const readScroll = () => clamp((window.scrollY - top) / span, 0, 1) * last;

  const draw = () => {
    const { w } = size;
    const p = linger(shown);
    const cam = p * L.spacing * L.k;
    far.style.transform = `translate3d(${px(-cam * 0.08)},0,0)`;
    mid.style.transform = `translate3d(${px(-cam * 0.26)},0,0)`;
    worlds.forEach((el) => { el.style.transform = `translate3d(${px(-cam)},0,0)`; });
    dashes.style.transform = `translate3d(${px(-(cam % (130 * L.k)))},0,0)`;
    if (!L.tall) fore.style.transform = `translate3d(${px(-cam * 1.3)},0,0)`;

    const night = nightAt(p);
    const lights = clamp((night - 0.12) * 3.2);
    pieces.forEach((piece) => {
      const x = piece.x - cam;
      // One extra screen either side, so a piece is painted before it is seen.
      const near = x < w * 2 && x + piece.width * L.k > -w && (!piece.night || p > 3.9);
      if (near !== piece.shown) {
        piece.shown = near;
        piece.el.style.display = near ? '' : 'none';
      }
    });

    skies.forEach((el, i) => {
      const o = clamp(p - i + 1);
      const covered = p >= i + 1;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 && !covered ? 'visible' : 'hidden';
    });
    nightEls.forEach((el) => {
      const o = shades.has(el) ? night : lights;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o > 0 ? 'visible' : 'hidden';
    });
    const q = p / last;
    const arc = Math.sin(Math.min(q * 3.7 + 0.25, 3.4));
    sun.style.transform = `translate3d(${px(w * (0.62 + 0.2 * q))},${px(L.ground * (0.62 - 0.54 * arc) + Math.max(0, p - 4.6) * L.ground * 0.6)},0)`;
    const rise = clamp((p - 5.35) / 0.5);
    moon.style.opacity = rise.toFixed(3);
    moon.style.transform = `translate3d(0,${px(L.ground * (0.36 - 0.28 * rise))},0)`;

    const turn = (p * L.spacing) / (29 * L.vanScale);
    wheels.forEach((el) => { el.style.transform = `rotate(${turn.toFixed(3)}rad)`; });
    const moving = Math.min(1, Math.abs(p - Math.round(p)) * 12);
    const bounce = `translate3d(0,${px(Math.sin(p * 60) * 1.8 * moving)},0)`;
    vanBody.forEach((el) => { el.style.transform = bounce; });

    cards.forEach((el, i) => {
      const near = Math.abs(p - i) < 1;
      // Wide: a card fades beside the scene. Tall: it slides by with the road,
      // so the lower half of a phone is never empty between stops.
      const o = L.tall ? Number(near) : cardOpacity(p, i);
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translate3d(${px((i - p) * w * (L.tall ? 1 : 0.4))},0,0)`;
      // Faded cards cannot be clicked, but stay reachable by keyboard: focusing
      // one rides to it (see onFocus).
      el.classList.toggle('here', Math.abs(p - i) < 0.3);
    });
    line.style.transform = `scaleX(${q.toFixed(4)})`;

    const now = Math.round(p);
    if (now !== stop) {
      stop = now;
      onStop(now);
    }
  };

  const step = (t) => {
    frame = 0;
    // A busy browser can date a frame before the scroll that asked for it.
    const dt = t > before ? Math.min(250, t - before) : 16;
    before = t;
    // Moved by something else since our last write: a dragged scrollbar, a link to the top.
    if (trip && Math.abs(window.scrollY - trip.at) > 2) trip = null;
    if (trip) {
      const u = clamp((t - trip.start) / trip.ms);
      // Ease in and out of a button's ride, on top of the stop-by-stop easing.
      window.scrollTo({ top: trip.from + (trip.to - trip.from) * (0.5 - Math.cos(Math.PI * u) / 2), behavior: 'instant' });
      trip.at = window.scrollY;
      if (u >= 1) trip = null;
    }
    target = readScroll();
    const gap = target - shown;
    shown = Math.abs(gap) < 0.0008 ? target : shown + gap * (1 - Math.exp(-dt / catchUp));
    draw();
    if (shown !== target || trip) frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame || !L) return;
    before = performance.now();
    frame = requestAnimationFrame(step);
  };

  const scrollFor = (i) => top + (span * clamp(i, 0, last)) / last;
  const jump = (raw) => {
    trip = null;
    window.scrollTo({ top: scrollFor(raw), behavior: 'instant' });
    shown = clamp(raw, 0, last);
    if (L) draw();
  };
  const goTo = (i) => {
    const to = scrollFor(i);
    const legs = Math.abs(i - readScroll());
    trip = { i, from: window.scrollY, at: window.scrollY, to, start: performance.now(), ms: clamp(700 + legs * 450, 700, 2400) };
    wake();
  };
  const cancelTrip = () => { trip = null; };

  /** Measure, choose a layout and place the pieces. Returns false when a card would not fit. */
  const layout = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const visible = $('.rd-probe').offsetHeight;
    root.classList.toggle('tall', isTall(w, visible));
    root.classList.toggle('wide', !isTall(w, visible));
    const card = Math.max(...cards.map((el) => el.offsetHeight));
    const dock = $('.rd-dock').offsetHeight;
    const next = layoutFor({ w, visible, card, dock });
    if (!next.fits) return false;
    L = next;
    size = { w, h };
    const { k, ground } = L;
    root.style.setProperty('--ground', px(ground));
    root.style.setProperty('--k', k.toFixed(4));
    // Every picture stands on the road; `sink` is how far below its edge it reaches.
    const place = (el, x, width, height, sink = 20 * k) => {
      el.style.left = px(x);
      el.style.top = px(ground + sink - height);
      el.style.width = px(width);
      el.style.height = px(height);
    };
    pieces.forEach((piece) => {
      piece.x = (piece.at * L.spacing + L.landmark + Number(piece.el.dataset.x)) * k;
      place(piece.el, piece.x, piece.width * k, Number(piece.el.dataset.height) * k);
    });
    [far, mid].forEach((el) => place(el, 0, Number(el.dataset.width) * k, Number(el.dataset.height) * k));
    [...fore.children].forEach((el, i) => {
      // Timed to pass just after the maxi pulls away, clear of the road sign.
      place(el, ((i + 0.3) * L.spacing * 1.3 + L.W * 0.4) * k, 420 * k, 760 * k, 150 * k);
    });
    const parked = `translate3d(${px(L.van * k)},${px(ground + (76 - 206 * L.vanScale) * k)},0) scale(${(k * L.vanScale).toFixed(4)})`;
    vans.forEach((el) => { el.style.transform = parked; });
    // Offsets, not getBoundingClientRect: a page still sliding in is not where it will be.
    top = -(parseFloat(getComputedStyle(stage).top) || 0);
    for (let el = root; el; el = el.offsetParent) top += el.offsetTop;
    top = Math.max(0, top);
    span = Math.max(1, root.offsetHeight - h);
    return true;
  };

  /** Lay out again, keeping the reader at the stop they were at. */
  const relayout = () => {
    const place = shown < 0 ? readScroll() : shown;
    const going = trip?.i;
    const ok = layout();
    onFit(ok);
    if (!ok) return;
    jump(place);
    if (going !== undefined) goTo(going);
  };

  const observer = typeof ResizeObserver === 'function'
    ? new ResizeObserver(() => {
      if (stage.clientWidth !== size.w || stage.clientHeight !== size.h) relayout();
    })
    : null;

  const onFocus = (e) => {
    const i = cards.findIndex((el) => el.contains(e.target));
    if (i >= 0 && Math.abs(linger(readScroll()) - i) > 0.1) goTo(i);
  };
  const onKey = (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Enter'].includes(e.key)) cancelTrip();
  };

  const start = () => {
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('wheel', cancelTrip, { passive: true });
    window.addEventListener('pointerdown', cancelTrip);
    window.addEventListener('keydown', onKey);
    root.addEventListener('focusin', onFocus);
    observer?.observe(stage);
    // Fonts change the height of a card; measure once more when they arrive.
    document.fonts?.ready.then(() => { if (L) relayout(); });
  };
  const destroy = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', wake);
    window.removeEventListener('wheel', cancelTrip);
    window.removeEventListener('pointerdown', cancelTrip);
    window.removeEventListener('keydown', onKey);
    root.removeEventListener('focusin', onFocus);
    observer?.disconnect();
    L = null;
  };

  start();
  return { layout, jump, goTo, destroy, current: () => shown };
};
