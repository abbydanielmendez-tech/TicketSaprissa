/** Construye la arquitectura del estadio a partir del plano compartido. */
import { GRADAS, PALCOS, TECHOS, LADOS, BLOQUES, TUNEL_ESTE, ANCHO_GRADA_ESCALERA } from '../compartido/estadio.js';
import { CELDAS } from '../compartido/rotulos.js';
import { Lado, vec } from './malla.mjs';

export const C = {
  hormigon: '#a39d97', hormigonClaro: '#bdb7ae', hormigonOscuro: '#77726f', huella: '#8f8a90', contra: '#7a757c',
  amarillo: '#e0a01c', amarilloOscuro: '#c28412', vino: '#6d1636', vinoOscuro: '#3b1224', vinoChapa: '#4b1a29', blanco: '#e9e8e4', blancoSucio: '#cfccc6',
  parapeto: '#aba8b0', banca: '#8b4a68', bancaLado: '#6d3850', negro: '#17131a', interior: '#2c1a24', gris: '#6e6c74', verde: '#1f6b43', madera: '#7a5a3c',
  naranja: '#b8391f', azulNoche: '#27435c', acera: '#a8a29a', asfalto: '#55555a',
};
const M = 'mate', A = 'acero', T = 'techo', V = 'vidrio', R = 'rotulo', L = 'luz';
const celda = (n) => CELDAS[n].uv;

export function construirEstadio(m) {
  const O = new Lado(m, LADOS.O), E = new Lado(m, LADOS.E), S = new Lado(m, LADOS.S), N = new Lado(m, LADOS.N);
  const lados = { O, E, S, N };

  // ---------- Graderías ----------
  for (const [clave, g] of Object.entries(GRADAS)) {
    const h = lados[g.lado];
    for (const b of BLOQUES.filter((x) => x.grada === clave)) {
      m.bloque = b.numero;
      for (let f = 0; f < g.filas; f++) {
        if (b.falta(f)) continue;
        const d = g.d0 + f * g.paso, y = g.y0 + f * g.alza, previa = f === 0 || b.falta(f - 1) ? y - 0.16 : y - g.alza;
        const tramos = clave === 'EB' && b.indice === TUNEL_ESTE.bloque && f < TUNEL_ESTE.filas ? [[b.u0, TUNEL_ESTE.u0], [TUNEL_ESTE.u1, b.u1]] : [[b.u0, b.u1]];
        for (const [u0, u1] of tramos) {
          if (Math.abs(u1 - u0) < 0.05) continue;
          h.banda(M, [C.huella, C.contra], [[d, previa], [d, y], [d + g.paso, y]], u0, u1, { trozo: 2.6 });
          if (g.tipo === 'banca') { // tablón corrido de metal, con su apoyo
            h.banda(M, [C.banca, C.bancaLado], [[d + 0.24, y + 0.3], [d + 0.24, y + 0.42], [d + 0.56, y + 0.42]], u0, u1, { trozo: 3.3 });
            h.quad(M, C.bancaLado, [u0, d + 0.56, y + 0.3], [u1, d + 0.56, y + 0.3], [u1, d + 0.56, y + 0.42], [u0, d + 0.56, y + 0.42], [0, 1, 0], { trozo: 3.3 });
          }
        }
      }
    }
    m.bloque = 255;
    // Escaleras amarillas: dos peldaños por fila
    g.escaleras.forEach((e, i) => {
      const w = ANCHO_GRADA_ESCALERA / 2;
      for (let f = 0; f < g.filas; f++) {
        if (clave === 'OA' && f >= 16 && i > 4 && i < 8) continue;
        const d = g.d0 + f * g.paso, y = g.y0 + f * g.alza;
        h.banda(M, [C.amarillo, C.amarilloOscuro], [[d - g.paso / 2, y - g.alza], [d - g.paso / 2, y - g.alza / 2], [d, y - g.alza / 2], [d, y], [d + g.paso, y]], e - w, e + w);
        for (const lado of [-w, w]) h.quad(M, C.amarilloOscuro, [e + lado, d - g.paso / 2, y - g.alza], [e + lado, d, y - g.alza], [e + lado, d, y - g.alza / 2], [e + lado, d - g.paso / 2, y - g.alza / 2], [lado, 0, 0]);
      }
    });
    // Losa inferior y costados
    const dF = g.d0 + g.filas * g.paso, yF = g.y0 + (g.filas - 1) * g.alza, u0 = g.escaleras[0] - Math.sign(g.escaleras.at(-1) - g.escaleras[0]) * 0.6, u1 = g.escaleras.at(-1) + Math.sign(g.escaleras.at(-1) - g.escaleras[0]) * 0.6;
    const bajo = (d) => g.y0 - 0.95 + ((d - g.d0) / (dF - g.d0)) * (yF - g.y0 + 0.35);
    if (clave === 'OA') { // la losa se interrumpe en las dos bocas
      const cortes = [[u0, g.escaleras[2] - 0.6], [g.escaleras[3] + 0.6, g.escaleras[9] - 0.6], [g.escaleras[10] + 0.6, u1]];
      for (const [a, b] of cortes) h.quad(M, C.hormigonOscuro, [a, g.d0, bajo(g.d0)], [b, g.d0, bajo(g.d0)], [b, dF, bajo(dF)], [a, dF, bajo(dF)], [0, 0, -1], { trozo: 3 });
      for (const i of [2, 9]) {
        const a = g.escaleras[i] - 0.6, b = g.escaleras[i + 1] + 0.6, d1 = g.d0 + 10 * g.paso;
        h.quad(M, C.hormigonOscuro, [a, d1, bajo(d1)], [b, d1, bajo(d1)], [b, dF, bajo(dF)], [a, dF, bajo(dF)], [0, 0, -1], { trozo: 3 });
      }
    } else h.quad(M, C.hormigonOscuro, [u0, g.d0, bajo(g.d0)], [u1, g.d0, bajo(g.d0)], [u1, dF, bajo(dF)], [u0, dF, bajo(dF)], [0, 0, -1], { trozo: 3 });
    for (const [u, s] of [[u0, Math.sign(u0 - u1)], [u1, Math.sign(u1 - u0)]]) for (let f = 0; f < g.filas; f++) {
      const d = g.d0 + f * g.paso, y = g.y0 + f * g.alza;
      h.quad(M, C.hormigonClaro, [u, d, bajo(d)], [u, d + g.paso, bajo(d + g.paso)], [u, d + g.paso, y], [u, d, y], [s, 0, 0]);
    }
    // Barandas de los costados
    for (const u of [u0, u1]) h.baranda(clave === 'EA' ? C.amarillo : C.blancoSucio, [u, g.d0, g.y0], [u, dF, yF + 0.2], 1, { cada: 1.6, largueros: 3 });
  }

  palcos(m, lados);
  oeste(m, O);
  este(m, E);
  sur(m, S);
  norte(m, N);
  esquinas(m, { E, N });
  cancha(m, lados);
  perimetro(m);
}

