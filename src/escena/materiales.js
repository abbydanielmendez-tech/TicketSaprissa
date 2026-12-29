import * as THREE from 'three';
import { BLOQUES } from '../../compartido/estadio.js';

/** Un texel por bloque: color (rgb) y fuerza (a) del resalte. Lo leen la arquitectura y las butacas, sin mallas extra. */
export function crearTintes() {
  const n = BLOQUES.length, datos = new Float32Array(n * 4), meta = new Float32Array(n * 4);
  const tex = new THREE.DataTexture(datos, n, 1, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  return { tex, poner(i, color, fuerza) { meta.set([color.r, color.g, color.b, fuerza], i * 4); }, apagar() { for (let i = 0; i < n; i++) meta[i * 4 + 3] = 0; },
    avanzar(dt) { let cambio = false; const k = 1 - Math.exp(-dt * 9); for (let i = 0; i < n; i++) { const a = datos[i * 4 + 3], b = meta[i * 4 + 3]; if (Math.abs(a - b) > 0.002) { datos[i * 4 + 3] = a + (b - a) * k; cambio = true; } else datos[i * 4 + 3] = b; for (let c = 0; c < 3; c++) { const o = i * 4 + c; if (b > 0 && Math.abs(datos[o] - meta[o]) > 0.002) { datos[o] += (meta[o] - datos[o]) * (a < 0.03 ? 1 : k); cambio = true; } } } if (cambio) tex.needsUpdate = true; return cambio; } };
}

const VERT_TINTE = `uniform sampler2D uTintes; varying vec4 vTinte;`;
const FRAG_TINTE = `varying vec4 vTinte;`;
/** Vértices con color en raíz cuadrada y oclusión horneada en el alfa. */
export function conOclusion(mat, tintes, { bloque = null, extra = null } = {}) {
  mat.vertexColors = true;
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTintes = { value: tintes?.tex ?? null };
    if (bloque) {
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_TINTE}\nattribute ${bloque.tipo} ${bloque.nombre};`).replace('#include <begin_vertex>', `#include <begin_vertex>\n float nb = ${bloque.lee}; vTinte = nb > 250. ? vec4(0.) : texelFetch(uTintes, ivec2(int(nb + .5), 0), 0);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG_TINTE}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += vTinte.rgb * vTinte.a * .22;`);
    }
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `diffuseColor.rgb *= vColor.rgb * vColor.rgb;${bloque ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vTinte.rgb, vTinte.a * .82);' : ''}`)
      .replace('#include <aomap_fragment>', `float oc = vColor.a; reflectedLight.indirectDiffuse *= oc; reflectedLight.indirectSpecular *= oc; reflectedLight.directDiffuse *= mix(1., oc, .3);`);
    extra?.(s); mat.userData.shader = s;
  };
  mat.customProgramCacheKey = () => `oc-${bloque?.nombre ?? ''}-${extra ? extra.name : ''}`; return mat;
}

/** Ruido repetible en una textura pequeña; lo usan césped, suelo, hormigón y nubes. */
export function texturaRuido(t = 256) {
  const d = new Uint8Array(t * t * 4); let s = 11; const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const capa = (n) => { const g = Float32Array.from({ length: n * n }, azar); return (x, y) => { const X = (x / t) * n, Y = (y / t) * n, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => g[(b % n) * n + (a % n)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; };
  const a = [4, 8, 16, 32, 64].map(capa), b = capa(128);
  for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { const o = (y * t + x) * 4; let f = 0, k = 0.5; for (const c of a) { f += c(x, y) * k; k /= 2; } d[o] = f * 263; d[o + 1] = b(x, y) * 255; d[o + 2] = azar() * 255; d[o + 3] = a[2](x, y) * 255; }
  const tex = new THREE.DataTexture(d, t, t, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true; return tex;
}
