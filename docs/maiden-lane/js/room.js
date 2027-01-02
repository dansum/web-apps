import * as THREE from 'three';
const $ = id => document.getElementById(id), A = 'assets/';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const qs = window.__shot || {};           // used only by the automated check

// deepen the film curve a little: candlelight needs real blacks and warm mid-tones
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/(vec3 AgXToneMapping\([\s\S]*?color = agxDefaultContrastApprox\( color \);)/, `$1
	{ float lg = dot(color, vec3(.2126,.7152,.0722)); color = pow(max(color,0.), vec3(1.34)) * 1.04; lg = dot(color, vec3(.2126,.7152,.0722)); color = max(lg + (color - lg) * 1.06, 0.); }`);

/* ------------------------------------------------------------ loading */
const t_ = LANG.t; let stage = 'load'; const say = k => { stage = k; goTxt.textContent = t_(k); };
const go = $('go'), goBar = go.querySelector('i'), goTxt = go.querySelector('span');
LANG.on(() => say(stage)); say('load');
let got = 0; const TOTAL = 64; const tick = () => { got++; goBar.style.transform = `scaleX(${clamp(got / TOTAL)})`; };
const get = async (u, kind) => { const r = await fetch(A + u); if (!r.ok) throw new Error(u); const d = await r[kind](); tick(); return d; };
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 2.75;
let ratio = Math.min(devicePixelRatio || 1, touch ? 1.75 : 1.75); renderer.setPixelRatio(ratio);
const maxAni = renderer.capabilities.getMaxAnisotropy();
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070a);
const cam = new THREE.PerspectiveCamera(66, 1, .05, 30); cam.rotation.order = 'YXZ';
const texLoader = new THREE.TextureLoader();
const tex = (n, srgb = true, rep = true) => new Promise((ok, no) => texLoader.load(A + n + '.webp', t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, maxAni); tick(); ok(t); }, undefined, () => no(new Error(n))));

/* ------------------------------------------------------------ materials: linear albedo, roughness, metal + maps */
const flick = { value: 1 }, LIT = [];
const MAT = {
  floor: { map: 'floor_d', tint: [.50, .40, .34], r: 1, rm: 'floor_r', n: 'floor_n', ns: .8, s: .62, lm: 'shell' },
  ceiling: { c: [.66, .62, .54], r: .95, n: 'plaster_n', ns: .5, s: .7, lm: 'shell' },
  wall: { c: [.13, .20, .17], r: .78, n: 'plaster_n', ns: .9, s: .9, lm: 'shell' },
  rug: { map: 'rug', tint: [.95, 1.05, 1.1], r: .97, n: 'linen_n', ns: 1.3, nrep: 15, lm: 'rug' }, rugedge: { c: [.05, .04, .04], r: .95 },
  tabletop: { map: 'rose_d', tint: [.46, .47, .50], r: .2, s: 1.1, lm: 'table', mirror: true },
  trim: { c: [.50, .50, .42], r: .48 }, curtain: { map: 'curtain', r: .75, n: 'velvet_n', ns: .8, sheen: .8 }, tassel: { c: [.35, .20, .06], r: .6 },
  doorw: { map: 'dark_d', tint: [.55, .60, .66], r: .38, rot: 1 }, mahog: { map: 'dark_d', tint: [.48, .50, .54], r: .30, s: .8 }, venr: { map: 'rose_d', tint: [.75, .65, .6], r: .26, s: .7 },
  ebony: { c: [.012, .010, .009], r: .3 }, marble: { map: 'marble_d', tint: [1.1, 1.1, 1.15], r: .22, s: 1.4 }, brick: { map: 'brick_d', tint: [.7, .6, .55], r: .95, n: 'brick_n', ns: 1, s: 1.1 },
  iron: { c: [.02, .02, .02], r: .6, m: .6 }, bark: { map: 'bark_d', r: .95, s: .3 }, woodend: { c: [.30, .19, .10], r: .9 },
  brass: { c: [.80, .53, .21], r: .26, m: 1 }, gilt: { c: [.78, .52, .20], r: .36, m: 1 }, silver: { c: [.88, .85, .80], r: .16, m: 1 }, mirror: { c: [.72, .74, .72], r: .05, m: 1 },
  wax: { c: [.86, .74, .55], r: .45, glow: 1, dark: .38 }, seat: { map: 'seat', r: .7, n: 'linen_n', ns: .5, s: 1, sheen: .6 },
  china: { c: [.74, .73, .68], r: .12 }, orange: { c: [.72, .22, .02], r: .38, n: 'plaster_n', ns: 1.2 }, cherry: { c: [.22, .006, .010], r: .12 }, strawb: { c: [.45, .018, .012], r: .3, n: 'linen_n', ns: 1.2, s: 1 }, leaf: { c: [.035, .09, .02], r: .45 },
  glass: { glass: .06, r: .03 }, pane: { glass: .03, r: .03, dull: 1 }, wine: { c: [.10, .004, .008], r: .05, flat: .22 }, bottle: { c: [.010, .022, .010], r: .08 }, street: { map: 'street', emit: 1 },
  map: { map: 'map', r: .55 }, tmap: { map: 'tmap', r: .8 }, paper: { map: 'paper', r: .85 }, paper2: { map: 'paper2', r: .85 }, dial: { map: 'dial', r: .35 },
  quill: { c: [.7, .65, .5], r: .4 }, feather: { c: [.72, .70, .66], r: .8, two: 1 }, napkin: { c: [.72, .70, .64], r: .95, n: 'linen_n', ns: 1, s: 4 }
};
const WHO = {
  hamilton: { name: 'Hamilton', coat: [.016, .030, .075], waistcoat: [.60, .49, .31], breeches: [.52, .42, .27] },
  jefferson: { name: 'Jefferson', coat: [.105, .062, .036], waistcoat: [.27, .022, .020], breeches: [.075, .048, .032] },
  madison: { name: 'Madison', coat: [.011, .011, .013], waistcoat: [.016, .016, .018], breeches: [.012, .012, .014] }
};
const body = (w, m) => MAT[m] || ({
  skin: { map: 'skin_' + w, r: .47, n: 'skinn_' + w, ns: .8, skin: 1 }, coat: { c: WHO[w].coat, r: .8, n: 'coat_n', ns: 1, s: .55, sheen: .7, two: 1 }, breeches: { c: WHO[w].breeches, r: .8, n: 'coat_n', ns: .8, s: .6, sheen: .5 },
  waistcoat: { c: WHO[w].waistcoat, r: .55, n: 'linen_n', ns: .6, sheen: .5 }, brow: { map: 'brow', r: .9, alpha: 'blend' }, lash: { map: 'lash', r: .9, alpha: 'blend' }, teeth: { map: 'teeth', r: .25, flat: .17 }, tongue: { c: [.40, .12, .10], r: .35, flat: .12 },
  eye: { map: 'eye_' + w, r: .07, alpha: 'clip', eye: 1 }, hair: { map: 'hair_' + w, r: .52, alpha: 'clip', two: 1, hair: 1 }, haircap: { map: 'strand_' + w, r: .58, hair: 1 }, ribbon: { c: [.008, .008, .009], r: .35, two: 1 }, linen: { c: [.72, .70, .64], r: .92, n: 'linen_n', ns: .8 },
  lace: { c: [.74, .72, .67], r: .92, n: 'linen_n', ns: .8, two: 1 }, stocking: { c: [.66, .63, .57], r: .7, n: 'linen_n', ns: .5 }, shoe: { c: [.010, .009, .009], r: .24 }, jet: { c: [.008, .008, .009], r: .2 }
})[m];
const TX = {}, light = {};
let LM = {}, refl, reflMat = new THREE.Matrix4(), envTex;

