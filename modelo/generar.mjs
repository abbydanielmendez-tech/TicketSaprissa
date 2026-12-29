/**
 * Genera el modelo 3D del estadio.
 *   node modelo/generar.mjs            modelo completo con oclusión ambiental horneada
 *   node modelo/generar.mjs --rapido   menos rayos, para revisar formas
 * Salidas: public/modelo/estadio.glb (comprimido para la web), modelo/salida/estadio-blender.glb (sin comprimir)
 *          public/modelo/luces.json y public/modelo/asientos-ao.bin
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const RAPIDO = process.argv.includes('--rapido');
const RAYOS = RAPIDO ? 20 : 72, ALCANCE = 22;

if (!isMainThread) { // ---- hilo: calcula la oclusión de un tramo de puntos ----
  const { pos, idx, puntos, normales, desde, hasta, rayos } = workerData;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  const bvh = new MeshBVH(geo, { maxLeafTris: 8 }), rayo = new THREE.Ray(), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
  const P = new Float32Array(puntos), N = new Float32Array(normales), salida = new Float32Array(hasta - desde); const oro = Math.PI * (3 - Math.sqrt(5));
  for (let i = desde; i < hasta; i++) {
    n.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); t.set(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize(); b.crossVectors(n, t);
    let luz = 0; const giro = ((i * 0.618034) % 1) * Math.PI * 2;
    for (let k = 0; k < rayos; k++) {
      const r2 = (k + 0.5) / rayos, r = Math.sqrt(r2), w = k * oro + giro, z = Math.sqrt(1 - r2);
      rayo.direction.set(0, 0, 0).addScaledVector(t, Math.cos(w) * r).addScaledVector(b, Math.sin(w) * r).addScaledVector(n, z);
      rayo.origin.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).addScaledVector(n, 0.03).addScaledVector(rayo.direction, 0.02);
      const g = bvh.raycastFirst(rayo, THREE.DoubleSide, 0, ALCANCE); luz += g ? Math.min(1, (g.distance / ALCANCE) ** 1.1) * 0.75 : 1;
    }
    salida[i - desde] = luz / rayos;
  }
  parentPort.postMessage(salida, [salida.buffer]);
} else {
  const { Malla } = await import('./malla.mjs'); const { construirEstadio, FOCOS } = await import('./estadio.mjs'); const { construirEntorno } = await import('./entorno.mjs');
  const { BLOQUES, lugaresDe } = await import('../compartido/estadio.js'); const { exportar } = await import('./exportar.mjs');
  const inicio = Date.now(); const seg = () => ((Date.now() - inicio) / 1000).toFixed(1) + ' s';
  const m = new Malla(); construirEstadio(m); const ent = new Malla(); construirEntorno(ent);
  const cuenta = (x) => Object.fromEntries(Object.entries(x.capas).map(([k, g]) => [k, `${g.pos.length / 3} v / ${g.idx.length / 3} t`])); console.log('estadio', cuenta(m)); console.log('entorno', cuenta(ent));

  // Ocluyentes: toda la arquitectura opaca más el suelo
  const pos = [-400, 0, -400, 400, 0, -400, 400, 0, 400, -400, 0, 400], idx = [0, 1, 2, 0, 2, 3];
  for (const [k, g] of Object.entries(m.capas)) { if (['red', 'luz', 'vidrio'].includes(k)) continue; const b = pos.length / 3; for (const v of g.pos) pos.push(v); for (const v of g.idx) idx.push(v + b); }
  const puntos = [], normales = [];
  for (const g of Object.values(m.capas)) { for (const v of g.pos) puntos.push(v); for (const v of g.nor) normales.push(v); }
  const nVert = puntos.length / 3;
  for (const b of BLOQUES) { if (b.tipo === 'banca') continue; for (const l of lugaresDe(b)) { puntos.push(l.pos[0], l.pos[1] + 0.55, l.pos[2]); normales.push(0, 1, 0); } }
  const total = puntos.length / 3; const comparte = (a, T) => { const s = new SharedArrayBuffer(a.length * 4); new T(s).set(a); return s; };
  const datos = { pos: comparte(pos, Float32Array), idx: comparte(idx, Uint32Array), puntos: comparte(puntos, Float32Array), normales: comparte(normales, Float32Array), rayos: RAYOS };
  const hilos = Math.max(2, Math.min(10, availableParallelism() - 4)), trozo = 4096, ao = new Float32Array(total); let sig = 0;
  // Reparto por franjas grandes: cada hilo arma su propio árbol una sola vez
  await Promise.all(Array.from({ length: hilos }, (_, h) => new Promise((ok, mal) => { const desde = Math.floor((total * h) / hilos), hasta = Math.floor((total * (h + 1)) / hilos); const w = new Worker(new URL(import.meta.url), { workerData: { ...datos, desde, hasta } }); w.on('message', (r) => { ao.set(r, desde); ok(); }); w.on('error', mal); })));
  console.log(`oclusión: ${total} puntos, ${RAYOS} rayos, ${hilos} hilos,`, seg());
  let o = 0; for (const g of Object.values(m.capas)) { g.ao = ao.subarray(o, o + g.pos.length / 3); o += g.pos.length / 3; }
  mkdirSync('public/modelo', { recursive: true }); mkdirSync('modelo/salida', { recursive: true });
  writeFileSync('public/modelo/asientos-ao.bin', Uint8Array.from(ao.subarray(nVert), (v) => Math.round(Math.min(1, v) * 255)));
  writeFileSync('public/modelo/luces.json', JSON.stringify(FOCOS.map((f) => ({ lado: f.lado, p: f.p.map((v) => +v.toFixed(2)) }))));
  await exportar(m, 'public/modelo/estadio.glb', 'modelo/salida/estadio-blender.glb', RAPIDO); await exportar(ent, 'public/modelo/entorno.glb', null, RAPIDO);
  for (const f of ['estadio.glb', 'entorno.glb', 'asientos-ao.bin', 'luces.json']) console.log(f, (statSync(`public/modelo/${f}`).size / 1024).toFixed(0) + ' KB'); console.log('listo en', seg());
}