// ---------- Palcos ----------
function palcos(m, lados) {
  for (const [clave, p] of Object.entries(PALCOS)) {
    const h = lados[p.lado], ancho = (p.u1 - p.u0) / p.cantidad, dF = p.d0 + p.fondo;
    for (const b of BLOQUES.filter((x) => x.grada === clave)) {
      m.bloque = b.numero;
      h.quad(M, C.hormigonOscuro, [b.u0, p.d0, p.piso], [b.u1, p.d0, p.piso], [b.u1, dF, p.piso], [b.u0, dF, p.piso], [0, 0, 1], { trozo: 1.6 });
      h.caja(M, '#5b3344', [b.u0, b.d0 + 0.55, p.piso], [b.u1, dF - 1.6, p.piso + b.alza], { trozo: 2.4, sin: '-y -u +u' });
      h.quad(M, C.interior, [b.u0, dF, p.piso], [b.u1, dF, p.piso], [b.u1, dF, p.techo], [b.u0, dF, p.techo], [0, -1, 0], { trozo: 1.6 });
      for (let i = b.desde; i < b.hasta; i++) {
        const c = p.u0 + ancho * (i + 0.5);
        h.quad(V, '#9fb0ba', [c - ancho * 0.36, dF - 0.04, p.piso + 0.3], [c + ancho * 0.36, dF - 0.04, p.piso + 0.3], [c + ancho * 0.36, dF - 0.04, p.techo - 0.35], [c - ancho * 0.36, dF - 0.04, p.techo - 0.35], [0, -1, 0]);
        h.quad(L, '#ffd9a0', [c - 0.55, p.d0 + 2.4, p.techo - 0.06], [c + 0.55, p.d0 + 2.4, p.techo - 0.06], [c + 0.55, p.d0 + 2.7, p.techo - 0.06], [c - 0.55, p.d0 + 2.7, p.techo - 0.06], [0, 0, -1]);
      }
    }
    m.bloque = 255;
    // El toldo del nivel 1 baja hacia la cancha: los tabiques se escalonan por debajo para no atravesarlo
    const tabique = (hex, u, g, d0, y0, tope) => { const n = clave === 'PO1' ? 7 : 1; for (let k = 0; k < n; k++) { const a = d0 + ((dF - d0) * k) / n, b = d0 + ((dF - d0) * (k + 1)) / n, alto = clave === 'PO1' ? Math.min(tope, 6.95 + (a - 48.6) * 0.377 - 0.12) : tope; h.caja(M, hex, [u - g, a, y0], [u + g, b, alto], { trozo: 1.5, sin: '-y' }); } };
    const dT = clave === 'PO1' ? 53.6 : p.d0 - 0.1; h.quad(M, C.gris, [p.u0, dT, p.techo], [p.u1, dT, p.techo], [p.u1, dF, p.techo], [p.u0, dF, p.techo], [0, 0, -1], { trozo: 2 });
    for (let i = 0; i <= p.cantidad; i++) { // divisiones; cada tanto una es un panel blanco
      const u = p.u0 + ancho * i, blanca = i % 5 === 2;
      tabique(blanca ? C.blancoSucio : '#59505a', u, 0.05, p.d0 + (blanca ? 0.3 : 1.5), p.piso, blanca ? p.techo : p.piso + 1.5);
    }
    for (const u of [p.u0, p.u1]) tabique(C.hormigonClaro, u, 0.12, p.d0, p.piso - 0.4, p.techo);
  }
}

function lamina(h, t, hexArriba, hexAbajo, grueso = 0.14) {
  const a = [t.u0, t.dFrente, t.yFrente], b = [t.u1, t.dFrente, t.yFrente], c = [t.u1, t.dFondo, t.yFondo], d = [t.u0, t.dFondo, t.yFondo]; const baja = (p) => [p[0], p[1], p[2] - grueso];
  const largo = Math.abs(t.u1 - t.u0);
  h.quad(T, hexArriba, a, b, c, d, [0, 0, 1], { trozo: 3, uv: [0, 0, largo, 20] });
  h.quad(T, hexAbajo, baja(a), baja(b), baja(c), baja(d), [0, 0, -1], { trozo: 3, uv: [0, 0, largo, 20] });
  h.quad(A, C.blanco, a, b, baja(b), baja(a), [0, -1, 0]); h.quad(A, C.blanco, d, c, baja(c), baja(d), [0, 1, 0]);
  h.quad(A, C.blanco, a, d, baja(d), baja(a), [-Math.sign(t.u1 - t.u0), 0, 0]); h.quad(A, C.blanco, b, c, baja(c), baja(b), [Math.sign(t.u1 - t.u0), 0, 0]);
}

/** Celosía entre dos cordones: montantes y diagonales alternas. */
function celosia(h, a0, a1, b0, b1, n, { cordon = 0.16, alma = 0.09, lados = 4, cordones = true, hex = C.blanco } = {}) {
  const e = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  if (cordones) { h.barra(A, hex, a0, a1, cordon, { lados }); h.barra(A, hex, b0, b1, cordon, { lados }); }
  for (let i = 0; i < n; i++) {
    const t = i / n, w = (i + 1) / n, mitad = (i + 0.5) / n;
    h.barra(A, hex, e(b0, b1, t), e(a0, a1, mitad), alma, { lados: lados === 4 ? 4 : 5 }); h.barra(A, hex, e(a0, a1, mitad), e(b0, b1, w), alma, { lados: lados === 4 ? 4 : 5 });
  }
}

function foco(h, u, d, y, mira = [0, -0.8, -0.6], r = 0.3) {
  const c = h.p(u, d, y), n = vec.uni(h.n(...mira)); const lado = vec.uni(vec.cruz(n, [0, 1, 0])), arr = vec.cruz(lado, n);
  const P = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([i, j]) => vec.suma(vec.suma(c, lado, i), arr, j)); const atras = P.map((p) => vec.suma(vec.suma(c, vec.resta(p, c), 0.55), n, -0.32));
  h.m.quad(L, '#fff4dc', ...P, n); for (let i = 0; i < 4; i++) h.m.quad(A, '#8d9094', P[i], P[(i + 1) % 4], atras[(i + 1) % 4], atras[i], vec.resta(vec.suma(P[i], vec.resta(P[(i + 1) % 4], P[i]), 0.5), c));
}
const focosGuardados = [];
export const FOCOS = focosGuardados;