function make(d, m) {
  if (d.emit) return new THREE.MeshBasicMaterial({ map: TX[d.map], color: new THREE.Color(.33, .36, .46) });
  const o = { color: d.c ? new THREE.Color(...d.c) : d.tint ? new THREE.Color(...d.tint) : 0xffffff, roughness: d.r, metalness: d.m || 0, envMap: envTex, envMapIntensity: 1 };
  if (d.map) o.map = TX[d.map]; if (d.n) { o.normalMap = TX[d.n]; o.normalScale = new THREE.Vector2(d.ns, d.ns); } if (d.rm) o.roughnessMap = TX[d.rm];
  if (d.two) o.side = THREE.DoubleSide;
  if (d.glass) Object.assign(o, { transparent: true, depthWrite: false, color: 0x0a0b0a, side: THREE.DoubleSide });
  if (d.alpha === 'blend') Object.assign(o, { transparent: true, depthWrite: !!d.eye }); if (d.alpha === 'clip') { o.alphaTest = .34; }
  const mt = new THREE.MeshStandardMaterial(o), U = { uFl: flick, uLS: { value: m.ls || 1 }, uS: { value: d.s || 1 }, uN: { value: d.nrep || 1 }, uLM: { value: d.lm ? LM[d.lm] : null }, uRef: { value: refl?.texture }, uRM: { value: reflMat } };
  const has = !!m.l;
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uLS,uS,uN; varying vec3 vBL; varying vec3 vWP; varying vec4 vRP; uniform mat4 uRM;
      ${has ? 'attribute vec3 aL;' : ''} ${d.lm ? 'attribute vec2 aU1; varying vec2 vU1;' : ''}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_MAP
        vMapUv = ${d.rot ? 'vec2(vMapUv.y,-vMapUv.x)' : 'vMapUv'}*uS;
      #endif
      #ifdef USE_NORMALMAP
        vNormalMapUv *= uS*uN;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv *= uS;
      #endif
      ${has ? 'vBL=aL*aL*uLS;' : 'vBL=vec3(0.);'} ${d.lm ? 'vU1=aU1;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vWP=(modelMatrix*vec4(transformed,1.)).xyz; vRP=uRM*vec4(vWP,1.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uFl,uLS; varying vec3 vBL; varying vec3 vWP; varying vec4 vRP; uniform sampler2D uRef;
      ${d.lm ? 'uniform sampler2D uLM; varying vec2 vU1;' : ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      vec3 bl=vBL; ${d.lm ? 'bl=texture2D(uLM,vU1).rgb; bl*=bl*uLS;' : ''} ${d.flat ? `bl=vec3(${d.flat.toFixed(2)})*vec3(1.,.6,.32);` : ''}
      float lumB=dot(bl,vec3(.35,.5,.15));
      #ifdef USE_NORMALMAP
        vec3 toC=normalize((viewMatrix*vec4(vec3(0.,1.2,clamp(vWP.z,-.5,.5))-vWP,0.)).xyz);
        bl*=clamp(1.+${d.lm ? '1.3' : d.skin ? '.75' : '1.1'}*(dot(normal,toC)-dot(nonPerturbedNormal,toC)),.35,1.9);
      #endif
      ${d.skin ? `{ float e=dot(bl,vec3(.33)); bl*=mix(vec3(1.10,.96,.90),vec3(1.),smoothstep(.0,.5,e)); }` : ''}
      ${d.hair ? 'bl=bl*2.4+vec3(.050,.033,.022)*(.55+.45*normal.y);' : ''}
      bl*=uFl; ${d.dark ? `bl*=${d.dark.toFixed(2)};` : ''}
      float occ=smoothstep(0.,.10,lumB);
      reflectedLight.directDiffuse=vec3(0.);
      reflectedLight.indirectDiffuse=diffuseColor.rgb*(1.-metalnessFactor)*bl;
      reflectedLight.directSpecular*=${d.glass ? 'uFl' : 'smoothstep(.015,.16,lumB)*uFl'};
      reflectedLight.indirectSpecular*=mix(${d.glass ? '1.' : d.m ? '.55' : '.10'},1.,occ);
      float fz=pow(1.-saturate(dot(normal,normalize(vViewPosition))),${d.sheen ? '3.' : '5.'});
      ${d.sheen ? `reflectedLight.indirectDiffuse+=bl*(diffuseColor.rgb*1.5+.018)*fz*${d.sheen.toFixed(2)};` : ''}
      ${d.glow ? `reflectedLight.indirectDiffuse+=vec3(1.,.50,.17)*.26*uFl;` : ''}
      ${d.glass ? `reflectedLight.directSpecular*=1.6; reflectedLight.indirectSpecular*=${d.dull ? '.7' : '3.2'}; reflectedLight.indirectSpecular+=${d.dull ? 'vec3(0.)' : 'vec3(.16,.105,.06)*fz'};` : ''}
      ${d.mirror ? `{ vec2 ru=vRP.xy/vRP.w; vec3 rc=texture2D(uRef,ru+normal.xz*0.,1.2).rgb*.5+texture2D(uRef,ru,3.2).rgb*.5; reflectedLight.indirectSpecular=rc*(.045+.80*fz)*1.25; reflectedLight.directSpecular*=.35; }` : ''}`)
      .replace('#include <opaque_fragment>', `${d.glass ? `float ga=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); diffuseColor.a=clamp(${d.glass.toFixed(2)}+ga*1.1+fz*.16,0.,1.); outgoingLight/=max(diffuseColor.a,.04);` : ''}
      #include <opaque_fragment>`);
  };
  mt.customProgramCacheKey = () => JSON.stringify([d.lm, d.rot, d.glass, d.sheen, d.skin, d.glow, d.mirror, d.flat, d.dark, d.dull, d.hair, d.m > 0, has]);
  return mt;
}

/* ------------------------------------------------------------ people */
const BONES = [['hips', -1], ['spine', 0], ['neck', 1], ['head', 2], ['uaL', 1], ['faL', 4], ['haL', 5], ['uaR', 1], ['faR', 7], ['haR', 8], ['eyeL', 3], ['eyeR', 3]];
const people = {};
function person(id, j) {
  const pos = BONES.map(([n]) => new THREE.Vector3(...(n === 'eyeL' ? j.eyes[0] : n === 'eyeR' ? j.eyes[1] : j.joints[n])));
  const b = BONES.map(([n, p], i) => { const o = new THREE.Bone(); o.name = n; o.position.copy(pos[i]); if (p >= 0) o.position.sub(pos[p]); return o; });
  BONES.forEach(([, p], i) => p >= 0 && b[p].add(b[i])); scene.add(b[0]); b[0].updateMatrixWorld(true);
  const sk = new THREE.Skeleton(b), B = Object.fromEntries(BONES.map(([n], i) => [n, b[i]]));
  const P = { id, B, sk, ry: j.ry, head: pos[3].clone(), eye: pos[10].clone().add(pos[11]).multiplyScalar(.5), faces: [], yaw: 0, pit: 0, ey: 0, ep: 0, look: new THREE.Vector3(), blink: 2 + Math.random() * 3, bt: -1, seed: Math.random() * 50, talk: 0, m: {} };
  // local axes at rest: the sitter faces (sin ry,0,cos ry)
  P.fwd = new THREE.Vector3(Math.sin(j.ry), 0, Math.cos(j.ry)); P.side = new THREE.Vector3(Math.cos(j.ry), 0, -Math.sin(j.ry)); P.up = new THREE.Vector3(0, 1, 0);
  return people[id] = P;
}

/* ------------------------------------------------------------ build */
const flames = [], opaqueForMirror = [];
async function build() {
  const names = new Set(); const add = d => { if (d.map) names.add(d.map + '|1'); if (d.n) names.add(d.n + '|0'); if (d.rm) names.add(d.rm + '|0'); };
  const [J, L, bin] = await Promise.all([get('scene.json', 'json'), get('light.json', 'json'), get('scene.bin', 'arrayBuffer').then(raw => {
    const u = new Uint8Array(raw); if (u[0] !== 0x1f || u[1] !== 0x8b) return raw; // вече разархивирано по пътя
    return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })]);
  for (const m of J.meshes) add(m.who ? body(m.who, m.mat) : MAT[m.mat]);
  const E = tex('env', false, false), lmT = ['shell', 'table', 'rug'].map(n => tex('lm_' + n, false, false));
  await Promise.all([...names].map(async k => { const [n, s] = k.split('|'); TX[n] = await tex(n, s === '1'); }));
  for (const [i, n] of ['shell', 'table', 'rug'].entries()) { LM[n] = await lmT[i]; }
  // reflections: unpack the panorama to linear light and prefilter it
  { const t = await E, c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0); const px = x.getImageData(0, 0, 1024, 512).data, f = new Float32Array(1024 * 512 * 4);
    for (let y = 0; y < 512; y++) for (let i = 0; i < 1024; i++) { const a = (y * 1024 + i) * 4, b = ((511 - y) * 1024 + i) * 4; for (let k = 0; k < 3; k++) { const v = px[a + k] / 255; f[b + k] = v * v * L.env; } f[b + 3] = 1; }
    const dt = new THREE.DataTexture(f, 1024, 512, THREE.RGBAFormat, THREE.FloatType); dt.mapping = THREE.EquirectangularReflectionMapping; dt.minFilter = dt.magFilter = THREE.LinearFilter; dt.needsUpdate = true;
    const g = new THREE.PMREMGenerator(renderer); envTex = g.fromEquirectangular(dt).texture; dt.dispose(); g.dispose(); }
  const ext = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  refl = new THREE.WebGLRenderTarget(512, 512, { type: ext ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });
  for (const id in J.people) person(id, J.people[id]);
  const view = (T, [o, n]) => new T(bin, o, n);
  const deq = (a, lo, sz, k) => { const f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / 65535 * sz[i % k] + lo[i % k]; return f; };
  for (const m of J.meshes) {
    const d = m.who ? body(m.who, m.mat) : MAT[m.mat], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(deq(view(Uint16Array, m.p), m.lo, m.sz, 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(view(Int8Array, m.no), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(deq(view(Uint16Array, m.uv), m.uo, m.us, 2), 2)); g.setIndex(new THREE.BufferAttribute(view(m.i32 ? Uint32Array : Uint16Array, m.i), 1));
    if (m.u1) { g.setAttribute('aU1', new THREE.BufferAttribute(view(Uint16Array, m.u1), 2, true)); m.ls = L[d.lm]; } if (m.l) g.setAttribute('aL', new THREE.BufferAttribute(view(Uint8Array, m.l), 3, true));
    const mt = make(d, m); let o;
    if (m.who) {
      g.setAttribute('skinIndex', new THREE.BufferAttribute(view(Uint8Array, m.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(view(Uint8Array, m.sw), 4, true));
      if (m.mo) { const P = people[m.who]; g.morphTargetsRelative = true; g.morphAttributes.position = []; const dict = {}; for (const [k, v] of Object.entries(m.mo)) { const f = new Float32Array(m.n * 3), id = view(Uint16Array, v.i), dv = view(Int8Array, v.d); for (let i = 0; i < id.length; i++) for (let c = 0; c < 3; c++) f[id[i] * 3 + c] = dv[i * 3 + c] / 127 * v.s; dict[k] = g.morphAttributes.position.length; g.morphAttributes.position.push(new THREE.BufferAttribute(f, 3)); } g.userData.dict = dict; }
      o = new THREE.SkinnedMesh(g, mt); o.bind(people[m.who].sk, new THREE.Matrix4()); o.frustumCulled = false; if (m.mo) { o.userData.dict = g.userData.dict; people[m.who].faces.push(o); }
    } else o = new THREE.Mesh(g, mt);
    o.name = m.k; o.matrixAutoUpdate = false; if (d.glass) o.renderOrder = 5; if (m.mat === 'brow') o.renderOrder = 1; if (m.mat === 'lash') o.renderOrder = 2; scene.add(o);
    if (['floor', 'rug', 'rugedge', 'tabletop', 'seat', 'pane', 'glass', 'brick', 'doorw', 'marble', 'trim', 'mahog', 'gilt', 'brass', 'venr', 'hairx', 'shoe', 'stocking', 'breeches', 'tassel', 'bark', 'iron', 'lash', 'teeth', 'tongue', 'bottle', 'ceiling'].includes(m.mat)) o.layers.set(1); // seen directly, not in the table's reflection
  }
  cam.layers.enable(1);
  // warm highlights from the two candelabra
  for (const z of [-.5, .52]) { const l = new THREE.PointLight(new THREE.Color(1, .56, .235), 1.15, 0, 2); l.position.set(0, 1.235, z); scene.add(l); }
  // flames
  const fg = new THREE.PlaneGeometry(1, 1), fm = (glow) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, s: { value: 0 }, fl: flick }, vertexShader: `uniform float t,s; varying vec2 v; void main(){ v=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); vec3 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 r=normalize(cross(u,vec3(0.,0.,1.))); ${glow ? 'c.xy+=position.xy*.42;' : `float h=uv.y; float w=sin(t*7.+s*9.)*.0011+sin(t*13.+s*5.)*.0007; c.xyz+=r*(position.x*.026+w*h*h*3.)+u*((h-.30)*.046*(1.+.07*sin(t*9.+s*7.)));`} gl_Position=projectionMatrix*c; }`,
    fragmentShader: glow ? `varying vec2 v; uniform float fl; void main(){ float r=length(v); float a=exp(-r*r*9.)*.11+exp(-r*r*60.)*.20; a*=smoothstep(1.,.6,r); gl_FragColor=vec4(vec3(1.,.34,.05)*a*fl,1.); #include <colorspace_fragment>\n }`.replace('; #include', ';\n#include')
      : `varying vec2 v; uniform float t,s; void main(){ float y=v.y*.5+.5; float w=.55*pow(y,.42)*pow(max(0.,1.-y),.72)*1.9; float d=abs(v.x)/max(w,.001); float b=smoothstep(1.,.35,d); vec3 c=mix(vec3(1.,.42,.07),vec3(1.,.83,.48),smoothstep(.95,.15,d)*smoothstep(.02,.4,y)); c=mix(c,vec3(.12,.22,1.),smoothstep(.20,.0,y)*.75); float core=smoothstep(.55,.0,d)*smoothstep(.10,.36,y)*smoothstep(1.,.55,y); float a=b*(.20+.8*smoothstep(.0,.26,y)); gl_FragColor=vec4((c*a*1.15+vec3(1.,.9,.66)*core*1.1),1.);\n#include <colorspace_fragment>\n }` });
  for (const c of J.candles) for (const gl of [0, 1]) { const m = new THREE.Mesh(fg, fm(gl)); m.position.set(c[0], c[1], c[2]); m.material.uniforms.s.value = c[0] * 7 + c[2] * 3; m.renderOrder = gl ? 8 : 7; m.frustumCulled = false; if (gl) m.layers.set(1); scene.add(m); flames.push(m); }
  return J;
}

/* ------------------------------------------------------------ table reflection */
const rcam = new THREE.PerspectiveCamera(), TABLE_Y = .7455, plane = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4();
function reflect() {
  cam.updateMatrixWorld(); const e = cam.matrixWorld, S = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * TABLE_Y, 0, 0, 1, 0, 0, 0, 0, 1), F = new THREE.Matrix4().makeScale(1, -1, 1);
  rcam.matrixAutoUpdate = false; rcam.matrixWorldAutoUpdate = false; rcam.matrixWorld.multiplyMatrices(S, e).multiply(F); rcam.matrixWorldInverse.copy(rcam.matrixWorld).invert(); rcam.projectionMatrix.copy(cam.projectionMatrix); rcam.layers.set(0);
  reflMat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);
  plane.set(new THREE.Vector3(0, 1, 0), -TABLE_Y - .001).applyMatrix4(rcam.matrixWorldInverse); cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const p = rcam.projectionMatrix.elements; qv.set((Math.sign(cp.x) + p[8]) / p[0], (Math.sign(cp.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); cp.multiplyScalar(2 / cp.dot(qv)); p[2] = cp.x; p[6] = cp.y; p[10] = cp.z + 1; p[14] = cp.w; rcam.projectionMatrixInverse.copy(rcam.projectionMatrix).invert();
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(refl); renderer.clear(); renderer.render(scene, rcam); renderer.setRenderTarget(null); renderer.toneMapping = tm;
}

/* ------------------------------------------------------------ sound */
let AC, master, verb, buf = {}, voices = {}, loops = [], t0 = -1, running = false, sched = [];
const SND = ['vo_hamilton', 'vo_jefferson', 'vo_madison', 'clock', 'street', 'strike', 'creak', 'paper', 'setdown', 'silver', 'rug0', 'rug1', 'rug2', 'wood0', 'wood1', 'wood2', 'wood3'];
const rawSnd = {};
const loadSnd = () => Promise.all(SND.map(async n => { rawSnd[n] = await get(n + '.mp3', 'arrayBuffer'); }));
async function startAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); AC.resume();
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; master = AC.createGain(); master.gain.value = 1.15; master.connect(comp).connect(AC.destination);
  // impulse response of a small panelled room with rug and curtains
  const n = AC.sampleRate * .62 | 0, ir = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / AC.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * lerp(.75, .16, clamp(t / .45)); d[i] = lp * Math.exp(-t / .105) * (t < .004 ? 0 : 1) * .55; } for (const [ms, g] of [[7.1, .5], [9.8, -.42], [13.7, .36], [17.9, .3], [22.3, -.24], [29, .18]]) d[((ms + c * .9) * AC.sampleRate / 1000) | 0] += g; }
  verb = AC.createConvolver(); verb.buffer = ir; const vg = AC.createGain(); vg.gain.value = .30; verb.connect(vg).connect(master);
  await Promise.all(SND.map(async k => { buf[k] = await new Promise((ok, no) => AC.decodeAudioData(rawSnd[k].slice(0), ok, no)); }));
}
function pan(x, y, z, o = {}) { const p = AC.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1; p.rolloffFactor = o.roll ?? 1.25; p.maxDistance = 30; if (o.dir) { p.coneInnerAngle = 110; p.coneOuterAngle = 290; p.coneOuterGain = .42; setV(p, 'orientation', o.dir.x, 0, o.dir.z); } setV(p, 'position', x, y, z); return p; }
function setV(p, k, x, y, z) { if (p[k + 'X']) { const t = AC.currentTime; p[k + 'X'].setTargetAtTime(x, t, .03); p[k + 'Y'].setTargetAtTime(y, t, .03); p[k + 'Z'].setTargetAtTime(z, t, .03); } else p[k === 'position' ? 'setPosition' : 'setOrientation'](x, y, z); }
function play(name, { at = 0, gain = 1, pos, loop, dir, ref, roll, wet = .5, rate = 1, off = 0 } = {}) {
  const s = AC.createBufferSource(); s.buffer = buf[name]; s.loop = !!loop; s.playbackRate.value = rate; const g = AC.createGain(); g.gain.value = gain; s.connect(g); let out = g, p; if (pos) { p = pan(...pos, { dir, ref, roll }); g.connect(p); out = p; } out.connect(master); const w = AC.createGain(); w.gain.value = wet; g.connect(w).connect(verb); s.start(at || AC.currentTime, off); return { s, g, p };
}
const CLOCK = [-2.75, 1.5, 0], SCENE_LEN = 60;
function ambience() { loops = [play('clock', { loop: 1, pos: CLOCK, gain: .30, wet: .5, ref: .8 }), play('street', { loop: 1, pos: [1.4, 1.1, -2.8], gain: .42, wet: .18, ref: 1.2, roll: 1 })]; }
function begin() {
  sched.forEach(o => { try { o.s.stop(); } catch { } }); sched = []; t0 = AC.currentTime + .15; running = true; $('end').classList.remove('on');
  for (const id in people) { const P = people[id], h = P.head.clone().addScaledVector(P.fwd, .12); const o = play('vo_' + id, { at: t0, pos: [h.x, h.y + .03, h.z], dir: P.fwd, gain: 1.5, wet: .55, ref: 1.05, roll: 1.1 }); voices[id] = o; sched.push(o); }
  const fx = (n, t, pos, gain, wet = .6) => sched.push(play(n, { at: t0 + t, pos, gain, wet }));
  fx('setdown', 1.4, [-.2, .76, -.63], .5); fx('silver', 2.6, [-.385, .76, -.33], .28); fx('creak', 3.7, [0, .5, -1.17], .35);
  fx('paper', 17.2, [.27, .76, .06], .30); fx('creak', 24.0, [-.84, .5, -.04], .30); fx('paper', 32.6, [-.2, .76, -.08], .34); fx('creak', 36.0, [.84, .5, -.04], .34); fx('silver', 42.6, [.385, .76, -.3], .2); fx('creak', 49.4, [0, .5, -1.17], .36); fx('setdown', 58.6, [-.2, .76, -.63], .62); fx('strike', 59.4, CLOCK, .55);
}
const now = () => qs.t ?? (running && AC ? AC.currentTime - t0 : -1);

