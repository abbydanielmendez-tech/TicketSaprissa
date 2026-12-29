import * as THREE from 'three';
/** Césped híbrido con franjas de corte y líneas reglamentarias calculadas en el shader: nítidas a cualquier distancia. */
export function crearCesped(ruido) {
  const geo = new THREE.PlaneGeometry(79, 119.4, 1, 1).rotateX(-Math.PI / 2), mat = new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uRuido = { value: ruido };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP; uniform sampler2D uRuido;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 q = abs(p - (a+b)*.5) - abs(b-a)*.5; return max(q.x, q.y); }
      float marco(vec2 p, vec2 c, vec2 h){ vec2 q = abs(p-c)-h; return abs(max(q.x,q.y)); }
      float lineas(vec2 p){
        vec2 a = vec2(abs(p.x), abs(p.y)); float d = marco(p, vec2(0.), vec2(34.,52.5));
        d = min(d, max(abs(p.y), a.x-34.)); d = min(d, abs(length(p)-9.15)); d = min(d, max(0., length(p)-.13)+.0);
        vec2 q = vec2(a.x, 52.5-a.y); d = min(d, (q.y > -.06) ? max(abs(max(q.x-20.16, q.y-16.5)), -1.) : 9.); d = min(d, (q.y > -.06) ? abs(max(q.x-9.16, q.y-5.5)) : 9.);
        d = min(d, max(0., length(q-vec2(0.,11.))-.13)); d = min(d, q.y > 16.5 ? abs(length(q-vec2(0.,11.))-9.15) : 9.); d = min(d, (q.y > 0. && a.x < 34.) ? abs(length(vec2(34.-a.x, q.y))-1.) : 9.); return d; }`)
      .replace('#include <color_fragment>', `
        vec2 p = vec2(vP.x, vP.z); float af = max(fwidth(p.x), fwidth(p.y)); vec4 r1 = texture2D(uRuido, p*.021), r2 = texture2D(uRuido, p*.11), r3 = texture2D(uRuido, p*.9), r4 = texture2D(uRuido, p*3.7);
        float franja = smoothstep(-.12,.12, sin(p.y*3.14159/5.25)), cruz = smoothstep(-.1,.1, sin((p.x+2.8)*3.14159/5.67)); float dentro = step(abs(p.x), 36.6)*step(abs(p.y), 55.6);
        float cerca = 1. - smoothstep(.004,.05, af);
        vec3 v = mix(vec3(.064,.15,.02), vec3(.112,.225,.032), franja*.72 + cruz*.28); v = mix(vec3(.058,.15,.034), v, dentro);
        v *= .78 + .44*r1.r; v *= .88 + .24*r2.r; v *= mix(1., .55 + .9*r3.b, .35 + .35*cerca); v *= mix(1., .62 + .76*r4.b, cerca*.8);
        float gasto = smoothstep(.62,.95, r1.a) * exp(-pow(abs(abs(p.y)-49.)/6.,2.)) * exp(-pow(p.x/7.,2.)); v = mix(v, vec3(.17,.15,.06), gasto*.55);
        float l = 1. - smoothstep(.06-af*.5, .06+af*.9, lineas(p)); l *= min(1., .12/max(af,.001)*.9 + .25); v = mix(v, vec3(.80,.83,.78)*(.86+.2*r3.g), clamp(l,0.,1.)*.94);
        diffuseColor.rgb = v;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n { vec2 q = vP.xz*2.3; float h = texture2D(uRuido, q).g; vec2 g = vec2(texture2D(uRuido, q+vec2(.004,0.)).g-h, texture2D(uRuido, q+vec2(0.,.004)).g-h); normal = normalize(normal + (viewMatrix*vec4(g.x,0.,g.y,0.)).xyz * 1.4 * (1.-smoothstep(.01,.12, fwidth(vP.x)+fwidth(vP.z)))); }`);
  };
  const m = new THREE.Mesh(geo, mat); m.position.y = 0.035; m.receiveShadow = true; m.name = 'cesped'; return m;
}
