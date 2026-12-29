import * as THREE from 'three';
/** Dos momentos del día, según la hora del partido. */
export const MOMENTOS = {
  tarde: { sol: new THREE.Vector3(-0.74, 0.5, 0.42), colorSol: '#ffe7c9', fuerzaSol: 3.5, cenit: '#2f6ea8', medio: '#8fb9d6', horizonte: '#e9dcc6', suelo: '#8a7f6e', niebla: '#bccad2', densidad: 0.0005, ambiente: 0.72, exposicion: 0.86, nubes: 0.75, noche: 0 },
  noche: { sol: new THREE.Vector3(0.45, 0.72, -0.5), colorSol: '#9db4e6', fuerzaSol: 0.34, cenit: '#070613', medio: '#141029', horizonte: '#2f2036', suelo: '#120d18', niebla: '#1c1529', densidad: 0.0011, ambiente: 0.75, exposicion: 1.0, nubes: 0.4, noche: 1 },
};
export function crearCielo(ruido) {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: true, uniforms: { uRuido: { value: ruido }, uSol: { value: new THREE.Vector3() }, uColorSol: { value: new THREE.Color() }, uCenit: { value: new THREE.Color() }, uMedio: { value: new THREE.Color() }, uHorizonte: { value: new THREE.Color() }, uSuelo: { value: new THREE.Color() }, uNubes: { value: 0 }, uNoche: { value: 0 }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uRuido; uniform vec3 uSol,uColorSol,uCenit,uMedio,uHorizonte,uSuelo; uniform float uNubes,uNoche,uT;
      void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(uHorizonte, uMedio, smoothstep(-.02,.22,y)); c = mix(c, uCenit, smoothstep(.14,.85,y)); float s = max(dot(d, normalize(uSol)),0.);
        c += uColorSol*(pow(s,6.)*.16 + pow(s,60.)*.3)*(1.-uNoche*.8); c += uColorSol*smoothstep(.9994,.9998,s)*9.*(1.-uNoche);
        if(y>.015){ vec2 u = d.xz/(y+.16)*.085 + uT*.0011; float n = texture2D(uRuido,u).r*.62 + texture2D(uRuido,u*2.7+.31).r*.26 + texture2D(uRuido,u*7.3+.7).r*.12; float k = smoothstep(.5,.74,n)*smoothstep(.015,.2,y)*uNubes; vec3 luz = mix(uHorizonte*1.08, vec3(1.02,.99,.95), .55)*(1.-uNoche) + uHorizonte*.55*uNoche; vec3 som = mix(uMedio,uHorizonte,.45)*.86; c = mix(c, mix(som, luz, smoothstep(.5,.95,1.-n*.75+pow(s,3.)*.35)), k*.88);
          if(uNoche>.5){ float e = texture2D(uRuido, d.xz/(y+.35)*1.9).b; c += vec3(.75,.8,1.)*smoothstep(.988,1.,e)*smoothstep(.12,.5,y)*(1.-k)*.7; } }
        c = mix(c, uSuelo, smoothstep(0.,-.06,y)); gl_FragColor = vec4(c,1.); #include <tonemapping_fragment>
        #include <colorspace_fragment> }` });
  mat.fragmentShader = mat.fragmentShader.replace('gl_FragColor = vec4(c,1.); #include', 'gl_FragColor = vec4(c,1.);\n #include');
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat); m.scale.setScalar(2600); m.frustumCulled = false; m.renderOrder = -10; m.name = 'cielo';
  return { malla: m, poner(o) { const u = mat.uniforms; u.uSol.value.copy(o.sol); for (const [k, v] of [['uColorSol', o.colorSol], ['uCenit', o.cenit], ['uMedio', o.medio], ['uHorizonte', o.horizonte], ['uSuelo', o.suelo]]) u[k].value.set(v); u.uNubes.value = o.nubes; u.uNoche.value = o.noche; }, tiempo(t) { mat.uniforms.uT.value = t; } };
}