/* ------------------------------------------------------------ acting */
let LINES = [], LIPS = {}, capOn = true, lastCap = null, ended = false;
const V = (x, y, z) => new THREE.Vector3(x, y, z), tmp = V(0, 0, 0), qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
const PAPER = V(.24, .76, .05), MAPP = V(-.2, .76, -.08);
const look = [ // time, who, target: a person, a thing or the listener
  [0, 'jefferson', 'hamilton'], [0, 'hamilton', PAPER], [0, 'madison', 'jefferson'], [4.8, 'hamilton', 'jefferson'], [6.9, 'jefferson', 'madison'], [8.6, 'jefferson', 'hamilton'], [10.5, 'madison', 'hamilton'], [12.2, 'hamilton', 'madison'], [14.6, 'hamilton', PAPER], [16.3, 'hamilton', 'jefferson'], [18.9, 'hamilton', 'madison'], [19.0, 'jefferson', 'madison'], [21.5, 'madison', PAPER], [22.6, 'madison', 'hamilton'], [24.2, 'jefferson', 'hamilton'], [26.5, 'hamilton', 'jefferson'], [28.5, 'madison', 'jefferson'], [30.6, 'jefferson', 'madison'], [32.4, 'madison', MAPP], [32.9, 'hamilton', 'madison'], [34.0, 'madison', 'hamilton'], [34.9, 'hamilton', MAPP], [35.6, 'jefferson', 'hamilton'], [37.4, 'hamilton', V(.1, .8, .5)], [38.7, 'hamilton', 'jefferson'], [38.8, 'madison', 'jefferson'], [41.0, 'jefferson', 'madison'], [42.8, 'madison', 'hamilton'], [43.0, 'jefferson', 'madison'], [43.1, 'hamilton', 'madison'], [46.7, 'jefferson', 'hamilton'], [49.6, 'hamilton', 'jefferson'], [49.8, 'madison', 'jefferson'], [51.5, 'jefferson', 'madison'], [54, 'jefferson', 'hamilton'], [56, 'madison', 'hamilton'], [56.6, 'hamilton', 'madison'], [59.8, 'jefferson', V(-2.7, 1.5, 0)], [60.3, 'madison', V(-2.0, 1.3, 1.2)], [60.8, 'hamilton', V(-2.7, 1.5, 0)]];