// ---------- Oeste ----------
function oeste(m, h) {
  const g = GRADAS.OB, a = GRADAS.OA, u0 = 57, u1 = -57.8;
  // Muro bajo y baranda frente a la platea
  h.caja(M, C.vino, [u0, 39.5, 0], [u1, 39.72, 1.05], { trozo: 3 });
  h.quad(M, C.hormigon, [u0, 39.72, 1], [u1, 39.72, 1], [u1, g.d0, 1], [u0, g.d0, 1], [0, 0, 1], { trozo: 3 });
  h.baranda(C.blancoSucio, [u0, 39.6, 1.05], [u1, 39.6, 1.05], 1, { cada: 2.4, largueros: 3, grueso: 0.045 });
  // Antepecho gris detrás de la platea
  h.caja(M, C.parapeto, [u0, 48.7, 4.3], [u1, 48.92, 5.85], { trozo: 3 });
  h.quad(M, C.hormigon, [u0, 48.92, 4.9], [u1, 48.92, 4.9], [u1, 49, 4.9], [u0, 49, 4.9], [0, 0, 1]);
  // Toldo blanco inclinado entre los dos niveles de palcos
  const pu0 = 57.9, pu1 = -58.8, t0 = [48.6, 7.05], t1 = [54.7, 9.35];
  h.quad(R, '#ffffff', [pu0, ...t0], [pu1, ...t0], [pu1, ...t1], [pu0, ...t1], [0, -(t1[1] - t0[1]), t1[0] - t0[0]], { trozo: 4, uv: celda('toldo') });
  h.quad(M, C.blancoSucio, [pu0, t0[0], t0[1] - 0.1], [pu1, t0[0], t0[1] - 0.1], [pu1, t1[0], t1[1] - 0.1], [pu0, t1[0], t1[1] - 0.1], [0, 0, -1], { trozo: 4 });
  h.quad(A, C.blanco, [pu0, t0[0], t0[1] - 0.1], [pu1, t0[0], t0[1] - 0.1], [pu1, ...t0], [pu0, ...t0], [0, -1, 0]);
  for (let i = 0; i <= 12; i++) { const u = a.escaleras[i] * 0.985; h.barra(A, C.blancoSucio, [u, 48.85, 5.85], [u, 48.95, 7.1], 0.1); h.barra(A, C.blancoSucio, [u, 48.9, 7.0], [u, 54.6, 9.2], 0.14); }
  // Antepecho del nivel 2 y faja vino de la bandeja alta, con dos molduras
  h.caja(M, C.vinoOscuro, [57.9, 54.55, 9.2], [-58.8, 54.75, 10], { trozo: 3 });
  h.caja(M, C.vino, [58.3, 54.3, 11.05], [-59.1, 54.85, 12.75], { trozo: 3 });
  for (const y of [11.55, 12.1]) h.caja(M, C.vinoOscuro, [58.3, 54.22, y], [-59.1, 54.3, y + 0.07], { sin: '+d -u +u' });
  h.baranda(C.vinoOscuro, [58.3, 54.6, 12.75], [-59.1, 54.6, 12.75], 0.4, { cada: 5, largueros: 1, grueso: 0.05 });
  // Bocas: pasillo abierto, muros y dintel amarillo
  const pisoB = a.y0 + 3 * a.alza - 0.2, d0 = a.d0 + 3 * a.paso, d1 = a.d0 + 10 * a.paso, yDin = a.y0 + 10 * a.alza;
  for (const i of [2, 9]) {
    const s = -1, x0 = a.escaleras[i] + s * 0.6, x1 = a.escaleras[i + 1] - s * 0.6;
    h.quad(M, C.hormigonClaro, [x0, d0 - a.paso, pisoB], [x1, d0 - a.paso, pisoB], [x1, 68.4, pisoB], [x0, 68.4, pisoB], [0, 0, 1], { trozo: 1.6 });
    h.quad(M, C.hormigonOscuro, [x0, 57.5, pisoB - 0.3], [x1, 57.5, pisoB - 0.3], [x1, 68.4, pisoB - 0.3], [x0, 68.4, pisoB - 0.3], [0, 0, -1], { trozo: 2 });
    for (const [x, n] of [[x0, s], [x1, -s]]) for (let f = 3; f < 10; f++) {
      const d = a.d0 + f * a.paso; h.quad(M, C.parapeto, [x, d, pisoB], [x, d + a.paso, pisoB], [x, d + a.paso, a.y0 + f * a.alza], [x, d, a.y0 + f * a.alza], [n, 0, 0]);
    }
    for (const [x, n] of [[x0, s], [x1, -s]]) h.quad(M, C.parapeto, [x, d1, pisoB], [x, 64.5, pisoB], [x, 64.5, yDin - 0.6], [x, d1, yDin - 0.6], [n, 0, 0], { trozo: 1.5 });
    h.caja(M, C.amarillo, [x0, d1 - 0.35, yDin - 0.75], [x1, d1, yDin - 0.05], { trozo: 2 });
    h.baranda(C.amarillo, [x0, d1 - 0.15, yDin - 0.05], [x1, d1 - 0.15, yDin - 0.05], 0.8, { cada: 1.7 });
    h.baranda(C.amarillo, [x0, d0 - a.paso * 0.9, pisoB], [x1, d0 - a.paso * 0.9, pisoB], 0.95, { cada: 1.7 });
    h.quad(R, '#ffffff', [(x0 + x1) / 2 + 0.7, d1 - 0.37, yDin - 0.65], [(x0 + x1) / 2 - 0.7, d1 - 0.37, yDin - 0.65], [(x0 + x1) / 2 - 0.7, d1 - 0.37, yDin - 0.15], [(x0 + x1) / 2 + 0.7, d1 - 0.37, yDin - 0.15], [0, -1, 0], { uv: celda('salida') });
    // Pasillo transversal en los bloques vecinos
    for (const k of [i - 1, i + 1]) {
      const b0 = a.escaleras[k] - 0.58, b1 = a.escaleras[k + 1] + 0.58, dA = a.d0 + 2 * a.paso, yA = a.y0 + 2 * a.alza - 0.25;
      h.quad(M, C.huella, [b0, dA, yA], [b1, dA, yA], [b1, dA + 2 * a.paso, yA], [b0, dA + 2 * a.paso, yA], [0, 0, 1], { trozo: 2 });
      h.quad(M, C.parapeto, [b0, dA + 2 * a.paso, yA], [b1, dA + 2 * a.paso, yA], [b1, dA + 2 * a.paso, yA + 1.6], [b0, dA + 2 * a.paso, yA + 1.6], [0, -1, 0], { trozo: 2 });
      h.baranda(C.amarilloOscuro, [b0, dA + 2 * a.paso + 0.05, yA + 1.35], [b1, dA + 2 * a.paso + 0.05, yA + 1.35], 0.85, { cada: 1.8 });
    }
  }
  // Muro trasero con rótulos y cabina de prensa al centro
  const dT = 66.35;
  for (const [x0, x1] of [[58.2, 20.8], [-20.6, -59]]) {
    h.caja(M, C.hormigonClaro, [x0, dT, 21.4], [x1, dT + 0.2, 24.9], { trozo: 2.5 });
    h.quad(R, '#ffffff', [x0, dT - 0.03, 22.75], [x1, dT - 0.03, 22.75], [x1, dT - 0.03, 24.85], [x0, dT - 0.03, 24.85], [0, -1, 0], { trozo: 6, uv: celda('fondo') });
  }
  const cF = 64.45, cA = 68.2;
  h.caja(M, C.blanco, [20.7, cF, 21.75], [-20.5, cA, 24.75], { trozo: 2 });
  h.caja(M, C.negro, [20.7, cF + 0.5, 20.9], [-20.5, cA, 21.75], { sin: '+y' });
  for (const [x0, x1] of [[15.8, 10.3], [9.9, 4.4], [-4.2, -9.7], [-10.1, -15.6]]) {
    h.quad(V, '#8fa3ad', [x0, cF - 0.03, 22.75], [x1, cF - 0.03, 22.75], [x1, cF - 0.03, 24.2], [x0, cF - 0.03, 24.2], [0, -1, 0]);
    for (let k = 0; k <= 4; k++) { const x = x0 + ((x1 - x0) * k) / 4; h.caja(A, C.blancoSucio, [x - 0.04, cF - 0.08, 22.7], [x + 0.04, cF - 0.02, 24.25]); }
  }
  h.quad(R, '#ffffff', [4.05, cF - 0.12, 22], [-3.85, cF - 0.12, 22], [-3.85, cF - 0.12, 24.55], [4.05, cF - 0.12, 24.55], [0, -1, 0], { uv: celda('marcador') });
  h.caja(M, C.negro, [4.15, cF - 0.1, 21.95], [-3.95, cF, 24.6]);
  h.quad(M, C.hormigonOscuro, [20.7, 63.8, 21.05], [-20.5, 63.8, 21.05], [-20.5, cF + 0.5, 21.05], [20.7, cF + 0.5, 21.05], [0, 0, 1], { trozo: 3 });

  // Techo: 13 cerchas por debajo y viguetas a lo largo
  const t = TECHOS.O; lamina(h, t, '#f6f5f2', '#a3a4a2'); const yT = (d) => t.yFrente + ((d - t.dFrente) / (t.dFondo - t.dFrente)) * (t.yFondo - t.yFrente) - 0.2;
  const yB = (d) => 25.1 + ((66.2 - d) / (66.2 - 47.6)) * (yT(47.6) - 25.3);
  const ejes = Array.from({ length: 13 }, (_, i) => 57.6 - i * 9.62);
  for (const u of ejes) {
    celosia(h, [u, 65.6, yT(65.6)], [u, 47, yT(47)], [u, 66.2, 25.1], [u, 47.6, yT(47.6) - 0.25], 9, { cordon: 0.2, alma: 0.11 });
    h.barra(A, C.blanco, [u, 66.5, 21.5], [u, 66.5, 28.5], 0.34);
  }
  for (const d of [51.2, 56, 60.8]) for (let i = 0; i < 12; i++) celosia(h, [ejes[i], d, yT(d)], [ejes[i + 1], d, yT(d)], [ejes[i], d, yB(d) + 0.15], [ejes[i + 1], d, yB(d) + 0.15], 5, { cordon: 0.1, alma: 0.06 });
  for (let i = 0; i <= 9; i++) { const d = 47.4 + i * 2; h.barra(A, '#b9b8b4', [t.u0, d, yT(d) - 0.02], [t.u1, d, yT(d) - 0.02], 0.12, { alto: 0.2 }); }
  for (const [u, s] of [[57.6, 1], [57.6 - 12 * 9.62, -1]]) { // cerchas acampanadas de las puntas
    const f = u + s * 4.2; celosia(h, [f, 65, yT(65)], [f, 47.2, yT(47.2)], [u, 66.2, 25.1], [u, 47.6, yT(47.6) - 0.25], 9, { cordon: 0.12, alma: 0.08 });
  }
  for (let i = 0; i < 48; i++) { const u = 56.4 - i * 2.4, d = 50.9; foco(h, u, d, yB(d) + 0.25, [0, -0.75, -0.66], 0.26); if (i % 8 === 4) FOCOS.push({ p: h.p(u, d, yB(d) + 0.2), lado: 'O' }); }
  // Costilla exterior: cordones y zigzag blancos, con patas inclinadas
  const x = 69.1;
  for (let i = 0; i < 12; i++) {
    const p = ejes[i], q = ejes[i + 1], c = (p + q) / 2;
    for (const y of [28, 25.3]) h.barra(A, C.blanco, [p, x, y], [q, x, y], 0.2, { lados: 6 });
    h.barra(A, C.blanco, [p, x, 28], [c, 65.6, 28.7], 0.14, { lados: 5 }); h.barra(A, C.blanco, [c, 65.6, 28.7], [q, x, 28], 0.14, { lados: 5 });
    h.barra(A, C.blanco, [p, x, 25.3], [c, x, 28], 0.12, { lados: 5 }); h.barra(A, C.blanco, [c, x, 28], [q, x, 25.3], 0.12, { lados: 5 });
  }
  for (const u of ejes) { h.barra(A, C.blanco, [u, x, 28], [u, x, 25.3], 0.2, { lados: 6 }); h.barra(A, C.blanco, [u, x, 25.3], [u, 67.2, 17.6], 0.3, { lados: 6 }); h.barra(A, C.blanco, [u, x, 25.3], [u, 66.5, 24.9], 0.18, { lados: 6 }); h.barra(A, C.blanco, [u, x, 28], [u, 66.4, 28.3], 0.16, { lados: 6 }); }

  // Esqueleto de hormigón: columnas, vigas, losas y rampas traseras
  for (const u of ejes) {
    for (const [d, y] of [[49.4, 4.6], [55.2, 9.1], [60.5, 13], [66.6, 21.6]]) h.caja(M, C.hormigonClaro, [u - 0.28, d - 0.3, 0], [u + 0.28, d + 0.3, y], { trozo: 3, sin: '-y' });
    h.barra(M, C.hormigonClaro, [u, 55.1, 11.2], [u, 66.6, 21], 0.5, { alto: 0.8, trozo: 3 });
    for (const [y, d, d0] of [[4.6, 60.5, 49.6], [8.95, 66.6, 54.9], [13.2, 66.6, 57.6]]) h.caja(M, C.hormigonClaro, [u - 0.2, d0, y - 0.55], [u + 0.2, d, y], { trozo: 3 });
  }
  h.caja(M, C.hormigon, [57, 54.45, 4.55], [-57.8, 61.5, 4.85], { trozo: 3 });
  h.caja(M, C.hormigon, [57, 60, 8.95], [-57.8, 67, 9.25], { trozo: 3 });
  h.caja(M, C.hormigon, [57, 61.8, 13.1], [-57.8, 67, 13.35], { trozo: 3 });
  for (const [d, y] of [[61.4, 4.85], [66.9, 9.25], [66.9, 13.35]]) h.baranda(C.blancoSucio, [57, d, y], [-57.8, d, y], 1.05, { cada: 3, largueros: 3 });
  for (const [d, y0, y1, hex] of [[50.3, 0, 4.5, C.vinoChapa], [60.2, 4.85, 8.9, C.hormigonClaro], [62, 9.25, 13.1, C.hormigonClaro]]) h.quad(M, hex, [57, d, y0], [-57.8, d, y0], [-57.8, d, y1], [57, d, y1], [0, 1, 0], { trozo: 3 });
  for (const [ua, ub] of [[44, 26], [-26, -44]]) { // rampas de acceso
    h.quad(M, C.hormigon, [ua, 62, 0.05], [ua, 64.4, 0.05], [ub, 64.4, 4.85], [ub, 62, 4.85], [0, 0, 1], { trozo: 2.5 }); h.quad(M, C.hormigonOscuro, [ua, 62, -0.2], [ua, 64.4, -0.2], [ub, 64.4, 4.55], [ub, 62, 4.55], [0, 0, -1], { trozo: 2.5 });
    h.quad(M, C.hormigon, [ub, 64.5, 4.85], [ub, 66.9, 4.85], [ua, 66.9, 9.25], [ua, 64.5, 9.25], [0, 0, 1], { trozo: 2.5 }); h.quad(M, C.hormigonOscuro, [ub, 64.5, 4.55], [ub, 66.9, 4.55], [ua, 66.9, 8.95], [ua, 64.5, 8.95], [0, 0, -1], { trozo: 2.5 });
    h.baranda(C.blancoSucio, [ua, 64.4, 0.05], [ub, 64.4, 4.85], 1, { cada: 2.5, largueros: 3 }); h.baranda(C.blancoSucio, [ub, 66.9, 4.85], [ua, 66.9, 9.25], 1, { cada: 2.5, largueros: 3 });
    h.quad(M, C.hormigon, [ub, 62, 4.85], [ub - Math.sign(ua - ub) * 3, 62, 4.85], [ub - Math.sign(ua - ub) * 3, 66.9, 4.85], [ub, 66.9, 4.85], [0, 0, 1], { trozo: 2 });
  }
  // Costado sur: escalera, muro y vallas; costado norte cerrado
  for (const [u, s] of [[57.6, 1], [-58.6, -1]]) {
    h.quad(M, C.hormigonClaro, [u, 61, 0], [u, 66.8, 0], [u, 66.8, 9], [u, 61, 9], [s, 0, 0], { trozo: 2.5 });
    h.quad(M, C.interior, [u - s * 0.3, 49.5, 0], [u - s * 0.3, 61, 0], [u - s * 0.3, 61, 4.5], [u - s * 0.3, 49.5, 4.5], [s, 0, 0], { trozo: 2.5 });
    for (let k = 0; k < 14; k++) { const d = 42 + k * 0.52, y = 1.1 + k * 0.29; h.banda(M, [C.hormigonClaro, C.hormigon], [[d, y - 0.29], [d, y], [d + 0.52, y]], u, u + s * 1.9); h.quad(M, C.blancoSucio, [u + s * 1.9, d, y - 0.7], [u + s * 1.9, d + 0.52, y - 0.4], [u + s * 1.9, d + 0.52, y], [u + s * 1.9, d, y], [s, 0, 0]); }
    h.baranda(C.blancoSucio, [u + s * 1.85, 42, 1.1], [u + s * 1.85, 49.3, 4.9], 1.1, { cada: 1.2, largueros: 4 });
    h.quad(R, '#ffffff', [u + s * 0.25, s > 0 ? 66.7 : 57.6, 9.2], [u + s * 0.25, s > 0 ? 57.6 : 66.7, 9.2], [u + s * 0.25, s > 0 ? 57.6 : 66.7, 13.2], [u + s * 0.25, s > 0 ? 66.7 : 57.6, 13.2], [s, 0, 0], { uv: celda(s > 0 ? 'vallaA' : 'vallaB') });
  }
  bancas(h);
}

