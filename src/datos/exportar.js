import rokkitt from '@fontsource-variable/rokkitt/files/rokkitt-latin-wght-normal.woff2?url';
import archivo from '@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2?url';
import { createZip } from './zip.js';
/** Adaptado de saprissa-tickets v38: el PNG sale del mismo SVG que se ve en pantalla, con las letras incrustadas. */
let letras = null;
const base64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
function css() { letras ??= Promise.all([['Rokkitt Variable', rokkitt], ['Archivo Variable', archivo]].map(async ([n, u]) => { const r = await fetch(u); if (!r.ok) throw new Error('No se pudo cargar la letra del boleto.'); return `@font-face{font-family:'${n}';font-weight:100 900;src:url(data:font/woff2;base64,${base64(new Uint8Array(await r.arrayBuffer()))}) format('woff2');}`; })).then((l) => l.join('')).catch((e) => { letras = null; throw e; }); return letras; }
export async function pngDeBoleto(svg, escala = 2) {
  const { width: w, height: h } = svg.viewBox.baseVal, c = svg.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * escala); c.setAttribute('height', h * escala); const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = await css(); c.prepend(st);
  const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml;charset=utf-8' }));
  try { const i = new Image(); await new Promise((s, n) => { i.onload = s; i.onerror = () => n(new Error('No se pudo preparar el boleto.')); i.src = u; }); const l = document.createElement('canvas'); l.width = w * escala; l.height = h * escala; l.getContext('2d').drawImage(i, 0, 0, l.width, l.height); return await new Promise((s, n) => l.toBlob((b) => (b ? s(b) : n(new Error('No se pudo generar la imagen.'))), 'image/png')); } finally { URL.revokeObjectURL(u); }
}
export function descargar(blob, nombre) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
export async function descargarBoletos(svgs, codigo) { const p = await Promise.all(svgs.map(async (s, i) => ({ name: `${codigo}-${i + 1}.png`, blob: await pngDeBoleto(s) }))); if (p.length === 1) return descargar(p[0].blob, p[0].name); const l = await Promise.all(p.map(async (x) => ({ name: x.name, data: new Uint8Array(await x.blob.arrayBuffer()) }))); descargar(new Blob([createZip(l)], { type: 'application/zip' }), `${codigo}.zip`); }
