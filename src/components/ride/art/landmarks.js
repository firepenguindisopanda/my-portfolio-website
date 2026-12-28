import { dot, G, INK, LAMP, path, picture, rect, RED, seeded, sign, WHITE } from './svg';
import { house, palm, person, pole, shop } from './town';

/** One landmark per stop, in the order of data/stops.js, each drawn around x = 0 to 200. */

/** City Gate: the old railway terminus, with the twin towers behind. */
const cityGate = () => {
  const p = picture();
  const rnd = seeded(7);
  [70, 214].forEach((x) => {
    const h = 520;
    p.add(rect(x, G - h, 104, h, '#E8E4DC'), rect(x + 72, G - h, 32, h, '#B9B6BD'), rect(x - 6, G - h - 12, 116, 16, WHITE));
    for (let i = 0; i < 4; i++) p.add(rect(x + 10 + i * 16, G - h + 22, 7, h - 60, '#7FA6B8'));
    for (let j = 0; j < 9; j++) if (rnd() > 0.35) p.glow(rect(x + 10 + Math.floor(rnd() * 4) * 16, G - h + 30 + j * 36, 7, 22, LAMP));
  });
  p.add(
    rect(-110, G - 176, 500, 176, '#E3C391'), rect(330, G - 176, 60, 176, '#C49F6D'),
    path(`M-132 ${G - 170} L-92 ${G - 226} H372 L412 ${G - 170}Z`, '#B9352F'), path(`M330 ${G - 170} L372 ${G - 226} L412 ${G - 170}Z`, '#8C2226'),
    path(`M76 ${G - 170} L140 ${G - 262} L204 ${G - 170}Z`, '#F3DCB2'), dot(140, G - 206, 20, WHITE),
    path(`M140 ${G - 218} v12 l9 6`, 'none', `stroke="${INK}" stroke-width="3"`)
  );
  for (let i = 0; i < 8; i++) {
    const x = -94 + i * 58;
    p.add(path(`M${x} ${G} v-78 q20 -34 40 0 v78Z`, '#6D4A35'));
    p.glow(path(`M${x + 4} ${G} v-74 q16 -28 32 0 v74Z`, '#FFC765'));
  }
  p.add(rect(-94, G - 160, 456, 34, INK), sign(134, G - 134, 'CITY GATE', 32, WHITE), palm(440, 300), person(452, '#FFCF33'), person(484, '#1C9AB0', -1, '#4D2E23'));
  return p.done();
};

/** The bank, and one card payment in the queue that should not be there. */
const bank = () => {
  const p = picture();
  p.add(palm(-250, 300), rect(-150, G - 300, 400, 300, '#F2ECDF'), rect(190, G - 300, 60, 300, '#CDC3B4'), rect(-170, G - 318, 440, 22, WHITE),
    path(`M-176 ${G - 316} L50 ${G - 420} L276 ${G - 316}Z`, '#F8F3E8'), path(`M50 ${G - 420} L276 ${G - 316} H196Z`, '#D4CABB'),
    dot(50, G - 348, 20, RED), sign(50, G - 337, '$', 32, WHITE), rect(-128, G - 284, 356, 44, INK), sign(50, G - 250, 'BANK', 40, WHITE));
  for (let i = 0; i < 5; i++) {
    const x = -130 + i * 78;
    p.add(rect(x, G - 226, 30, 208, WHITE), rect(x + 20, G - 226, 10, 208, '#D9D0C2'), rect(x - 6, G - 232, 42, 10, WHITE));
  }
  for (let i = 0; i < 4; i++) p.window(-92 + i * 78, G - 196, 30, 150);
  p.add(rect(-180, G - 20, 460, 20, '#E6DECE'));
  ['#1C9AB0', '#FFCF33', '#8A4FBF', '#E87A2C', '#2F9A5D'].forEach((c, i) => p.add(person(-150 + i * 62, c, 1, i % 2 ? '#4D2E23' : '#8A5A40')));
  p.add(person(176, RED), path(`M150 ${G - 178} h52 v50 h-18 l-8 14 l-8 -14 h-18Z`, RED), sign(176, G - 137, '!', 46, WHITE), palm(330, 250));
  return p.done();
};

