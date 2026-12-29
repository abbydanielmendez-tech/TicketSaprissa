/** Acumulador de triángulos por material. Cada cara recibe la normal deseada y corrige sola su orden de vértices. */
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const cache = new Map();
export function color(hex) {
  if (!cache.has(hex)) { const n = parseInt(hex.slice(1), 16); cache.set(hex, [n >> 16, (n >> 8) & 255, n & 255].map((v) => lin(v / 255))); }
  return cache.get(hex);
}
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = (a) => Math.hypot(...a);
const uni = (a) => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vec = { resta, suma, punto, cruz, largo, uni };
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export class Malla {
  constructor() { this.capas = {}; this.bloque = 255; }
  capa(nombre) { return (this.capas[nombre] ??= { pos: [], nor: [], col: [], uv: [], blo: [], idx: [] }); }

  /** Cuadrilátero a-b-c-d (en orden), normal hacia `hacia`, subdividido si pasa de `trozo` metros. */
  quad(mat, hex, a, b, c, d, hacia, { trozo = 0, uv = null, suave = null } = {}) {
    const g = this.capa(mat); const k = typeof hex === 'string' ? color(hex) : hex;
    let n = uni(cruz(resta(b, a), resta(d, a))); if (!Number.isFinite(n[0]) || largo(cruz(resta(b, a), resta(d, a))) < 1e-9) n = uni(cruz(resta(c, b), resta(d, b)));
    const vuelta = punto(n, hacia) < 0; if (vuelta) n = n.map((x) => -x);
    const nu = trozo ? Math.max(1, Math.ceil(Math.max(largo(resta(b, a)), largo(resta(c, d))) / trozo)) : 1;
    const nv = trozo ? Math.max(1, Math.ceil(Math.max(largo(resta(d, a)), largo(resta(c, b))) / trozo)) : 1;
    const base = g.pos.length / 3; const U = uv ?? [0, 0, 1, 1];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = mezcla(mezcla(a, b, i / nu), mezcla(d, c, i / nu), j / nv);
      g.pos.push(...p); g.nor.push(...(suave ? suave(p) : n)); g.col.push(...k); g.blo.push(this.bloque);
      g.uv.push(U[0] + (U[2] - U[0]) * (i / nu), U[1] + (U[3] - U[1]) * (j / nv));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = base + j * (nu + 1) + i, r = q + 1, s = q + nu + 2, t = q + nu + 1;
      if (vuelta) g.idx.push(q, s, r, q, t, s); else g.idx.push(q, r, s, q, s, t);
    }
  }

  tri(mat, hex, a, b, c, hacia) { this.quad(mat, hex, a, b, c, c, hacia); }

  /** Caja alineada a los ejes. `sin` lista caras que no hacen falta: '-x +x -y +y -z +z'. */
  caja(mat, hex, p, q, { trozo = 0, sin = '' } = {}) {
    const [x0, y0, z0] = p.map((v, i) => Math.min(v, q[i])); const [x1, y1, z1] = p.map((v, i) => Math.max(v, q[i]));
    const o = { trozo };
    if (!sin.includes('+y')) this.quad(mat, hex, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], o);
    if (!sin.includes('-y')) this.quad(mat, hex, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], o);
    if (!sin.includes('-x')) this.quad(mat, hex, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], o);
    if (!sin.includes('+x')) this.quad(mat, hex, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], o);
    if (!sin.includes('-z')) this.quad(mat, hex, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], o);
    if (!sin.includes('+z')) this.quad(mat, hex, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], o);
  }

  /** Perfil recto entre dos puntos. lados=4 da una viga; con más lados queda un tubo de normales suaves. */
  barra(mat, hex, a, b, ancho, { alto = ancho, lados = 4, trozo = 0, arriba = [0, 1, 0] } = {}) {
    const eje = uni(resta(b, a)); let r = cruz(eje, arriba); if (largo(r) < 1e-3) r = cruz(eje, [1, 0, 0]); r = uni(r); const s = uni(cruz(r, eje));
    if (lados === 4) {
      const E = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => suma(suma([0, 0, 0], r, (i * ancho) / 2), s, (j * alto) / 2));
      for (let i = 0; i < 4; i++) { const e = E[i], f = E[(i + 1) % 4]; this.quad(mat, hex, suma(a, e), suma(b, e), suma(b, f), suma(a, f), suma(e, f), { trozo }); }
      return;
    }
    const R = ancho / 2; const g = this.capa(mat), k = color(hex), base = g.pos.length / 3; const tramos = trozo ? Math.max(1, Math.ceil(largo(resta(b, a)) / trozo)) : 1;
    for (let t = 0; t <= tramos; t++) for (let i = 0; i < lados; i++) {
      const w = (i / lados) * Math.PI * 2, n = suma(suma([0, 0, 0], r, Math.cos(w)), s, Math.sin(w));
      g.pos.push(...suma(mezcla(a, b, t / tramos), n, R)); g.nor.push(...n); g.col.push(...k); g.blo.push(this.bloque); g.uv.push(0, 0);
    }
    for (let t = 0; t < tramos; t++) for (let i = 0; i < lados; i++) {
      const p = base + t * lados + i, q = base + t * lados + ((i + 1) % lados), u = p + lados, v = q + lados; g.idx.push(p, q, v, p, v, u);
    }
  }

  /** Prisma de planta poligonal (para edificios). `planta` es una lista de [x, z]. */
  prisma(mat, hex, planta, y0, y1, hexTecho, matTecho = mat) {
    let area = 0; for (let i = 0; i < planta.length; i++) { const [a, b] = planta[i], [c, d] = planta[(i + 1) % planta.length]; area += a * d - c * b; }
    const P = area > 0 ? planta : [...planta].reverse();
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; this.quad(mat, hex, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [q[1] - p[1], 0, -(q[0] - p[0])]); });
    this.poligono(matTecho, hexTecho, P, y1);
  }

  poligono(mat, hex, P, y) { // recorte de orejas
    const L = P.map((p, i) => i); const der = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guarda = 0;
    while (L.length > 2 && guarda++ < 900) {
      const i = guarda % L.length, a = P[L[(i + L.length - 1) % L.length]], b = P[L[i]], c = P[L[(i + 1) % L.length]];
      if (der(a, b, c) <= 0) continue;
      if (L.some((k) => { const p = P[k]; return p !== a && p !== b && p !== c && der(a, b, p) >= 0 && der(b, c, p) >= 0 && der(c, a, p) >= 0; })) continue;
      this.tri(mat, hex, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [0, 1, 0]); L.splice(i, 1);
    }
  }
}

