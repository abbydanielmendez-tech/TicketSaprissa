import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BLOQUES, LADOS, esLetra } from '../../compartido/estadio.js';
import { LUGARES } from '../../compartido/demanda.js';

const COLOR = { OB: '#6a5f73', OA: '#8d8a9b', EB: '#553a4c', EM: '#a9a6b1', EA: '#9d99a6', PO1: '#4a1d30', PO2: '#4a1d30', PE1: '#46202f', PE2: '#46202f' };
/** Butaca de concha: asiento, respaldo curvo y soporte. Mira hacia +Z local. */
function butacaDetallada() {
  const perfil = [[0.235, 0.36], [0.225, 0.425], [0.16, 0.432], [0.02, 0.412], [-0.12, 0.415], [-0.185, 0.45], [-0.215, 0.56], [-0.235, 0.7], [-0.25, 0.79], [-0.275, 0.8]]; const w = 0.215, pos = [], idx = [];
  const cur = (i) => [0.94, 1, 1, 1, 1, 1, 1, 0.97, 0.86, 0.84][i] * w; const fila = (off, inv) => { const b = pos.length / 3; perfil.forEach(([z, y], i) => { const lado = i > 4 ? 0.03 : 0.012; for (const x of [-1, -0.55, 0.55, 1]) pos.push(x * cur(i), y - off + (Math.abs(x) === 1 && i > 0 && i < 6 ? lado : 0), z - (i > 5 ? off : 0) + (Math.abs(x) === 1 && i > 5 ? 0.035 : 0)); }); for (let i = 0; i < perfil.length - 1; i++) for (let k = 0; k < 3; k++) { const a = b + i * 4 + k; if (inv) idx.push(a, a + 1, a + 5, a, a + 5, a + 4); else idx.push(a, a + 5, a + 1, a, a + 4, a + 5); } };
  fila(0, false); fila(0.022, true); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const pie = new THREE.BoxGeometry(0.09, 0.4, 0.13).translate(0, 0.2, -0.05); pie.deleteAttribute('uv'); const r = mergeGeometries([g.toNonIndexed(), pie.toNonIndexed()]); return r;
}
function butacaSimple() {
  const pos = [], nor = []; const q = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); nor.push(...n); } }; const w = 0.21;
  q([-w, 0.42, 0.23], [w, 0.42, 0.23], [w, 0.42, -0.18], [-w, 0.42, -0.18], [0, 1, 0]); q([-w, 0.42, -0.18], [w, 0.42, -0.18], [w, 0.8, -0.25], [-w, 0.8, -0.25], [0, 0.2, 0.98]); q([-w, 0.28, 0.23], [w, 0.28, 0.23], [w, 0.42, 0.23], [-w, 0.42, 0.23], [0, 0, 1]); q([w, 0.05, -0.2], [-w, 0.05, -0.2], [-w * 0.9, 0.8, -0.25], [w * 0.9, 0.8, -0.25], [0, 0, -1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}

export function crearButacas(ao, tintes) {
  const grupo = new THREE.Group(); grupo.name = 'butacas'; const cerca = butacaDetallada(), lejos = butacaSimple();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => { s.uniforms.uTintes = { value: tintes.tex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTintes; attribute vec2 aDato; varying vec4 vTinte; varying float vOc; varying float vMarca;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTinte = texelFetch(uTintes, ivec2(int(aDato.x+.5),0),0); vMarca = step(1.5, aDato.y); vOc = aDato.y - vMarca*2.; vOc *= .62 + .38*smoothstep(.2,.8,position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vTinte; varying float vOc; varying float vMarca;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vTinte.rgb, vTinte.a*.86*(1.-vMarca));')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vOc; reflectedLight.indirectSpecular *= vOc; reflectedLight.directDiffuse *= mix(1., vOc, .3);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vTinte.rgb*vTinte.a*.2*(1.-vMarca) + diffuseColor.rgb*vMarca*.45;'); };
  const bloques = {}; let o = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), U = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3(); const giro = { O: Math.PI / 2, E: -Math.PI / 2, S: Math.PI, N: 0 };
  for (const b of BLOQUES) {
    if (b.tipo === 'banca') continue; const L = LUGARES[b.id], n = L.length, matrices = new Float32Array(n * 16), colores = new Float32Array(n * 3), dato = new Float32Array(n * 2), caja = new THREE.Box3();
    L.forEach((l, i) => { const h = Math.sin(o * 12.9898) * 43758.5453, r = h - Math.floor(h); M.compose(V.set(...l.pos), Q.setFromEuler(E.set(0, giro[b.lado] + (r - 0.5) * 0.03, 0)), U); M.toArray(matrices, i * 16); caja.expandByPoint(V);
      const blanca = esLetra(b, l); C.set(blanca ? '#f1efec' : COLOR[b.grada]); C.multiplyScalar(blanca ? 0.94 + r * 0.06 : 0.84 + r * 0.3); C.toArray(colores, i * 3); dato[i * 2] = b.numero; dato[i * 2 + 1] = ao[o] / 255; o++; });
    const ma = new THREE.InstancedBufferAttribute(matrices, 16), co = new THREE.InstancedBufferAttribute(colores, 3), da = new THREE.InstancedBufferAttribute(dato, 2);
    const hacer = (geo, sombra) => { const g = geo.clone(); g.setAttribute('aDato', da); const m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix = ma; m.instanceColor = co; m.receiveShadow = true; m.castShadow = sombra; m.boundingSphere = caja.getBoundingSphere(new THREE.Sphere()); m.boundingSphere.radius += 1; m.name = `butacas-${b.id}`; m.matrixAutoUpdate = false; grupo.add(m); return m; };
    bloques[b.id] = { lejos: hacer(lejos, true), cerca: hacer(cerca, false), base: colores.slice(), datoBase: dato.slice(), co, da, caja, centro: caja.getCenter(new THREE.Vector3()) }; bloques[b.id].cerca.visible = false;
  }
  return { grupo, bloques,
    /** Cambia de nivel de detalle según la distancia real a la caja del bloque. */
    detalle(camara, distancia) { for (const b of Object.values(bloques)) { const c = b.caja.distanceToPoint(camara) < distancia; b.cerca.visible = c; b.lejos.visible = !c; } },
    /** ocupados: Set de claves; mios: Set de claves apartadas por la persona. */
    pintar(id, ocupados, mios) { const b = bloques[id]; if (!b) return; b.co.array.set(b.base); b.da.array.set(b.datoBase); if (ocupados || mios) LUGARES[id].forEach((l, i) => { if (mios?.has(l.clave)) { new THREE.Color('#f5b521').toArray(b.co.array, i * 3); b.da.array[i * 2 + 1] = b.datoBase[i * 2 + 1] + 2; } else if (ocupados?.has(l.clave)) { new THREE.Color('#241a22').toArray(b.co.array, i * 3); } else { new THREE.Color('#ece7ee').toArray(b.co.array, i * 3); } }); b.co.needsUpdate = b.da.needsUpdate = true; } };
}
