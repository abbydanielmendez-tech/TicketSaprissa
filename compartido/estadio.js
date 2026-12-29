/**
 * Plano del Estadio Ricardo Saprissa Aymá.
 *
 * Es la única fuente de medidas: la usan el generador del modelo 3D, la escena web y el servidor.
 * Unidades en metros. Origen en el centro de la cancha.
 * Ejes de Three.js: X hacia el este, Y hacia arriba, Z hacia el sur.
 *
 * De dónde salen las medidas:
 *  - planta: OpenStreetMap y foto satelital rectificada con la cancha de 105 x 68 m;
 *  - alturas: triangulación de esquinas en tres fotos aéreas y una frontal (error típico de 0,3 a 1,5 m);
 *  - filas y butacas: conteo en fotos frontales, contrastado con las capacidades publicadas.
 */

export const CANCHA = { largo: 105, ancho: 68, sueloLargo: 119, sueloAncho: 79 };

/** Cada lado convierte (u, d, y) en mundo: u corre a lo largo de la grada y d se aleja de la cancha. */
export const LADOS = {
  O: { mundo: (u, d, y) => [-d, y, u], normal: (nu, nd, ny) => [-nd, ny, nu], nombre: 'Oeste' },
  E: { mundo: (u, d, y) => [d, y, u], normal: (nu, nd, ny) => [nd, ny, nu], nombre: 'Este' },
  S: { mundo: (u, d, y) => [u, y, d], normal: (nu, nd, ny) => [nu, ny, nd], nombre: 'Sur' },
  N: { mundo: (u, d, y) => [u, y, -d], normal: (nu, nd, ny) => [nu, ny, -nd], nombre: 'Norte' },
};

export const ANCHO_GRADA_ESCALERA = 1.15;
export const PASO_BUTACA = 0.5;

/**
 * Graderías. `escaleras` son los ejes de las escaleras amarillas, medidos en fotos.
 * d0 / y0: borde y altura de la primera fila. paso / alza: fondo y subida de cada fila.
 */
export const GRADAS = {
  OB: { lado: 'O', nombre: 'Platea Oeste', tipo: 'butaca', d0: 40.5, y0: 1.15, paso: 0.82, alza: 0.4, filas: 10,
    escaleras: [56.4, 48, 39, 29.1, 19.4, 9.7, 0, -9.7, -19.5, -29.2, -39, -48, -57.2] },
  OA: { lado: 'O', nombre: 'Sombra Oeste', tipo: 'butaca', d0: 54.9, y0: 12.6, paso: 0.63, alza: 0.545, filas: 18,
    escaleras: [57.6, 48.9, 39.4, 29.1, 19.5, 9.9, 0, -9.6, -19.3, -29, -39.1, -48.9, -58.4] },
  EB: { lado: 'E', nombre: 'Platea Este', tipo: 'butaca', d0: 40, y0: 1.3, paso: 0.715, alza: 0.335, filas: 12,
    escaleras: [-59, -48.6, -38.6, -28.8, -19, -9.3, 0, 9.8, 19.5, 29.1, 38.9, 48, 57] },
  EM: { lado: 'E', nombre: 'Sombra Este baja', tipo: 'butaca', d0: 50.6, y0: 13, paso: 0.8, alza: 0.5, filas: 6,
    escaleras: [-39.7, -29.8, -20, -10.2, 0, 10.2, 20.1, 30.2, 40] },
  EA: { lado: 'E', nombre: 'Sombra Este alta', tipo: 'butaca', d0: 57.2, y0: 18.6, paso: 0.69, alza: 0.6, filas: 13,
    escaleras: [-39.7, -29.8, -20.1, -10.1, 0, 9.9, 20.2, 30.1, 40] },
  SS: { lado: 'S', nombre: 'Sol Sur', tipo: 'banca', d0: 61, y0: 1.6, paso: 0.66, alza: 0.365, filas: 24,
    escaleras: [-40.6, -30.75, -20.9, -11.05, -1.2, 8.65, 18.5, 28.35, 38.2] },
  SN: { lado: 'N', nombre: 'Sol Norte', tipo: 'banca', d0: 62, y0: 1.3, paso: 0.73, alza: 0.29, filas: 18,
    escaleras: [-39.4, -29.75, -20.1, -10.45, -0.8, 8.85, 18.5, 28.1] },
};