/** A radio mast on a hill. The rings pulse while the maxi is here (styles/ride.css). */
const radio = () => {
  const p = picture();
  const x = 90;
  p.add(path(`M-260 ${G} Q-60 ${G - 150} 90 ${G - 150} Q260 ${G - 150} 430 ${G}Z`, '#3C9A55'), path(`M90 ${G - 150} Q260 ${G - 150} 430 ${G} H190Z`, '#2B7C45'));
  [60, 104, 148].forEach((r) => p.add(`<circle class="rd-ring" cx="${x}" cy="${G - 470}" r="${r}" fill="none" stroke="#fff" stroke-width="7" opacity="${(1 - r / 190).toFixed(2)}"/>`));
  p.add(path(`M${x - 34} ${G - 140} L${x - 3} ${G - 470} h6 L${x + 34} ${G - 140} h-9 L${x} ${G - 400} L${x - 25} ${G - 140}Z`, RED));
  for (let i = 0; i < 6; i++) {
    const y = G - 170 - i * 46;
    const w = 30 - i * 4.4;
    p.add(path(`M${x - w} ${y} L${x + w - 4} ${y - 40}`, 'none', 'stroke="#fff" stroke-width="5"'), path(`M${x + w} ${y} L${x - w + 4} ${y - 40}`, 'none', `stroke="${RED}" stroke-width="5"`));
  }
  p.add(dot(x, G - 474, 10, RED));
  p.glow(dot(x, G - 474, 14, '#FF5A5A'));
  shop(p, -190, 216, '#FFCF33', '#E09B17', 'RADIO');
  shop(p, 190, 230, '#F08AA0', '#C8546F', 'ROTI');
  p.add(person(142, '#1C9AB0'), person(120, WHITE, -1, '#4D2E23'));
  return p.done();
};

/** A drawing office: one checked plan on the wall, and eleven drafts thrown out beside it. */
const drawingOffice = () => {
  const p = picture();
  p.add(pole(-270), rect(-200, G - 372, 420, 372, '#F7F1E6'), rect(184, G - 372, 36, 372, '#D2C8BA'), rect(-216, G - 390, 452, 22, INK),
    rect(-176, G - 356, 336, 44, RED), sign(-8, G - 322, 'DRAWING OFFICE', 38, WHITE));
  const plan = [rect(-176, G - 300, 336, 178, '#1F4E9A'), rect(-166, G - 290, 316, 158, 'none', 'stroke="#9FC3F2" stroke-width="2"'),
    path(`M-92 ${G - 246} H-36 M36 ${G - 246} H64 M0 ${G - 224} V${G - 188} M-92 ${G - 166} H-36`, 'none', 'stroke="#fff" stroke-width="4"')];
  [[-152, -268, 60], [-36, -268, 72], [64, -268, 62], [-152, -188, 60], [-36, -188, 72]].forEach(([x, y, w]) => {
    plan.push(rect(x, G + y, w, 44, '#1F4E9A', 'stroke="#fff" stroke-width="4"'), rect(x + 10, G + y + 13, w - 24, 4, '#9FC3F2'), rect(x + 10, G + y + 25, w - 34, 4, '#9FC3F2'));
  });
  plan.push(dot(104, G - 166, 32, '#2F9A5D'), path(`M89 ${G - 166} l11 12 l20 -24`, 'none', 'stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"'));
  p.add(...plan);
  p.glow(...plan);
  p.window(-176, G - 98, 92, 62);
  p.window(68, G - 98, 92, 62);
  p.add(rect(-50, G - 104, 84, 104, '#1C9AB0'), dot(20, G - 50, 4, WHITE), rect(-208, G - 8, 436, 8, '#CFC5B8'));
  // Eleven drafts, spilling out of the bin.
  const rnd = seeded(23);
  for (let i = 0; i < 11; i++) {
    const x = 262 + (i % 4) * 22;
    const y = G - 74 - Math.floor(i / 4) * 24;
    p.add(`<g transform="rotate(${Math.round(rnd() * 70 - 35)} ${x + 16} ${y - 8})">${rect(x, y - 30, 32, 42, WHITE, 'stroke="#B9B6BD" stroke-width="1.5"')}${rect(x + 6, y - 20, 20, 3, '#B9B6BD')}${rect(x + 6, y - 12, 14, 3, RED)}</g>`);
  }
  p.add(path(`M250 ${G - 74} h118 l-12 74 h-94Z`, '#5A5478'), path(`M338 ${G - 74} h30 l-12 74 h-24Z`, '#443F61'), person(410, '#FFCF33', -1), palm(480, 280));
  return p.done();
};

