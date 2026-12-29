import { useEffect, useRef } from 'react';
import { MARCAS } from '../escena/vistas.js';
/** Nombres de las gradas sobre el modelo. Con el dedo, tocar uno acerca esa grada; con mouse el clic pasa al bloque de abajo. */
export default function Marcas({ escena, vista, alVer }) {
  const nodos = useRef([]); useEffect(() => { const e = escena.current; e?.ponerMarcas(nodos.current); return () => e?.ponerMarcas(null); }, []); // eslint-disable-line
  return <div className="marcas" aria-hidden="true">{MARCAS.map(([cual, nombre], i) => cual === vista ? null : <button type="button" tabIndex={-1} key={nombre} ref={(n) => { nodos.current[i] = n; }} className="marca-grada" onClick={() => alVer(cual)}>{nombre}</button>)}</div>;
}