/** Palcos: cajas abiertas al frente, dos niveles por lado. 41+41 al oeste y 31+22 al este. */
export const PALCOS = {
  PO1: { lado: 'O', nombre: 'Palcos Oeste, nivel 1', d0: 48.95, fondo: 5.5, piso: 4.9, techo: 8.85, u0: 57.2, u1: -58, cantidad: 41 },
  PO2: { lado: 'O', nombre: 'Palcos Oeste, nivel 2', d0: 54.75, fondo: 5.3, piso: 9.3, techo: 11.15, u0: 57.2, u1: -58, cantidad: 41 },
  PE1: { lado: 'E', nombre: 'Palcos Este, nivel 1', d0: 48.95, fondo: 4.9, piso: 4.9, techo: 7.5, u0: -60, u1: 59.6, cantidad: 31 },
  PE2: { lado: 'E', nombre: 'Palcos Este, nivel 2', d0: 50.45, fondo: 5, piso: 8.6, techo: 11.15, u0: -40.2, u1: 40.6, cantidad: 22 },
};

/** Techos: láminas inclinadas, con el borde de la cancha más alto. */
export const TECHOS = {
  O: { lado: 'O', dFrente: 46.6, yFrente: 29.8, dFondo: 65.6, yFondo: 28.8, u0: -62.3, u1: 62 },
  E: { lado: 'E', dFrente: 43, yFrente: 31, dFondo: 65.6, yFondo: 28.7, u0: -41.4, u1: 41.6 },
};

/** Bocas de acceso: filas que no existen dentro de un bloque (índices de fila desde 0). */
const HUECOS = {
  OA: (b, f) => ((b === 2 || b === 9) && f >= 3 && f <= 9) || ([1, 3, 8, 10].includes(b) && f >= 2 && f <= 3) || (b >= 4 && b <= 7 && f >= 16),
};
/** Túnel central de la platea este: ocupa media manzana del bloque G en las primeras filas. */
export const TUNEL_ESTE = { bloque: 6, u0: 0.6, u1: 4.6, filas: 6 };

export const LOCALIDADES = {
  'sol-sur': { nombre: 'Sol Sur', corto: 'Sol Sur', precio: 10000, numerada: false, techada: false,
    texto: 'Gradería popular detrás del arco sur, la que da a la fachada de La Cueva. Bancas corridas, sin asiento asignado.' },
  'sol-norte': { nombre: 'Sol Norte', corto: 'Sol Norte', precio: 13000, numerada: false, techada: false,
    texto: 'Gradería detrás del arco norte, bajo la pantalla gigante. Bancas corridas, sin asiento asignado.' },
  'sombra-regular': { nombre: 'Sombra Regular', corto: 'Sombra', precio: 17000, numerada: true, techada: true,
    texto: 'Bandejas altas techadas, hacia los costados. La vista más abierta de toda la cancha.' },
  'sombra-preferencial': { nombre: 'Sombra Preferencial', corto: 'Sombra Pref.', precio: 21000, numerada: true, techada: true,
    texto: 'Bandejas altas techadas, al centro, sobre la línea de medio campo.' },
  'platea-regular': { nombre: 'Platea Regular', corto: 'Platea', precio: 23000, numerada: true, techada: false,
    texto: 'Las primeras filas junto a la línea de banda, hacia los tiros de esquina.' },
  'platea-preferencial': { nombre: 'Platea Preferencial', corto: 'Platea Pref.', precio: 26000, numerada: true, techada: false,
    texto: 'Las primeras filas junto a la línea de banda, cerca del medio campo.' },
  palcos: { nombre: 'Palcos', corto: 'Palcos', precio: 40000, numerada: true, techada: true,
    texto: 'Cajas privadas entre la platea y la sombra, con dos niveles por costado.' },
  'club-morado': { nombre: 'Club Morado', corto: 'Club Morado', precio: 50000, numerada: true, techada: false,
    texto: 'Las butacas del centro de la platea oeste, detrás de las bancas de los equipos.' },
};
export const ORDEN_LOCALIDADES = Object.keys(LOCALIDADES);

