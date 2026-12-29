/** Terreno, edificios vecinos, viaducto y cerros. La posición de los árboles se guarda aparte para dibujarlos por instancias. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { alturaTerreno, dentroDelCanon, EDIFICIOS, BODEGAS, COLORES } from '../compartido/entorno.js';
import { color } from './malla.mjs';

let semilla = 7; const azar = () => { semilla = (semilla * 1664525 + 1013904223) % 4294967296; return semilla / 4294967296; };
const osm = JSON.parse(readFileSync(new URL('./entorno-osm.json', import.meta.url), 'utf8'));

export function construirEntorno(m) {
  terreno(m);
  for (const e of EDIFICIOS) edificio(m, ...e);
  for (const b of BODEGAS) techoDosAguas(m, b.p, b.alto, b.pared, b.techo);
  // Edificios reales de OpenStreetMap más lejanos
  for (const b of osm.edificios) {
    const c = b.g.reduce((s, q) => [s[0] + q[0] / b.g.length, s[1] + q[1] / b.g.length], [0, 0]); if (Math.hypot(...c) < 190) continue;
    const y = alturaTerreno(...c), alto = b.n ? b.n * 3.4 : b.t === 'hospital' ? 9 : 5 + azar() * 3; m.prisma('casa', ['#d2cdc3', '#c9c2b6', '#dad7cf'][Math.floor(azar() * 3)], b.g, y - 3, y + alto, ['#c9c7c1', '#b8b2a8', '#a0604f', '#dcdad5'][Math.floor(azar() * 4)]);
  }
  barrios(m); puentes(m); cerros(m); arboles();
}

function terreno(m) {
  const malla = (min, max, paso, hueco) => {
    for (let z = min; z < max; z += paso) for (let x = min; x < max; x += paso) {
      if (hueco && x >= -hueco && x < hueco && z >= -hueco && z < hueco) continue; const P = (a, b) => [a, alturaTerreno(a, b) - 0.02, b];
      const c = dentroDelCanon(x + paso / 2, z + paso / 2) > 3 ? COLORES.bosque : (Math.sin(x * 0.02) * Math.cos(z * 0.023) > 0.1 ? '#6d7a4c' : '#7f8258'); const nx = alturaTerreno(x + paso, z) - alturaTerreno(x, z), nz = alturaTerreno(x, z + paso) - alturaTerreno(x, z);
      m.quad('suelo', c, P(x, z), P(x + paso, z), P(x + paso, z + paso), P(x, z + paso), [-nx, paso, -nz], { uv: [(x + 300) / 600, (z + 300) / 600, (x + paso + 300) / 600, (z + paso + 300) / 600] });
    }
  };
  malla(-300, 300, 12.5); malla(-1500, 1500, 100, 300);
}

function edificio(m, tipo, x0, z0, x1, z1, alto, pared, techo, naves = 1, eje = 'x') {
  if (tipo === 'plano') { m.caja('casa', pared, [x0, -1, z0], [x1, alto, z1], { sin: '-y +y', trozo: 8 }); m.caja('casa', techo, [x0 - 0.3, alto, z0 - 0.3], [x1 + 0.3, alto + 0.35, z1 + 0.3], { sin: '-y' }); return; }
  for (let i = 0; i < naves; i++) {
    const p = eje === 'x' ? [x0, z0 + ((z1 - z0) * i) / naves, x1, z0 + ((z1 - z0) * (i + 1)) / naves] : [x0 + ((x1 - x0) * i) / naves, z0, x0 + ((x1 - x0) * (i + 1)) / naves, z1];
    techoDosAguas(m, eje === 'x' ? [[p[0], p[3]], [p[0], p[1]], [p[2], p[1]], [p[2], p[3]]] : [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]], alto, pared, techo);
  }
}
/** Caballete entre los puntos medios de los lados 0-1 y 2-3. */
function techoDosAguas(m, q, alto, pared, techo, base = -1, pendiente = 0.17) {
  const med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], A = med(q[0], q[1]), B = med(q[2], q[3]), sube = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) * pendiente; const c = med(A, B);
  const V = (p, y) => [p[0], y, p[1]], n = (a, b) => { const g = [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]]; return g; };
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; m.quad('casa', pared, V(a, base), V(b, base), V(b, alto), V(a, alto), n(a, b)); }
  m.tri('casa', pared, V(q[0], alto), V(q[1], alto), V(A, alto + sube), n(q[0], q[1])); m.tri('casa', pared, V(q[2], alto), V(q[3], alto), V(B, alto + sube), n(q[2], q[3]));
  m.quad('casa', techo, V(q[1], alto), V(q[2], alto), V(B, alto + sube), V(A, alto + sube), [n(q[1], q[2])[0], 60, n(q[1], q[2])[2]]); m.quad('casa', techo, V(q[3], alto), V(q[0], alto), V(A, alto + sube), V(B, alto + sube), [n(q[3], q[0])[0], 60, n(q[3], q[0])[2]]);
}

