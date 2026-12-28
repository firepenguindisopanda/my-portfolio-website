import { GROUND as G } from '../rideMath';

/**
 * The few shapes the whole scene is drawn from, as strings. The scene is
 * static once drawn (the engine only moves whole pictures), so it goes in as
 * markup rather than as thousands of React elements.
 */
export { G };
export const INK = '#1B1730';
export const RED = '#C8102E';
export const WHITE = '#FFFFFF';
export const LAMP = '#FFD877';

export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const dot = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
/** Lettering painted on a building or a sign. */
export const sign = (x, y, text, size, fill = INK) => `<text class="rd-sign-text" x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${text}</text>`;

/** Repeatable "random" numbers, so the town is the same on every visit. */
export const seeded = (seed) => {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
};

/**
 * A picture with a day half and a night half. What is lit after dark goes in
 * `night`, which is laid over the shade that darkens everything else.
 */
export const picture = () => {
  const day = [];
  const night = [];
  return {
    add: (...parts) => { day.push(...parts); },
    glow: (...parts) => { night.push(...parts); },
    /** A window: dark glass by day, lamplight after dark. */
    window: (x, y, w, h, glass = '#2D4A63') => {
      day.push(rect(x, y, w, h, glass));
      night.push(rect(x, y, w, h, LAMP));
    },
    done: () => ({ day: day.join(''), night: night.join('') }),
  };
};
