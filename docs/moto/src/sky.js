// Небе: атмосферен преход, слънце, облаци (fBm) или звезди. Изпича се веднъж в кубична текстура.
import * as THREE from 'three';

export const MOODS = {
  cherno: { sun: [0.45, 0.62, -0.5], zen: '#2063b4', hor: '#b5d3ea', gnd: '#8b8f88', sunC: '#fff1d8', sunI: 4.6, env: 0.85, cloud: 0.5, cloudC: '#ffffff', fog: '#b4cfe2', fogD: 0.00042, exp: 0.86, stars: 0, glow: '#ffe9c4', sat: 1.08 },
  rila:   { sun: [-0.78, 0.235, 0.42], zen: '#335a97', hor: '#f3b982', gnd: '#6b5b4a', sunC: '#ffc286', sunI: 4.9, env: 0.8, cloud: 0.56, cloudC: '#ffd3ad', fog: '#cfa68c', fogD: 0.00036, exp: 0.92, stars: 0, glow: '#ff9a4a', sat: 1.1 },
  desert: { sun: [0.3, 0.85, 0.28], zen: '#040813', hor: '#16243c', gnd: '#0b0c10', sunC: '#e6eeff', sunI: 3.5, env: 1.15, cloud: 0.0, cloudC: '#20304a', fog: '#111b2c', fogD: 0.0011, exp: 1.0, stars: 1, glow: '#2b3f66', sat: 1.05, night: true },
};

export function makeSky(renderer, id, mood) {
  const M = { ...MOODS[id], ...mood }, sun = new THREE.Vector3(...M.sun).normalize(), C = c => ({ value: new THREE.Color(c) });
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { sun: { value: sun }, zen: C(M.zen), hor: C(M.hor), gnd: C(M.gnd), sunC: C(M.sunC), glow: C(M.glow), cloudC: C(M.cloudC), cloud: { value: M.cloud }, stars: { value: M.stars }, disc: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `
      varying vec3 vD; uniform vec3 sun, zen, hor, gnd, sunC, glow, cloudC; uniform float cloud, stars, disc;
      float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<7;i++){ v+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return v; }
      float cl(vec2 p){ return smoothstep(1.-cloud, 1.-cloud+.34, fbm(p+fbm(p*.6)*.8)+.12); }
      void main(){
        vec3 d = normalize(vD); float y = d.y, sd = max(dot(d,sun),0.);
        vec3 c = mix(hor, zen, pow(clamp(y,0.,1.),.52));
        c += glow * (pow(sd,6.)*.28 + pow(sd,60.)*.5) * smoothstep(-.12,.1,y);
        if (cloud > 0. && y > .015) {
          vec2 p = d.xz/(y+.09)*.9; float a = cl(p);
          vec2 q = p - normalize(sun.xz+1e-4)*-.10; float sh = clamp(cl(q)*1.1,0.,1.);
          vec3 lit = cloudC*(1.12 + pow(sd,8.)*1.4), dark = mix(hor,zen,.45)*.78+cloudC*.16;
          c = mix(c, mix(lit, dark, sh*.72*a), a*.93*smoothstep(.015,.16,y));
        }
        if (stars > 0. && y > 0.) { vec2 g = vec2(atan(d.x,d.z)*90., y*150.); vec2 i=floor(g); float r=h(i); vec2 f=fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.7;
          c += vec3(.85,.92,1.)*smoothstep(.13,0.,length(f))*step(.972,r)*(r-.965)*30.*smoothstep(.03,.3,y); }
        c = mix(c, gnd, smoothstep(0.,-.09,y));
        c += sunC * smoothstep(.99965,.99985,dot(d,sun)) * disc * (stars > 0. ? 0. : 1.);
        gl_FragColor = vec4(c,1.);
      }`,
  });
  const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat); scene.add(mesh);
  const pm = new THREE.PMREMGenerator(renderer);
  mat.uniforms.disc.value = 4;
  const env = pm.fromScene(scene, 0, 0.1, 100);
  mat.uniforms.disc.value = 22;
  const cube = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cam = new THREE.CubeCamera(0.1, 100, cube); cam.update(renderer, scene);
  pm.dispose(); mesh.geometry.dispose(); mat.dispose();
  return { M, sun, env: env.texture, bg: cube.texture, dispose() { env.dispose(); cube.dispose(); } };
}