function bancas(h) {
  for (const [x0, x1] of [[15.6, 5.2], [-5.6, -16]]) {
    const perfil = [[37.1, 2.05], [37.5, 2.35], [38.1, 2.45], [38.8, 2.2], [39.2, 1.5], [39.3, 0.3]];
    for (let i = 0; i < perfil.length - 1; i++) {
      const [d0, y0] = perfil[i], [d1, y1] = perfil[i + 1];
      h.quad(M, C.naranja, [x0, d0, y0], [x1, d0, y0], [x1, d1, y1], [x0, d1, y1], [0, y0 - y1, d1 - d0 + 0.01], { trozo: 2.6 }); h.quad(M, '#7d2415', [x0, d0, y0 - 0.05], [x1, d0, y0 - 0.05], [x1, d1, y1 - 0.05], [x0, d1, y1 - 0.05], [0, y1 - y0 - 0.01, d0 - d1], { trozo: 2.6 });
    }
    for (let k = 0; k <= 5; k++) { const u = x0 + ((x1 - x0) * k) / 5; h.barra(A, C.blanco, [u, 37.2, 0.05], [u, 37.15, 2.05], 0.06); for (let i = 0; i < 5; i++) h.barra(A, C.blanco, [u, ...perfil[i].map((v, j) => v + (j ? 0.04 : 0))], [u, ...perfil[i + 1].map((v, j) => v + (j ? 0.04 : 0))], 0.06); }
    h.caja(M, C.vinoOscuro, [x0 - 0.2, 38.2, 0.3], [x1 + 0.2, 38.75, 0.55]); h.caja(M, C.vino, [x0 - 0.2, 38.7, 0.5], [x1 + 0.2, 38.85, 1.2]); h.caja(M, C.hormigonOscuro, [x0, 37, 0], [x1, 39.4, 0.06], { sin: '-y' });
  }
  h.caja(M, C.blanco, [1.5, 37.4, 2.2], [-1.1, 39.2, 2.32]); for (const u of [1.45, -1.05]) for (const d of [37.45, 39.15]) h.barra(A, C.blanco, [u, d, 0], [u, d, 2.2], 0.07); h.caja(M, C.vino, [1.4, 38, 0], [-1, 38.5, 0.8]);
}

