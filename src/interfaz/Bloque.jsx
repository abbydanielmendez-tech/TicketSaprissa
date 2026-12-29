import { useState } from 'react';
import { BLOQUE, LOCALIDADES } from '../../compartido/estadio.js';
import { MAXIMO_POR_COMPRA, MINUTOS_RESERVA, precioDe } from '../../compartido/partidos.js';
import { colones, entradas, nombreBloque, quedan } from '../datos/formato.js';
import { Boton, Panel, Volver } from './piezas.jsx';

export default function Bloque({ id, partido, detalle, asiento, alMirar, alReservar }) {
  const b = BLOQUE[id], loc = LOCALIDADES[b.localidad], [n, setN] = useState(2), [espera, setEspera] = useState(false); if (!partido) return null;
  const libres = detalle?.bloques[id] ?? null, tope = Math.min(MAXIMO_POR_COMPRA, libres ?? MAXIMO_POR_COMPRA), cantidad = Math.min(n, Math.max(1, tope)), precio = precioDe(partido, loc.precio);
  const enviar = async () => { setEspera(true); await alReservar(cantidad); setEspera(false); };
  return (
    <Panel aria-labelledby="t-bloque">
      <Volver a={`partido/${partido.id}`}>Ver todo el estadio</Volver>
      <h1 id="t-bloque">{loc.nombre}</h1><p className="contexto">{b.zona}, {nombreBloque(b)}</p><p className="ayuda describe">{loc.texto}</p>
      <dl className="datos"><div><dt>Precio</dt><dd>{colones(precio)}</dd></div><div><dt>Disponibles</dt><dd>{libres === null ? '…' : libres}</dd></div><div><dt>Techo</dt><dd>{loc.techada ? 'Sí' : 'No'}</dd></div></dl>
      <div className="cantidad"><span id="t-cantidad">Cantidad</span><div className="pasos-cantidad" role="group" aria-labelledby="t-cantidad"><button type="button" onClick={() => setN(cantidad - 1)} disabled={cantidad <= 1} aria-label="Quitar una entrada">−</button><output aria-live="polite" key={cantidad}>{cantidad}</output><button type="button" onClick={() => setN(cantidad + 1)} disabled={cantidad >= tope} aria-label="Agregar una entrada">+</button></div></div>
      <p className="ayuda">{cantidad >= tope ? (tope < MAXIMO_POR_COMPRA ? `${quedan(tope)} en este bloque.` : `El máximo es de ${MAXIMO_POR_COMPRA} por compra.`) : loc.numerada ? 'Te damos los mejores asientos juntos que queden en el bloque.' : 'En esta gradería te sentás donde haya campo.'}</p>
      <div className="cierre"><div className="total"><span>Total</span><b aria-live="polite">{colones(precio * cantidad)}</b></div>
      <Boton onClick={enviar} cargando={espera} disabled={libres === 0}>{libres === 0 ? 'Bloque agotado' : `Apartar ${entradas(cantidad)}`}</Boton></div>
      {alMirar && <Boton tipo="secundario" onClick={() => alMirar(!asiento)}>{asiento ? 'Volver al bloque' : 'Ver la cancha desde aquí'}</Boton>}
      <p className="fuente">Las apartamos {MINUTOS_RESERVA} minutos mientras completás la compra. {partido.preciosOficiales ? 'Precio publicado por la boletería oficial.' : 'Precio de demostración.'}</p>
    </Panel>
  );
}
