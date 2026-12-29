import { randomUUID } from 'node:crypto';
import { transaccion } from '../base.js';
import { asignar, presentarReserva, validarPedido } from '../../compartido/taquilla.js';
import { tomados } from './catalogo.js';

/** Libera lo que ya venció. Se llama antes de cada lectura o escritura, así no hace falta una tarea programada. */
export function limpiarVencidas(db, ahora) {
  const t = ahora.toISOString(); db.prepare("DELETE FROM ocupados WHERE orden IS NULL AND reserva IN (SELECT id FROM reservas WHERE estado = 'activa' AND vence <= ?)").run(t);
  db.prepare("UPDATE reservas SET estado = 'vencida' WHERE estado = 'activa' AND vence <= ?").run(t);
}
export const reservaActiva = (db, sesion, ahora) => db.prepare("SELECT * FROM reservas WHERE sesion = ? AND estado = 'activa' AND vence > ? ORDER BY creada DESC LIMIT 1").get(sesion, ahora.toISOString()) ?? null;
export const lugaresDeReserva = (db, id) => db.prepare('SELECT lugar FROM ocupados WHERE reserva = ? ORDER BY lugar').all(id).map((f) => f.lugar);
function soltar(db, id) { db.prepare('DELETE FROM ocupados WHERE reserva = ? AND orden IS NULL').run(id); db.prepare("UPDATE reservas SET estado = 'liberada' WHERE id = ?").run(id); }

export const presentar = (db, r) => presentarReserva(r, lugaresDeReserva(db, r.id));

export function crearReserva(db, { partido, bloque, cantidad, sesion, ahora, config }) {
  const b = validarPedido({ partido, bloque, cantidad, ahora, maximo: config.maximo });
  return transaccion(db, () => {
    limpiarVencidas(db, ahora); for (const r of db.prepare("SELECT id FROM reservas WHERE sesion = ? AND estado = 'activa'").all(sesion)) soltar(db, r.id);
    const claves = asignar(partido, b, tomados(db, partido), cantidad), r = { id: randomUUID(), partido, bloque, sesion, vence: new Date(ahora.getTime() + config.minutosReserva * 60000).toISOString() };
    db.prepare("INSERT INTO reservas (id, partido, sesion, bloque, estado, vence, creada) VALUES (?, ?, ?, ?, 'activa', ?, ?)").run(r.id, partido, sesion, bloque, r.vence, ahora.toISOString());
    const poner = db.prepare('INSERT INTO ocupados (partido, lugar, reserva) VALUES (?, ?, ?)'); for (const c of claves) poner.run(partido, c, r.id); return presentar(db, r);
  });
}
export function liberarReserva(db, { sesion, ahora }) { return transaccion(db, () => { limpiarVencidas(db, ahora); const r = reservaActiva(db, sesion, ahora); if (r) soltar(db, r.id); return Boolean(r); }); }