// ---------- Este ----------
function este(m, h) {
  const g = GRADAS.EB, b = GRADAS.EM, a = GRADAS.EA, u0 = -59.8, u1 = 57.8;
  h.caja(M, C.vinoOscuro, [u0, 39.1, 0], [u1, 39.32, 1.25], { trozo: 3 });
  h.quad(M, C.hormigon, [u0, 39.32, 1.2], [u1, 39.32, 1.2], [u1, g.d0, 1.2], [u0, g.d0, 1.2], [0, 0, 1], { trozo: 3 });
  h.baranda(C.blancoSucio, [u0, 39.2, 1.25], [u1, 39.2, 1.25], 1, { cada: 2.4, largueros: 3, grueso: 0.045 });
  // Túnel de salida al terreno, al sur del medio campo
  const T0 = TUNEL_ESTE, dT = g.d0 + T0.filas * g.paso;
  h.quad(M, C.interior, [T0.u0, dT, 0], [T0.u1, dT, 0], [T0.u1, dT, g.y0 + 5 * g.alza], [T0.u0, dT, g.y0 + 5 * g.alza], [0, -1, 0]);
  for (const [u, s] of [[T0.u0, 1], [T0.u1, -1]]) for (let f = 0; f < T0.filas; f++) { const d = g.d0 + f * g.paso; h.quad(M, C.parapeto, [u, d, 0], [u, d + g.paso, 0], [u, d + g.paso, g.y0 + f * g.alza], [u, d, g.y0 + f * g.alza], [s, 0, 0]); }
  h.quad(M, C.hormigon, [T0.u0, 39, 0.03], [T0.u1, 39, 0.03], [T0.u1, dT, 0.03], [T0.u0, dT, 0.03], [0, 0, 1]);
  h.quad(R, '#ffffff', [T0.u0 - 0.1, dT - 0.1, 2.95], [T0.u1 + 0.1, dT - 0.1, 2.95], [T0.u1 + 0.1, dT - 0.1, 4.05], [T0.u0 - 0.1, dT - 0.1, 4.05], [0, -1, 0], { uv: celda('tunel') });
  for (const u of [-38.6, 38.9]) { h.baranda(C.amarillo, [u - 1.6, 39.15, 1.25], [u + 1.6, 39.15, 1.25], 1.1, { cada: 0.4, largueros: 2 }); h.caja(M, C.amarillo, [u - 1.75, 39, 0], [u - 1.6, 39.34, 2.4]); h.caja(M, C.amarillo, [u + 1.6, 39, 0], [u + 1.75, 39.34, 2.4]); }
  // Antepecho gris, faja blanca y cubierta del primer nivel de palcos
  h.caja(M, C.parapeto, [u0 - 0.4, 48.65, 4.5], [u1 + 2, 48.9, 5.85], { trozo: 3 });
  h.caja(M, C.blanco, [-60.6, 48.75, 7.55], [60.2, 48.95, 8.6], { trozo: 3 });
  h.quad(R, '#ffffff', [-60.6, 48.72, 7.62], [60.2, 48.72, 7.62], [60.2, 48.72, 8.54], [-60.6, 48.72, 8.54], [0, -1, 0], { trozo: 8, uv: celda('fajaBlanca') });
  h.caja(M, C.blancoSucio, [-60.6, 48.95, 8.3], [60.2, 54, 8.55], { trozo: 3 });
  h.caja(M, C.negro, [-40.6, 50.2, 8.55], [41, 50.36, 9.55], { trozo: 3 });
  h.quad(R, '#ffffff', [-40.6, 50.17, 8.62], [41, 50.17, 8.62], [41, 50.17, 9.5], [-40.6, 50.17, 9.5], [0, -1, 0], { trozo: 8, uv: celda('fajaNegra') });
  h.caja(M, C.vinoOscuro, [-40.9, 50, 11.15], [41.3, 50.5, 13.05], { trozo: 3 });
  h.caja(M, '#55203a', [-41, 49.9, 12.75], [41.4, 50.5, 13.1], { trozo: 4 });
  h.baranda(C.amarilloOscuro, [-40.9, 50.3, 13.1], [41.3, 50.3, 13.1], 0.45, { cada: 5, largueros: 1 });
  // Pasillo y muro entre las dos bandejas, con las tres escaleras amarillas en V invertida
  const yP = b.y0 + 6 * b.alza - 0.35, dP = b.d0 + 6 * b.paso, dM = 57.15;
  h.quad(M, C.huella, [-40.4, dP, yP], [40.8, dP, yP], [40.8, dM, yP], [-40.4, dM, yP], [0, 0, 1], { trozo: 2 }); h.quad(M, C.contra, [-40.4, dP, yP - 0.4], [40.8, dP, yP - 0.4], [40.8, dP, yP], [-40.4, dP, yP], [0, -1, 0], { trozo: 3 });
  const cortes = [[-40.4, -24.8], [-20.3, 20.6], [25, 40.8]];
  for (const [p, q] of cortes) h.quad(M, C.vinoOscuro, [p, dM, yP], [q, dM, yP], [q, dM, 18.1], [p, dM, 18.1], [0, -1, 0], { trozo: 2 });
  for (const [p, q] of [[-24.8, -20.3], [20.6, 25]]) { // salidas
    h.quad(M, C.interior, [p, dM + 2.6, yP], [q, dM + 2.6, yP], [q, dM + 2.6, 18.1], [p, dM + 2.6, 18.1], [0, -1, 0]); for (const [u, s] of [[p, 1], [q, -1]]) h.quad(M, C.interior, [u, dM, yP], [u, dM + 2.6, yP], [u, dM + 2.6, 18.1], [u, dM, 18.1], [s, 0, 0]);
    h.quad(M, C.hormigonOscuro, [p, dM, yP], [q, dM, yP], [q, dM + 2.6, yP], [p, dM + 2.6, yP], [0, 0, 1]); h.caja(M, C.amarillo, [p, dM - 0.05, 17.35], [q, dM, 18.05]);
    h.quad(R, '#ffffff', [(p + q) / 2 - 0.8, dM - 0.08, 17.42], [(p + q) / 2 + 0.8, dM - 0.08, 17.42], [(p + q) / 2 + 0.8, dM - 0.08, 17.98], [(p + q) / 2 - 0.8, dM - 0.08, 17.98], [0, -1, 0], { uv: celda('salida') });
  }
  h.caja(M, C.blancoSucio, [-40.6, dM - 0.12, 18.05], [41, dM + 0.05, 18.6], { trozo: 3 });
  h.baranda(C.amarillo, [-40.6, dM - 0.05, 18.6], [41, dM - 0.05, 18.6], 0.9, { cada: 2, largueros: 2 });
  for (const u of [-29.8, 0, 30.1]) {
    h.caja(M, C.amarillo, [u - 0.9, dM - 1.25, 18.35], [u + 0.9, dM, 18.5]); h.caja(M, C.amarillo, [u - 0.14, dM - 1.15, yP], [u + 0.14, dM - 0.9, 18.35]);
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) {
      const x0 = u + s * (0.9 + k * 0.33), x1 = x0 + s * 0.33, y = 18.3 - k * 0.235;
      h.caja(M, C.amarillo, [x0, dM - 1.2, y - 0.09], [x1, dM - 0.1, y]); if (k === 0) { h.barra(M, C.amarilloOscuro, [x0, dM - 1.22, 18.25], [u + s * 4.6, dM - 1.22, yP + 0.05], 0.08, { alto: 0.3 }); h.baranda(C.amarillo, [x0, dM - 1.22, 18.4], [u + s * 4.6, dM - 1.22, yP + 0.2], 0.95, { cada: 1.1, largueros: 2 }); }
    }
  }
  // Remate de la bandeja alta: pantallas, columnas y viga de borde
  const dB = a.d0 + 13 * a.paso, yR = a.y0 + 12 * a.alza;
  h.caja(M, C.hormigonOscuro, [-40.6, dB, yR - 0.6], [41, dB + 0.25, yR + 0.95], { trozo: 3 });
  for (const [p, q] of [[-20, -10.8], [-9.3, -5.2], [1.4, 5.6], [11, 15.5]]) h.caja(M, '#3a3f45', [p, dB + 0.1, yR + 0.95], [q, dB + 0.25, yR + 2.2]);
  // Techo con cerchas triangulares por encima
  const t = TECHOS.E; lamina(h, t, '#f6f5f3', '#8b8d8e'); const yT = (d) => t.yFrente + ((d - t.dFrente) / (t.dFondo - t.dFrente)) * (t.yFondo - t.yFrente);
  a.escaleras.forEach((e, i) => {
    const u = -40.6 + i * 10.2, pico = [u, 59.6, 33.9], punta = [u, 43.4, yT(43.4) + 0.25], cola = [u, 72, 28.1], base = [u, 66.8, yT(65.6)];
    h.barra(A, C.blanco, pico, punta, 0.24, { lados: 6 }); h.barra(A, C.blanco, pico, cola, 0.24, { lados: 6 }); h.barra(A, C.blanco, [u, 43.4, yT(43.4) + 0.12], [u, 65.6, yT(65.6) + 0.12], 0.2, { lados: 6 }); h.barra(A, C.blanco, [u, 65.6, yT(65.6) + 0.1], cola, 0.22, { lados: 6 });
    const arriba = (d) => (d <= 59.6 ? punta[2] + ((d - 43.4) / (59.6 - 43.4)) * (pico[2] - punta[2]) : pico[2] + ((d - 59.6) / (72 - 59.6)) * (cola[2] - pico[2]));
    let previo = 43.4; for (let d = 46.4; d <= 65.7; d += 3.2) { h.barra(A, C.blanco, [u, d, yT(Math.min(d, 65.6)) + 0.1], [u, d, arriba(d)], 0.11, { lados: 5 }); h.barra(A, C.blanco, [u, previo, yT(previo) + 0.1], [u, d, arriba(d)], 0.11, { lados: 5 }); previo = d; }
    h.barra(A, C.blanco, [u, 65.6, yT(65.6)], [u, 68.8, arriba(68.8)], 0.12, { lados: 5 });
    if (i < 8) { h.barra(A, C.blanco, pico, [u + 10.2, 59.6, yT(59.6) + 0.1], 0.07, { lados: 5 }); h.barra(A, C.blanco, [u, 59.6, yT(59.6) + 0.1], [u + 10.2, 59.6, 33.9], 0.07, { lados: 5 }); h.barra(A, C.blanco, pico, [u + 10.2, 59.6, 33.9], 0.12, { lados: 5 }); h.barra(A, C.blanco, cola, [u + 10.2, 72, 28.1], 0.2, { lados: 6 }); h.barra(A, C.blanco, cola, [u + 10.2, 65.6, yT(65.6) + 0.1], 0.1, { lados: 5 }); h.barra(A, C.blanco, [u, 65.6, yT(65.6) + 0.1], [u + 10.2, 72, 28.1], 0.1, { lados: 5 }); }
    // Contrafuerte trasero: columna y brazo inclinado
    h.caja(M, C.blancoSucio, [u - 0.35, 66.4, 0], [u + 0.35, 67.3, 28.2], { trozo: 3, sin: '-y' });
    h.barra(M, C.blancoSucio, [u, 67, 17.2], [u, 71.9, 23.4], 0.6, { alto: 0.8, trozo: 3 }); h.barra(M, C.blancoSucio, [u, 71.9, 23.2], [u, 72, 28.2], 0.6, { alto: 0.7, trozo: 3 }); h.barra(M, C.blancoSucio, [u, 67, 24.6], [u, 72, 28], 0.35, { alto: 0.4 });
    h.barra(M, C.hormigonClaro, [u, 57.4, 16.9], [u, 66.4, 24.3], 0.55, { alto: 0.7, trozo: 3 });
    for (const [d, y] of [[49.6, 4.6], [55, 14.6], [60.4, 19.6]]) h.caja(M, C.hormigonClaro, [u - 0.3, d - 0.35, 0], [u + 0.3, d + 0.35, y], { trozo: 3, sin: '-y' });
    for (const [y, d0] of [[4.6, 50], [8.3, 50.8], [15, 55.6]]) h.caja(M, C.hormigonClaro, [u - 0.22, d0, y - 0.6], [u + 0.22, 66.6, y], { trozo: 3 });
  });
  for (let i = 0; i <= 10; i++) { const d = 43.6 + i * 2.15; h.barra(A, '#a9aaa9', [t.u0, d, yT(d) - 0.24], [t.u1, d, yT(d) - 0.24], 0.1, { alto: 0.24 }); }
  // Viga reticulada del borde y sus reflectores
  for (const d of [42.55, 43.35]) celosia(h, [t.u0, d, 32.1], [t.u1, d, 32.1], [t.u0, d, 30.95], [t.u1, d, 30.95], 42, { cordon: 0.11, alma: 0.07 });
  for (let i = 0; i <= 21; i++) { const u = t.u0 + ((t.u1 - t.u0) * i) / 21; h.barra(A, C.blanco, [u, 42.55, 32.1], [u, 43.35, 32.1], 0.07); h.barra(A, C.blanco, [u, 42.55, 30.95], [u, 43.35, 30.95], 0.07); }
  for (let i = 0; i < 46; i++) { const u = t.u0 + 0.9 + i * 1.8; foco(h, u, 42.4, 32.5, [0, -0.78, -0.62], 0.33); h.barra(A, '#8d9094', [u, 42.6, 32.1], [u, 42.6, 32.45], 0.06); if (i % 8 === 3) FOCOS.push({ p: h.p(u, 42.3, 32.5), lado: 'E' }); }
  // Losas, muros y calle 7
  for (const [d0, d1, y] of [[53.8, 66.4, 4.85], [55, 66.4, 8.55], [57.2, 66.4, 15.4]]) h.caja(M, C.hormigon, [-40.6, d0, y - 0.3], [41, d1, y], { trozo: 3 });
  for (const [d, y0, y1, hex] of [[49.8, 0, 4.5, C.vinoChapa], [62.2, 4.85, 8.25, C.hormigonClaro], [61, 8.55, 15.1, C.hormigon]]) h.quad(M, hex, [-40.6, d, y0], [41, d, y0], [41, d, y1], [-40.6, d, y1], [0, 1, 0], { trozo: 3 });
  h.caja(M, C.vinoChapa, [-40.6, 66.2, 0], [41, 66.4, 4], { trozo: 3 });
  for (const y of [4.85, 8.55, 15.4]) h.baranda(C.blancoSucio, [-40.6, 66.3, y], [41, 66.3, y], 1.05, { cada: 3, largueros: 3 });
  for (const [u, s] of [[41.1, 1], [-40.7, -1]]) {
    h.quad(M, C.hormigonClaro, [u, 50.4, 11.2], [u, 57.2, 11.2], [u, 57.2, 15.5], [u, 50.4, 12.4], [s, 0, 0], { trozo: 2 });
    h.quad(R, '#ffffff', [u + s * 0.3, s > 0 ? 57.4 : 66.9, 7.8], [u + s * 0.3, s > 0 ? 66.9 : 57.4, 7.8], [u + s * 0.3, s > 0 ? 66.9 : 57.4, 18.4], [u + s * 0.3, s > 0 ? 57.4 : 66.9, 18.4], [s, 0, 0], { uv: celda('lonaAlta') });
    h.quad(M, C.blancoSucio, [u + s * 0.25, 57.4, 7.8], [u + s * 0.25, 66.9, 7.8], [u + s * 0.25, 66.9, 18.4], [u + s * 0.25, 57.4, 18.4], [-s, 0, 0], { trozo: 4 });
  }
  // Extremos: palcos con techo blanco plano y vallas publicitarias encima
  for (const [p, q, s] of [[41.2, 60.4, 1], [-60.8, -40.9, -1]]) {
    h.caja(M, C.blanco, [p, 48.8, 8.5], [q, 57, 8.85], { trozo: 3 });
    h.caja(M, C.vinoChapa, [p, 54, 0], [q, 56.8, 8.5], { trozo: 2.5, sin: '-y' }); h.caja(M, C.hormigonClaro, [s > 0 ? q - 0.25 : p, 48.9, 0], [s > 0 ? q : p + 0.25, 54, 8.5], { trozo: 2.5, sin: '-y' });
    h.quad(M, C.interior, [p, 49.4, 0], [q, 49.4, 0], [q, 49.4, 4.5], [p, 49.4, 4.5], [0, 1, 0], { trozo: 3 });
    const x0 = s > 0 ? 42.6 : -61, x1 = s > 0 ? 58 : -44; const y0 = 9.6, y1 = 14.2;
    h.quad(R, '#ffffff', [x0, 50.9, y0], [x1, 50.9, y0], [x1, 50.9, y1], [x0, 50.9, y1], [0, -1, 0], { uv: celda(s > 0 ? 'vallaC' : 'vallaD') }); h.quad(M, C.gris, [x0, 51, y0], [x1, 51, y0], [x1, 51, y1], [x0, 51, y1], [0, 1, 0], { trozo: 4 });
    for (let k = 0; k <= 4; k++) { const u = x0 + ((x1 - x0) * k) / 4; h.barra(A, C.gris, [u, 51.1, 8.85], [u, 51.1, y1], 0.12); h.barra(A, C.gris, [u, 53.2, 8.85], [u, 51.1, 12.6], 0.1); }
  }
}