/** Campus: a timetable painted on the wall, under a samaan tree. */
const campus = () => {
  const p = picture();
  p.add(rect(-190, G - 280, 330, 280, WHITE), rect(100, G - 280, 40, 280, '#CFD6D8'), path(`M-214 ${G - 274} L-180 ${G - 326} H130 L164 ${G - 274}Z`, '#B9352F'),
    path(`M100 ${G - 274} L130 ${G - 326} L164 ${G - 274}Z`, '#8C2226'), rect(-172, G - 262, 254, 196, INK));
  for (let i = 1; i < 5; i++) p.add(rect(-172 + i * 50.8, G - 262, 1.5, 196, '#5A5478'));
  // day, first slot, slots long, colour
  [[0, 0, 2, '#FFCF33'], [0, 3, 1, '#1C9AB0'], [1, 1, 1, '#F08AA0'], [1, 2, 2, '#2F9A5D'], [2, 0, 1, '#E87A2C'], [2, 2, 1, '#FFCF33'], [3, 1, 2, '#1C9AB0'], [4, 0, 1, '#2F9A5D'], [4, 2, 2, RED]].forEach(([d, s, long, c]) => {
    const block = rect((-168 + d * 50.8).toFixed(1), G - 256 + s * 47, 43, long * 47 - 6, c, 'rx="4"');
    p.add(block);
    p.glow(block);
  });
  for (let i = 0; i < 4; i++) p.add(rect(-160 + i * 74, G - 58, 40, 58, '#7FA6B8'));
  const t = 310;
  p.add(
    path(`M${t - 22} ${G} q14 -80 -8 -150 l-70 -58 l12 -9 l74 48 l4 -80 h18 l8 82 l84 -56 l10 10 l-82 68 q-18 72 2 145Z`, '#5B4238'),
    path(`M${t - 250} ${G - 196} q-24 -76 78 -92 q50 -70 158 -62 q110 -20 158 52 q104 8 92 92 q-110 -34 -230 -22 q-140 -20 -256 32Z`, '#24804A'),
    path(`M${t - 214} ${G - 236} q34 -46 96 -46 q56 -60 142 -46 q72 -16 112 26 q-96 -10 -160 12 q-104 -8 -190 54Z`, '#3BA862'),
    person(236, '#FFCF33'), person(376, '#8A4FBF', -1, '#4D2E23'), person(400, RED, 1, '#8A5A40')
  );
  return p.done();
};

