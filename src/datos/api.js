import { ErrorHttp } from '../../compartido/errores.js';
/** Con `vite build --mode navegador` no hay servidor: la boletería corre entera en el navegador (ver navegador.js). */
export const SIN_SERVIDOR = import.meta.env.MODE === 'navegador';
const CLAVE = 'boleteria-sesion', SIN_CONEXION = 'No hay conexión con la boletería. Revisá tu internet y probá de nuevo.';
function sesion() { let s = null; try { s = localStorage.getItem(CLAVE); if (!s) { s = crypto.randomUUID(); localStorage.setItem(CLAVE, s); } } catch { s = sesion.memoria ??= crypto.randomUUID(); } return s; }
export class ErrorApi extends Error { constructor(mensaje, datos = {}, estado = 0) { super(mensaje); this.datos = datos; this.estado = estado; } }
async function pedir(ruta, { metodo = 'GET', cuerpo, senal } = {}) {
  let r; try { r = await fetch(`/api${ruta}`, { method: metodo, signal: senal, headers: { 'x-sesion': sesion(), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined }); } catch (e) { if (e.name === 'AbortError') throw e; throw new ErrorApi(SIN_CONEXION); }
  if (r.status === 204) return null; const d = await r.json().catch(() => ({})); if (!r.ok) throw new ErrorApi(d.error ?? 'Algo falló. Probá de nuevo.', d, r.status); return d;
}
const conServidor = {
  partidos: (senal) => pedir('/partidos', { senal }).then((d) => d.partidos), partido: (id, senal) => pedir(`/partidos/${id}`, { senal }).then((d) => d.partido),
  ocupados: (id, bloque, senal) => pedir(`/partidos/${id}/bloques/${bloque}`, { senal }).then((d) => d.ocupados), reservaActual: () => pedir('/reservas/actual').then((d) => d.reserva),
  reservar: (partido, bloque, cantidad) => pedir('/reservas', { metodo: 'POST', cuerpo: { partido, bloque, cantidad } }).then((d) => d.reserva), soltar: () => pedir('/reservas/actual', { metodo: 'DELETE' }),
  comprar: (comprador, resultado) => pedir('/compra', { metodo: 'POST', cuerpo: { comprador, resultado } }).then((d) => d.orden), consultar: (codigo, correo) => pedir('/ordenes/consulta', { metodo: 'POST', cuerpo: { codigo, correo } }).then((d) => d.orden),
};
let taquilla = null; const almacen = () => { try { return localStorage; } catch { return null; } };
const abrir = () => (taquilla ??= import('./navegador.js').then((m) => m.crearTaquilla({ almacen: almacen() })).catch(() => { taquilla = null; throw new ErrorApi(SIN_CONEXION); }));
async function local(fn, senal) { const t = await abrir(); senal?.throwIfAborted(); try { return fn(t); } catch (e) { throw e instanceof ErrorHttp ? new ErrorApi(e.message, e.detalles, e.estado) : e; } }
const enNavegador = {
  partidos: (senal) => local((t) => t.partidos(), senal), partido: (id, senal) => local((t) => t.partido(id), senal), ocupados: (id, bloque, senal) => local((t) => t.ocupados(id, bloque), senal), reservaActual: () => local((t) => t.reservaActual()),
  reservar: (partido, bloque, cantidad) => local((t) => t.reservar(partido, bloque, cantidad)), soltar: () => local((t) => t.soltar()), comprar: (comprador, resultado) => local((t) => t.comprar(comprador, resultado)), consultar: (codigo, correo) => local((t) => t.consultar(codigo, correo)),
};
export const api = SIN_SERVIDOR ? enNavegador : conServidor;