const HANDS = { hamilton: 'L', jefferson: 'L', madison: 'R' };
const ax = (b, a, ang) => { qA.setFromAxisAngle(a, ang); b.quaternion.premultiply(qA); };
function act(t, dt, T) {
  const s = now();
  for (const id in people) {
    const P = people[id], B = P.B; for (const k in B) B[k].quaternion.identity();
    // whom to look at
    let tg = id === 'jefferson' ? 'hamilton' : 'jefferson'; if (s >= 0) for (const [a, w, g] of look) if (w === id && a <= s) tg = g;
    if (s > 66 || s < 0) { const near = tmp.copy(cam.position).sub(P.eye), d = near.length(); if (d < 1.9 && near.normalize().dot(P.fwd) > .1) tg = cam.position; }
    const g = typeof tg === 'string' ? people[tg].eye : tg; const d = tmp.copy(g).sub(P.eye); const f = d.dot(P.fwd), r = d.dot(P.side), yaw = Math.atan2(r, f), pit = Math.atan2(d.y, Math.hypot(f, r));
    const wob = Math.sin(t * .7 + P.seed) * .018 + Math.sin(t * 1.63 + P.seed * 2) * .010;
    // mouth
    const lp = LIPS[id], i = s * 30, k0 = Math.floor(i), q = (o) => { if (!lp || k0 < 0 || (k0 + 1) * 3 + o >= lp.length) return 0; return lerp(lp[k0 * 3 + o], lp[(k0 + 1) * 3 + o], i - k0) / 99; };
    const open = s >= 0 ? q(0) : 0, wide = s >= 0 ? q(1) : 0, rnd = s >= 0 ? q(2) : 0; P.talk = lerp(P.talk, open > .05 ? 1 : 0, 1 - Math.exp(-dt * 3));
    const nod = P.talk * (Math.sin(t * 2.6 + P.seed) * .022 + Math.sin(t * 4.1) * .012 + open * .035);
    const ky = 1 - Math.exp(-dt * 3.4), ke = 1 - Math.exp(-dt * 14);
    P.yaw = lerp(P.yaw, clamp(yaw * .80, -.95, .95) + wob, ky); P.pit = lerp(P.pit, clamp(pit * .62, -.42, .3), ky);
    P.ey = lerp(P.ey, clamp(yaw - P.yaw, -.42, .42), ke); P.ep = lerp(P.ep, clamp(pit - P.pit, -.3, .25) , ke);
    const br = Math.sin(t * 1.25 + P.seed) * .0055;
    ax(B.spine, P.side, -br * .8 + P.talk * .010); ax(B.neck, P.side, -P.pit * .35 + br); ax(B.neck, P.up, P.yaw * .36); ax(B.head, P.side, -P.pit * .65 + nod); ax(B.head, P.up, P.yaw * .64); ax(B.head, P.fwd, Math.sin(t * .9 + P.seed) * .02 * P.talk - P.yaw * .05);
    const sac = (Math.sin(Math.floor(t * 1.7 + P.seed) * 12.9) * .022); for (const e of [B.eyeL, B.eyeR]) { ax(e, P.side, -P.ep); ax(e, P.up, P.ey + sac); }
    // hands
    const H = HANDS[id], beat = P.talk * (Math.sin(t * 2.1 + P.seed) * .5 + Math.sin(t * 3.7 + 1) * .3 + open * .5);
    if (id === 'hamilton') { ax(B.faL, P.side, -beat * .15 - P.talk * .04); ax(B.haL, P.side, -beat * .22); ax(B.haL, P.fwd, beat * .16); ax(B.haL, P.up, Math.sin(t * .8) * .04); }
    else if (id === 'jefferson') { const lift = Math.max(0, clamp((s - 54.0) / 1.5) - clamp((s - 57.1) / 1.5)), L = lift * lift * (3 - 2 * lift); ax(B.faR, P.side, -L * .62); ax(B.uaR, P.side, -L * .22); ax(B.haR, P.side, L * .80 - beat * 0); ax(B.haL, P.side, -Math.max(0, beat) * .16); }
    else { ax(B.haR, P.side, -Math.max(0, beat) * .17); ax(B.haL, P.side, -Math.max(0, Math.sin(t * .6)) * .02); }
    // face
    P.blink -= dt; if (P.blink < 0) { P.bt = 0; P.blink = 1.8 + Math.random() * 4; } let bl = 0; if (P.bt >= 0) { P.bt += dt; bl = P.bt < .07 ? P.bt / .07 : P.bt < .11 ? 1 : 1 - (P.bt - .11) / .13; if (bl <= 0) { bl = 0; P.bt = -1; } }
    bl = clamp(bl + clamp(-P.ep * .55 - P.pit * .2, 0, .38)); if (qs.t !== undefined && !qs.blink) bl = Math.min(bl, .15);
    const w = { open: open * .62, wide: wide * .7 + (s > 54 ? .12 : 0), round: rnd * .7, press: P.talk * clamp(.22 - open) * 1.6, blink: bl, browup: P.talk * (.25 + .5 * Math.max(0, Math.sin(t * 1.3 + P.seed))) * .75, frown: id === 'hamilton' && s > 36 && s < 39 ? .6 : (1 - P.talk) * .22, smile: id === 'jefferson' ? (s > 50 ? .6 : .18) : s > 55 ? .35 : 0 };
    for (const m of P.faces) for (const k in m.userData.dict) m.morphTargetInfluences[m.userData.dict[k]] = w[k] || 0;
    if (voices[id]?.p && running) { const h = P.head, a = P.yaw + P.ry; setV(voices[id].p, 'orientation', Math.sin(a), 0, Math.cos(a)); }
  }
  // captions and ending
  let c = null; if (s >= 0) c = LINES.find(l => s > l.start - .1 && s < l.end + .35) || null;
  if (c !== lastCap) { lastCap = c; const el = $('cap'); el.textContent = ''; if (c && capOn) { const b = document.createElement('b'); b.textContent = t_(c.who); el.append(b, document.createTextNode(LANG.line(LINES.indexOf(c), c.text))); } }
  if (s > 73 && running) { running = false; ended = true; if (!qs.t) $('end').classList.add('on'); }
}

