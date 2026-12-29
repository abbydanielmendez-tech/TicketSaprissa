import { useEffect, useRef, useState } from 'react';
import { api, SIN_SERVIDOR } from '../datos/api.js';
import { Boton } from './piezas.jsx';
export default function MisEntradas({ alCerrar, alEncontrar }) {
  const ref = useRef(null), [codigo, setCodigo] = useState(''), [correo, setCorreo] = useState(''), [error, setError] = useState(null), [espera, setEspera] = useState(false); useEffect(() => { ref.current.showModal(); }, []);
  const buscar = async (e) => { e.preventDefault(); setError(null); setEspera(true); try { alEncontrar(await api.consultar(codigo, correo)); } catch (x) { setError(x.message); setEspera(false); } };
  return (
    <dialog className="dialogo" ref={ref} onClose={alCerrar} onClick={(e) => e.target === ref.current && ref.current.close()} aria-labelledby="t-mis"><form onSubmit={buscar}><h2 id="t-mis">Mis entradas</h2><p className="ayuda">Escribí el código de la compra y el correo que usaste{SIN_SERVIDOR && ', en el mismo navegador donde compraste'}.</p>
      <div className="campo"><label htmlFor="m-codigo">Código</label><input id="m-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="SAP-XXXXXX" autoComplete="off" maxLength={12} required /></div><div className="campo"><label htmlFor="m-correo">Correo</label><input id="m-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" maxLength={120} required /></div>
      {error && <p className="error" role="alert">{error}</p>}<div className="acciones"><Boton type="submit" cargando={espera}>Buscar entradas</Boton><Boton tipo="secundario" onClick={() => ref.current.close()}>Cerrar</Boton></div></form></dialog>
  );
}