/** The library, and a book open at the chapter that was asked for. */
const library = () => {
  const p = picture();
  p.add(rect(-220, G - 270, 370, 270, '#1C9AB0'), rect(112, G - 270, 38, 270, '#137387'), path(`M-240 ${G - 266} L-206 ${G - 316} H136 L170 ${G - 266}Z`, '#B9352F'), path(`M112 ${G - 266} L136 ${G - 316} L170 ${G - 266}Z`, '#8C2226'),
    rect(-196, G - 254, 284, 48, '#FFCF33'), sign(-54, G - 217, 'LIBRARY', 44));
  // Book spines in the two windows.
  const spines = [RED, '#FFCF33', '#2F9A5D', '#F08AA0', WHITE, '#E87A2C'];
  [-196, -6].forEach((x) => {
    p.window(x, G - 188, 94, 104, '#143C4D');
    for (let i = 0; i < 12; i++) {
      const h = 30 + ((i * 7) % 13);
      const book = rect(x + 6 + (i % 6) * 14, G - (i < 6 ? 140 : 88) - h, 11, h, spines[(i * 5 + (i > 5 ? 2 : 0)) % 6]);
      p.add(book);
      p.glow(book);
    }
  });
  p.add(rect(-86, G - 150, 64, 150, '#6D4A35'), dot(-34, G - 72, 4, '#FFCF33'), rect(-236, G - 14, 402, 14, '#E6DECE'));
  // The question, and the open book that answers it.
  const y = G - 376;
  const book = [
    path(`M178 ${y + 16} Q240 ${y - 10} 292 ${y + 14} Q344 ${y - 10} 406 ${y + 16} V${y + 246} Q344 ${y + 222} 292 ${y + 246} Q240 ${y + 222} 178 ${y + 246}Z`, RED),
    path(`M188 ${y + 8} Q240 ${y - 18} 292 ${y + 6} V${y + 232} Q240 ${y + 208} 188 ${y + 234}Z`, WHITE), path(`M292 ${y + 6} Q344 ${y - 18} 396 ${y + 8} V${y + 234} Q344 ${y + 208} 292 ${y + 232}Z`, '#ECE9F2'),
  ];
  for (let i = 0; i < 7; i++) book.push(rect(202, y + 34 + i * 24, i % 3 === 2 ? 48 : 74, 6, '#B9B6CC'));
  book.push(rect(302, y + 30, 84, 74, '#FFCF33'), sign(344, y + 60, 'CHAPTER', 22), sign(344, y + 95, '26', 38));
  for (let i = 0; i < 4; i++) book.push(rect(306, y + 122 + i * 22, i % 2 ? 54 : 76, 6, '#B9B6CC'));
  const post = rect(284, y + 236, 16, 140, '#5B4238');
  p.add(post, ...book, person(196, '#F08AA0'), person(236, '#8A4FBF', -1, '#4D2E23'));
  p.glow(...book);
  // Set left of centre so the open page is in the picture on a phone.
  const left = (markup) => `<g transform="translate(-100 0)">${markup}</g>`;
  const { day, night } = p.done();
  return { day: left(day), night: left(night) };
};

/** The Arima Dial, with the lights up. */
const dial = () => {
  const p = picture();
  const x = 60;
  const y = G - 330;
  house(p, -330, 210, '#FFCF33', '#E0A31C');
  shop(p, 230, 240, '#8A4FBF', '#6B3A99', 'ARIMA');
  p.add(rect(x - 90, G - 22, 180, 22, '#D9CFC4'), rect(x - 64, G - 44, 128, 24, '#EFE7DB'), path(`M${x - 20} ${G - 44} L${x - 12} ${y + 50} h24 L${x + 20} ${G - 44}Z`, '#2A5C4A'),
    rect(x - 28, y + 44, 56, 14, '#1D4436'), rect(x - 66, y - 66, 132, 116, '#2A5C4A', 'rx="12"'), rect(x + 36, y - 66, 30, 116, '#1D4436', 'rx="12"'),
    path(`M${x - 72} ${y - 62} Q${x} ${y - 124} ${x + 72} ${y - 62}Z`, RED), dot(x, y - 104, 8, '#FFCF33'));
  const face = dot(x, y - 6, 46, '#FFFBE8') +
    Array.from({ length: 12 }, (_, i) => rect(x - 2, y - 48, 4, 9, INK, `transform="rotate(${i * 30} ${x} ${y - 6})"`)).join('') +
    path(`M${x} ${y - 6} L${x - 20} ${y + 10} M${x} ${y - 6} L${x} ${y - 40}`, 'none', `stroke="${INK}" stroke-width="6" stroke-linecap="round"`);
  p.add(face);
  p.glow(dot(x, y - 6, 74, '#FFE9A8', 'opacity=".25"'), face);
  [[-360, G - 320, x - 60, G - 420], [x + 60, G - 420, 500, G - 300]].forEach(([a, b, c, d]) => {
    const dip = Math.max(b, d) + 40;
    p.glow(path(`M${a} ${b} Q${(a + c) / 2} ${dip} ${c} ${d}`, 'none', 'stroke="#CFC5E8" stroke-width="2"'));
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const m = 1 - t;
      const X = m * m * a + m * t * (a + c) + t * t * c;
      const Y = m * m * b + 2 * m * t * dip + t * t * d;
      p.glow(dot(X.toFixed(1), (Y + 6).toFixed(1), 7, ['#FFCF33', '#FF6A7F', '#6FE0E8', WHITE][i % 4]));
    }
  });
  p.add(person(170, WHITE), person(196, '#1C9AB0', -1, '#4D2E23'));
  return p.done();
};

export default [cityGate, bank, radio, drawingOffice, campus, library, dial];
