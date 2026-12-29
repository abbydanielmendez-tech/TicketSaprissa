/** Alrededores del estadio, trazados sobre foto satelital y OpenStreetMap. Coordenadas [x, z] en metros. */
const paso = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Distancia hacia adentro del cañón arbolado del noroeste (0 = borde). */
export function dentroDelCanon(x, z) {
  const limiteX = z < -64 ? -62 + Math.max(0, (-64 - z) * 0.92) : -134 - Math.max(0, (z + 64) * 0.22); // borde este del bosque según la latitud
  return Math.min(limiteX - x, z < -64 ? 400 : 60 - z);
}
export function alturaTerreno(x, z) {
  const c = dentroDelCanon(x, z); const hondo = c > 0 ? -26 * paso(2, 85, c) * paso(75, -40, z) : 0;
  const onda = Math.sin(x * 0.013 + 1.3) * Math.cos(z * 0.017) * 2.2 * paso(160, 420, Math.hypot(x, z)); const r = Math.hypot(x, z);
  return hondo + onda + 22 * paso(520, 1300, r) * (0.55 + 0.45 * Math.sin(Math.atan2(z, x) * 3 + 0.8));
}
export const COLORES = { asfalto: '#5a5a5d', acera: '#a7a199', tierra: '#a39684', grava: '#b0a898', pasto: '#5f7440', pastoSeco: '#8b8558', bosque: '#2f4427', hormigon: '#a5a09a', linea: '#e3dfd2', amarillo: '#d9a520' };
/** Manchas del suelo, de abajo hacia arriba. */
export const SUELO = [
  ['pastoSeco', [[-300, -300], [300, -300], [300, 300], [-300, 300]]],
  ['tierra', [[-136, -20], [-122, -56], [-80, -66], [-60, -72], [-60, 76], [-138, 76]]],
  ['tierra', [[-26, -88], [62, -92], [68, -160], [40, -150], [8, -118]]], ['grava', [[20, -100], [66, -104], [67, -130], [30, -122]]],
  ['tierra', [[-40, -76], [66, -76], [66, -92], [-26, -88]]],
  ['pasto', [[88, -146], [140, -150], [158, -84], [88, -80]]], ['tierra', [[84, -160], [140, -162], [140, -148], [86, -146]]],
  ['pasto', [[4, 94], [34, 94], [34, 126], [4, 128]]], ['pasto', [[-28, 130], [4, 122], [4, 160], [-30, 160]]],
  ['hormigon', [[-73, 38], [-39, 38], [-39, 82], [-73, 82]]], ['hormigon', [[-70, -62], [-38, -62], [-38, 60], [-70, 60]]], ['hormigon', [[38, -64], [71, -64], [71, 80], [38, 80]]], ['hormigon', [[-42, 56], [40, 56], [40, 82], [-42, 82]]], ['hormigon', [[-42, -62], [42, -62], [42, -76], [-42, -76]]],
  ['acera', [[-160, 77.5], [71, 77.5], [71, 83], [-160, 83]]], ['acera', [[-160, 92.5], [200, 92.5], [200, 96], [-160, 96]]],
  ['asfalto', [[82, 74], [200, 74], [200, 94], [82, 94]]], ['asfalto', [[83, -20], [99, -20], [99, 74], [83, 74]]], ['asfalto', [[136, 90], [190, 90], [190, 108], [140, 112]]], ['asfalto', [[-118, 96], [-95, 96], [-95, 160], [-118, 160]]], ['asfalto', [[-58, 96], [-28, 96], [-28, 120], [-40, 120]]],
];
/** Calles con marcas propias; el resto sale de OpenStreetMap. */
export const CALLES = [{ p: [[-330, 98], [-290, 96], [-125, 88], [300, 87]], ancho: 9, linea: true }, { p: [[76, -300], [75, -103], [75, 83], [74, 300]], ancho: 8.4, linea: true }, { p: [[-126, 88], [-124, 300]], ancho: 8, linea: true }];
export const EDIFICIOS = [
  // tipo de techo: 'dos' (dos aguas), 'plano'; [x0, z0, x1, z1, alto, color de pared, color de techo, naves, giro del caballete]
  ['dos', 100, -72, 167, 10, 9, '#d9d8d4', '#e4e3df', 4, 'x'], ['dos', 88, 11, 177, 72, 7.5, '#dedcd6', '#75746f', 3, 'x'],
  ['plano', 85, -30, 97, -18, 4, '#3d5f86', '#3f6fa8'], ['plano', 90, -6, 104, 10, 7, '#c9c8c2', '#4a6fa6'], ['plano', 104, -4, 116, 8, 6, '#b9b5a8', '#a8a392'],
  ['dos', 33, 98, 68, 130, 7, '#b9b2a2', '#64794f', 1, 'x'], ['dos', -23, 97, 1, 119, 6.5, '#cfcabf', '#dcdad4', 1, 'z'], ['plano', 7, 128, 30, 156, 8, '#d6d3cc', '#e0ded9'], ['dos', 36, 131, 66, 151, 5, '#c6b8a6', '#8a6a55', 2, 'x'],
  ['dos', -62, 120, -28, 133, 6, '#cbbfae', '#a98f7c', 1, 'x'], ['dos', -60, 137, -29, 151, 6, '#cfc4b4', '#b5a698', 1, 'x'], ['dos', -92, 106, -73, 130, 7, '#cbbfae', '#b7a898', 1, 'z'], ['dos', -80, 97, -57, 113, 7, '#cbbfae', '#c4b6a4', 1, 'x'], ['dos', -108, 132, -72, 156, 7, '#c9c0b2', '#aaa39b', 2, 'x'],
  ['dos', 82, 96, 112, 112, 4.5, '#c4a890', '#9b4a3c', 2, 'x'], ['dos', 85, 114, 137, 130, 5.5, '#dcdad4', '#e6e5e2', 1, 'x'], ['dos', 143, 107, 186, 146, 8, '#c6c4bd', '#b9bbb3', 2, 'z'], ['dos', 81, 137, 108, 146, 4, '#d1cdc4', '#dddbd6', 1, 'x'],
  ['dos', -180, 0, -163, 12, 4, '#c2a78f', '#8b4638', 1, 'x'], ['dos', -160, -2, -147, 18, 5, '#d5d1c8', '#e0dfdb', 1, 'z'], ['dos', -146, 0, -137, 26, 4, '#b99c85', '#8d5747', 1, 'z'], ['dos', -152, 32, -138, 50, 4.5, '#d0ccc2', '#dedcd7', 1, 'x'], ['dos', -152, 52, -139, 70, 4, '#c7b7a4', '#9d8470', 1, 'z'], ['dos', -180, 25, -168, 47, 4, '#c2a78f', '#7f4437', 1, 'z'],
  ['dos', -176, 92, -146, 118, 5, '#c9a994', '#a34a3e', 2, 'x'], ['dos', -144, 90, -131, 146, 5.5, '#c9a994', '#a8463b', 1, 'z'], ['dos', -176, 122, -146, 146, 5, '#c9a994', '#9d4238', 2, 'x'],
  ['dos', 100, -172, 141, -162, 4, '#c5b09c', '#a4483c', 2, 'x'], ['dos', 45, -186, 66, -172, 5, '#d5d2cb', '#dddcd8', 1, 'x'],
];
/** Bodegas giradas junto al bosque, con su cuadrilátero real. */
export const BODEGAS = [
  { p: [[-24, -92], [-3, -127], [6, -116], [-16, -90]], alto: 6, pared: '#c9ccc9', techo: '#dfe2e2' }, { p: [[8, -143], [50, -171], [58, -159], [16, -129]], alto: 7, pared: '#c9d2d6', techo: '#e4e6e5' }, { p: [[2, -181], [20, -187], [24, -173], [6, -168]], alto: 6, pared: '#d4d2cc', techo: '#e2e1de' },
];
