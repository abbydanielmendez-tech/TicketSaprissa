import { useEffect, useState } from 'react';
import { entradas, reloj } from '../datos/formato.js';
import { ir } from '../datos/ruta.js';

export function Boton({ tipo = 'principal', cargando = false, children, ...p }) { return <button type="button" {...p} className={`boton ${tipo} ${p.className ?? ''}`} disabled={p.disabled || cargando} aria-busy={cargando || undefined}>{cargando ? 'Un momento…' : children}</button>; }
export function Panel({ children, ancho = false, ...p }) { return <section className={`panel ${ancho ? 'ancho' : ''}`} {...p}><div className="panel-dentro">{children}</div></section>; }
export function Volver({ a, children }) { return <button type="button" className="volver" onClick={() => ir(a)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>{children}</button>; }
/** Barra de ocupación: se vacía a medida que se vende. */
export function Disponibles({ libres, total }) { const f = total ? libres / total : 0; return <span className={`disponibles ${libres <= 0 ? 'agotado' : f < 0.15 ? 'pocas' : ''}`} aria-hidden="true"><i style={{ transform: `scaleX(${libres > 0 ? Math.max(0.03, f) : 0})` }} /></span>; }
export function useRestante(vence) { const [ms, set] = useState(() => Date.parse(vence) - Date.now()); useEffect(() => { const f = () => set(Date.parse(vence) - Date.now()); f(); const t = setInterval(f, 500); return () => clearInterval(t); }, [vence]); return ms; }
export function Tiempo({ vence }) { const ms = useRestante(vence); return <span className={`tiempo ${ms < 60000 ? 'urge' : ''}`} role="timer">{reloj(ms)}</span>; }
export function Reserva({ reserva }) { return <button type="button" className="reserva-activa" onClick={() => ir('compra')}><span>Tenés {entradas(reserva.cantidad)} en espera</span><Tiempo vence={reserva.vence} /><b>Terminar compra</b></button>; }
export function Aviso({ aviso, alCerrar }) {
  useEffect(() => { if (!aviso || aviso.tipo === 'error') return undefined; const t = setTimeout(alCerrar, 6000); return () => clearTimeout(t); }, [aviso]); // eslint-disable-line
  return <div className="avisos" role="status" aria-live="polite">{aviso && <div className={`aviso ${aviso.tipo}`}><p>{aviso.texto}</p>{aviso.reintentar && <button type="button" onClick={aviso.reintentar}>Reintentar</button>}<button type="button" onClick={alCerrar}>Cerrar</button></div>}</div>;
}
export function Carga({ progreso, fallo }) { return <div className="carga" role="status">{fallo ? <p>Este navegador no pudo abrir el estadio en 3D. Podés comprar igual desde la lista de localidades.</p> : <><p>Abriendo el estadio</p><span className="carga-barra" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0.04, progreso)})` }} /></span></>}</div>; }
export function Legal() { return <footer className="legal"><p>Demostración sin relación con el Deportivo Saprissa. No se cobra ni se emiten entradas reales.</p><div className="creditos"><p><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Mapa: © OpenStreetMap</a></p><p className="credito">Generado por House Studio</p></div></footer>; }
