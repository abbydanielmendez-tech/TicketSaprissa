import * as THREE from 'three';
import { BLOQUE, LADOS } from '../../compartido/estadio.js';
const v = (x, y, z) => new THREE.Vector3(x, y, z);
export const VISTAS = {
  general: { nombre: 'General', pos: v(66, 86, 142), mira: v(2, 2, 4) },
  oeste: { nombre: 'Oeste', pos: v(38, 36, 14), mira: v(-52, 9, 0) },
  este: { nombre: 'Este', pos: v(-38, 34, -12), mira: v(54, 10, 0) },
  sur: { nombre: 'Sur', pos: v(-8, 34, 0), mira: v(-1, 2, 68) },
  norte: { nombre: 'Norte', pos: v(-4, 30, -2), mira: v(-5, 2, -68) },
  planta: { nombre: 'Desde arriba', pos: v(0, 222, 0.5), mira: v(0, 0, 0) },
  fachada: { nombre: 'Fachada', pos: v(31, 11, 121), mira: v(-3, 8.5, 72), ajusta: false },
};
/** Nombres que flotan sobre cada grada en la vista general. */
export const MARCAS = [['oeste', 'Sombra Oeste', [-55, 14.6, 40]], ['oeste', 'Platea Oeste', [-44, 6.2, 30]], ['oeste', 'Palcos Oeste', [-51, 9.4, -30]], ['este', 'Platea Este', [44, 6.2, 34]], ['este', 'Sombra Este', [56, 19, 30]], ['sur', 'Sol Sur', [-14, 7.6, 69]], ['norte', 'Sol Norte', [-4, 8, -68]]];
/** Borde delantero de cada techo: distancia al centro de la cancha y altura, en metros. */
const ALERO = { OA: [46.6, 29.8], EA: [43, 31] };
/** Encuadre de un bloque: desde la cancha, elevado y un poco de lado. */
export function vistaBloque(id) {
  const b = BLOQUE[id], { mundo } = LADOS[b.lado], c = (b.u0 + b.u1) / 2, d = b.d0 + (b.filas * b.paso) / 2, y = b.y0 + (b.filas * b.alza) / 2; const aleja = b.tipo === 'banca' ? 30 : b.tipo === 'palco' ? 22 : 20;
  const lejos = aleja + b.filas * 0.25, alero = ALERO[id.split('-')[0]]; let sube = b.tipo === 'palco' ? 1.5 : 11 + b.filas * 0.2;
  if (alero) sube = Math.min(sube, ((alero[1] - 2.5 - y) / (d - alero[0])) * lejos); // la mirada pasa por debajo del techo
  return { pos: v(...mundo(c * 0.86, d - lejos, y + sube)), mira: v(...mundo(c, d, y)) };
}
/** Ojos de una persona sentada en ese lugar, mirando al centro del campo. */
export function vistaLugar(bloqueId, l) {
  const b = BLOQUE[bloqueId], { mundo } = LADOS[b.lado], banca = b.tipo === 'banca'; const ojo = v(...mundo(l.u, l.d - 0.12, l.y + (banca ? 1.24 : 1.2))); const mira = v(ojo.x * 0.12, 0.4, ojo.z * 0.42); return { pos: ojo, mira };
}
/** Recorrido de portada, con la misma coreografía del video de referencia: aérea, grada, césped, palco y de vuelta al aire. */
export const RECORRIDO = [
  [v(112, 92, 168), v(0, 0, 0), 0], [v(60, 58, 92), v(-12, 4, 6), 7], [v(4, 31, 48), v(-46, 9, 14), 13], [v(-31, 11.5, 30), v(-50, 7, 4), 18], [v(-39.6, 5.3, 14), v(-44, 3.6, -26), 22.5], [v(-36, 2.4, -14), v(6, 4.2, -46), 27.5], [v(-6, 1.9, -24), v(44, 9, 16), 33], [v(22, 6.5, 4), v(56, 13, 4), 38], [v(49.4, 9.95, 12), v(-8, 3.5, -10), 44], [v(33, 24, 24), v(-26, 4, -4), 50], [v(22, 52, 92), v(-4, 4, 4), 57], [v(112, 92, 168), v(0, 0, 0), 66],
];
