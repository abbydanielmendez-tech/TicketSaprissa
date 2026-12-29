import { VISTAS } from '../escena/vistas.js';
const ORDEN = ['general', 'oeste', 'este', 'sur', 'norte', 'planta', 'fachada'];
export default function Controles({ escena, lista, paso, asiento, alSalir, vista, alVer, banca }) {
  if (!lista) return null;
  if (asiento) return <div className="controles asiento"><p>Arrastrá para mirar alrededor</p><button type="button" className="boton principal" onClick={alSalir}>Salir de la vista</button></div>;
  return (
    <div className="controles">
      {paso === 'estadio' ? <div className="vistas" role="group" aria-label="Vistas del estadio">{ORDEN.map((k) => <button type="button" key={k} aria-pressed={vista === k} onClick={() => alVer(k)}>{VISTAS[k].nombre}</button>)}</div>
        : banca ? <ul className="leyenda" aria-label="Colores del estadio"><li className="tuyo">Tu bloque</li></ul> : <ul className="leyenda" aria-label="Colores del bloque"><li className="libre">Libre</li><li className="ocupado">Ocupado</li>{paso === 'compra' && <li className="tuyo">Tus lugares</li>}</ul>}
      <div className="zoom" role="group" aria-label="Acercamiento"><button type="button" aria-label="Acercar" onClick={() => escena.current?.acercar(0.72)}>+</button><button type="button" aria-label="Alejar" onClick={() => escena.current?.acercar(1.38)}>−</button></div>
    </div>
  );
}
