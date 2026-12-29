import { randomUUID } from 'node:crypto';
import { transaccion } from '../base.js';
import { ErrorHttp } from '../errores.js';
import { LOCALIDADES, BLOQUE } from '../../compartido/estadio.js';
import { precioDe, PARTIDO } from '../../compartido/partidos.js';
import { LUGARES } from '../../compartido/demanda.js';
import { demo, describirLugar, exigirBloque, exigirPartido } from './catalogo.js';

/** Libera lo que ya venció. Se llama antes de cada lectura o escritura, así no hace falta una tarea programada. */
export function limpiarVencidas(db, ahora) {
  const t = ahora.toISOString(); db.prepare("DELETE FROM ocupados WHERE orden IS NULL AND reserva IN (SELECT id FROM reservas WHERE estado = 'activa' AND vence <= ?)").run(t);
  db.prepare("UPDATE reservas SET estado = 'vencida' WHERE estado = 'activa' AND vence <= ?").run(t);
}
export const reservaActiva = (db, sesion, ahora) => db.prepare("SELECT * FROM reservas WHERE sesion = ? AND estado = 'activa' AND vence > ? ORDER BY creada DESC LIMIT 1").get(sesion, ahora.toISOString()) ?? null;
export const lugaresDeReserva = (db, id) => db.prepare('SELECT lugar FROM ocupados WHERE reserva = ? ORDER BY lugar').all(id).map((f) => f.lugar);
function soltar(db, id) { db.prepare('DELETE FROM ocupados WHERE reserva = ? AND orden IS NULL').run(id); db.prepare("UPDATE reservas SET estado = 'liberada' WHERE id = ?").run(id); }

export function presentar(db, r) {
  const b = BLOQUE[r.bloque], partido = PARTIDO[r.partido], precio = precioDe(partido, LOCALIDADES[b.localidad].precio), lugares = lugaresDeReserva(db, r.id).map(describirLugar);
  return { id: r.id, partido: r.partido, bloque: r.bloque, localidad: b.localidad, vence: r.vence, precio, cantidad: lugares.length, total: precio * lugares.length, lugares };
}

/** Los mejores lugares juntos: primero una misma fila, lo más al centro del bloque y a media altura; si no alcanza, el menor número de grupos. */
export function elegirLugares(bloque, libre, cantidad) {
  const filas = new Map(); for (const l of LUGARES[bloque.id]) { const k = `${l.palco ?? 0}-${l.fila}`; if (!filas.has(k)) filas.set(k, []); filas.get(k).push(l); }
  const centro = (bloque.u0 + bloque.u1) / 2, ideal = 1 + bloque.filas * 0.55; const tramos = [];
  for (const fila of filas.values()) { let t = []; const cerrar = () => { if (t.length) tramos.push(t); t = []; }; for (const l of fila) { if (!libre(l.clave) || (t.length && Math.abs(l.u - t.at(-1).u) > 0.7)) cerrar(); if (libre(l.clave)) t.push(l); } cerrar(); }
  const nota = (g) => Math.abs(g[0].fila - ideal) * 1.3 + Math.abs((g[0].u + g.at(-1).u) / 2 - centro) * 0.7; let mejor = null;
  for (const t of tramos) for (let i = 0; i + cantidad <= t.length; i++) { const g = t.slice(i, i + cantidad), n = nota(g); if (!mejor || n < mejor.n) mejor = { g, n }; }
  if (mejor) return mejor.g; const elegidos = []; for (const t of tramos.sort((a, b) => b.length - a.length || nota(a) - nota(b))) { elegidos.push(...t.slice(0, cantidad - elegidos.length)); if (elegidos.length === cantidad) return elegidos; } return null;
}

export function crearReserva(db, { partido, bloque, cantidad, sesion, ahora, config }) {
  exigirPartido(partido); const b = exigirBloque(bloque);
  if (!Number.isInteger(cantidad) || cantidad < 1) throw new ErrorHttp(400, 'Elegí al menos una entrada.');
  if (cantidad > config.maximo) throw new ErrorHttp(400, `Se pueden comprar hasta ${config.maximo} entradas por persona.`);
  return transaccion(db, () => {
    limpiarVencidas(db, ahora); for (const r of db.prepare("SELECT id FROM reservas WHERE sesion = ? AND estado = 'activa'").all(sesion)) soltar(db, r.id);
    const tomados = new Set(db.prepare("SELECT lugar FROM ocupados WHERE partido = ? AND lugar LIKE ? || ':%'").all(partido, bloque).map((f) => f.lugar)), d = demo(partido);
    const lugares = elegirLugares(b, (c) => !d.has(c) && !tomados.has(c), cantidad); if (!lugares) throw new ErrorHttp(409, 'En este bloque ya no quedan tantas entradas. Probá con menos o elegí otro bloque.');
    const r = { id: randomUUID(), partido, bloque, sesion, vence: new Date(ahora.getTime() + config.minutosReserva * 60000).toISOString() };
    db.prepare("INSERT INTO reservas (id, partido, sesion, bloque, estado, vence, creada) VALUES (?, ?, ?, ?, 'activa', ?, ?)").run(r.id, partido, sesion, bloque, r.vence, ahora.toISOString());
    const poner = db.prepare('INSERT INTO ocupados (partido, lugar, reserva) VALUES (?, ?, ?)'); for (const l of lugares) poner.run(partido, l.clave, r.id); return presentar(db, r);
  });
}
export function liberarReserva(db, { sesion, ahora }) { return transaccion(db, () => { limpiarVencidas(db, ahora); const r = reservaActiva(db, sesion, ahora); if (r) soltar(db, r.id); return Boolean(r); }); }
