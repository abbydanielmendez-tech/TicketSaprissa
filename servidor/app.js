import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import compression from 'compression';
import { ErrorHttp } from './errores.js';
import { detallePartido, listarPartidos, ocupadosDeBloque } from './servicios/catalogo.js';
import { crearReserva, liberarReserva, limpiarVencidas, presentar, reservaActiva } from './servicios/reservas.js';
import { buscarOrden, comprar } from './servicios/compra.js';
import { validarBoleto } from './servicios/boletos.js';

const SESION = /^[A-Za-z0-9-]{8,64}$/;
export function crearApi({ db, config, reloj = () => new Date() }) {
  const api = express.Router(); api.use(express.json({ limit: '16kb' })); api.use((_q, r, s) => { r.set('Cache-Control', 'no-store'); s(); });
  const sesion = (q, _r, s) => { const id = q.get('x-sesion') ?? ''; if (!SESION.test(id)) return s(new ErrorHttp(400, 'Falta identificar la sesión.')); q.sesion = id; s(); };
  api.use((_q, _r, s) => { limpiarVencidas(db, reloj()); s(); });
  api.get('/salud', (_q, r) => r.json({ ok: true }));
  api.get('/partidos', (_q, r) => r.json({ partidos: listarPartidos(db) }));
  api.get('/partidos/:id', (q, r) => r.json({ partido: detallePartido(db, q.params.id) }));
  api.get('/partidos/:id/bloques/:bloque', (q, r) => r.json({ ocupados: ocupadosDeBloque(db, q.params.id, q.params.bloque) }));
  api.get('/reservas/actual', sesion, (q, r) => { const a = reservaActiva(db, q.sesion, reloj()); r.json({ reserva: a ? presentar(db, a) : null }); });
  api.post('/reservas', sesion, (q, r) => r.status(201).json({ reserva: crearReserva(db, { partido: String(q.body?.partido), bloque: String(q.body?.bloque), cantidad: q.body?.cantidad, sesion: q.sesion, ahora: reloj(), config }) }));
  api.delete('/reservas/actual', sesion, (q, r) => { liberarReserva(db, { sesion: q.sesion, ahora: reloj() }); r.status(204).end(); });
  api.post('/compra', sesion, (q, r) => r.status(201).json({ orden: comprar(db, { sesion: q.sesion, comprador: q.body?.comprador, resultado: q.body?.resultado, ahora: reloj(), secreto: config.secreto }) }));
  // El correo viaja en el cuerpo, nunca en la dirección
  api.post('/ordenes/consulta', (q, r) => { const o = buscarOrden(db, q.body?.codigo, q.body?.correo); if (!o) throw new ErrorHttp(404, 'No hay ninguna compra con ese código y ese correo.'); r.json({ orden: o }); });
  api.post('/boletos/validar', (q, r) => r.json(validarBoleto(db, q.body?.codigo, { ahora: reloj(), secreto: config.secreto })));
  api.use((_q, _r, s) => s(new ErrorHttp(404, 'Ruta no encontrada.')));
  // eslint-disable-next-line no-unused-vars
  api.use((e, _q, r, _s) => { if (e instanceof ErrorHttp) return r.status(e.estado).json({ error: e.message, ...e.detalles }); if (e.type === 'entity.parse.failed') return r.status(400).json({ error: 'El mensaje no es JSON válido.' }); console.error(e); r.status(500).json({ error: 'Algo falló en el servidor. Probá de nuevo.' }); });
  return api;
}
export function crearApp({ db, config, reloj }) {
  const app = express(); app.disable('x-powered-by');
  app.use((_q, r, s) => { r.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' }); s(); });
  app.use(compression({ filter: (q, r) => /gltf|octet/.test(String(r.getHeader('Content-Type'))) || compression.filter(q, r) })); app.use('/api', crearApi({ db, config, reloj }));
  if (config.dist && fs.existsSync(config.dist)) { app.use('/assets', express.static(path.join(config.dist, 'assets'), { immutable: true, maxAge: '1y' })); app.use(express.static(config.dist, { maxAge: '1h' })); app.use((q, r, s) => (q.method === 'GET' ? r.sendFile(path.join(config.dist, 'index.html')) : s())); }
  return app;
}
