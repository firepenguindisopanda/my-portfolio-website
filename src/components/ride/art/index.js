import { stops } from '../../../data/stops';
import landmarks from './landmarks';
import { house, palm, pole, poui, roadSign } from './town';
import { G, path, picture, rect, seeded } from './svg';

/**
 * The scene, drawn once when the ride's code loads and cut into pieces: a
 * landmark at every stop and a street between each pair. `at` is where a piece
 * stands along the route, in stops; `x` is its left edge from there, in
 * drawing units (see rideMath.js for how units become pixels).
 */
const WALLS = [['#F08AA0', '#CF6A83'], ['#8FD3DC', '#64B1BD'], ['#FFCF33', '#E0A31C'], ['#FFFFFF', '#D5DBE0'], ['#F1A05A', '#D07D36'], ['#A9D18E', '#80AD66']];
export const BOX = { x: -380, width: 960, height: 660 };
const viewBox = (x, width, height, bottom = G + 20) => `${x} ${bottom - height} ${width} ${height}`;

export const landmarkPieces = landmarks.map((draw, i) => ({
  id: stops[i].id, at: i, ...BOX, viewBox: viewBox(BOX.x, BOX.width, BOX.height), ...draw(),
}));

const streetPieces = stops.slice(1).map((next, i) => {
  const p = picture();
  // The sign stands first, so it is out of sight by the time the maxi stops.
  roadSign(p, -330, next.place);
  p.add(pole(-50));
  house(p, 0, 190, ...WALLS[i % WALLS.length]);
  p.add(i % 2 ? poui(310, '#FFD23A', '#E8AE12') : poui(310, '#F59AC0', '#D9709D'));
  return { id: `to-${next.id}`, at: i + 0.5, x: -350, width: 780, height: 380, viewBox: viewBox(-350, 780, 380), ...p.done() };
});

export const pieces = [...landmarkPieces, ...streetPieces];

/** A soft line of hills: the Northern Range runs beside the whole route. */
const ridge = (length, base, height, step, seed) => {
  const rnd = seeded(seed);
  let x = -200;
  let y = base;
  let d = `M-200 ${G + 20} L-200 ${base}`;
  while (x < length) {
    const nx = x + step * (0.7 + rnd() * 0.6);
    const ny = base - height * rnd();
    d += ` C${(x + step * 0.4).toFixed(0)} ${y.toFixed(0)} ${(nx - step * 0.4).toFixed(0)} ${ny.toFixed(0)} ${nx.toFixed(0)} ${ny.toFixed(0)}`;
    x = nx;
    y = ny;
  }
  return `${d} L${x.toFixed(0)} ${G + 20}Z`;
};

/* Wide enough for a very wide window at the end of the line (see layoutFor). */
const FAR = { width: 5200, height: 460 };
const MID = { width: 8600, height: 270 };
export const far = {
  ...FAR, viewBox: viewBox(0, FAR.width, FAR.height),
  day: path(ridge(FAR.width, 500, 210, 250, 11), '#7FB8A4') + path(ridge(FAR.width, 590, 190, 210, 29), '#4F9A80'),
};
const hillside = () => {
  const rnd = seeded(91);
  const roofs = [];
  for (let x = 0; x < MID.width; x += 62 + rnd() * 70) {
    const y = Math.round(640 + rnd() * 46);
    const X = Math.round(x);
    roofs.push(rect(X, y, 30, 22, ['#FFFFFF', '#FFD66B', '#F6A1A8', '#8FD3DC', '#F1B27A'][Math.floor(rnd() * 5)]), path(`M${X - 4} ${y} l19 -14 l19 14Z`, '#A83A34'));
  }
  return roofs.join('');
};
export const mid = { ...MID, viewBox: viewBox(0, MID.width, MID.height), day: path(ridge(MID.width, 640, 120, 330, 5), '#2C8456') + hillside() };

/** Close palms that pass in front of the maxi on wide screens. */
export const forePalm = { viewBox: `-170 ${G + 40 - 760} 420 760`, day: palm(0, 520, 1.9) };