/** Herramientas en coordenadas de grada: u a lo largo, d hacia afuera, y hacia arriba. */
export class Lado {
  constructor(malla, lado) { this.m = malla; this.l = lado; }
  p(u, d, y) { return this.l.mundo(u, d, y); }
  n(u, d, y) { return this.l.normal(u, d, y); }
  quad(mat, hex, a, b, c, d, hacia, o) { this.m.quad(mat, hex, this.p(...a), this.p(...b), this.p(...c), this.p(...d), this.n(...hacia), o); }
  caja(mat, hex, a, b, o = {}) {
    const [u0, d0, y0] = a.map((v, i) => Math.min(v, b[i])); const [u1, d1, y1] = a.map((v, i) => Math.max(v, b[i])); const s = o.sin ?? '';
    const q = (...x) => this.quad(mat, hex, ...x, o);
    if (!s.includes('+y')) q([u0, d0, y1], [u1, d0, y1], [u1, d1, y1], [u0, d1, y1], [0, 0, 1]);
    if (!s.includes('-y')) q([u0, d0, y0], [u1, d0, y0], [u1, d1, y0], [u0, d1, y0], [0, 0, -1]);
    if (!s.includes('-d')) q([u0, d0, y0], [u1, d0, y0], [u1, d0, y1], [u0, d0, y1], [0, -1, 0]);
    if (!s.includes('+d')) q([u0, d1, y0], [u1, d1, y0], [u1, d1, y1], [u0, d1, y1], [0, 1, 0]);
    if (!s.includes('-u')) q([u0, d0, y0], [u0, d1, y0], [u0, d1, y1], [u0, d0, y1], [-1, 0, 0]);
    if (!s.includes('+u')) q([u1, d0, y0], [u1, d1, y0], [u1, d1, y1], [u1, d0, y1], [1, 0, 0]);
  }
  barra(mat, hex, a, b, ancho, o) { this.m.barra(mat, hex, this.p(...a), this.p(...b), ancho, o); }
  /** Banda: perfil [d, y] recorrido desde la cancha hacia afuera, visible desde arriba y desde el frente. */
  banda(mat, hex, perfil, u0, u1, o = {}) {
    for (let i = 0; i < perfil.length - 1; i++) {
      const [d0, y0] = perfil[i], [d1, y1] = perfil[i + 1]; const s = o.reves ? -1 : 1;
      const c = Array.isArray(hex) ? hex[Math.abs(y1 - y0) > Math.abs(d1 - d0) ? 1 : 0] : hex;
      this.quad(mat, c, [u0, d0, y0], [u1, d0, y0], [u1, d1, y1], [u0, d1, y1], [0, -(y1 - y0) * s, (d1 - d0) * s], o);
    }
  }
  /** Baranda de tubo: postes y dos o tres largueros. */
  baranda(hex, a, b, alto = 1, { cada = 2, largueros = 2, grueso = 0.05, mat = 'acero' } = {}) {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / cada)); const e = (t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let i = 0; i <= n; i++) { const q = e(i / n); this.barra(mat, hex, q, [q[0], q[1], q[2] + alto], grueso); }
    for (let k = 1; k <= largueros; k++) { const h = (alto * k) / largueros; this.barra(mat, hex, [a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], grueso); }
  }
}