/** Barrios lejanos: hileras de casas de una y dos plantas, solo para dar escala. */
function barrios(m) {
  const techos = ['#a7a49d', '#b9b6ae', '#8f4d40', '#9c5a49', '#c9c7c2', '#7e7a74'], paredes = ['#d8d2c6', '#cfc5b3', '#c8b7a0', '#d9d7d1', '#b9c0bf'];
  for (let fz = -760; fz <= 760; fz += 34) for (let x = -780; x <= 780; x += 13.5) {
    const z = fz + (azar() - 0.5) * 3, r = Math.hypot(x, z); if (r < 215 || r > 780 || dentroDelCanon(x, z) > -14 || azar() < 0.28 + r / 2600) continue; if (Math.abs(x - 75) < 9 || Math.abs(x + 125) < 9 || (x > 140 && x < 215 && z < 120)) continue;
    const w = 9 + azar() * 3.4, l = 10 + azar() * 7, y = alturaTerreno(x, z), a = 3 + (azar() > 0.75 ? 2.8 : 0) + azar(); const p = [[x - w / 2, z - l / 2], [x + w / 2, z - l / 2], [x + w / 2, z + l / 2], [x - w / 2, z + l / 2]];
    techoDosAguas(m, p, y + a, paredes[Math.floor(azar() * 5)], techos[Math.floor(azar() * 6)], y - 3, 0.2);
  }
}
function puentes(m) {
  for (const v of osm.vias.filter((h) => h.puente)) for (let i = 0; i < v.p.length - 1; i++) {
    const [a, b] = [v.p[i], v.p[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], w = v.t.includes('trunk') ? 5.4 : 3.6;
    const q = [[a[0] - n[0] * w, a[1] - n[1] * w], [a[0] + n[0] * w, a[1] + n[1] * w], [b[0] + n[0] * w, b[1] + n[1] * w], [b[0] - n[0] * w, b[1] - n[1] * w]]; m.prisma('casa', '#b5b1aa', q, 5.2, 7, '#5f5f62');
    for (let k = 0; k < Math.floor(l / 32); k++) { const t = (k + 0.5) / Math.floor(l / 32), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; m.caja('casa', '#b5b1aa', [x - 1.6, alturaTerreno(x, z) - 4, z - 1.2], [x + 1.6, 5.2, z + 1.2], { sin: '-y +y' }); }
  }
}
/** Perfil de los cerros al norte (macizo del Barva) y serranías bajas al sur. */
function cerros(m) {
  const capa = (R, alto, hex, fase) => {
    const N = 150, h = (i) => { const w = (i / N) * Math.PI * 2, norte = Math.max(0, -Math.sin(w)), sur = Math.max(0, Math.sin(w)); return alto * (0.16 + 0.95 * norte ** 1.5 + 0.55 * sur ** 2) * (1 + 0.16 * Math.sin(w * 7 + fase) + 0.09 * Math.sin(w * 17 + fase * 2) + 0.05 * Math.sin(w * 41 + fase)); };
    for (let i = 0; i < N; i++) { const p = (i / N) * Math.PI * 2, q = ((i + 1) / N) * Math.PI * 2, P = (w, r, y) => [Math.cos(w) * r, y, Math.sin(w) * r]; const c = (p + q) / 2; m.quad('cerro', hex, P(p, R, -30), P(q, R, -30), P(q, R * 1.12, h(i + 1)), P(p, R * 1.12, h(i)), [-Math.cos(c), 0.8, -Math.sin(c)]); }
  };
  capa(1650, 95, '#4a6146', 0.4); capa(2100, 205, '#4d6a6c', 2.1);
}
function arboles() {
  const lista = []; const pon = (x, z, e) => lista.push(+x.toFixed(1), +(alturaTerreno(x, z)).toFixed(1), +z.toFixed(1), +e.toFixed(2));
  for (let i = 0; i < 5200 && lista.length < 4 * 1900; i++) { const x = -430 + azar() * 520, z = -430 + azar() * 500, c = dentroDelCanon(x, z); if (c < 3 || (Math.hypot(x, z) > 260 && azar() < 0.45)) continue; pon(x, z, 0.75 + azar() * 0.75); }
  for (const [x, z, r, n] of [[-14, 134, 11, 12], [-30, 110, 6, 5], [-42, 98, 6, 6], [80, -120, 3, 7], [150, -120, 9, 14], [172, -60, 5, 9], [-140, -40, 9, 12], [-150, -28, 8, 8], [-134, 74, 4, 3], [180, 30, 4, 6], [112, 78, 7, 4], [66, -160, 4, 4], [30, 96, 5, 2]]) for (let i = 0; i < n; i++) { const w = azar() * 6.28, d = Math.sqrt(azar()) * r; pon(x + Math.cos(w) * d, z + Math.sin(w) * d * 1.6, 0.6 + azar() * 0.5); }
  for (let i = 0; i < 700; i++) { const w = azar() * 6.28, d = 230 + azar() * 560, x = Math.cos(w) * d, z = Math.sin(w) * d; if (dentroDelCanon(x, z) < 0) pon(x, z, 0.5 + azar() * 0.6); }
  mkdirSync('public/modelo', { recursive: true }); writeFileSync('public/modelo/arboles.json', JSON.stringify(lista));
}
export { color };
