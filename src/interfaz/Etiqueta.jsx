import { useEffect, useRef } from 'react';
import { BLOQUE, LOCALIDADES } from '../../compartido/estadio.js';
import { colones, nombreBloque, quedan } from '../datos/formato.js';
/** Ficha que sigue al puntero sobre el modelo. Es un apoyo visual: la misma información está en la lista. */
export default function Etiqueta({ bloque, detalle }) {
  const ref = useRef(null); useEffect(() => { const f = (e) => { const n = ref.current; if (!n) return; n.style.transform = `translate(${Math.min(e.clientX + 18, innerWidth - 270)}px, ${Math.min(e.clientY + 18, innerHeight - 130)}px)`; n.dataset.lienzo = e.target.tagName === 'CANVAS' ? 'si' : 'no'; }; addEventListener('pointermove', f); return () => removeEventListener('pointermove', f); }, []);
  const b = bloque && BLOQUE[bloque], l = b && detalle?.localidades.find((x) => x.id === b.localidad), n = b && detalle?.bloques[b.id];
  return <div className={`etiqueta ${l ? 'visible' : ''}`} ref={ref} aria-hidden="true">{l && <><b>{LOCALIDADES[b.localidad].nombre}</b><span>{b.zona}, {nombreBloque(b)}</span><span className="etiqueta-pie">{n > 0 ? <><strong>{colones(l.precio)}</strong> {quedan(n)}</> : 'Agotado'}</span></>}</div>;
}
