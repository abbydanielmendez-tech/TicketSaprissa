/** Atlas de rótulos (2048 x 2048). La web lo dibuja con letra propia; el modelo solo guarda las coordenadas. */
const T = 2048;
const c = (x, y, w, h, extra = {}) => ({ x, y, w, h, uv: [x / T, 1 - (y + h) / T, (x + w) / T, 1 - y / T], ...extra });
export const TAMANO_ATLAS = T;
export const CELDAS = {
  fachada0: c(0, 0, 512, 280, { letra: 'L' }), fachada1: c(512, 0, 512, 280, { letra: 'A' }), fachada2: c(1024, 0, 512, 280, { firma: true }), fachada3: c(1536, 0, 512, 280, { letra: 'C' }),
  fachada4: c(0, 280, 512, 280, { letra: 'U' }), fachada5: c(512, 280, 512, 280, { letra: 'E' }), fachada6: c(1024, 280, 512, 280, { letra: 'V', pie: 'Estadio Ricardo Saprissa' }), fachada7: c(1536, 280, 512, 280, { letra: 'A' }),
  toldo: c(0, 560, 2048, 114), fajaBlanca: c(0, 680, 2048, 30), fajaNegra: c(0, 714, 2048, 36), fajaSur: c(0, 756, 2048, 76), fondo: c(0, 838, 2048, 128),
  marcador: c(0, 980, 512, 170), tunel: c(520, 980, 400, 110), salida: c(930, 980, 200, 70), porton3: c(1140, 980, 440, 96), porton4: c(1590, 980, 450, 84),
  vallaA: c(0, 1160, 512, 226), vallaB: c(520, 1160, 512, 226), vallaC: c(1040, 1160, 500, 150), vallaD: c(1546, 1160, 500, 150), lonaAlta: c(1546, 1320, 440, 490),
  norteA: c(0, 1400, 500, 162), norteB: c(510, 1400, 500, 162), norteC: c(1020, 1400, 500, 162), norteD: c(0, 1570, 500, 162),
};
