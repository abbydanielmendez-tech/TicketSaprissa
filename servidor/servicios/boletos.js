import { createHmac, timingSafeEqual } from 'node:crypto';
import { transaccion } from '../base.js';
import { ErrorHttp } from '../errores.js';
import { describirLugar } from '../../compartido/taquilla.js';
/** Código del QR: "<id>.<firma>". La firma cubre id, lugar y orden: un boleto alterado no pasa. */
export const firmar = ({ id, lugar, orden }, secreto) => `${id}.${createHmac('sha256', secreto).update(`${id}|${lugar}|${orden}`).digest('base64url').slice(0, 24)}`;
const iguales = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
/** Validación en la puerta, de un solo uso. */
export function validarBoleto(db, codigo, { ahora, secreto }) {
  const c = String(codigo ?? '').trim(), id = c.slice(0, Math.max(0, c.lastIndexOf('.')));
  return transaccion(db, () => {
    const b = db.prepare('SELECT b.*, o.codigo AS orden_codigo FROM boletos b JOIN ordenes o ON o.id = b.orden WHERE b.id = ?').get(id);
    if (!b || !iguales(c, firmar({ id: b.id, lugar: b.lugar, orden: b.orden_codigo }, secreto))) throw new ErrorHttp(404, 'Boleto no encontrado o alterado.');
    const info = { orden: b.orden_codigo, partido: b.partido, ...describirLugar(b.lugar) }; if (b.estado === 'usado') throw new ErrorHttp(409, 'Este boleto ya se usó.', { ...info, usado: b.usado });
    const usado = ahora.toISOString(); db.prepare("UPDATE boletos SET estado = 'usado', usado = ? WHERE id = ?").run(usado, b.id); return { valido: true, ...info, usado };
  });
}
