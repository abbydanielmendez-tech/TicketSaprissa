import { randomBytes, randomUUID } from 'node:crypto';
import { transaccion } from '../base.js';
import { ErrorHttp } from '../errores.js';
import { describirLugar } from './catalogo.js';
import { firmar } from './boletos.js';
import { limpiarVencidas, presentar, reservaActiva } from './reservas.js';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, IVA = 1.13;
const nuevoCodigo = () => 'SAP-' + [...randomBytes(6)].map((b) => LETRAS[b % LETRAS.length]).join('');
export function validarComprador(c = {}) {
  const nombre = String(c.nombre ?? '').trim().slice(0, 80), correo = String(c.correo ?? '').trim().toLowerCase().slice(0, 120);
  if (nombre.length < 3) throw new ErrorHttp(400, 'Escribí tu nombre completo.', { campo: 'nombre' }); if (!CORREO.test(correo)) throw new ErrorHttp(400, 'Revisá el correo: le falta algo.', { campo: 'correo' }); return { nombre, correo };
}
function presentarOrden(db, o) {
  const boletos = db.prepare('SELECT * FROM boletos WHERE orden = ? ORDER BY lugar').all(o.id).map((b) => ({ id: b.id, codigo: b.codigo, precio: b.precio, estado: b.estado, ...describirLugar(b.lugar) }));
  return { codigo: o.codigo, partido: o.partido, bloque: o.bloque, nombre: o.nombre, correo: o.correo, subtotal: o.subtotal, impuesto: o.impuesto, total: o.total, creada: o.creada, boletos };
}
/** Todo ocurre en una transacción: verifica la reserva, crea la orden, firma un boleto por lugar y marca los lugares como vendidos. */
export function comprar(db, { sesion, comprador, resultado = 'aprobado', ahora, secreto }) {
  const datos = validarComprador(comprador); if (!['aprobado', 'rechazado'].includes(resultado)) throw new ErrorHttp(400, 'Resultado de pago no válido.');
  const salida = transaccion(db, () => { // los rechazos se lanzan después del COMMIT para conservar la limpieza de vencidas
    limpiarVencidas(db, ahora); const r = reservaActiva(db, sesion, ahora); if (!r) return { error: [409, 'La reserva venció. Volvé a elegir tu localidad.', { vencida: true }] };
    if (resultado === 'rechazado') return { error: [402, 'El pago de prueba fue rechazado. Tus lugares siguen apartados mientras corre el tiempo.'] };
    const v = presentar(db, r), subtotal = Math.round(v.total / IVA), o = { id: randomUUID(), codigo: nuevoCodigo(), partido: r.partido, bloque: r.bloque, ...datos, subtotal, impuesto: v.total - subtotal, total: v.total, creada: ahora.toISOString() };
    db.prepare('INSERT INTO ordenes (id, codigo, partido, bloque, nombre, correo, subtotal, impuesto, total, creada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(o.id, o.codigo, o.partido, o.bloque, o.nombre, o.correo, o.subtotal, o.impuesto, o.total, o.creada);
    const pon = db.prepare("INSERT INTO boletos (id, orden, partido, lugar, precio, codigo, estado) VALUES (?, ?, ?, ?, ?, ?, 'valido')");
    for (const l of v.lugares) { const id = randomUUID(); pon.run(id, o.id, o.partido, l.clave, v.precio, firmar({ id, lugar: l.clave, orden: o.codigo }, secreto)); }
    db.prepare('UPDATE ocupados SET orden = ?, reserva = NULL WHERE reserva = ?').run(o.id, r.id); db.prepare("UPDATE reservas SET estado = 'comprada' WHERE id = ?").run(r.id); return { orden: presentarOrden(db, o) };
  });
  if (salida.error) throw new ErrorHttp(...salida.error); return salida.orden;
}
export function buscarOrden(db, codigo, correo) { const o = db.prepare('SELECT * FROM ordenes WHERE codigo = ?').get(String(codigo ?? '').trim().toUpperCase()); return o && o.correo === String(correo ?? '').trim().toLowerCase() ? presentarOrden(db, o) : null; }
