import test from 'node:test';
import assert from 'node:assert/strict';
import { crearTaquilla } from '../src/datos/navegador.js';
import { abrirBase } from '../servidor/base.js';
import { crearReserva } from '../servidor/servicios/reservas.js';
import { detallePartido, listarPartidos } from '../servidor/servicios/catalogo.js';

const P = 'puntarenas-9-may', comprador = { nombre: 'Persona de Prueba', correo: 'Prueba@example.com' };
const cajon = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
function montar(almacen = cajon()) { let ahora = new Date('2026-12-27T18:00:00Z'); return { almacen, t: crearTaquilla({ almacen, reloj: () => ahora }), ir: (f) => { ahora = new Date(f); }, avanzar: (min) => { ahora = new Date(ahora.getTime() + min * 60000); } }; }
const falla = (fn, estado) => { try { fn(); } catch (e) { assert.equal(e.estado, estado, e.message); return e; } assert.fail(`Se esperaba un ${estado}`); };

test('el navegador y el servidor muestran lo mismo y asignan los mismos asientos', () => {
  const { t } = montar(), db = abrirBase(), ahora = new Date('2026-12-27T18:00:00Z'); assert.deepEqual(t.partidos(), listarPartidos(db, ahora)); assert.deepEqual(t.partido(P), detallePartido(db, P));
  for (const [bloque, cantidad] of [['OB-D', 4], ['EA-G', 6], ['SS-3', 2], ['PO1-Centro', 3], ['EB-F', 1]]) { const a = t.reservar(P, bloque, cantidad), b = crearReserva(db, { partido: P, bloque, cantidad, sesion: `s-${bloque}`, ahora, config: { maximo: 6, minutosReserva: 10 } }); for (const k of ['lugares', 'precio', 'total', 'vence', 'localidad', 'cantidad']) assert.deepEqual(a[k], b[k], `${bloque}: ${k}`); }
});
test('compra completa en el navegador: rechazo, compra, consulta y asientos ocupados', () => {
  const { t, almacen } = montar(), antes = t.partido(P).bloques['EB-F']; const r = t.reservar(P, 'EB-F', 3); assert.equal(t.partido(P).bloques['EB-F'], antes - 3); falla(() => t.comprar(comprador, 'rechazado'), 402); assert.equal(t.reservaActual().id, r.id); assert.equal(falla(() => t.comprar({ nombre: 'A' }), 400).detalles.campo, 'nombre');
  const o = t.comprar(comprador); assert.equal(o.boletos.length, 3); assert.equal(o.subtotal + o.impuesto, o.total); assert.equal(t.reservaActual(), null); assert.deepEqual(o.boletos.map((b) => b.clave), r.lugares.map((l) => l.clave)); assert.equal(t.partido(P).bloques['EB-F'], antes - 3); assert.ok(t.ocupados(P, 'EB-F').includes(r.lugares[0].clave));
  const otra = montar(almacen).t; assert.deepEqual(otra.consultar(o.codigo.toLowerCase(), 'PRUEBA@example.com'), o); falla(() => otra.consultar(o.codigo, 'otra@example.com'), 404); const n = otra.reservar(P, 'EB-F', 6); assert.ok(n.lugares.every((l) => !r.lugares.some((x) => x.clave === l.clave)));
});
test('la reserva vence, los límites se respetan y soltar devuelve los lugares', () => {
  const { t, avanzar } = montar(), antes = t.partido(P).bloques['OA-F']; t.reservar(P, 'OA-F', 2); avanzar(10.1); assert.equal(t.reservaActual(), null); assert.equal(t.partido(P).bloques['OA-F'], antes); assert.equal(falla(() => t.comprar(comprador), 409).detalles.vencida, true);
  for (const c of [0, 7, 1.5, '2', null]) falla(() => t.reservar(P, 'OB-D', c), 400); falla(() => t.reservar('x', 'OB-D', 1), 404); falla(() => t.reservar(P, 'constructor', 1), 404); const r = t.reservar(P, 'OB-D', 2); falla(() => t.reservar('final-apertura-2026', 'SS-3', 1), 409); assert.equal(t.reservaActual().id, r.id); t.soltar(); assert.equal(t.reservaActual(), null);
});
test('los partidos jugados salen del calendario y al final queda la temporada', () => {
  const { t, ir } = montar(); assert.equal(t.partidos().length, 10); ir('2027-01-04T12:00:00Z'); assert.equal(t.partidos()[0].id, 'herediano-31-ene'); assert.match(falla(() => t.reservar('final-apertura-2026', 'OB-D', 1), 409).message, /ya se jugó/); ir('2027-08-01T12:00:00Z'); assert.equal(t.partidos().length, 10); assert.ok(t.reservar(P, 'OB-D', 1));
});
test('funciona con el almacenamiento bloqueado, lleno o dañado', () => {
  for (const almacen of [null, { getItem: () => null, setItem: () => { throw new Error('lleno'); } }, { getItem: () => '{roto', setItem: () => {} }]) { const { t } = montar(almacen); assert.equal(t.partidos().length, 10); assert.equal(t.reservar(P, 'OB-D', 2).cantidad, 2); }
  const { t } = montar({ getItem: () => null, setItem: () => { throw new Error('lleno'); } }); t.reservar(P, 'OB-D', 2); assert.equal(t.comprar(comprador).boletos.length, 2);
});
