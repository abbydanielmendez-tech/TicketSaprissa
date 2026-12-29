/** Reglas de venta, sin base de datos ni red: las usan el servidor y la versión que corre entera en el navegador. */
import { BLOQUES, BLOQUE, LOCALIDADES, ORDEN_LOCALIDADES } from './estadio.js';
import { PARTIDOS, PARTIDO, precioDe } from './partidos.js';
import { LUGARES, vendidosDemo } from './demanda.js';
import { ErrorHttp } from './errores.js';

const memoria = new Map();
/** Vendidos simulados del partido, calculados una sola vez. */
export function demo(partidoId) { if (!memoria.has(partidoId)) memoria.set(partidoId, vendidosDemo(PARTIDO[partidoId])); return memoria.get(partidoId); }
export function exigirPartido(id) { const p = Object.hasOwn(PARTIDO, id) && PARTIDO[id]; if (!p) throw new ErrorHttp(404, 'Ese partido no existe.'); return p; }
export function exigirBloque(id) { const b = Object.hasOwn(BLOQUE, id) && BLOQUE[id]; if (!b) throw new ErrorHttp(404, 'Ese bloque no existe.'); return b; }
/** Partidos que todavía no empiezan. Cuando se juegue el último queda la temporada completa, para que la demostración no se vacíe. */
export function aLaVenta(ahora) { const l = PARTIDOS.filter((p) => Date.parse(p.fecha) > ahora.getTime()); return l.length ? l : PARTIDOS; }
export function exigirALaVenta(id, ahora) { const p = exigirPartido(id); if (!aLaVenta(ahora).includes(p)) throw new ErrorHttp(409, 'Ese partido ya se jugó. Elegí otro del calendario.'); return p; }

// ---- Disponibilidad ----
/** `tomados`: claves de lugares apartados o comprados en ese partido, además de los simulados. */
export function libresPorBloque(partidoId, tomados) {
  const libres = {}, d = demo(partidoId); for (const b of BLOQUES) libres[b.id] = LUGARES[b.id].reduce((n, l) => n + (d.has(l.clave) ? 0 : 1), 0);
  for (const clave of tomados) libres[clave.split(':')[0]]--; return libres;
}
function localidades(partido, libres) {
  return ORDEN_LOCALIDADES.map((id) => { const bs = BLOQUES.filter((b) => b.localidad === id); return { id, precio: precioDe(partido, LOCALIDADES[id].precio), disponibles: bs.reduce((n, b) => n + libres[b.id], 0), total: bs.reduce((n, b) => n + LUGARES[b.id].length, 0) }; });
}
export function resumirPartido(p, tomados) { const ls = localidades(p, libresPorBloque(p.id, tomados)), abiertas = ls.filter((l) => l.disponibles > 0); return { ...p, disponibles: ls.reduce((n, l) => n + l.disponibles, 0), total: ls.reduce((n, l) => n + l.total, 0), desde: abiertas.length ? Math.min(...abiertas.map((l) => l.precio)) : null }; }
export function detallarPartido(id, tomados) { const p = exigirPartido(id), bloques = libresPorBloque(id, tomados); return { ...p, localidades: localidades(p, bloques), bloques }; }
export function ocupadosEn(partidoId, bloqueId, tomados) { exigirPartido(partidoId); exigirBloque(bloqueId); const d = demo(partidoId); return [...LUGARES[bloqueId].filter((l) => d.has(l.clave)).map((l) => l.clave), ...[...tomados].filter((c) => c.startsWith(`${bloqueId}:`))]; }
export function describirLugar(clave) {
  const bloque = BLOQUE[clave.split(':')[0]], l = LUGARES[bloque.id].find((x) => x.clave === clave), loc = LOCALIDADES[bloque.localidad];
  return { clave, bloque: bloque.id, zona: bloque.zona, nombreBloque: bloque.nombre, localidad: bloque.localidad, nombreLocalidad: loc.nombre, numerada: loc.numerada, fila: l.fila, asiento: l.numero, palco: l.palco ?? null };
}

