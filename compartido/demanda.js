/** Venta simulada y repetible: con el mismo partido siempre salen ocupados los mismos lugares. */
import { BLOQUES, lugaresDe, claveLugar } from './estadio.js';
const PESO = { 'sol-sur': 1.06, 'sol-norte': 0.98, 'sombra-regular': 0.9, 'sombra-preferencial': 1.05, 'platea-regular': 0.92, 'platea-preferencial': 1.05, palcos: 0.86, 'club-morado': 1.12 };
const semilla = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const generador = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Localidades que se muestran agotadas en la demostración, para poder ver ese estado. */
const AGOTADAS = { 'final-apertura-2026': ['club-morado', 'sol-sur'], 'alajuelense-28-feb': ['club-morado'] };

export const LUGARES = Object.fromEntries(BLOQUES.map((b) => [b.id, lugaresDe(b).map((l) => ({ ...l, clave: claveLugar(b, l) }))]));

export function vendidosDemo(partido) {
  const vendidos = new Set();
  for (const b of BLOQUES) {
    const lugares = LUGARES[b.id]; if (AGOTADAS[partido.id]?.includes(b.localidad)) { for (const l of lugares) vendidos.add(l.clave); continue; }
    const azar = generador(semilla(partido.id + b.id)); const meta = Math.min(0.985, partido.demanda * PESO[b.localidad] * (0.86 + azar() * 0.28)); let i = 0;
    // Grupos de 1 a 5 personas separados por huecos: así quedan asientos juntos para vender
    while (i < lugares.length) { const grupo = 1 + Math.floor(azar() * 5); const lleno = azar() < meta; for (let k = 0; k < grupo && i < lugares.length; k++, i++) if (lleno) vendidos.add(lugares[i].clave); }
  }
  return vendidos;
}
