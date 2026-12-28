import { dot, G, INK, path, rect, sign, WHITE } from './svg';

/** The street furniture every stop shares: trees, houses, shops, people. */

export const palm = (x, height, s = 1) => {
  const y = G - height;
  const X = x + 18 * s;
  const fronds = [[-95, -8, '#1F7D4C'], [-72, 46, '#17663E'], [-46, -50, '#2F9A5D'], [30, -58, '#2F9A5D'], [84, -22, '#1F7D4C'], [72, 40, '#17663E']];
  return (
    path(`M${x - 7 * s} ${G} Q${x + 4} ${G - height * 0.5} ${x + 16 * s} ${y} l${7 * s} 2 Q${x + 18 * s} ${G - height * 0.5} ${x + 9 * s} ${G}Z`, '#6B4A3A') +
    fronds
      .map(([a, b, c]) => path(`M${X} ${y} Q${X + a * 0.5 * s} ${y + (b - 48) * s} ${X + a * s} ${y + b * s} Q${X + a * 0.45 * s} ${y + (b - 18) * s} ${X} ${y + 9 * s}Z`, c))
      .join('') +
    dot(x + 12 * s, y + 10 * s, 8 * s, '#C98B2B') +
    dot(x + 25 * s, y + 12 * s, 8 * s, '#A86F1F')
  );
};

/** A poui in flower, yellow or pink. */
export const poui = (x, light, dark) =>
  path(`M${x - 9} ${G} q8 -70 2 -130 l16 0 q-4 60 6 130Z`, '#5B4238') +
  [[-52, -150, 48], [0, -190, 62], [54, -152, 50], [8, -138, 54]].map(([a, b, r]) => dot(x + a, G + b, r, dark)).join('') +
  [[-60, -162, 38], [-8, -206, 48], [46, -166, 38]].map(([a, b, r]) => dot(x + a, G + b, r, light)).join('');

export const pole = (x) =>
  rect(x - 5, G - 330, 10, 330, '#6F5648') +
  rect(x - 44, G - 306, 88, 8, '#574238') +
  [-36, -12, 28].map((a) => rect(x + a, G - 316, 6, 11, '#DFE7E6')).join('');

/** A gingerbread house, the fretwork kind. */
export const house = (p, x, w, wall, side) => {
  const y = G - 150;
  p.add(
    rect(x, y, w, 150, wall),
    rect(x + w * 0.68, y, w * 0.32, 150, side),
    path(`M${x - 22} ${y + 6} L${x + w * 0.5} ${y - 92} L${x + w + 22} ${y + 6}Z`, '#B9352F'),
    path(`M${x + w * 0.5} ${y - 92} L${x + w + 22} ${y + 6} L${x + w * 0.62} ${y + 6}Z`, '#8C2226')
  );
  for (let i = 0; i < Math.floor((w + 36) / 18); i++) p.add(path(`M${x - 18 + i * 18} ${y + 5} h18 l-9 15Z`, WHITE));
  p.add(dot(x + w * 0.5, y - 30, 14, WHITE));
  p.window(x + 18, y + 44, 34, 54);
  p.window(x + w - 54, y + 44, 34, 54);
  p.add(rect(x + w * 0.5 - 19, y + 58, 38, 92, WHITE), rect(x + w * 0.5 - 13, y + 64, 26, 86, '#7A3B2A'), rect(x - 14, G - 46, w + 28, 5, WHITE));
  for (let i = 0; i <= (w + 20) / 14; i++) p.add(rect(x - 12 + i * 14, G - 44, 4, 34, WHITE));
  p.add(rect(x - 18, G - 12, w + 36, 12, '#D9CFC4'));
};

export const shop = (p, x, w, wall, side, name) => {
  const y = G - 172;
  p.add(rect(x, y, w, 172, wall), rect(x + w - 26, y, 26, 172, side), rect(x - 6, y - 12, w + 12, 14, WHITE), rect(x + 12, y + 12, w - 50, 40, WHITE));
  p.add(sign(x + 12 + (w - 50) / 2, y + 43, name, 34));
  p.window(x + 16, y + 92, w * 0.44, 70);
  p.add(rect(x + w * 0.6, y + 84, w * 0.22, 88, '#4A3328'));
  const n = Math.floor(w / 22);
  for (let i = 0; i < n; i++) p.add(path(`M${x + (i * w) / n} ${y + 62} h${w / n} l0 24 q${-w / n / 2} 12 ${-w / n} 0Z`, i % 2 ? WHITE : side));
};

export const person = (x, shirt, facing = 1, skin = '#6B4230') =>
  path(`M${x - 11} ${G + 14} l2 -52 h18 l2 52 h-8 l-3 -34 l-3 34Z`, '#2A2745') +
  path(`M${x - 13} ${G - 34} q0 -36 13 -36 q13 0 13 36Z`, shirt) +
  dot(x, G - 82, 11, skin) +
  path(`M${x - 11} ${G - 83} q0 -13 11 -13 q11 0 11 13 l${-facing * 4} -5Z`, '#1B1420');

/** The green road sign between stops, so the quiet stretch says what is next. */
export const roadSign = (p, x, place) => {
  const w = 236;
  const board = rect(x, G - 268, w, 96, '#0F6B43', 'rx="8"') + rect(x + 5, G - 263, w - 10, 86, 'none', 'rx="5" stroke="#fff" stroke-width="3"') +
    sign(x + w / 2, G - 232, 'NEXT STOP', 24, WHITE) + sign(x + w / 2, G - 194, place.toUpperCase(), 36, WHITE);
  p.add(rect(x + 30, G - 176, 8, 176, '#8A8797'), rect(x + w - 38, G - 176, 8, 176, '#8A8797'), board);
  p.glow(board);
};
export { INK };
