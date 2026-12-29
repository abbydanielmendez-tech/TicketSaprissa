import { aLaVenta, detallarPartido, ocupadosEn, resumirPartido } from '../../compartido/taquilla.js';
/** Lugares apartados o comprados de verdad en ese partido. */
export const tomados = (db, partidoId) => new Set(db.prepare('SELECT lugar FROM ocupados WHERE partido = ?').all(partidoId).map((f) => f.lugar));
export const listarPartidos = (db, ahora) => aLaVenta(ahora).map((p) => resumirPartido(p, tomados(db, p.id)));
export const detallePartido = (db, id) => detallarPartido(id, tomados(db, id));
export const ocupadosDeBloque = (db, partidoId, bloqueId) => ocupadosEn(partidoId, bloqueId, tomados(db, partidoId));
