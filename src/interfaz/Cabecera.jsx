import { ir } from '../datos/ruta.js';
const PASOS = [['estadio', 'Localidad'], ['bloque', 'Entradas'], ['compra', 'Compra'], ['boletos', 'Boletos']];
export default function Cabecera({ paso, alConsultar }) {
  const n = PASOS.findIndex(([p]) => p === paso);
  return (
    <header className="cabecera">
      <button type="button" className="marca" onClick={() => ir('')} aria-label="La Cueva, ir a los partidos"><b>La Cueva</b><span>Boletería del Ricardo Saprissa</span></button>
      {n >= 0 && <ol className="pasos" aria-label="Pasos de la compra">{PASOS.map(([p, t], i) => <li key={p} aria-current={i === n ? 'step' : undefined} className={i < n ? 'hecho' : ''}>{t}</li>)}</ol>}
      <button type="button" className="enlace" onClick={alConsultar}>Mis entradas</button>
    </header>
  );
}