// ---------- Sur ----------
function sur(m, h) {
  const g = GRADAS.SS, x0 = -41.2, x1 = 38.8, dF = g.d0 + g.filas * g.paso, yF = g.y0 + 23 * g.alza;
  h.caja(M, C.vino, [x0, 59.7, 0], [x1, 59.95, 1.5], { trozo: 3 }); h.quad(M, C.hormigon, [x0, 59.95, 1.45], [x1, 59.95, 1.45], [x1, g.d0, 1.45], [x0, g.d0, 1.45], [0, 0, 1], { trozo: 3 });
  // Malla de protección con dos portones amarillos
  const tramos = [[x0, -20.2], [-16.6, 23.4], [27, x1]];
  for (const [p, q] of tramos) h.baranda(C.blancoSucio, [p, 59.8, 1.5], [q, 59.8, 1.5], 2.4, { cada: 2.2, largueros: 4, grueso: 0.05 });
  for (const u of [-18.4, 25.2]) { h.baranda(C.amarillo, [u - 1.8, 59.8, 0.4], [u + 1.8, 59.8, 0.4], 3, { cada: 0.36, largueros: 3, grueso: 0.05 }); h.caja(M, C.amarillo, [u - 1.9, 59.6, 0], [u + 1.9, 60.6, 0.5]); }
  // Antepecho superior y franja exterior
  h.caja(M, C.vinoOscuro, [x0, dF, yF - 0.4], [x1, dF + 0.2, yF + 1.9], { trozo: 3 });
  h.caja(M, C.blancoSucio, [x0, 78, 9.6], [x1, 78.18, 12.1], { trozo: 3 }); h.quad(M, C.hormigon, [x0, dF, yF + 0.05], [x1, dF, yF + 0.05], [x1, 78, yF + 0.05], [x0, 78, yF + 0.05], [0, 0, 1], { trozo: 3 });
  h.quad(R, '#ffffff', [x0, 78.21, 9.65], [x1, 78.21, 9.65], [x1, 78.21, 12.05], [x0, 78.21, 12.05], [0, 1, 0], { trozo: 8, uv: celda('fajaSur') });
  // Fachada de la avenida: nueve columnas y los ocho paños de LA CUEVA
  g.escaleras.forEach((u) => { h.caja(M, C.blancoSucio, [u - 0.42, 77.35, 0], [u + 0.42, 78.3, 9.6], { trozo: 2.4, sin: '-y' }); h.barra(M, C.hormigonClaro, [u, 61.5, 0.9], [u, 77.4, 9.3], 0.4, { alto: 0.7, trozo: 3 }); for (const d of [66, 71.5]) h.caja(M, C.hormigonClaro, [u - 0.25, d - 0.25, 0], [u + 0.25, d + 0.25, 2.6 + (d - 65) * 0.55], { sin: '-y', trozo: 3 }); });
  for (let i = 0; i < 8; i++) {
    const p = g.escaleras[i] + 0.42, q = g.escaleras[i + 1] - 0.42;
    h.quad(R, '#ffffff', [p, 78.02, 4.35], [q, 78.02, 4.35], [q, 78.02, 9.35], [p, 78.02, 9.35], [0, 1, 0], { trozo: 2.5, uv: celda(`fachada${i}`) }); h.quad(M, C.vinoOscuro, [p, 77.95, 4.35], [q, 77.95, 4.35], [q, 77.95, 9.35], [p, 77.95, 9.35], [0, -1, 0], { trozo: 3 });
    h.caja(M, C.vinoChapa, [p, 76.9, 0], [q, 77.05, 4.1], { trozo: 2.4, sin: '-y' }); h.barra(A, C.gris, [p, 77.7, 4.25], [q, 77.7, 4.25], 0.16);
    for (let k = 1; k < 18; k++) { const u = p + ((q - p) * k) / 18; h.caja(M, '#3f1521', [u - 0.06, 77.05, 0.05], [u + 0.06, 77.13, 4.05], { sin: '-y +y -d' }); }
    if (i % 2 === 1) { const c = (p + q) / 2; h.caja(M, C.interior, [c - 1.6, 77.05, 0], [c + 1.6, 77.18, 2.9], { sin: '-y -d' }); h.baranda(C.amarillo, [c - 1.6, 77.6, 0], [c + 1.6, 77.6, 0], 1.1, { cada: 0.8 }); }
  }
  for (const [u, s] of [[x0, -1], [x1, 1]]) h.quad(M, C.vinoChapa, [u, 62, 0], [u, 77, 0], [u, 77, 9], [u, 62, 1.6], [s, 0, 0], { trozo: 2.6 });
}

