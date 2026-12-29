const CLAVE = 'boleteria-sesion';
function sesion() { let s = null; try { s = localStorage.getItem(CLAVE); if (!s) { s = crypto.randomUUID(); localStorage.setItem(CLAVE, s); } } catch { s = sesion.memoria ??= crypto.randomUUID(); } return s; }
export class ErrorApi extends Error { constructor(mensaje, datos = {}, estado = 0) { super(mensaje); this.datos = datos; this.estado = estado; } }
async function pedir(ruta, { metodo = 'GET', cuerpo, senal } = {}) {
  let r; try { r = await fetch(`/api${ruta}`, { method: metodo, signal: senal, headers: { 'x-sesion': sesion(), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined }); } catch (e) { if (e.name === 'AbortError') throw e; throw new ErrorApi('No hay conexión con la boletería. Revisá tu internet y probá de nuevo.'); }
  if (r.status === 204) return null; const d = await r.json().catch(() => ({})); if (!r.ok) throw new ErrorApi(d.error ?? 'Algo falló. Probá de nuevo.', d, r.status); return d;
}
export const api = {
  partidos: (senal) => pedir('/partidos', { senal }).then((d) => d.partidos), partido: (id, senal) => pedir(`/partidos/${id}`, { senal }).then((d) => d.partido),
  ocupados: (id, bloque, senal) => pedir(`/partidos/${id}/bloques/${bloque}`, { senal }).then((d) => d.ocupados), reservaActual: () => pedir('/reservas/actual').then((d) => d.reserva),
  reservar: (partido, bloque, cantidad) => pedir('/reservas', { metodo: 'POST', cuerpo: { partido, bloque, cantidad } }).then((d) => d.reserva), soltar: () => pedir('/reservas/actual', { metodo: 'DELETE' }),
  comprar: (comprador, resultado) => pedir('/compra', { metodo: 'POST', cuerpo: { comprador, resultado } }).then((d) => d.orden), consultar: (codigo, correo) => pedir('/ordenes/consulta', { metodo: 'POST', cuerpo: { codigo, correo } }).then((d) => d.orden),
};