const letras = 'ABCDEFGHIJKL';
const localidadDe = {
  OB: (b) => (b === 5 || b === 6 ? 'club-morado' : b >= 3 && b <= 8 ? 'platea-preferencial' : 'platea-regular'),
  OA: (b) => (b >= 4 && b <= 7 ? 'sombra-preferencial' : 'sombra-regular'),
  EB: (b) => (b >= 4 && b <= 7 ? 'platea-preferencial' : 'platea-regular'),
  EM: (b) => (b === 3 || b === 4 ? 'sombra-preferencial' : 'sombra-regular'),
  EA: (b) => (b === 3 || b === 4 ? 'sombra-preferencial' : 'sombra-regular'),
  SS: () => 'sol-sur',
  SN: () => 'sol-norte',
};

function crearBloques() {
  const lista = [];
  for (const [grada, g] of Object.entries(GRADAS)) {
    const m = ANCHO_GRADA_ESCALERA / 2;
    for (let b = 0; b < g.escaleras.length - 1; b++) {
      const s = Math.sign(g.escaleras[b + 1] - g.escaleras[b]);
      const nombre = g.tipo === 'banca' ? String(b + 1) : letras[b];
      lista.push({
        id: `${grada}-${nombre}`, grada, indice: b, nombre, lado: g.lado, tipo: g.tipo, zona: g.nombre,
        localidad: localidadDe[grada](b), u0: g.escaleras[b] + s * m, u1: g.escaleras[b + 1] - s * m,
        d0: g.d0, y0: g.y0, paso: g.paso, alza: g.alza, filas: g.filas,
        falta: HUECOS[grada] ? (f) => HUECOS[grada](b, f) : () => false,
      });
    }
  }
  for (const [grada, p] of Object.entries(PALCOS)) {
    const ancho = (p.u1 - p.u0) / p.cantidad;
    const cortes = [0, Math.round(p.cantidad / 3), Math.round((p.cantidad * 2) / 3), p.cantidad];
    ['sur', 'centro', 'norte'].forEach((_, k) => {
      // Al oeste se cuenta de sur a norte y al este de norte a sur, siempre de izquierda a derecha vistos desde la cancha.
      const nombre = k === 1 ? 'Centro' : (k === 0) === (p.lado === 'O') ? 'Sur' : 'Norte';
      lista.push({
        id: `${grada}-${nombre}`, grada, indice: k, nombre, lado: p.lado, tipo: 'palco', zona: p.nombre, localidad: 'palcos',
        u0: p.u0 + ancho * cortes[k], u1: p.u0 + ancho * cortes[k + 1], desde: cortes[k], hasta: cortes[k + 1], anchoPalco: ancho,
        d0: p.d0 + 0.75, y0: p.piso, paso: 1, alza: 0.28, filas: 2, falta: () => false,
      });
    });
  }
  lista.forEach((b, i) => { b.numero = i; });
  return lista;
}

export const BLOQUES = crearBloques();
export const BLOQUE = Object.fromEntries(BLOQUES.map((b) => [b.id, b]));