// ---------- Norte ----------
function norte(m, h) {
  const g = GRADAS.SN, x0 = -40, x1 = 28.7, dF = g.d0 + g.filas * g.paso, yF = g.y0 + 17 * g.alza;
  h.caja(M, C.vino, [x0, 60.9, 0], [x1, 61.12, 1.25], { trozo: 3 }); h.quad(M, C.hormigon, [x0, 61.12, 1.15], [x1, 61.12, 1.15], [x1, g.d0, 1.15], [x0, g.d0, 1.15], [0, 0, 1], { trozo: 3 });
  h.baranda(C.blancoSucio, [x0, 61, 1.25], [x1, 61, 1.25], 2.2, { cada: 2.2, largueros: 4 });
  h.caja(M, C.vinoOscuro, [x0, dF, 0], [x1, dF + 0.2, yF + 1.2], { trozo: 3, sin: '-y' });
  for (let i = 0; i < 7; i++) {
    const p = -28.8 + i * 9.7, q = p + 9.3;
    h.quad(R, '#ffffff', [p, dF - 0.05, 7.2], [q, dF - 0.05, 7.2], [q, dF - 0.05, 10.2], [p, dF - 0.05, 10.2], [0, -1, 0], { uv: celda(['norteA', 'norteB', 'norteC', 'norteD'][i % 4]) }); h.caja(M, C.gris, [p, dF, 7.2], [q, dF + 0.15, 10.2], { trozo: 3 });
    for (const u of [p + 1, q - 1]) h.barra(A, C.gris, [u, dF + 0.3, 0], [u, dF + 0.3, 10], 0.14);
  }
  // Pantalla gigante sobre mástil
  h.caja(M, C.gris, [-1.9, 80.2, 0], [-1.1, 81, 12.2], { trozo: 3, sin: '-y' }); h.caja(M, C.negro, [-6.4, 80, 11.9], [3.4, 80.9, 17], { trozo: 3 });
  h.quad('pantalla', '#ffffff', [-6.15, 79.97, 12.1], [3.15, 79.97, 12.1], [3.15, 79.97, 16.8], [-6.15, 79.97, 16.8], [0, -1, 0], { uv: [0, 0, 1, 1] });
  for (let k = 0; k < 7; k++) h.caja(M, C.gris, [-6 + k * 1.5, 80.1, 0], [-5.85 + k * 1.5, 80.25, 0.01], { sin: '-y' });
  h.quad(M, C.vinoChapa, [x0, 62.4, 0], [x0, dF, 0], [x0, dF, yF], [x0, 62.4, 1.3], [-1, 0, 0], { trozo: 3 }); h.quad(M, C.vinoChapa, [x1, 62.4, 0], [x1, dF, 0], [x1, dF, yF], [x1, 62.4, 1.3], [1, 0, 0], { trozo: 3 });
}

