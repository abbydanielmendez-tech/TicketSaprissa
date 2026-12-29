import { useEffect, useRef } from 'react';
import { colones, fecha, quedan } from '../datos/formato.js';
import { ir } from '../datos/ruta.js';
import { Boton, Disponibles } from './piezas.jsx';

export default function Inicio({ partidos, elegido, alElegir }) {
  const p = partidos?.find((x) => x.id === elegido), f = p && fecha(p.fecha), tira = useRef(null);
  useEffect(() => { const t = tira.current, n = t?.querySelector('[aria-pressed="true"]'); if (n) t.scrollTo({ left: n.offsetLeft - 24, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [elegido, Boolean(partidos)]);
  return (
    <div className="inicio">
      <section className="proximo" aria-live="polite">
        {p ? <div key={p.id} className="proximo-dentro">
          <p className="instancia">{p.instancia}, {p.torneo}</p>
          <h1><span>Saprissa</span> <span>vs {p.rival}</span></h1>
          <p className="cuando">{f.larga}, {f.hora}</p>
          <div className="acciones"><Boton onClick={() => ir(`partido/${p.id}`)} disabled={!p.disponibles}>{p.disponibles ? 'Elegir entradas' : 'Agotado'}</Boton>{p.desde && <p className="desde">Desde <b>{colones(p.desde)}</b></p>}<p className="aclara">Es una demostración: aquí no se venden entradas.</p></div>
          {p.nota && <p className="nota">{p.nota}</p>}
        </div> : <div className="proximo-dentro espera"><h1><span>Saprissa</span></h1><p className="cuando">Buscando los próximos partidos</p></div>}
      </section>
      <section className="calendario" aria-labelledby="t-calendario">
        <h2 id="t-calendario">{!partidos || partidos.some((x) => Date.parse(x.fecha) > Date.now()) ? 'Próximos partidos en casa' : 'Partidos de la temporada'}</h2>
        <div className="talonario" ref={tira}>
          {(partidos ?? Array.from({ length: 5 }, (_, i) => ({ id: i, vacio: true }))).map((x) => { if (x.vacio) return <div key={x.id} className="talon vacio" />; const c = fecha(x.fecha); return (
            <button type="button" key={x.id} className="talon" aria-pressed={x.id === elegido} onClick={() => (x.id === elegido ? ir(`partido/${x.id}`) : alElegir(x.id))}>
              <span className="talon-fecha"><b>{c.dia}</b> {c.mes}</span><span className="talon-rival">{x.rival}</span><span className="talon-dato">{c.hora}</span><Disponibles libres={x.disponibles} total={x.total} /><span className="talon-dato">{quedan(x.disponibles)}</span>
            </button>); })}
        </div>
        <p className="fuente">Fechas y rivales del calendario oficial del club, consultado el 27 de diciembre de 2026. La disponibilidad es simulada.</p>
      </section>
    </div>
  );
}