/* ------------------------------------------------------------ walking */
const me = { x: .62, z: 2.02, yaw: .25, pit: -.10, vx: 0, vz: 0, bob: 0, step: 0 }, EYE = 1.60, keys = {};
const solids = { c: [[0, -1.19, .34], [.86, -.04, .36], [-.86, -.04, .36], [.10, 1.38, .30], [1.02, -1.62, .31]], b: [[-.56, -.89, .56, .89], [2.30, -.90, 3, .90], [-3, -.95, -2.60, .95]] }, R = .20;
function collide() {
  for (let k = 0; k < 2; k++) {
    for (const [x, z, r] of solids.c) { const dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz) || 1e-4, m = r + R; if (d < m) { me.x = x + dx / d * m; me.z = z + dz / d * m; } }
    for (const [x0, z0, x1, z1] of solids.b) { const px = clamp(me.x, x0, x1), pz = clamp(me.z, z0, z1), dx = me.x - px, dz = me.z - pz, d = Math.hypot(dx, dz); if (d < R) { if (d > 1e-4) { me.x = px + dx / d * R; me.z = pz + dz / d * R; } else { const e = [[me.x - x0, -1, 0], [x1 - me.x, 1, 0], [me.z - z0, 0, -1], [z1 - me.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; me.x += e[1] * (e[0] + R); me.z += e[2] * (e[0] + R); } } }
    me.x = clamp(me.x, -2.62, 2.62); me.z = clamp(me.z, -2.16, 2.22);
  }
}
let joy = null, lookT = null, inv = 1; const J0 = $('joy'), nub = J0.firstElementChild, cv = $('view');
const hintOff = () => { $('hint').style.opacity = 0; };
cv.addEventListener('pointerdown', e => { if (!started) return; cv.setPointerCapture?.(e.pointerId); if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; J0.style.left = e.clientX + 'px'; J0.style.top = e.clientY + 'px'; J0.style.opacity = 1; nub.style.transform = ''; } else if (!lookT) lookT = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointermove', e => {
  if (joy && e.pointerId === joy.id) { let dx = (e.clientX - joy.x) / 50, dy = (e.clientY - joy.y) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.dx = dx; joy.dy = dy; nub.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; if (l > .5) hintOff(); }
  else if (lookT && e.pointerId === lookT.id) { const k = e.pointerType === 'mouse' ? .0034 : .0056; me.yaw += (e.clientX - lookT.x) * k * inv; me.pit = clamp(me.pit + (e.clientY - lookT.y) * k * .85 * inv, -1.15, 1.0); lookT.x = e.clientX; lookT.y = e.clientY; }
});
const up = e => { if (joy && e.pointerId === joy.id) { joy = null; J0.style.opacity = 0; } if (lookT && e.pointerId === lookT.id) lookT = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { keys[e.code] = 1; if (started && /^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (started) hintOff(); }); addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
function walk(dt) {
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); me.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 1.7;
  if (joy) { f -= joy.dy; r += joy.dx; } const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; } const sp = 1.25, sy = Math.sin(me.yaw), cy = Math.cos(me.yaw), tx = (-sy * f + cy * r) * sp, tz = (-cy * f - sy * r) * sp, k = 1 - Math.exp(-dt * 8);
  me.vx = lerp(me.vx, tx, k); me.vz = lerp(me.vz, tz, k); const ox = me.x, oz = me.z; me.x += me.vx * dt; me.z += me.vz * dt; collide(); const d = Math.hypot(me.x - ox, me.z - oz); me.bob += d; 
  if (Math.floor(me.bob / .62) !== me.step) { me.step = Math.floor(me.bob / .62); if (AC && started) { const rug = Math.abs(me.x) < 1.75 && Math.abs(me.z) < 1.95; play((rug ? 'rug' : 'wood') + (Math.random() * (rug ? 3 : 4) | 0), { pos: [me.x, .1, me.z], gain: rug ? .34 : .42, wet: .6, rate: .93 + Math.random() * .14 }); } }
  cam.position.set(me.x, EYE + (calm ? 0 : Math.sin(me.bob / .62 * Math.PI * 2) * .011 * clamp(Math.hypot(me.vx, me.vz))), me.z); cam.rotation.set(me.pit, me.yaw, 0);
}
function ears() { const L = AC.listener, c = cam.position, f = tmp.set(0, 0, -1).applyQuaternion(cam.quaternion), t = AC.currentTime; if (L.positionX) { for (const [k, v] of [['positionX', c.x], ['positionY', c.y], ['positionZ', c.z], ['forwardX', f.x], ['forwardY', f.y], ['forwardZ', f.z], ['upX', 0], ['upY', 1], ['upZ', 0]]) L[k].setTargetAtTime(v, t, .025); } else { L.setPosition(c.x, c.y, c.z); L.setOrientation(f.x, f.y, f.z, 0, 1, 0); } }

