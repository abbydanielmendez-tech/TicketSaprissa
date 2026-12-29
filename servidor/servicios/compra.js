import { randomBytes, randomUUID } from 'node:crypto';
import { transaccion } from '../base.js';
import { codigoCompra, describirLugar, desglosar, FALLOS, normalizar, validarCompra } from '../../compartido/taquilla.js';
import { firmar } from './boletos.js';
import { limpiarVencidas, presentar, reservaActiva } from './reservas.js';

function presentarOrden(db, o) {
  const boletos = db.prepare('SELECT * FROM boletos WHERE orden = ? ORDER BY lugar').all(o.id).map((b) => ({ id: b.id, codigo: b.codigo, precio: b.precio, estado: b.estado, ...describirLugar(b.lugar) }));
  return { codigo: o.codigo, partido: o.partido, bloque: o.bloque, nombre: o.nombre, correo: o.correo, subtotal: o.subtotal, impuesto: o.impuesto, total: o.total, creada: o.creada, boletos };
}
/** Todo ocurre en una transacción: verifica la reserva, crea la orden, firma un boleto por lugar y marca los lugares como vendidos. */
export function comprar(db, { sesion, comprador, resultado = 'aprobado', ahora, secreto }) {
  const datos = validarCompra(comprador, resultado);
  const salida = transaccion(db, () => { // los rechazos se lanzan después del COMMIT para conservar la limpieza de vencidas
    limpiarVencidas(db, ahora); const r = reservaActiva(db, sesion, ahora); if (!r) return { error: FALLOS.vencida() };
    if (resultado === 'rechazado') return { error: FALLOS.rechazado() };
    const v = presentar(db, r), o = { id: randomUUID(), codigo: codigoCompra(randomBytes(6)), partido: r.partido, bloque: r.bloque, ...datos, ...desglosar(v.total), creada: ahora.toISOString() };
    db.prepare('INSERT INTO ordenes (id, codigo, partido, bloque, nombre, correo, subtotal, impuesto, total, creada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(o.id, o.codigo, o.partido, o.bloque, o.nombre, o.correo, o.subtotal, o.impuesto, o.total, o.creada);
    const pon = db.prepare("INSERT INTO boletos (id, orden, partido, lugar, precio, codigo, estado) VALUES (?, ?, ?, ?, ?, ?, 'valido')");
    for (const l of v.lugares) { const id = randomUUID(); pon.run(id, o.id, o.partido, l.clave, v.precio, firmar({ id, lugar: l.clave, orden: o.codigo }, secreto)); }
    db.prepare('UPDATE ocupados SET orden = ?, reserva = NULL WHERE reserva = ?').run(o.id, r.id); db.prepare("UPDATE reservas SET estado = 'comprada' WHERE id = ?").run(r.id); return { orden: presentarOrden(db, o) };
  });
  if (salida.error) throw salida.error; return salida.orden;
}
export function buscarOrden(db, codigo, correo) { const o = db.prepare('SELECT * FROM ordenes WHERE codigo = ?').get(normalizar.codigo(codigo)); if (!o || o.correo !== normalizar.correo(correo)) throw FALLOS.sinOrden(); return presentarOrden(db, o); }
