import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BLOQUE } from '../compartido/estadio.js';
import { api } from './datos/api.js';
import { fecha } from './datos/formato.js';
import { ir, useRuta } from './datos/ruta.js';
import { useEscena } from './escena/useEscena.js';
import Cabecera from './interfaz/Cabecera.jsx';
import Inicio from './interfaz/Inicio.jsx';
import Localidades from './interfaz/Localidades.jsx';
import Bloque from './interfaz/Bloque.jsx';
import Compra from './interfaz/Compra.jsx';
import Boletos from './interfaz/Boletos.jsx';
import MisEntradas from './interfaz/MisEntradas.jsx';
import Controles from './interfaz/Controles.jsx';
import Marcas from './interfaz/Marcas.jsx';
import Etiqueta from './interfaz/Etiqueta.jsx';
import { Aviso, Carga, Legal, Reserva } from './interfaz/piezas.jsx';

const guardada = () => { try { return JSON.parse(sessionStorage.getItem('boleteria-orden')); } catch { return null; } };

export default function App() {
  const ruta = useRuta(), { paso } = ruta;
  const [partidos, setPartidos] = useState(null), [elegido, setElegido] = useState(null), [detalle, setDetalle] = useState(null), [reserva, setReserva] = useState(undefined), [orden, setOrden] = useState(guardada);
  const [zona, setZona] = useState(null), [sobreZona, setSobreZona] = useState(null), [sobre, setSobre] = useState(null), [asiento, setAsiento] = useState(false), [aviso, setAviso] = useState(null), [consulta, setConsulta] = useState(false), [ocupados, setOcupados] = useState(null), [vuelta, setVuelta] = useState(0), [vista, setVista] = useState('general');
  const rutaRef = useRef(ruta); rutaRef.current = ruta; const detalleRef = useRef(detalle); detalleRef.current = detalle;

  const elegirBloque = useCallback((id) => { const r = rutaRef.current, d = detalleRef.current; if (r.paso !== 'estadio' && r.paso !== 'bloque') return; if (!d || !(d.bloques[id] > 0)) { setAviso({ tipo: 'nota', texto: 'Ese bloque está agotado. Los bloques oscuros ya no tienen entradas.' }); return; } setZona(BLOQUE[id].localidad); ir(`partido/${d.id}/${id}`); }, []);
  const { lienzo, escena, lista, progreso, fallo } = useEscena({ alPasar: setSobre, alElegir: elegirBloque });

  // ---- Datos ----
  const cargarPartidos = useCallback((senal) => api.partidos(senal).then((l) => { setPartidos(l); setElegido((e) => e ?? l[0]?.id); }).catch((e) => { if (e.name !== 'AbortError') setAviso({ tipo: 'error', texto: e.message, reintentar: () => { setAviso(null); cargarPartidos(); } }); }), []);
  useEffect(() => { const c = new AbortController(); if (paso === 'inicio' || !partidos) cargarPartidos(c.signal); return () => c.abort(); }, [paso === 'inicio']); // eslint-disable-line
  useEffect(() => { api.reservaActual().then(setReserva).catch(() => setReserva(null)); }, []);
  const partidoId = ruta.partido ?? (paso === 'compra' ? reserva?.partido : paso === 'boletos' ? orden?.partido : elegido);
  useEffect(() => { if (!['estadio', 'bloque', 'compra'].includes(paso) || !partidoId) return undefined; const c = new AbortController(); setDetalle((d) => (d?.id === partidoId ? d : null)); api.partido(partidoId, c.signal).then(setDetalle).catch((e) => { if (e.name === 'AbortError') return; setAviso({ tipo: 'error', texto: e.message }); if (e.estado === 404) ir('', true); }); return () => c.abort(); }, [paso, partidoId, vuelta]);
  const partido = useMemo(() => (detalle?.id === partidoId ? detalle : partidos?.find((p) => p.id === partidoId)) ?? null, [detalle, partidos, partidoId]);
  const bloqueId = paso === 'bloque' && BLOQUE[ruta.bloque] ? ruta.bloque : paso === 'compra' ? reserva?.bloque ?? null : null;
  useEffect(() => { setOcupados(null); if (!bloqueId || !partidoId) return undefined; const c = new AbortController(); api.ocupados(partidoId, bloqueId, c.signal).then((l) => setOcupados({ bloque: bloqueId, set: new Set(l) })).catch(() => {}); return () => c.abort(); }, [bloqueId, partidoId, vuelta, reserva?.id]);

  // ---- Reglas de paso ----
  useEffect(() => { if (paso === 'compra' && reserva === null) ir(elegido ? `partido/${elegido}` : '', true); if (paso === 'boletos' && !orden) ir('', true); if (paso === 'bloque' && !BLOQUE[ruta.bloque]) ir(`partido/${ruta.partido}`, true); }, [paso, reserva, orden, ruta.bloque]); // eslint-disable-line
  useEffect(() => { setAsiento(false); setSobre(null); setSobreZona(null); setAviso(null); if (paso === 'inicio') setZona(null); if (ruta.partido) setElegido(ruta.partido); }, [paso, bloqueId, ruta.partido]);
  useEffect(() => { document.title = { inicio: 'Boletería 3D del Estadio Ricardo Saprissa (demostración)', estadio: 'Elegí tu localidad', bloque: 'Elegí tus entradas', compra: 'Terminá tu compra', boletos: 'Tus entradas' }[paso] + (paso !== 'inicio' && partido ? `, Saprissa vs ${partido.rival}` : ''); }, [paso, partido]);
  const vencer = useCallback(() => { const r = reserva; setReserva(null); setVuelta((v) => v + 1); if (rutaRef.current.paso === 'compra' && r) ir(`partido/${r.partido}/${r.bloque}`, true); setTimeout(() => setAviso({ tipo: 'nota', texto: 'Se acabó el tiempo y las entradas volvieron a la venta. Podés apartarlas otra vez.' }), 60); }, [reserva]);
  useEffect(() => { if (!reserva) return undefined; const t = setTimeout(vencer, Math.max(0, Date.parse(reserva.vence) - Date.now())); return () => clearTimeout(t); }, [reserva, vencer]);

  // ---- La escena sigue a la interfaz ----
  const activo = paso === 'estadio' || paso === 'bloque' || paso === 'compra', cuando = partido ? fecha(partido.fecha) : null;
  useEffect(() => { if (!lista || !partido || !escena.current) return; escena.current.ponerPartido({ rival: partido.rival, cuando: `${cuando.larga}, ${cuando.hora}` }); escena.current.ponerMomento(cuando.noche ? 'noche' : 'tarde'); }, [lista, partido?.id]); // eslint-disable-line
  useEffect(() => { if (lista) escena.current?.ponerEstado({ activo, sel: bloqueId, zona: bloqueId ? BLOQUE[bloqueId].localidad : zona, sobreZona, libres: detalle?.bloques ?? null }); }, [lista, activo, bloqueId, zona, sobreZona, detalle]); // eslint-disable-line
  useEffect(() => { if (!lista || !escena.current) return; const e = escena.current; if (asiento && bloqueId) e.verDesde(bloqueId, paso === 'compra' ? reserva?.lugares[0]?.clave : null); else if (bloqueId) e.verBloque(bloqueId); else if (paso === 'estadio') { setVista('general'); e.vista('general'); } else e.recorrer(); }, [lista, paso, bloqueId, asiento]); // eslint-disable-line
  useEffect(() => { if (!lista || !escena.current) return; const mios = paso === 'compra' && reserva ? new Set(reserva.lugares.map((l) => l.clave)) : null; escena.current.mostrarOcupacion(!asiento && bloqueId && ocupados?.bloque === bloqueId ? bloqueId : null, ocupados?.set, mios); }, [lista, bloqueId, ocupados, reserva, paso, asiento]); // eslint-disable-line

  const ver = (k) => { setVista(k); escena.current?.vista(k); };
  // ---- Acciones ----
  const reservar = async (cantidad) => { try { const r = await api.reservar(partidoId, bloqueId, cantidad); setReserva(r); setVuelta((v) => v + 1); ir('compra'); } catch (e) { setAviso({ tipo: 'error', texto: e.message }); setVuelta((v) => v + 1); } };
  const soltar = async () => { const r = reserva; try { await api.soltar(); } catch { /* vencerá sola */ } setReserva(null); setVuelta((v) => v + 1); if (r) ir(`partido/${r.partido}/${r.bloque}`, true); };
  const mostrarOrden = (o) => { setOrden(o); try { sessionStorage.setItem('boleteria-orden', JSON.stringify(o)); } catch { /* sin almacenamiento */ } ir('boletos'); };
  const comprar = async (comprador, resultado) => { const o = await api.comprar(comprador, resultado); setReserva(null); setVuelta((v) => v + 1); mostrarOrden(o); };

  return (
    <div className={`app paso-${paso} ${asiento ? 'en-asiento' : ''} ${cuando?.noche ? 'es-noche' : ''}`}>
      <div className={`lienzo ${lista ? 'lista' : ''}`} ref={lienzo} />
      <div className="velo" aria-hidden="true" />
      <Cabecera paso={paso} alConsultar={() => setConsulta(true)} />
      {paso === 'estadio' && !asiento && <Etiqueta bloque={sobre} detalle={detalle} />}
      <main className="cuerpo">
        {paso === 'inicio' && <Inicio partidos={partidos} elegido={elegido} alElegir={setElegido} />}
        {paso === 'estadio' && <Localidades partido={partido} detalle={detalle} zona={zona} alAbrir={setZona} alPasar={setSobreZona} sobre={sobre} alPasarBloque={(id) => { setSobre(id); escena.current?.sobre(id); }} alElegir={elegirBloque} />}
        {paso === 'bloque' && bloqueId && <Bloque key={bloqueId} id={bloqueId} partido={partido} detalle={detalle} asiento={asiento} alMirar={lista ? setAsiento : null} alReservar={reservar} />}
        {paso === 'compra' && reserva && <Compra reserva={reserva} partido={partido} asiento={asiento} alMirar={lista ? setAsiento : null} alSoltar={soltar} alComprar={comprar} />}
        {paso === 'boletos' && orden && <Boletos orden={orden} partido={partido} />}
      </main>
      {activo && <Controles escena={escena} lista={lista} paso={paso} asiento={asiento} alSalir={() => setAsiento(false)} vista={vista} alVer={ver} banca={bloqueId && BLOQUE[bloqueId].tipo === 'banca'} />}
      {lista && paso === 'estadio' && <Marcas escena={escena} vista={vista} alVer={ver} />}
      {reserva && paso !== 'compra' && <Reserva reserva={reserva} />}
      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />
      {!lista && <Carga progreso={progreso} fallo={fallo} />}
      <Legal />
      {consulta && <MisEntradas alCerrar={() => setConsulta(false)} alEncontrar={(o) => { setConsulta(false); mostrarOrden(o); }} />}
    </div>
  );
}
