import { INK, LAMP, path, RED, rect, sign, dot } from './svg';

/**
 * The maxi: white, with the red band of the Port of Spain to Arima route. It
 * stays put while the road moves; the wheels are separate so only they turn.
 */
const GLASS = '#234A5E';
const windows = [26, 92, 158, 224];
export const MAXI = { width: 440, height: 220, wheels: [96, 338] };

export const maxiBody = [
  path('M8 176 V44 Q8 18 36 18 H318 Q346 18 360 42 L394 100 Q424 106 426 130 V176 Q426 186 414 186 H20 Q8 186 8 176Z', '#FFFFFF'),
  path('M8 150 H426 V176 Q426 186 414 186 H20 Q8 186 8 176Z', '#D5D3DC'),
  path('M8 104 H396 Q424 108 426 130 V146 H8Z', RED),
  path('M8 134 H426 V146 H8Z', '#960A20'),
  path('M36 18 H318 Q332 18 342 24 H18 Q24 18 36 18Z', '#ECE9F0'),
  ...windows.map((x) => rect(x, 40, 58, 50, GLASS, 'rx="7"') + path(`M${x + 6} 90 L${x + 30} 40 H${x + 44} L${x + 20} 90Z`, '#5F9BB0', 'opacity=".7"')),
  ...[[52, '#6B4230'], [120, '#4D2E23'], [250, '#8A5A40']].map(([x, skin]) => dot(x, 70, 11, skin) + path(`M${x - 16} 90 q0 -12 16 -12 q16 0 16 12Z`, '#FFCF33')),
  path('M292 40 H326 Q340 42 348 56 L370 96 H292Z', GLASS),
  path('M304 96 L326 42 L338 48 L320 96Z', '#5F9BB0', 'opacity=".7"'),
  dot(322, 74, 12, '#6B4230'),
  path('M306 96 q0 -12 17 -12 q17 0 17 12Z', '#1C9AB0'),
  path('M310 70 q2 -12 14 -10 q12 0 11 8Z', RED),
  path('M286 36 V184', 'none', 'stroke="#B9B6C4" stroke-width="3"'),
  sign(151, 130, 'PORT OF SPAIN TO ARIMA', 25, '#FFFFFF'),
  rect(404, 116, 20, 20, '#FFF3C0', 'rx="5"'), rect(8, 112, 9, 24, '#FF8B8B'), rect(410, 160, 22, 14, '#5B5768', 'rx="4"'), rect(0, 160, 20, 14, '#5B5768', 'rx="4"'),
  path('M58 186 a38 38 0 0 1 76 0Z M300 186 a38 38 0 0 1 76 0Z', '#2A2638'),
].join('');

/** The maxi's outline, laid over it to darken it with the rest of the scene. */
export const maxiShade = path('M8 176 V44 Q8 18 36 18 H318 Q346 18 360 42 L394 100 Q424 106 426 130 V160 H432 V174 H426 Q426 186 414 186 H20 Q8 186 8 176 H0 V160 H8Z', '#0D0F33') +
  MAXI.wheels.map((x) => path(`M${x - 28.4} 186 A29 29 0 0 0 ${x + 28.4} 186Z`, '#0D0F33')).join('');

/** After dark: the headlight's beam, and lamps in the windows. */
export const maxiLights = [
  '<defs><linearGradient id="rd-beam"><stop stop-color="#FFF3B8" stop-opacity=".55"/><stop offset="1" stop-color="#FFF3B8" stop-opacity="0"/></linearGradient></defs>',
  path('M424 126 L940 70 V226 L424 134Z', 'url(#rd-beam)'),
  dot(414, 126, 11, '#FFFBE0'),
  ...windows.map((x) => rect(x, 40, 58, 50, LAMP, 'rx="7" opacity=".75"')),
].join('');

export const wheel = dot(30, 30, 29, INK) + dot(30, 30, 16, '#D5D3DC') + [0, 60, 120].map((a) => rect(28, 16, 4, 28, '#6D6880', `transform="rotate(${a} 30 30)"`)).join('');
