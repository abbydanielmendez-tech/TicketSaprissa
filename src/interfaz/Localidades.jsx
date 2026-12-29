import { useEffect, useRef } from 'react';
import { BLOQUES, BLOQUE, LOCALIDADES } from '../../compartido/estadio.js';
import { colones, fecha, nombreBloque, quedan } from '../datos/formato.js';
import { Disponibles, Panel, Volver } from './piezas.jsx';

const grupos = (id) => { const g = new Map(); for (const b of BLOQUES) if (b.localidad === id) g.set(b.zona, [...(g.get(b.zona) ?? []), b]); return [...g]; };
export default function Localidades({ partido, detalle, zona, alAbrir, alPasar, sobre, alPasarBloque, alElegir }) {
  const f = partido && fecha(partido.fecha), marcada = sobre ? BLOQUE[sobre].localidad : null, lista = useRef(null);
  useEffect(() => { if (zona) lista.current?.querySelector('[aria-expanded="true"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [zona]);
  return (
    <Panel aria-labelledby="t-localidades">
      <Volver a="">Cambiar de partido</Volver>
      <h1 id="t-localidades">Elegí tu localidad</h1>
      {partido && <p className="contexto">Saprissa vs {partido.rival}. {f.larga}, {f.hora}</p>}
      <p className="ayuda">Tocá una grada en el estadio o buscala en esta lista.</p>
      <ul className="localidades" ref={lista} onPointerLeave={() => alPasar(null)}>
        {!detalle ? Array.from({ length: 8 }, (_, i) => <li key={i} className="localidad vacia" />) : detalle.localidades.map((l) => { const info = LOCALIDADES[l.id], abierta = zona === l.id; return (
          <li key={l.id} className={`localidad ${abierta ? 'abierta' : ''} ${marcada === l.id ? 'marcada' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && alPasar(l.id)}>
            <button type="button" className="localidad-fila" aria-expanded={abierta} aria-controls={`b-${l.id}`} onFocus={(e) => e.currentTarget.matches(':focus-visible') && alPasar(l.id)} onClick={() => alAbrir(abierta ? null : l.id)}>
              <span className="localidad-nombre">{info.nombre}</span><span className="localidad-precio">{colones(l.precio)}</span><span className="localidad-libres">{quedan(l.disponibles)}</span><Disponibles libres={l.disponibles} total={l.total} />
            </button>
            {abierta && <div className="localidad-detalle" id={`b-${l.id}`}><p>{info.texto}</p>{l.disponibles > 0 ? grupos(l.id).map(([z, bs]) => <div key={z} className="grupo"><h3>{z}</h3><div className="bloques">{bs.map((b) => { const n = detalle.bloques[b.id]; return <button type="button" key={b.id} className="ficha" disabled={n <= 0} aria-label={`${z}, ${nombreBloque(b)}. ${quedan(n)}`} onPointerEnter={(e) => e.pointerType === 'mouse' && alPasarBloque(b.id)} onPointerLeave={() => alPasarBloque(null)} onClick={() => alElegir(b.id)}><b>{b.nombre}</b><small>{n > 0 ? n : 'Agotado'}</small></button>; })}</div></div>) : <p>No quedan entradas en esta localidad.</p>}</div>}
          </li>); })}
      </ul>
      {partido && <p className="fuente">{partido.preciosOficiales ? 'Precios publicados por la boletería oficial para la final.' : 'Precios de demostración: el club todavía no publica los de este partido.'} La disponibilidad es simulada.</p>}
    </Panel>
  );
}
