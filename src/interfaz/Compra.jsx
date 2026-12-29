import { useState } from 'react';
import { SIN_SERVIDOR } from '../datos/api.js';
import { BLOQUE, LOCALIDADES } from '../../compartido/estadio.js';
import { colones, entradas, fecha, lugarTexto, nombreBloque } from '../datos/formato.js';
import { Boton, Panel, Tiempo } from './piezas.jsx';

export default function Compra({ reserva: r, partido, asiento, alMirar, alSoltar, alComprar }) {
  const [datos, setDatos] = useState({ nombre: '', correo: '' }), [resultado, setResultado] = useState('aprobado'), [error, setError] = useState(null), [espera, setEspera] = useState(false); const b = BLOQUE[r.bloque], loc = LOCALIDADES[r.localidad], f = partido && fecha(partido.fecha);
  const falla = () => (datos.nombre.trim().length < 3 ? { texto: 'Escribí tu nombre completo.', campo: 'nombre' } : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim()) ? { texto: 'Revisá el correo: le falta algo.', campo: 'correo' } : null);
  const enviar = async (e) => { e.preventDefault(); const m = falla(); setError(m); if (m) { document.getElementById(`c-${m.campo}`)?.focus(); return; } setEspera(true); try { await alComprar(datos, resultado); } catch (x) { setError({ texto: x.message, campo: x.datos?.campo }); setEspera(false); if (x.datos?.campo) document.getElementById(`c-${x.datos.campo}`)?.focus(); } };
  const campo = (id, etiqueta, p) => <div className={`campo ${error?.campo === id ? 'mal' : ''}`}><label htmlFor={`c-${id}`}>{etiqueta}</label><input id={`c-${id}`} value={datos[id]} onChange={(e) => { setDatos({ ...datos, [id]: e.target.value }); if (error?.campo === id) setError(null); }} aria-invalid={error?.campo === id || undefined} aria-describedby={error?.campo === id ? 'c-error' : undefined} {...p} /></div>;
  return (
    <Panel aria-labelledby="t-compra">
      <div className="apartadas"><span>Apartadas por</span><Tiempo vence={r.vence} /></div>
      <h1 id="t-compra">Tu compra</h1>{partido && <p className="contexto">Saprissa vs {partido.rival}. {f.larga}, {f.hora}</p>}
      <div className="resumen"><h2>{loc.nombre}</h2><p>{b.zona}, {nombreBloque(b)}</p><ul>{loc.numerada ? r.lugares.map((l) => <li key={l.clave}>{lugarTexto(l)}</li>) : <li>{entradas(r.cantidad)}, sin asiento asignado</li>}</ul>
        <div className="resumen-pie">{alMirar && <button type="button" className="enlace" onClick={() => alMirar(!asiento)}>{asiento ? 'Volver al bloque' : loc.numerada ? 'Ver desde mi asiento' : 'Ver la cancha desde aquí'}</button>}<button type="button" className="enlace" onClick={alSoltar}>Soltar entradas</button></div></div>
      <form onSubmit={enviar} noValidate>
        {campo('nombre', 'Nombre completo', { autoComplete: 'name', maxLength: 80 })}{campo('correo', 'Correo', { type: 'email', autoComplete: 'email', inputMode: 'email', maxLength: 120 })}
        <fieldset className="pago"><legend>Pago de prueba</legend><p>No pedimos tarjeta y no se cobra nada. Elegí cómo responde el banco simulado.{SIN_SERVIDOR && ' Tu nombre y tu correo se quedan en este navegador.'}</p><div className="opciones">{[['aprobado', 'Aprueba'], ['rechazado', 'Rechaza']].map(([v, t]) => <label key={v}><input type="radio" name="resultado" value={v} checked={resultado === v} onChange={() => setResultado(v)} /><span>{t}</span></label>)}</div></fieldset>
        {error && <p className="error" id="c-error" role="alert">{error.texto}</p>}
        <div className="total"><span>{r.cantidad} × {colones(r.precio)}</span><b>{colones(r.total)}</b></div>
        <Boton type="submit" cargando={espera}>Completar compra</Boton>
      </form>
    </Panel>
  );
}
