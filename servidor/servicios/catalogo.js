import { BLOQUES, BLOQUE, LOCALIDADES, ORDEN_LOCALIDADES } from '../../compartido/estadio.js';
import { PARTIDOS, PARTIDO, precioDe } from '../../compartido/partidos.js';
import { LUGARES, vendidosDemo } from '../../compartido/demanda.js';
import { ErrorHttp } from '../errores.js';

const memoria = new Map();
/** Vendidos simulados del partido, calculados una sola vez. */
export function demo(partidoId) { if (!memoria.has(partidoId)) memoria.set(partidoId, vendidosDemo(PARTIDO[partidoId])); return memoria.get(partidoId); }
export function exigirPartido(id) { const p = PARTIDO[id]; if (!p) throw new ErrorHttp(404, 'Ese partido no existe.'); return p; }
export function exigirBloque(id) { const b = BLOQUE[id]; if (!b) throw new ErrorHttp(404, 'Ese bloque no existe.'); return b; }

function porBloque(db, partidoId) {
  const libres = {}; const d = demo(partidoId); for (const b of BLOQUES) libres[b.id] = LUGARES[b.id].reduce((n, l) => n + (d.has(l.clave) ? 0 : 1), 0);
  for (const f of db.prepare('SELECT lugar FROM ocupados WHERE partido = ?').all(partidoId)) libres[f.lugar.split(':')[0]]--;
  return libres;
}
function localidades(partido, libres) {
  return ORDEN_LOCALIDADES.map((id) => { const bs = BLOQUES.filter((b) => b.localidad === id); return { id, precio: precioDe(partido, LOCALIDADES[id].precio), disponibles: bs.reduce((n, b) => n + libres[b.id], 0), total: bs.reduce((n, b) => n + LUGARES[b.id].length, 0) }; });
}
export function listarPartidos(db) {
  return PARTIDOS.map((p) => { const ls = localidades(p, porBloque(db, p.id)); const abiertas = ls.filter((l) => l.disponibles > 0); return { ...p, disponibles: ls.reduce((n, l) => n + l.disponibles, 0), total: ls.reduce((n, l) => n + l.total, 0), desde: abiertas.length ? Math.min(...abiertas.map((l) => l.precio)) : null }; });
}
export function detallePartido(db, id) { const p = exigirPartido(id), bloques = porBloque(db, id); return { ...p, localidades: localidades(p, bloques), bloques }; }
export function ocupadosDeBloque(db, partidoId, bloqueId) {
  exigirPartido(partidoId); exigirBloque(bloqueId); const d = demo(partidoId); const lista = LUGARES[bloqueId].filter((l) => d.has(l.clave)).map((l) => l.clave);
  for (const f of db.prepare("SELECT lugar FROM ocupados WHERE partido = ? AND lugar LIKE ? || ':%'").all(partidoId, bloqueId)) lista.push(f.lugar); return lista;
}
export function describirLugar(clave) {
  const bloque = BLOQUE[clave.split(':')[0]], l = LUGARES[bloque.id].find((x) => x.clave === clave), loc = LOCALIDADES[bloque.localidad];
  return { clave, bloque: bloque.id, zona: bloque.zona, nombreBloque: bloque.nombre, localidad: bloque.localidad, nombreLocalidad: loc.nombre, numerada: loc.numerada, fila: l.fila, asiento: l.numero, palco: l.palco ?? null };
}
