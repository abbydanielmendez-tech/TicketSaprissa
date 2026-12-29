import QRCode from 'qrcode';
import { useMemo } from 'react';
import { BLOQUES, CANCHA, LADOS } from '../../compartido/estadio.js';
import { fecha, nombreBloque } from '../datos/formato.js';
import { BLOQUE } from '../../compartido/estadio.js';

const T = '"Rokkitt Variable", Rokkitt, Georgia, serif', A = '"Archivo Variable", Archivo, Arial, sans-serif', VINO = '#6d1636', NOCHE = '#1d0714', CAL = '#f6f3ef';
/** Planta del estadio con el bloque comprado marcado. Sale de las mismas medidas del modelo 3D. */
function Planta({ bloque, x, y, k }) { const p = (b) => [[b.u0, b.d0], [b.u1, b.d0], [b.u1, b.d0 + b.filas * b.paso], [b.u0, b.d0 + b.filas * b.paso]].map(([u, d]) => { const [X, , Z] = LADOS[b.lado].mundo(u, d, 0); return `${(x + Z * k).toFixed(1)},${(y - X * k).toFixed(1)}`; }).join(' '); const l = CANCHA.largo * k, a = CANCHA.ancho * k; return <g><rect x={x - l / 2} y={y - a / 2} width={l} height={a} fill="#3f7a2c" /><path d={`M${x} ${y - a / 2}v${a}M${x + 9.15 * k} ${y}a${9.15 * k} ${9.15 * k} 0 1 0 ${-18.3 * k} 0a${9.15 * k} ${9.15 * k} 0 1 0 ${18.3 * k} 0`} stroke="#fff" strokeWidth="1.2" fill="none" opacity=".8" />{BLOQUES.map((b) => <polygon key={b.id} points={p(b)} fill={b.id === bloque ? '#e5a823' : '#cdc3c9'} stroke={CAL} strokeWidth="1" />)}<polygon points={p(BLOQUE[bloque])} fill="#e5a823" stroke={NOCHE} strokeWidth="2" /></g>; }
function Qr({ texto, x, y, lado }) { const d = useMemo(() => { const { modules: m } = QRCode.create(texto, { errorCorrectionLevel: 'M' }), n = m.size, s = lado / n; let r = ''; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (m.get(j, i)) r += `M${(x + i * s).toFixed(2)} ${(y + j * s).toFixed(2)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`; return r; }, [texto, x, y, lado]); return <path d={d} fill={NOCHE} shapeRendering="crispEdges" />; }

/** Parte el nombre en dos renglones sin cortar palabras; solo lo recorta si ni así cabe. */
const renglones = (n, max = 22) => { if (n.length <= max) return [n]; const c = n.lastIndexOf(' ', max), a = c > 0 ? n.slice(0, c) : n.slice(0, max), b = n.slice(a.length).trim(); return [a, b.length > max ? `${b.slice(0, max - 1)}…` : b]; };
export default function BoletoArte({ boleto: b, orden, partido, indice, ref }) {
  const f = fecha(partido.fecha), bl = BLOQUE[b.bloque], tam = Math.min(74, 860 / Math.max(8, partido.rival.length + 3));
  const datos = b.numerada ? [...(b.palco ? [['Palco', b.palco]] : [['Bloque', bl.nombre]]), ['Fila', b.fila], ['Asiento', b.asiento]] : [['Bloque', bl.nombre], ['Asiento', 'Libre']];
  const nombre = renglones(orden.nombre);
  return (
    <svg ref={ref} className="boleto" viewBox="0 0 540 960" role="img" aria-label={`Entrada ${indice} de ${orden.boletos.length}: ${b.nombreLocalidad}, ${bl.zona}, ${nombreBloque(bl)}${b.numerada ? `, fila ${b.fila}, asiento ${b.asiento}` : ''}`}>
      <path d="M12 0H528a12 12 0 0 1 12 12V632a18 18 0 0 0 0 36V948a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12V668a18 18 0 0 0 0-36V12A12 12 0 0 1 12 0Z" fill={CAL} />
      <path d="M12 0H528a12 12 0 0 1 12 12V258H0V12A12 12 0 0 1 12 0Z" fill={VINO} />
      <text x="36" y="54" fill="#fff" fontFamily={A} fontWeight="600" fontSize="17">Estadio Ricardo Saprissa Aymá</text><text x="504" y="54" textAnchor="end" fill="#fff" fontFamily={A} fontSize="17">{indice} de {orden.boletos.length}</text>
      <text x="34" y="124" fill="#fff" fontFamily={T} fontWeight="800" wordSpacing="-7" fontSize="74">Saprissa</text><text x="34" y="186" fill="#fff" fontFamily={T} fontWeight="800" wordSpacing="-7" fontSize={tam}>vs {partido.rival}</text><text x="36" y="230" fill="#fff" fontFamily={A} fontWeight="600" fontSize="20">{f.larga}, {f.hora}</text>
      <text x="36" y="312" fill={NOCHE} fontFamily={T} fontWeight="800" wordSpacing="-4" fontSize="44">{b.nombreLocalidad}</text><text x="36" y="342" fill="#5d4652" fontFamily={A} fontSize="18">{bl.zona}{b.palco ? `, ${nombreBloque(bl)}` : ''}</text>
      {datos.map(([t, v], i) => <g key={t} transform={`translate(36 ${394 + i * 82})`}><text fill="#5d4652" fontFamily={A} fontSize="16">{t}</text><text y="50" fill={NOCHE} fontFamily={T} fontWeight="800" fontSize="58">{v}</text></g>)}
      <Planta bloque={b.bloque} x={356} y={500} k={1.78} />
      <path d="M30 650H510" stroke="#b9aab2" strokeWidth="3" strokeDasharray="1 11" strokeLinecap="round" />
      <Qr texto={b.codigo} x={36} y={690} lado={196} />
      <g transform="translate(262 712)" fontFamily={A} fill="#5d4652" fontSize="16"><text>A nombre de</text><text y="25" fill={NOCHE} fontWeight="650" fontSize="20">{nombre.map((n, i) => <tspan x="0" y={25 + i * 24} key={n + i}>{n}</tspan>)}</text><g transform={`translate(0 ${(nombre.length - 1) * 24})`}><text y="68">Compra</text><text y="94" fill={NOCHE} fontWeight="650" fontSize="22">{orden.codigo}</text><text y="140" fill={VINO} fontWeight="650">Boleto de demostración</text><text y="163">No da ingreso al estadio</text></g></g>
      <text x="36" y="930" fill="#5d4652" fontFamily={A} fontSize="14">Generado por House Studio</text>
    </svg>
  );
}
