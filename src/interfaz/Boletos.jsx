import { useRef, useState } from 'react';
import { colones, entradas } from '../datos/formato.js';
import { ir } from '../datos/ruta.js';
import { agregarAlCalendario } from '../datos/calendario.js';
import { descargarBoletos } from '../datos/exportar.js';
import BoletoArte from './BoletoArte.jsx';
import { Boton, Panel } from './piezas.jsx';
export default function Boletos({ orden, partido }) {
  const refs = useRef([]), [espera, setEspera] = useState(false), [error, setError] = useState(null); if (!partido) return null;
  const bajar = async () => { setError(null); setEspera(true); try { await descargarBoletos(refs.current.filter(Boolean), orden.codigo); } catch (e) { setError(e.message); } setEspera(false); };
  return (
    <Panel ancho aria-labelledby="t-boletos">
      <div className="boletos-texto"><h1 id="t-boletos">Listo, nos vemos en La Cueva</h1><p className="contexto">{entradas(orden.boletos.length)} a nombre de {orden.nombre}, por {colones(orden.total)}.</p><p className="ayuda">Guardá el código <b className="codigo">{orden.codigo}</b>. Con él y tu correo las volvés a abrir desde «Mis entradas».</p>
        <div className="acciones"><Boton onClick={bajar} cargando={espera}>{orden.boletos.length > 1 ? 'Descargar entradas' : 'Descargar entrada'}</Boton><Boton tipo="secundario" onClick={() => agregarAlCalendario(partido, orden)}>Agregar al calendario</Boton><Boton tipo="secundario" onClick={() => ir('')}>Ver más partidos</Boton></div>{error && <p className="error" role="alert">{error}</p>}
        <p className="fuente">Compra de demostración: no se cobró nada y estos boletos no dan ingreso al estadio.</p></div>
      <ul className="boletos-tira" tabIndex={orden.boletos.length > 1 ? 0 : undefined} aria-label="Entradas">{orden.boletos.map((b, i) => <li key={b.id}><BoletoArte ref={(n) => { refs.current[i] = n; }} boleto={b} orden={orden} partido={partido} indice={i + 1} /></li>)}</ul>
    </Panel>
  );
}
