import * as THREE from 'three';
import { CELDAS, TAMANO_ATLAS } from '../../compartido/rotulos.js';
const VINO = '#6d1636', OSCURO = '#2c0f1d', BLANCO = '#f3f1ed', AMARILLO = '#e5a823', LETRA = '"Archivo Variable", Arial, sans-serif', TITULO = '"Rokkitt Variable", Georgia, serif';
export async function esperarLetras() { try { await Promise.all([document.fonts.load(`800 60px ${LETRA}`, 'LA CUEVA'), document.fonts.load(`800 60px ${TITULO}`, 'Saprissa'), document.fonts.load(`600 60px ${LETRA}`, 'Portón')]); } catch { /* se dibuja con la letra del sistema */ } }
function texto(c, t, x, y, px, { peso = 800, letra = LETRA, color = BLANCO, ancho = null, alinear = 'center' } = {}) { c.font = `${peso} ${px}px ${letra}`; c.fillStyle = color; c.textAlign = alinear; c.textBaseline = 'middle'; if (ancho) { const w = c.measureText(t).width; if (w > ancho) c.font = `${peso} ${(px * ancho) / w}px ${letra}`; } c.fillText(t, x, y); }

/** Dibuja la señalización. Donde el estadio real tiene publicidad se usan textos del propio estadio, sin marcas comerciales. */
export function crearRotulos(anis) {
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = TAMANO_ATLAS; const c = lienzo.getContext('2d'); c.fillStyle = VINO; c.fillRect(0, 0, TAMANO_ATLAS, TAMANO_ATLAS);
  const en = (n, fondo, f) => { const k = CELDAS[n]; c.save(); c.beginPath(); c.rect(k.x - 2, k.y - 2, k.w + 4, k.h + 4); c.clip(); c.fillStyle = fondo; c.fillRect(k.x - 2, k.y - 2, k.w + 4, k.h + 4); c.translate(k.x, k.y); f(k.w, k.h, k); c.restore(); };
  for (let i = 0; i < 8; i++) en(`fachada${i}`, VINO, (w, h, k) => {
    if (k.letra) { texto(c, k.letra, w / 2, k.pie ? h * 0.42 : h * 0.54, k.pie ? h * 0.78 : h * 0.9); if (k.pie) { c.fillStyle = '#8d2350'; c.fillRect(0, h * 0.8, w, h * 0.2); texto(c, k.pie.toUpperCase(), w / 2, h * 0.905, 30, { peso: 800, ancho: w * 0.92 }); } }
    else { texto(c, 'Saprissa', w / 2, h * 0.4, 118, { letra: '"Segoe Script", "Brush Script MT", cursive', peso: 400 }); c.strokeStyle = BLANCO; c.lineWidth = 4; c.beginPath(); c.moveTo(w * 0.2, h * 0.62); c.quadraticCurveTo(w * 0.55, h * 0.56, w * 0.84, h * 0.6); c.stroke(); texto(c, 'S', w / 2, h * 0.82, 84, { letra: TITULO, peso: 900 }); } });
  en('toldo', '#eeece7', (w, h) => { for (let i = 0; i < 7; i++) texto(c, 'La Cueva', ((i + 0.5) * w) / 7, h * 0.55, h * 0.46, { color: VINO }); });
  en('fajaBlanca', '#efede8', (w, h) => { for (let i = 0; i < 12; i++) texto(c, 'SAPRISSA', ((i + 0.5) * w) / 12, h * 0.55, h * 0.7, { color: VINO }); });
  en('fajaNegra', '#15101a', (w, h) => { for (let i = 0; i < 7; i++) texto(c, 'Ricardo Saprissa Aymá', ((i + 0.5) * w) / 7, h * 0.54, h * 0.54, { peso: 600 }); });
  en('fajaSur', '#e9e7e2', (w, h) => { for (let i = 0; i < 8; i++) texto(c, i % 2 ? 'Tibás' : 'Saprissa', ((i + 0.5) * w) / 8, h * 0.55, h * 0.5, { color: VINO }); });
  en('fondo', OSCURO, (w, h) => { texto(c, 'ESTADIO RICARDO SAPRISSA AYMÁ', w / 2, h * 0.54, h * 0.62, { ancho: w * 0.92 }); });
  en('marcador', '#0d0a10', (w, h) => { c.fillStyle = '#1d1622'; c.fillRect(w * 0.03, h * 0.08, w * 0.455, h * 0.84); c.fillRect(w * 0.515, h * 0.08, w * 0.455, h * 0.84); texto(c, '00:00', w * 0.257, h * 0.52, h * 0.5, { color: AMARILLO, peso: 700 }); texto(c, '0  0', w * 0.742, h * 0.52, h * 0.56, { color: '#f4ede2', peso: 700 }); });
  en('tunel', '#1f6b43', (w, h) => texto(c, 'Salida al terreno', w / 2, h * 0.54, h * 0.46, { ancho: w * 0.88 })); en('salida', '#1d7a45', (w, h) => texto(c, 'SALIDA', w / 2, h * 0.55, h * 0.66)); en('porton3', VINO, (w, h) => texto(c, 'Portón 3  Sol Sur', w / 2, h * 0.54, h * 0.5, { ancho: w * 0.9 })); en('porton4', VINO, (w, h) => texto(c, 'Portón 4  Platea Oeste', w / 2, h * 0.54, h * 0.5, { ancho: w * 0.9 }));
  en('vallaA', VINO, (w, h) => { texto(c, 'La Cueva', w / 2, h * 0.42, h * 0.5, { letra: TITULO }); texto(c, 'Tibás, Costa Rica', w / 2, h * 0.78, h * 0.15, { peso: 500 }); }); en('vallaB', '#e9e7e2', (w, h) => texto(c, 'Saprissa', w / 2, h * 0.53, h * 0.5, { letra: TITULO, color: VINO }));
  en('vallaC', '#8d2350', (w, h) => texto(c, 'La casa morada', w / 2, h * 0.54, h * 0.48, { letra: TITULO, ancho: w * 0.88 })); en('vallaD', '#d8d6d3', (w, h) => texto(c, 'Desde 1972', w / 2, h * 0.54, h * 0.48, { letra: TITULO, color: VINO }));
  en('lonaAlta', '#efede9', (w, h) => { texto(c, 'S', w / 2, h * 0.42, h * 0.74, { letra: TITULO, peso: 900, color: VINO }); texto(c, 'SAPRISSA', w / 2, h * 0.84, h * 0.13, { color: VINO, ancho: w * 0.84 }); });
  en('norteA', VINO, (w, h) => texto(c, 'Sol Norte', w / 2, h * 0.54, h * 0.52, { letra: TITULO })); en('norteB', '#e9e7e2', (w, h) => texto(c, 'La Cueva', w / 2, h * 0.54, h * 0.52, { letra: TITULO, color: VINO })); en('norteC', OSCURO, (w, h) => texto(c, 'Tibás', w / 2, h * 0.54, h * 0.52, { letra: TITULO })); en('norteD', '#8d2350', (w, h) => texto(c, 'Saprissa', w / 2, h * 0.54, h * 0.52, { letra: TITULO }));
  const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anis; return t;
}
/** Pantalla gigante del norte: cambia con el partido elegido. */
export function crearPantalla() {
  const l = document.createElement('canvas'); l.width = 768; l.height = 388; const c = l.getContext('2d'), t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, dibujar(p) { const g = c.createLinearGradient(0, 0, 768, 388); g.addColorStop(0, '#4b0c2a'); g.addColorStop(1, '#8a1d4b'); c.fillStyle = g; c.fillRect(0, 0, 768, 388); if (p) { texto(c, 'Saprissa', 384, 92, 104, { letra: TITULO, ancho: 700 }); texto(c, 'vs', 384, 172, 44, { peso: 500, color: AMARILLO }); texto(c, p.rival, 384, 252, 104, { letra: TITULO, ancho: 700 }); texto(c, p.cuando, 384, 340, 38, { peso: 600, ancho: 700 }); } else texto(c, 'La Cueva', 384, 200, 170, { letra: TITULO, ancho: 700 }); t.needsUpdate = true; } };
}
export function crearLed() {
  const l = document.createElement('canvas'); l.width = 2048; l.height = 80; const c = l.getContext('2d'); c.fillStyle = '#5a0f2e'; c.fillRect(0, 0, 2048, 80); ['Deportivo Saprissa', 'La Cueva', 'Ricardo Saprissa Aymá'].forEach((t, i) => { const x = (i * 2048) / 3; c.fillStyle = ['#5a0f2e', '#f1efea', '#1b0f18'][i]; c.fillRect(x, 0, 2048 / 3 + 1, 80); texto(c, t, x + 2048 / 6, 43, 52, { color: i === 1 ? VINO : BLANCO, ancho: 600 }); });
  const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
