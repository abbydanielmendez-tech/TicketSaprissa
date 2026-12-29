import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

/** Escribe una malla por material. La oclusión viaja en el alfa del color y el bloque en _BLOQUE. */
function documento(m) {
  const doc = new Document(), buf = doc.createBuffer(), esc = doc.createScene('Estadio');
  for (const [nombre, g] of Object.entries(m.capas)) {
    const n = g.pos.length / 3, col = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) col[i * 4 + k] = Math.round(Math.min(1, Math.sqrt(g.col[i * 3 + k])) * 255); col[i * 4 + 3] = g.ao ? Math.round(Math.min(1, g.ao[i]) * 255) : 255; }
    const ac = (tipo, arr, norm = false) => doc.createAccessor().setType(tipo).setArray(arr).setNormalized(norm).setBuffer(buf);
    const prim = doc.createPrimitive().setMaterial(doc.createMaterial(nombre).setRoughnessFactor(0.85).setMetallicFactor(0).setDoubleSided(nombre === 'red'))
      .setAttribute('POSITION', ac('VEC3', new Float32Array(g.pos))).setAttribute('NORMAL', ac('VEC3', new Float32Array(g.nor))).setAttribute('COLOR_0', ac('VEC4', col, true)).setIndices(ac('SCALAR', new Uint32Array(g.idx)));
    if (['rotulo', 'techo', 'red', 'led', 'pantalla'].includes(nombre)) prim.setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(g.uv)));
    if (g.blo.some((b) => b !== 255)) { const b4 = new Uint8Array(n * 4); for (let i = 0; i < n; i++) b4[i * 4] = g.blo[i]; prim.setAttribute('_BLOQUE', ac('VEC4', b4)); }
    esc.addChild(doc.createNode(nombre).setMesh(doc.createMesh(nombre).addPrimitive(prim)));
  }
  return doc;
}
export async function exportar(m, web, blender, rapido) {
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  const doc = documento(m); if (blender && !rapido) await io.write(blender, doc);
  await doc.transform(weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 14, pattern: /^(POSITION|NORMAL|TEXCOORD)/, quantizationVolume: 'mesh' }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER }); await io.write(web, doc);
}