// ---- Reserva ----
/** Los mejores lugares juntos: primero una misma fila, lo más al centro del bloque y a media altura; si no alcanza, el menor número de grupos. */
export function elegirLugares(bloque, libre, cantidad) {
  const filas = new Map(); for (const l of LUGARES[bloque.id]) { const k = `${l.palco ?? 0}-${l.fila}`; if (!filas.has(k)) filas.set(k, []); filas.get(k).push(l); }
  const centro = (bloque.u0 + bloque.u1) / 2, ideal = 1 + bloque.filas * 0.55; const tramos = [];
  for (const fila of filas.values()) { let t = []; const cerrar = () => { if (t.length) tramos.push(t); t = []; }; for (const l of fila) { if (!libre(l.clave) || (t.length && Math.abs(l.u - t.at(-1).u) > 0.7)) cerrar(); if (libre(l.clave)) t.push(l); } cerrar(); }
  const nota = (g) => Math.abs(g[0].fila - ideal) * 1.3 + Math.abs((g[0].u + g.at(-1).u) / 2 - centro) * 0.7; let mejor = null;
  for (const t of tramos) for (let i = 0; i + cantidad <= t.length; i++) { const g = t.slice(i, i + cantidad), n = nota(g); if (!mejor || n < mejor.n) mejor = { g, n }; }
  if (mejor) return mejor.g; const elegidos = []; for (const t of tramos.sort((a, b) => b.length - a.length || nota(a) - nota(b))) { elegidos.push(...t.slice(0, cantidad - elegidos.length)); if (elegidos.length === cantidad) return elegidos; } return null;
}
export function validarPedido({ partido, bloque, cantidad, ahora, maximo }) {
  exigirALaVenta(partido, ahora); const b = exigirBloque(bloque);
  if (!Number.isInteger(cantidad) || cantidad < 1) throw new ErrorHttp(400, 'Elegí al menos una entrada.');
  if (cantidad > maximo) throw new ErrorHttp(400, `Se pueden comprar hasta ${maximo} entradas por persona.`); return b;
}
export function asignar(partidoId, bloque, tomados, cantidad) { const d = demo(partidoId), l = elegirLugares(bloque, (c) => !d.has(c) && !tomados.has(c), cantidad); if (!l) throw new ErrorHttp(409, 'En este bloque ya no quedan tantas entradas. Probá con menos o elegí otro bloque.'); return l.map((x) => x.clave); }
export function presentarReserva(r, claves) {
  const b = BLOQUE[r.bloque], precio = precioDe(PARTIDO[r.partido], LOCALIDADES[b.localidad].precio), lugares = claves.map(describirLugar);
  return { id: r.id, partido: r.partido, bloque: r.bloque, localidad: b.localidad, vence: r.vence, precio, cantidad: lugares.length, total: precio * lugares.length, lugares };
}

// ---- Compra ----
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, IVA = 1.13;
export const codigoCompra = (seisBytes) => 'SAP-' + [...seisBytes].map((b) => LETRAS[b % LETRAS.length]).join('');
export const normalizar = { codigo: (c) => String(c ?? '').trim().toUpperCase(), correo: (c) => String(c ?? '').trim().toLowerCase() };
export function validarCompra(comprador, resultado) {
  const nombre = String(comprador?.nombre ?? '').trim().slice(0, 80), correo = normalizar.correo(comprador?.correo).slice(0, 120);
  if (nombre.length < 3) throw new ErrorHttp(400, 'Escribí tu nombre completo.', { campo: 'nombre' }); if (!CORREO.test(correo)) throw new ErrorHttp(400, 'Revisá el correo: le falta algo.', { campo: 'correo' });
  if (!['aprobado', 'rechazado'].includes(resultado)) throw new ErrorHttp(400, 'Resultado de pago no válido.'); return { nombre, correo };
}
export const desglosar = (total) => { const subtotal = Math.round(total / IVA); return { subtotal, impuesto: total - subtotal, total }; };
export const FALLOS = {
  vencida: () => new ErrorHttp(409, 'La reserva venció. Volvé a elegir tu localidad.', { vencida: true }),
  rechazado: () => new ErrorHttp(402, 'El pago de prueba fue rechazado. Tus lugares siguen apartados mientras corre el tiempo.'),
  sinOrden: () => new ErrorHttp(404, 'No hay ninguna compra con ese código y ese correo.'),
};