/* ------------------------------------------------------------ loop */
let started = false, odd = 0, last = 0, slow = 0, frames = 0;
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 60; cam.updateProjectionMatrix(); const k = (touch ? .5 : .6) * ratio; refl?.setSize(Math.max(64, w * k | 0), Math.max(64, h * k | 0)); }
addEventListener('resize', size);
function frame(ms) {
  const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
  walk(dt); act(t, dt); flick.value = 1 + .018 * Math.sin(t * 8.3) + .014 * Math.sin(t * 13.7 + 1) + .016 * Math.sin(t * 3.1 + 2); for (const f of flames) f.material.uniforms.t.value = t;
  if (AC) ears(); if (!touch || (odd ^= 1)) reflect(); renderer.render(scene, cam);
  if (started && ++frames > 40) { slow = lerp(slow, dt, .04); if (slow > .030 && ratio > .9) { ratio = Math.max(.9, ratio * .82); renderer.setPixelRatio(ratio); size(); frames = 0; slow = .016; } }
}
async function enter() {
  go.disabled = true; say('open'); try { await startAudio(); } catch (e) { console.error(e); }
  started = true; ambience(); $('start').classList.add('off'); $('bar').classList.add('on'); $('hint').textContent = t_(touch ? 'touch' : 'keys'); setTimeout(hintOff, 8000); setTimeout(begin, 1300);
}
go.onclick = enter; $('again').onclick = begin; $('stay').onclick = () => $('end').classList.remove('on'); $('bre').onclick = () => started && begin();
$('bcap').onclick = e => { capOn = !capOn; e.currentTarget.setAttribute('aria-pressed', capOn); lastCap = undefined; };
const setInv = on => { inv = on ? -1 : 1; $('binv').setAttribute('aria-pressed', on); }; setInv(LANG.store.get('maiden-inv') === '1');
$('binv').onclick = () => { setInv(inv > 0); LANG.store.set('maiden-inv', inv < 0 ? '1' : '0'); };
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
try {
  const [J] = await Promise.all([build(), loadSnd()]); LINES = J.lines; LIPS = J.lips; size();
  renderer.compile(scene, cam); last = performance.now() / 1000; renderer.setAnimationLoop(qs.manual ? null : frame);
  window.__room = { me, people, frame, scene, cam, renderer, qs, size };
  goBar.style.transform = 'scaleX(1)'; go.disabled = false; say('go');
} catch (e) { console.error(e); say('fail'); }
