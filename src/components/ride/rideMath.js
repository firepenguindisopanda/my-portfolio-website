/**
 * The ride's arithmetic, kept apart from the DOM so it can be tested.
 *
 * A position on the ride is a number from 0 (City Gate) to the last stop's
 * index. `raw` is where the scrollbar is; `linger(raw)` is where the maxi is.
 */

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;

/** The road's height in the drawing, whose units everything in art/ uses. */
export const GROUND = 712;

/**
 * The maxi waits at each stop: the first and last tenth of every leg hold
 * still, and it pulls away and brakes smoothly in between. It leaves City Gate
 * at once, so the first turn of the wheel shows what scrolling does. The
 * result never runs backwards and is exact at the stops.
 */
const HOLD = 0.1;
export const linger = (raw) => {
  const i = Math.floor(raw);
  const wait = i === 0 ? 0 : HOLD;
  const t = clamp((raw - i - wait) / (1 - wait - HOLD));
  return i + t * t * (3 - 2 * t);
};

/** How visible the card for stop `i` is with the maxi at `p`. */
export const cardOpacity = (p, i) => clamp(1.15 - Math.abs(p - i) * 4.4);

/** Night, 0 to 1, at each stop. The day runs from sunrise to after dark. */
const NIGHT = [0, 0, 0, 0, 0.04, 0.3, 0.62];
export const nightAt = (p) => {
  const i = clamp(Math.floor(p), 0, NIGHT.length - 2);
  return mix(NIGHT[i], NIGHT[i + 1], clamp(p - i));
};

/** Room the picture needs above the road, in px, before the ride is worth taking. */
const MIN_SCENE = 112;

/**
 * Where everything goes, from the size of the stage.
 *
 * `visible` is the height of the stage never covered by a phone's address bar. `card` is the tallest card's height as laid out in this shape, and
 * `dock` the bar of stops along the bottom.
 *
 *   tall (phones, portrait tablets): picture on top, card under the road, in
 *     thumb reach;
 *   wide (everything else): card on the left, the stop's landmark on the right.
 *
 * `fits: false` means a card would be cut off (a very short window, or text
 * enlarged a lot), and the page should show the still version.
 */
export const isTall = (w, h) => w < 700 || w / h < 0.95;

export const layoutFor = ({ w, visible, card, dock }) => {
  const tall = isTall(w, visible);
  if (tall) {
    const ground = visible - dock - card - 52;
    const k = clamp(Math.min(w / 560, ground / 470), 0.36, 1.2);
    const W = w / k;
    return { tall, k, ground, W, spacing: Math.max(1300, W * 1.08 + 700), landmark: W * 0.46, van: W * 0.5 - 150, vanScale: 0.7, fits: ground >= MIN_SCENE };
  }
  const k = clamp((visible - dock) / 860, 0.2, 2);
  const ground = visible - dock - 92 * k;
  const W = w / k;
  return {
    tall, k, ground, W,
    // Far enough apart that the next stop's road sign is still out of sight.
    spacing: Math.max(1750, W * 0.76 + 700),
    landmark: Math.max(W * 0.62, 620),
    van: W * 0.08,
    vanScale: 0.98,
    fits: card + 32 <= visible - dock && ground >= MIN_SCENE,
  };
};
