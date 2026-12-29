/**
 * Boletería sin servidor, para publicar la demostración como sitio estático.
 * Usa las mismas reglas que el servidor (compartido/taquilla.js) y guarda todo en el navegador de quien visita: el nombre y el correo no salen de su equipo.
 */
import { MAXIMO_POR_COMPRA, MINUTOS_RESERVA } from '../../compartido/partidos.js';
import { aLaVenta, asignar, codigoCompra, describirLugar, desglosar, detallarPartido, FALLOS, normalizar, ocupadosEn, presentarReserva, resumirPartido, validarCompra, validarPedido } from '../../compartido/taquilla.js';
const CLAVE = 'boleteria-demo';

export function crearTaquilla({ almacen, reloj = () => new Date() }) {
  let copia = { reserva: null, ordenes: [] }, enMemoria = !almacen;
  const leer = () => {
    let e = copia; if (!enMemoria) try { const t = JSON.parse(almacen.getItem(CLAVE) ?? 'null'); e = Array.isArray(t?.ordenes) ? t : { reserva: null, ordenes: [] }; } catch { e = { reserva: null, ordenes: [] }; }
    if (e.reserva && Date.parse(e.reserva.vence) <= reloj().getTime()) e.reserva = null; return e;
  };
  const guardar = (e) => { copia = e; if (!enMemoria) try { almacen.setItem(CLAVE, JSON.stringify(e)); } catch { enMemoria = true; } }; // sin espacio o bloqueado: dura lo que dure la página
  const tomados = (e, partido) => new Set([...(e.reserva?.partido === partido ? e.reserva.lugares : []), ...e.ordenes.filter((o) => o.partido === partido).flatMap((o) => o.boletos.map((b) => b.lugar))]);
  const presentar = (r) => (r ? presentarReserva(r, r.lugares) : null), presentarOrden = (o) => ({ ...o, boletos: o.boletos.map(({ lugar, ...b }) => ({ ...b, ...describirLugar(lugar) })) });
  return {
    partidos: () => { const e = leer(); return aLaVenta(reloj()).map((p) => resumirPartido(p, tomados(e, p.id))); },
    partido: (id) => detallarPartido(id, tomados(leer(), id)),
    ocupados: (id, bloque) => ocupadosEn(id, bloque, tomados(leer(), id)),
    reservaActual: () => presentar(leer().reserva),
    reservar(partido, bloque, cantidad) {
      const ahora = reloj(), b = validarPedido({ partido, bloque, cantidad, ahora, maximo: MAXIMO_POR_COMPRA }), e = leer(), anterior = e.reserva; e.reserva = null;
      let lugares; try { lugares = asignar(partido, b, tomados(e, partido), cantidad); } catch (x) { e.reserva = anterior; throw x; }
      e.reserva = { id: crypto.randomUUID(), partido, bloque, vence: new Date(ahora.getTime() + MINUTOS_RESERVA * 60000).toISOString(), lugares: lugares.sort() }; guardar(e); return presentar(e.reserva);
    },
    soltar() { const e = leer(); e.reserva = null; guardar(e); return null; },
    comprar(comprador, resultado = 'aprobado') {
      const datos = validarCompra(comprador, resultado), e = leer(), r = e.reserva; if (!r) throw FALLOS.vencida(); if (resultado === 'rechazado') throw FALLOS.rechazado();
      const v = presentar(r), boletos = r.lugares.map((lugar) => { const id = crypto.randomUUID(); return { id, codigo: `${id}.demostracion`, precio: v.precio, estado: 'valido', lugar }; });
      const o = { codigo: codigoCompra(crypto.getRandomValues(new Uint8Array(6))), partido: r.partido, bloque: r.bloque, ...datos, ...desglosar(v.total), creada: reloj().toISOString(), boletos }; e.ordenes.push(o); e.reserva = null; guardar(e); return presentarOrden(o);
    },
    consultar(codigo, correo) { const o = leer().ordenes.find((x) => x.codigo === normalizar.codigo(codigo) && x.correo === normalizar.correo(correo)); if (!o) throw FALLOS.sinOrden(); return presentarOrden(o); },
  };
}