// ---------- Esquinas ----------
function esquinas(m, { E, N }) {
  // Graderío curvo del noreste
  const cx = 40.2, cz = -60.4, a0 = -Math.PI / 2 - 0.1, a1 = -0.02, pasos = 12;
  for (let f = 0; f < 9; f++) {
    const r0 = 3.4 + f * 1.05, r1 = r0 + 1.05, y = 0.9 + f * 0.4;
    for (let i = 0; i < pasos; i++) {
      const p = a0 + ((a1 - a0) * i) / pasos, q = a0 + ((a1 - a0) * (i + 1)) / pasos, P = (r, w, h) => [cx + Math.cos(w) * r, h, cz + Math.sin(w) * r], c = (p + q) / 2;
      m.quad(M, C.blancoSucio, P(r0, p, y), P(r0, q, y), P(r1, q, y), P(r1, p, y), [0, 1, 0]); m.quad(M, C.hormigonClaro, P(r0, p, y - 0.4), P(r0, q, y - 0.4), P(r0, q, y), P(r0, p, y), [-Math.cos(c), 0, -Math.sin(c)]);
      if (f === 8) { m.quad(M, C.vinoChapa, P(r1, p, 0), P(r1, q, 0), P(r1, q, y + 2.4), P(r1, p, y + 2.4), [Math.cos(c), 0, Math.sin(c)]); m.quad(M, C.vinoOscuro, P(r1 - 0.05, p, y), P(r1 - 0.05, q, y), P(r1 - 0.05, q, y + 2.4), P(r1 - 0.05, p, y + 2.4), [-Math.cos(c), 0, -Math.sin(c)]); }
    }
    for (const w of [a0]) m.quad(M, C.hormigon, [cx + Math.cos(w) * r0, 0, cz + Math.sin(w) * r0], [cx + Math.cos(w) * r1, 0, cz + Math.sin(w) * r1], [cx + Math.cos(w) * r1, y, cz + Math.sin(w) * r1], [cx + Math.cos(w) * r0, y, cz + Math.sin(w) * r0], [-1, 0, -0.1]);
  }
  // Tarima techada del noroeste
  const P = [[-55.5, -60.4], [-52.4, -72], [-43.4, -77.6], [-39.6, -75.4], [-40.4, -62.2], [-46, -59.6]];
  m.poligono(M, C.hormigonOscuro, P, 6.4); m.prisma(A, C.blanco, P, 9.5, 9.8, '#dfe3e6'); m.poligono(M, C.azulNoche, P, 9.45);
  for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length]; m.barra(A, C.blancoSucio, [a, 0, b], [a, 9.5, b], 0.3); m.barra(A, C.blancoSucio, [a, 7.4, b], [c, 7.4, d], 0.06); m.barra(A, C.blancoSucio, [a, 6.9, b], [c, 6.9, d], 0.06); m.quad(M, C.azulNoche, [a, 0, b], [c, 0, d], [c, 6.3, d], [a, 6.3, b], [(b + d) / 2 + 68 > 0 ? 0.1 : -0.1, 0, (b + d) / 2 + 68], { trozo: 3 }); }
}

// ---------- Cancha: arcos, banderines y vallas LED ----------
function cancha(m, { E, O, S, N }) {
  for (const s of [-1, 1]) {
    const z = s * 52.5, b = '#f4f4f2', o = { lados: 8 };
    for (const x of [-3.72, 3.72]) { m.barra(A, b, [x, 0, z], [x, 2.5, z], 0.12, o); m.barra(A, '#c9c9c9', [x, 2.4, z], [x, 2.4, z + s * 1], 0.05, { lados: 5 }); m.barra(A, '#c9c9c9', [x, 2.4, z + s * 1], [x, 0, z + s * 2.2], 0.05, { lados: 5 }); m.barra(A, '#c9c9c9', [x, 0.03, z], [x, 0.03, z + s * 2.2], 0.05, { lados: 5 }); }
    m.barra(A, b, [-3.78, 2.5, z], [3.78, 2.5, z], 0.12, o); m.barra(A, '#c9c9c9', [-3.72, 0.03, z + s * 2.2], [3.72, 0.03, z + s * 2.2], 0.05, { lados: 5 });
    m.quad('red', '#ffffff', [-3.72, 2.42, z + s], [3.72, 2.42, z + s], [3.72, 0, z + s * 2.2], [-3.72, 0, z + s * 2.2], [0, 0.3, s], { uv: [0, 0, 62, 22] }); m.quad('red', '#ffffff', [-3.72, 2.46, z], [3.72, 2.46, z], [3.72, 2.42, z + s], [-3.72, 2.42, z + s], [0, 1, 0], { uv: [0, 0, 62, 8] });
    for (const x of [-3.72, 3.72]) m.quad('red', '#ffffff', [x, 0, z], [x, 2.44, z], [x, 2.42, z + s], [x, 0, z + s * 2.2], [Math.sign(x), 0, 0], { uv: [0, 0, 20, 14] });
    for (const x of [-34, 34]) { m.barra(A, '#e9d34a', [x, 0, z], [x, 1.5, z], 0.04, { lados: 5 }); m.quad(M, C.vino, [x, 1.5, z], [x + 0.4, 1.45, z], [x + 0.4, 1.15, z], [x, 1.1, z], [0, 0, 1]); m.quad(M, C.vino, [x, 1.5, z - 0.01], [x + 0.4, 1.45, z - 0.01], [x + 0.4, 1.15, z - 0.01], [x, 1.1, z - 0.01], [0, 0, -1]); }
  }
  // Vallas LED (sin marcas): este completo, fondos norte y sur
  const led = (h, u0, u1, d) => { h.caja(M, C.negro, [u0, d, 0], [u1, d + 0.35, 0.92], { trozo: 6, sin: '-y -d' }); h.quad('led', '#ffffff', [u0, d - 0.01, 0.04], [u1, d - 0.01, 0.04], [u1, d - 0.01, 0.9], [u0, d - 0.01, 0.9], [0, -1, 0], { uv: [0, 0, Math.abs(u1 - u0) / 24, 1], trozo: 8 }); };
  led(E, -50, -0.4, 36.9); led(E, 5.6, 50, 36.9); led(S, -6, -31, 57.2); led(S, 31, 6, 57.2); led(N, -31, -6, 57.2); led(N, 6, 31, 57.2);
}

// ---------- Cerramiento exterior ----------
function perimetro(m) {
  const muro = (x0, z0, x1, z1, y = 3.4, hex = C.vinoChapa) => {
    const n = [z1 - z0, 0, -(x1 - x0)], l = Math.hypot(x1 - x0, z1 - z0), k = Math.round(l / 0.9); m.quad(M, hex, [x0, 0, z0], [x1, 0, z1], [x1, y, z1], [x0, y, z0], n, { trozo: 3 }); m.quad(M, hex, [x0, 0, z0], [x1, 0, z1], [x1, y, z1], [x0, y, z0], n.map((v) => -v), { trozo: 3 });
    for (let i = 0; i <= k; i++) { const x = x0 + ((x1 - x0) * i) / k, z = z0 + ((z1 - z0) * i) / k; m.barra(M, '#3c1420', [x, 0, z], [x, y + 0.06, z], 0.14); }
  };
  muro(-41.5, 79, -58, 80.5); muro(-58, 80.5, -73.5, 82); muro(-73.5, 82, -75, 40, 3); muro(39.5, 77.6, 62.4, 75); muro(62.4, 75, 69, 60); muro(69, 60, 69.6, 41.5); muro(28.8, -76, 28.8, -88, 3); muro(-40, -88, 58, -88, 3.2); muro(58, -88, 70, -62, 3.2); muro(70, -62, 69.6, -41, 3.2);
  // Portones rotulados y boleterías de la esquina suroeste
  for (const [x, z, c, w] of [[-49.5, 79.9, 'porton3', 6.5], [-66, 81.4, 'porton4', 7.5]]) { m.quad(R, '#ffffff', [x - w / 2, 3.1, z + 0.35], [x + w / 2, 3.1, z + 0.35], [x + w / 2, 4.5, z + 0.35], [x - w / 2, 4.5, z + 0.35], [0, 0, 1], { uv: celda(c) }); m.quad(M, C.vinoOscuro, [x - w / 2, 3.1, z + 0.3], [x + w / 2, 3.1, z + 0.3], [x + w / 2, 4.5, z + 0.3], [x - w / 2, 4.5, z + 0.3], [0, 0, -1]); }
  m.caja(M, C.blancoSucio, [-52, 0, 66], [-43, 3, 74], { trozo: 3, sin: '-y' }); m.caja(M, C.vinoOscuro, [-52.4, 3, 65.6], [-42.6, 3.25, 74.4]);
  m.caja(M, C.vinoChapa, [40, 0, 66.5], [61, 3.2, 73.5], { trozo: 3, sin: '-y' }); m.caja(M, C.blanco, [39.7, 3.2, 66.2], [61.4, 3.45, 73.8], { trozo: 4 });
}