/** Lugares de un bloque: posición, fila y número. En las bancas cada lugar mide 45 cm. */
export function lugaresDe(bloque) {
  const { mundo } = LADOS[bloque.lado];
  const s = Math.sign(bloque.u1 - bloque.u0);
  const lugares = [];
  for (let f = 0; f < bloque.filas; f++) {
    if (bloque.falta(f)) continue;
    const y = bloque.y0 + f * bloque.alza;
    if (bloque.tipo === 'palco') {
      for (let p = bloque.desde; p < bloque.hasta; p++) {
        const caja = PALCOS[bloque.grada];
        const c = caja.u0 + bloque.anchoPalco * (p + 0.5);
        const n = Math.floor((Math.abs(bloque.anchoPalco) - 0.5) / 0.58);
        for (let k = 0; k < n; k++) {
          const u = c + s * (k - (n - 1) / 2) * 0.58;
          lugares.push({ fila: f + 1, numero: k + 1, palco: p + 1, u, d: bloque.d0 + f * bloque.paso, y, pos: mundo(u, bloque.d0 + f * bloque.paso, y) });
        }
      }
      continue;
    }
    const paso = bloque.tipo === 'banca' ? 0.45 : PASO_BUTACA;
    const largo = Math.abs(bloque.u1 - bloque.u0);
    const n = Math.floor(largo / paso);
    const orilla = (largo - n * paso) / 2;
    for (let k = 0; k < n; k++) {
      const u = bloque.u0 + s * (orilla + (k + 0.5) * paso);
      if (bloque.grada === 'EB' && bloque.indice === TUNEL_ESTE.bloque && f < TUNEL_ESTE.filas && u > TUNEL_ESTE.u0 - 0.3 && u < TUNEL_ESTE.u1 + 0.3) continue;
      const d = bloque.d0 + (f + 0.6) * bloque.paso;
      lugares.push({ fila: f + 1, numero: k + 1, u, d, y, pos: mundo(u, d, y) });
    }
  }
  return lugares;
}

export const claveLugar = (bloque, l) => (bloque.tipo === 'palco' ? `${bloque.id}:${l.palco}-${l.fila}-${l.numero}` : `${bloque.id}:${l.fila}-${l.numero}`);

/** Letras blancas SAPRISSA formadas por butacas. Centro de cada letra sobre el eje u. */
export const LETRERO = {
  OB: { centros: [34.4, 24.3, 14.6, 4.9, -4.9, -14.7, -24.4, -34.2], filaBase: 1 },
  EB: { centros: [-33.6, -23.8, -14, -4.6, 6.6, 14.8, 24.4, 34], filaBase: 2 },
};
const GLIFOS = {
  S: ['.######.', '########', '##....##', '##......', '#######.', '.#######', '......##', '##....##', '########', '.######.'],
  A: ['..####..', '.######.', '.##..##.', '.##..##.', '##....##', '########', '########', '##....##', '##....##', '##....##'],
  P: ['#######.', '########', '##....##', '##....##', '########', '#######.', '##......', '##......', '##......', '##......'],
  R: ['#######.', '########', '##....##', '##....##', '#######.', '#######.', '##..##..', '##...##.', '##....##', '##....##'],
  I: ['##', '##', '##', '##', '##', '##', '##', '##', '##', '##'],
};
export const esLetra = (() => {
  const palabra = 'SAPRISSA';
  return (bloque, l) => {
    const t = LETRERO[bloque.grada];
    if (!t) return false;
    const s = Math.sign(bloque.u1 - bloque.u0);
    for (let i = 0; i < 8; i++) {
      const g = GLIFOS[palabra[i]];
      const alto = bloque.grada === 'OB' ? 8 : 9;
      const col = Math.floor(((l.u - t.centros[i]) * s) / PASO_BUTACA + g[0].length / 2);
      const fila = l.fila - 1 - t.filaBase;
      if (col < 0 || col >= g[0].length || fila < 0 || fila >= alto) continue;
      if (g[Math.round(((alto - 1 - fila) * 9) / (alto - 1))][col] === '#') return true;
    }
    return false;
  };
})();
