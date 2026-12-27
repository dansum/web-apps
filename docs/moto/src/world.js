// 3D светът около пистата: асфалт, терен, планини, море, дървета, трибуни, мантинели.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HALF, KERB, at, heightAt } from './tracks.js';
import { clamp, fbm, lerp, mod, rng, smooth, TAU } from './util.js';
import * as TX from './textures.js';
import { makeSky } from './sky.js';
import { City } from './city.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const col = c => new THREE.Color(c);

// Събира много прости форми с цвят по върхове в една мрежа (по-малко draw calls).
class Kit {
  constructor() { this.g = []; }
  add(geo, color, m) {
    let g = geo.index ? geo.toNonIndexed() : geo; if (m) { g = g === geo ? g.clone() : g; g.applyMatrix4(m); }
    const n = g.attributes.position.count, c = new Float32Array(n * 3), k = col(color);
    for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.g.push(g); return this;
  }
  box(w, h, d, x, y, z, color, M) { const m = new THREE.Matrix4().makeTranslation(x, y, z); return this.add(new THREE.BoxGeometry(w, h, d), color, M ? m.premultiply(M) : m); }
  tube(a, b, r, color, M) {
    const d = b.clone().sub(a), m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1));
    return this.add(new THREE.CylinderGeometry(r, r, d.length(), 7), color, M ? m.premultiply(M) : m);
  }
  build(mat) { const m = new THREE.Mesh(mergeGeometries(this.g), mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.g.forEach(g => g.dispose()); return m; }
}

const VARY = 'varying vec3 vW;\n';
function patch(mat, uniforms, vHead, vBody, fHead, fMap, extra = '') {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = VARY + vHead + '\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n vW = (modelMatrix * vec4(transformed,1.)).xyz;\n${vBody}`);
    s.fragmentShader = VARY + fHead + '\n' + s.fragmentShader
      .replace('#include <map_fragment>', `float sRough = .9; vec2 sBump = vec2(0.);\n${fMap}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sRough;')
      .replace('#include <normal_fragment_maps>', `vec3 nW = inverseTransformDirection(normal, viewMatrix); nW = normalize(nW + vec3(sBump.x, 0., sBump.y)); normal = normalize((viewMatrix * vec4(nW, 0.)).xyz);${extra}`);
  };
  mat.customProgramCacheKey = () => fMap.length + ':' + vBody.length;
  return mat;
}

// Градска маркировка: ленти, пешеходни пътеки, стоп линии, стрелки, паркоместа, капаци на шахти; тротоар и плочник
const CITY_ROAD = `
  float ci=floor(S/dsM); vec4 mk=texelFetch(tM,ivec2(int(mod(ci,float(textureSize(tM,0).x))),0),0); float fr=S-ci*dsM, q=mk.r+fr, ar=mk.b+fr, two=step(9.5,mk.g), nl=mk.g-10.*two, ped=1.-step(.5,mk.g);
  float wS=fwidth(S)*.75+1e-4, wd=fwidth(d)*.75+1e-4, wear=(.62+.5*nz2.b)*(1.-.35*smoothstep(.5,.8,ns.r)); vec3 wh=vec3(.74)*wear; float grid=step(len-S,84.)+step(S,3.);
  if(a<7.02){
    if(ped>.5){ vec2 t=vec2(d/.4,S/.4+floor(mod(d/.4,2.))*.5), e=abs(fract(t)-.5), et=fwidth(t); float jn=max(smoothstep(.46-et.x,.49,e.x),smoothstep(.46-et.y,.49,e.y))*(1.-smoothstep(.15,.6,max(et.x,et.y))); float bd2=bw(a,3.2,4.1,wd); vec2 id=floor(t); float v=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
      vec3 pv=mix(vec3(.40,.345,.285),vec3(.33,.17,.125),bd2)*(.8+.22*v)*(.75+.45*nz2.r); pv*=1.-.5*jn; c=mix(c,pv,.88); ro=.78; }
    else if(grid<.5){
      float m=0., ds=bw(mod(S,8.),0.,3.,wS), on=step(4.6,abs(q));
      if(two>.5&&nl>2.5) m=max(m,bw(abs(a-.17),0.,.065,wd)); else if(nl>3.5||nl<2.5) m=max(m,bw(a,-1.,.075,wd)*ds);
      if(nl>3.5||two>.5&&nl>2.5) m=max(m,bw(a,3.33,3.47,wd)*ds); else if(nl>2.5) m=max(m,bw(a,2.26,2.40,wd)*ds);
      if(nl<2.5){ m=max(m,bw(a,4.33,4.43,wd)); m=max(m,step(4.38,a)*step(a,6.7)*bw(mod(S,5.6),0.,.11,wS)); }
      m*=on;
      m=max(m,bw(abs(q),-1.,2.,wS)*bw(mod(d+.25,1.),0.,.5,wd)*step(a,6.4));          // пешеходна пътека
      float half1=two>.5?step(d,-.1):1.; m=max(m,bw(q,-3.7,-3.25,wS)*half1*step(a,6.4)); if(two>.5) m=max(m,bw(q,3.25,3.7,wS)*step(.1,d)*step(a,6.4));
      if(ar>0.&&ar<5.&&abs(q)>4.6&&(two<.5||d<0.)){ float lw=nl>3.5||two>.5&&nl>2.5?3.4:nl>2.5?4.66:nl<2.5?4.38:7.; float x=abs((fract((d+(nl>2.5&&nl<3.5&&two<.5?2.33:0.))/lw)-.5)*lw); float in1=step(a,nl<2.5?4.3:6.6); m=max(m,in1*max(bw(x,-1.,.09,wd)*bw(ar,0.,3.4,wS),step(3.2,ar)*bw(x,-1.,(5.-ar)*.27,wd))); }
      c=mix(c,wh,m*.92); ro=mix(ro,.55,m);
      // шахти и закърпени ленти
      float cell=floor(S/31.); vec2 mh=vec2(S-(cell+.5)*31.+sin(cell*7.)*11.,d-sin(cell*13.)*3.); float rr=length(mh); float me=1.-smoothstep(.33,.36,rr); c=mix(c,vec3(.10)*(.7+.6*step(.5,fract(rr*9.))),me*.9);
      float pc=floor(S/47.), px=S-(pc+.5)*47., pd=d-sin(pc*5.)*4.; float pt=step(abs(px),2.+3.*fract(pc*.37))*step(abs(pd),1.1); c*=1.-.22*pt*(1.-m); }
  } else if(km<.5){ // тротоар: бордюр и плочки
    vec2 t=vec2(d/.5,S/.5), e=abs(fract(t)-.5), et=fwidth(t); float jn=max(step(.46,e.x),step(.46,e.y))*(1.-smoothstep(.12,.5,max(et.x,et.y))); float v=fract(sin(dot(floor(t),vec2(12.9,78.2)))*43758.5);
    c=vec3(.33,.31,.285)*(.82+.2*v)*(.72+.5*nz2.r)*(1.-.4*jn); float cb=bw(a,7.,7.28,wd); c=mix(c,vec3(.47,.46,.44)*(.7+.4*nz2.g)*(1.-.5*bw(mod(S,1.),0.,.03,wS)),cb); ro=.86; }`;
export class World {
  constructor(renderer, T, quality) {
    this.T = T; this.q = quality; this.id = T.def.theme || T.def.id; this.sea0 = this.id === 'cherno' && T.def.sea !== false; const { hills = 1, mts = 1 } = T.def; this.hills = hills; this.mts = mts; this.group = new THREE.Group();
    const scene = this.scene = new THREE.Scene(); scene.add(this.group);
    const sky = this.sky = makeSky(renderer, this.id, T.def.mood), M = this.M = sky.M;
    scene.background = sky.bg; scene.environment = sky.env; scene.environmentIntensity = M.env;
    scene.fog = new THREE.FogExp2(col(M.fog), M.fogD);
    const L = this.light = new THREE.DirectionalLight(col(M.sunC), M.sunI);
    L.castShadow = quality.shadow > 0; L.shadow.mapSize.setScalar(quality.shadow || 512);
    const c = L.shadow.camera; c.near = 1; c.far = 420; c.left = c.bottom = -46; c.right = c.top = 46; L.shadow.bias = -0.0002; L.shadow.normalBias = 0.05; L.shadow.radius = 2.5;
    scene.add(L, L.target);
    this.r = rng(T.def.seed); this.s = TX.surfaces(); this.lod = []; this.tick = [];
    // Проби от оста за бързо търсене на височина и разстояние
    this.pts = []; for (let i = 0; i < T.n; i += 5) this.pts.push([T.x[i], T.z[i], T.y[i], Math.max(T.extL[i], T.extR[i]), i]);
    this.cx = this.pts.reduce((a, p) => a + p[0], 0) / this.pts.length; this.cz = this.pts.reduce((a, p) => a + p[1], 0) / this.pts.length;
    this.R = Math.max(960, this.pts.reduce((a, p) => Math.max(a, Math.abs(p[0] - this.cx), Math.abs(p[1] - this.cz)), 0) + 300); // голямата писта иска по-голям терен
    if (T.def.city) this.city = new City(this);
    const tm = this.times = {}, run = (n, f = this[n]) => { const t = performance.now(); f.call(this); tm[n] = Math.round(performance.now() - t); };
    run('ribbon'); run('terrain'); if (this.sea0) run('sea');
    run('barriers'); if (this.city) run('town', () => this.city.build(Kit)); run('structures'); run('trees'); if (quality.grass) run('tufts');
    scene.traverse(o => { if (o !== scene && o.isMesh) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  }

  // ── Височина на терена извън пистата ────────────────────────────────
  near(x, z) {
    let w = 0, y = 0, m = 1e18, b = null;
    for (const p of this.pts) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; b = p; } const q = 1 / (d * d + 1); w += q; y += p[2] * q; }
    return { d: Math.sqrt(m), y: y / w, p: b };
  }
  ground(x, z, N = this.near(x, z)) {
    const d = N.d, id = this.id;
    let h = N.y - 0.3;
    const R = Math.hypot(x - this.cx, z - this.cz) - (this.R - 960) * 1.4, hk = this.hills, mk = this.mts, hills = fbm(x * 0.0042 + 5, z * 0.0042 + 9, 4) - 0.42, small = fbm(x * 0.03, z * 0.03, 3) - 0.5;
    if (id === 'rila') h += smooth(34, 190, d) * (hills * 62 + 8) * hk + smooth(30, 70, d) * small * 5 + mk * smooth(60, 260, d) * Math.pow(smooth(620, 2500, R), 1.25) * (150 + 700 * Math.pow(1 - Math.abs(fbm(x * 0.0011 + 3, z * 0.0011 + 7, 5) * 2 - 1), 1.8));
    else if (id === 'cherno') {
      h += smooth(34, 170, d) * (hills * 34 + 3) * hk + smooth(30, 70, d) * small * 3;
      h += mk * smooth(60, 260, d) * smooth(700, 2300, R) * (this.sea0 ? smooth(-300, 500, z) : 1) * (60 + 330 * (1 - Math.abs(fbm(x * 0.0013 + 1, z * 0.0013 + 2, 5) * 2 - 1)));
      if (!this.sea0) return h;
      if (this.city) return lerp(h, -9, smooth(-85, 25, this.city.sea(x, z)));
      const shore = -372 + (fbm(x * 0.006, 4, 3) - 0.5) * 46; h = lerp(h, -9, smooth(shore, shore - 78, z));
    } else {
      const dune = 1 - Math.abs(fbm(x * 0.0035 + z * 0.001, z * 0.006, 3) * 2 - 1);
      h += smooth(36, 200, d) * (dune * 22 - 9) + smooth(30, 60, d) * small * 1.6 + smooth(800, 2300, R) * 210 * Math.pow(1 - Math.abs(fbm(x * 0.0012 + 8, z * 0.0012 + 1, 5) * 2 - 1), 2);
    }
    return h;
  }

  // ── Пистата: една лента от мантинела до мантинела, настилката се смесва в шейдъра ──
  ribbon() {
    const { T, s } = this, n = T.n, id = this.id;
    const cols = [-1, -0.97, -0.6, -0.3, 'kr', 'ki', -HALF, -HALF / 2, 0, HALF / 2, HALF, 'li', 'lr', 0.3, 0.6, 0.97, 1], W = cols.length;
    const uni = { tAsph: { value: s.asph }, tAsphN: { value: s.asphN }, tGrass: { value: id === 'desert' ? s.sand : s.grass }, tGrassN: { value: id === 'desert' ? s.sandN : s.grassN }, tGrav: { value: s.gravel }, tGravN: { value: s.gravelN }, tNoise: { value: s.noise },
      kA: { value: col({ cherno: '#c81420', rila: '#c81420', desert: '#0b7f8c' }[id]) }, kB: { value: col('#e9e9e4') }, gT: { value: col({ cherno: '#c6cc9a', rila: '#aebb8e', desert: '#c9b492' }[id]) }, len: { value: T.len }, runC: { value: col(T.def.run || { cherno: '#1c5b9e', rila: '#4b4d50', desert: '#1c6a70' }[id]) } };
    if (this.city) Object.assign(uni, { tM: { value: this.city.roadData() }, dsM: { value: T.ds } });
    const mat = this.roadMat = patch(new THREE.MeshStandardMaterial(), uni,
      'attribute vec2 aT; attribute vec2 aK; attribute vec4 aR; attribute float aL; varying vec2 vT; varying vec2 vK; varying vec4 vR; varying float vL;',
      'vT=aT; vK=aK; vR=aR; vL=aL;',
      `varying vec2 vT; varying vec2 vK; varying vec4 vR; varying float vL;
       ${this.city ? 'uniform sampler2D tM; uniform float dsM;' : ''} uniform sampler2D tAsph,tAsphN,tGrass,tGrassN,tGrav,tGravN,tNoise; uniform vec3 kA,kB,gT,runC; uniform float len;
       float band(float x,float a,float b){ float w=fwidth(x)*.75+1e-4; return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }
       float bw(float x,float a,float b,float w){ return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x)); }`,
      `float d=vT.x, a=abs(d), S=vT.y; bool lf=d>0.; float kb=lf?vK.x:vK.y; float ra=lf?vR.x:vR.y; float rg=lf?vR.z:vR.w;
       vec3 nz=texture2D(tNoise,vW.xz*.011).rgb, nz2=texture2D(tNoise,vW.xz*.09).rgb, ns=texture2D(tNoise,vec2(d*.09,S*.0045)).rgb;
       // асфалт
       vec3 as=texture2D(tAsph,vW.xz*.42).rgb; as=mix(as,texture2D(tAsph,vW.zx*.13).rgb,.35);
       vec3 c=as*(.40+.16*(nz.r-.5)+.10*(nz2.g-.5)); vec2 bp=(texture2D(tAsphN,vW.xz*.42).xy-.5)*.55; float ro=.80+.16*(nz2.r-.5);
       float ld=d-vL; float rub=exp(-ld*ld*.42)*.55+exp(-ld*ld*.09)*.28; rub*=.75+.5*ns.g; 
       c*=1.-rub*.62; ro-=rub*.22;
       c*=mix(1.,.86,band(d,-.045,.045)*.8);                         // шев между двете ленти
       // пукнатини и кръпки
       float ptch=smoothstep(.72,.74,texture2D(tNoise,vec2(d*.012,S*.0021)).g); c*=1.-.14*ptch;
       // бяла линия
       float grime=.72+.35*nz2.b; float ln=band(a,6.62,6.80); c=mix(c,vec3(.74)*grime,ln*.93); ro=mix(ro,.55,ln);
       // старт/финал и решетка
       float ds0=min(S,len-S); float st=step(S,1.4)*step(a,6.62); float chk=mod(floor(S/.35)+floor((d+7.)/.35),2.); c=mix(c,mix(vec3(.03),vec3(.75),chk)*grime,st);
       float gs=len-S-8.; if(gs>0.&&gs<120.&&a<6.){ float q=mod(gs,25.5); float row=floor(q/8.5); float gd=row<.5?3.6:row<1.5?0.:-3.6; float gz=mod(q,8.5); float lat=abs(d-gd);
         float ws=fwidth(S)*.75+1e-4, wd=fwidth(d)*.75+1e-4; float box=bw(gz,.0,.14,ws)*step(lat,.75)+bw(lat,.62,.75,wd)*bw(gz,.0,1.6,ws); c=mix(c,vec3(.72)*grime,clamp(box,0.,1.)); }
       // извън линията
       float out0=smoothstep(-.02,.02,a-7.);
       vec3 gr=texture2D(tGrass,vW.xz*.31).rgb; gr=mix(gr,texture2D(tGrass,vW.zx*.083).rgb,.45); gr*=gT*(.62+.75*nz.r)*(.8+.4*nz2.g);
       float mow=smoothstep(.35,.65,sin(S*.35)*.5+.5); gr*=mix(.93,1.07,mow);
       vec2 gb=(texture2D(tGrassN,vW.xz*.31).xy-.5)*1.1;
       vec3 gv=texture2D(tGrav,vW.xz*.45).rgb; gv=mix(gv,texture2D(tGrav,vW.zx*.17).rgb,.4)*(.72+.45*nz.g); vec2 vb=(texture2D(tGravN,vW.xz*.45).xy-.5)*1.3;
       vec3 ro2=as*(.48+.12*nz.r); float stripe=band(mod(S+a*1.0,9.),0.,4.5); vec3 paint=mix(ro2, runC*(.55+.5*nz2.g), .62*band(a,8.6,12.6)*stripe);
       float e1=smoothstep(.35,.65,ra)*(1.-smoothstep(-.05,.05,a-13.-(nz2.r-.5)*.5));
       float e2=smoothstep(.4,.6,rg+(nz2.g-.5)*.4)*(1.-smoothstep(-.3,.3,a-60.));
       vec3 o=gr; vec2 ob=gb; float oro=.95;
       o=mix(o,gv,e2); ob=mix(ob,vb,e2); o=mix(o,paint,e1); ob=mix(ob,bp,e1); oro=mix(oro,.85,e1);
       float dirt=smoothstep(1.,0.,(a-7.)*(1.-kb)*.9)*(1.-e1); o=mix(o,vec3(.19,.15,.10)*(.6+.6*nz2.b),dirt*.55*(nz2.r));
       // бордюр
       float km=step(.5,kb)*(1.-smoothstep(-.02,.02,a-8.3)); float kq=S/1.6; float w=fwidth(kq); float kt=abs(fract(kq*.5)-.5)*2.; float ks=smoothstep(.5-w,.5+w,kt);
       vec3 kc=mix(kA,kB,ks)*(.66+.4*nz2.b)*(1.-.45*smoothstep(.45,.75,ns.r)); o=mix(o,kc,km); ob=mix(ob,vec2(0.)+bp*.4,km); oro=mix(oro,.5,km);
       c=mix(c,o,out0); bp=mix(bp,ob,out0); ro=mix(ro,oro,out0);
       ${this.city ? CITY_ROAD : ''}
       diffuseColor.rgb=c; sRough=ro; float fade=1./(1.+length(vViewPosition)*.035); sBump=bp*fade;`);
    const chunk = 60;
    for (let c0 = 0; c0 < n; c0 += chunk) {
      const rows = Math.min(chunk, n - c0) + 1, N = rows * W, P = new Float32Array(N * 3), aT = new Float32Array(N * 2), aK = new Float32Array(N * 2), aR = new Float32Array(N * 4), aL = new Float32Array(N), idx = [];
      for (let r = 0; r < rows; r++) {
        const i = (c0 + r) % n, S = (c0 + r) * T.ds;
        for (let k = 0; k < W; k++) {
          const q = cols[k], L = k > 8, ext = L ? T.extL[i] : T.extR[i];
          let d = typeof q === 'string' ? { kr: -HALF - KERB, ki: -HALF - 0.4, li: HALF + 0.4, lr: HALF + KERB }[q] : Math.abs(q) > 1 || q === 0 ? q : Math.sign(q) * (HALF + KERB + (ext - HALF - KERB) * Math.abs(q));
          const v = r * W + k; let y = heightAt(T, i * T.ds, d); if (Math.abs(q) === 1) y -= 3.5;
          P[v * 3] = T.x[i] + T.tz[i] * d; P[v * 3 + 1] = y; P[v * 3 + 2] = T.z[i] - T.tx[i] * d;
          aT[v * 2] = d; aT[v * 2 + 1] = S; aK[v * 2] = T.kerbL[i]; aK[v * 2 + 1] = T.kerbR[i]; aR.set([T.asphL[i], T.asphR[i], T.gravL[i], T.gravR[i]], v * 4); aL[v] = T.line[i];
          if (r && k) idx.push(v - W - 1, v - 1, v, v - W - 1, v, v - W);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aT', new THREE.BufferAttribute(aT, 2)); g.setAttribute('aK', new THREE.BufferAttribute(aK, 2)); g.setAttribute('aR', new THREE.BufferAttribute(aR, 4)); g.setAttribute('aL', new THREE.BufferAttribute(aL, 1));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m);
    }
  }

  terrainMat() {
    const { s, id } = this, desert = id === 'desert';
    return patch(new THREE.MeshStandardMaterial(), { tG: { value: desert ? s.sand : s.grass }, tGN: { value: desert ? s.sandN : s.grassN }, tR: { value: s.rock }, tRN: { value: s.rockN }, tS: { value: s.sand }, tC: { value: this.city?.tex }, cB: { value: V(...(this.city?.view || [0, 0, 0])) }, tNoise: { value: s.noise }, gT: { value: col({ cherno: '#bcc48c', rila: '#98a878', desert: '#c9b492' }[id]) } },
      'attribute float aD; varying float vD2;', 'vD2=aD;',
      (this.city ? 'uniform sampler2D tC; uniform vec3 cB;' : '') + 'varying float vD2; uniform sampler2D tG,tGN,tR,tRN,tS,tNoise; uniform vec3 gT;',
      `vec3 nz=texture2D(tNoise,vW.xz*.0065).rgb, nz2=texture2D(tNoise,vW.xz*.05).rgb; vec3 Ng=normalize(inverseTransformDirection(normalize(vNormal), viewMatrix)); float up=abs(Ng.y); float dist=length(vViewPosition);
       vec3 g1=texture2D(tG,vW.xz*.31).rgb, g2=texture2D(tG,vW.zx*.047).rgb; vec3 c=mix(g1,g2,clamp(.35+dist*.002,0.,.8))*gT*(.5+.95*nz.r)*(.78+.44*nz2.g);
       vec2 b=(texture2D(tGN,vW.xz*.31).xy-.5)*1.1/(1.+dist*.03);
       ${id === 'rila' ? 'c=mix(c, c*vec3(.55,.62,.5), smoothstep(.45,.7,nz.g)*smoothstep(50.,120.,vD2));' : ''}
       ${id === 'cherno' ? 'c=mix(c,vec3(.33,.27,.13)*(.6+.7*nz2.r),smoothstep(.5,.75,nz.b*.5+nz.g*.5)*.6);' : ''}
       ${this.city ? 'vec2 cu=(vW.xz-cB.xy)*cB.z; if(cu.x>0.&&cu.y>0.&&cu.x<1.&&cu.y<1.){ vec4 ct=texture2D(tC,cu); c=mix(c,ct.rgb*(.72+.4*nz2.r+.2*nz.g),ct.a); b*=1.-ct.a; }' : ''}
       vec3 r1=mix(texture2D(tR,vW.xz*.06).rgb, texture2D(tR,vec2(vW.x+vW.z,vW.y)*.018).rgb,.6)*(.6+.6*nz.g); float rk=smoothstep(${desert ? '.80,.66' : '.86,.70'},up+(nz2.g-.5)*.14);
       c=mix(c,r1*${desert ? 'vec3(.9,.62,.42)' : 'vec3(.85)'},rk); b=mix(b,(texture2D(tRN,vW.xz*.06).xy-.5)*1.4,rk);
       ${this.sea0 ? 'float sd=smoothstep(4.2,2.4,vW.y+(nz2.r-.5)*2.); c=mix(c,texture2D(tS,vW.xz*.12).rgb*.92,sd*(1.-rk*.5)); c*=mix(1.,.55,smoothstep(.9,.1,vW.y));' : ''}
       ${id === 'rila' ? 'float sn=smoothstep(300.,430.,vW.y+(nz.r-.5)*200.)*smoothstep(.45,.68,up); c=mix(c,vec3(.86,.89,.94),sn);' : ''}
       ${desert ? 'c*=mix(1.,.10,smoothstep(28.,150.,vD2));' : ''}
       diffuseColor.rgb=c; sRough=.95; sBump=b;`);
  }
  terrain() {
    const mat = this.terrainMat(), R = this.R, step = 6.5 * R / 960, G = Math.ceil(R * 2 / step);
    const mk = (P, D, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aD', new THREE.BufferAttribute(D, 1)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m); };
    // близка решетка; под лентата на пистата теренът потъва, за да не я пробива
    const Q = G + 1, Hh = new Float32Array(Q * Q), Dd = new Float32Array(Q * Q);
    for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) {
      const x = this.cx - R + i * step, z = this.cz - R + j * step, N = this.near(x, z);
      let h = this.ground(x, z, N);
      if (N.d < 42) {
        const T = this.T, p = N.p[4]; let best = 1e9, bi = p;
        for (let q = -6; q <= 6; q++) { const k = mod(p + q, T.n), e = (T.x[k] - x) ** 2 + (T.z[k] - z) ** 2; if (e < best) { best = e; bi = k; } }
        const d = (x - T.x[bi]) * T.tz[bi] - (z - T.z[bi]) * T.tx[bi], ext = d > 0 ? T.extL[bi] : T.extR[bi], a = Math.sqrt(best);
        h = a < ext + 1 ? T.y[bi] - 3.0 : Math.min(h, T.y[bi] + (a - ext) * 0.5);
      }
      Hh[j * Q + i] = h; Dd[j * Q + i] = N.d;
    }
    const B = 8, bs = Math.ceil(G / B);
    for (let bj = 0; bj < B; bj++) for (let bi = 0; bi < B; bi++) {
      const i0 = bi * bs, j0 = bj * bs, w = Math.min(bs, G - i0) + 1, h = Math.min(bs, G - j0) + 1; if (w < 2 || h < 2) continue;
      const P = new Float32Array(w * h * 3), D = new Float32Array(w * h), idx = [];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const v = j * w + i, q = (j + j0) * Q + i + i0; P[v * 3] = this.cx - R + (i + i0) * step; P[v * 3 + 1] = Hh[q]; P[v * 3 + 2] = this.cz - R + (j + j0) * step; D[v] = Dd[q];
        if (i && j) idx.push(v - w - 1, v - 1, v, v - w - 1, v, v - w);
      }
      mk(P, D, idx);
    }
    // далечен пръстен с планините
    const A = 420, K = 84, P = new Float32Array((A + 1) * K * 3), D = new Float32Array((A + 1) * K).fill(400), idx = [];
    for (let k = 0; k < K; k++) for (let a = 0; a <= A; a++) {
      const t = a / A * TAU, sx = Math.cos(t), sz = Math.sin(t), sq = (R - 14) / Math.max(Math.abs(sx), Math.abs(sz)), rr = k === 0 ? sq : lerp(sq, 2640 + R, Math.pow(k / (K - 1), 1.25)), v = k * (A + 1) + a;
      const x = this.cx + sx * rr, z = this.cz + sz * rr; P[v * 3] = x; P[v * 3 + 2] = z; P[v * 3 + 1] = this.ground(x, z) - (k === 0 ? 5 : 0.5);
      if (k && a) idx.push(v - A - 2, v - A - 1, v, v - A - 2, v, v - 1);
    }
    mk(P, D, idx);
  }
  sea() {
    const uni = { tN: { value: this.s.waterN }, t: { value: 0 }, sunD: { value: this.sky.sun } };
    const mat = new THREE.MeshStandardMaterial({ color: '#0b4a5e', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.93, envMapIntensity: 1.15 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = VARY + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = VARY + 'uniform sampler2D tN; uniform float t;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `
        float df=length(vViewPosition); vec2 w=(texture2D(tN,vW.xz*.035+t*.012).xy+texture2D(tN,vW.zx*.021-t*.009).xy+texture2D(tN,vW.xz*.0043+t*.002).xy-1.5)*.34/(1.+df*.0012);
        vec3 nW=normalize(vec3(w.x,1.,w.y)); normal=normalize((viewMatrix*vec4(nW,0.)).xyz);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.08,.26,smoothstep(100.,2500.,length(vViewPosition)));');
    };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9000, 4200).rotateX(-Math.PI / 2), mat); m.position.set(this.cx, 0, -2350); if (this.city) { m.scale.z = 2.2; m.position.z = this.cz; } m.receiveShadow = false; this.group.add(m);
    this.tick.push(dt => { uni.t.value += dt; });
  }

  // ── Мантинели, въздушни възглавници, огради ─────────────────────────
  strip(prof, side, test, mat, { u = 1 / 40, off = 0, shadow = true, flip = false } = {}) {
    const { T } = this, n = T.n, W = prof.length, seg = 90;
    for (let c0 = 0; c0 < n; c0 += seg) {
      const P = [], U = [], idx = []; let prev = -1;
      for (let r = 0; r <= Math.min(seg, n - c0); r++) {
        const i = (c0 + r) % n; if (!test(i)) { prev = -1; continue; }
        const e = (side > 0 ? T.extL[i] : T.extR[i]) - 1 + off, base = P.length / 3, y0 = heightAt(T, i * T.ds, side * e);
        for (let k = 0; k < W; k++) { const d = side * (e + prof[k][0]); P.push(T.x[i] + T.tz[i] * d, y0 + prof[k][1], T.z[i] - T.tx[i] * d); const S = (c0 + r) * T.ds * u; U.push(side > 0 !== flip ? S : -S, prof[k][2]); }
        if (prev >= 0) for (let k = 1; k < W; k++) { const a = prev + k - 1, b = prev + k, c = base + k - 1, d = base + k; side > 0 ? idx.push(a, d, b, a, c, d) : idx.push(a, b, d, a, d, c); }
        prev = base;
      }
      if (!idx.length) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(idx);
      const f = g.toNonIndexed(); f.computeVertexNormals(); const m = new THREE.Mesh(f, mat); m.castShadow = shadow; m.receiveShadow = true; this.group.add(m); g.dispose();
    }
  }
  barriers() {
    const { T } = this, night = this.M.night;
    const ads = new THREE.MeshStandardMaterial({ map: TX.adsTexture(), roughness: 0.55, side: THREE.DoubleSide, emissive: night ? '#ffffff' : '#000000', emissiveIntensity: night ? 0.16 : 0 }); if (night) ads.emissiveMap = ads.map;
    const steel = new THREE.MeshStandardMaterial({ color: '#a9aeb3', roughness: 0.38, metalness: 0.85, side: THREE.DoubleSide });
    const fence = new THREE.MeshStandardMaterial({ map: TX.fenceTexture(), transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5 });
    const [ac, g] = TX.canvas(256, 128); for (let i = 0; i < 2; i++) { const a = ['#c9131d', '#e8e8e6'][i]; g.fillStyle = a; g.fillRect(i * 128, 0, 128, 128); const q = g.createLinearGradient(i * 128, 0, i * 128 + 128, 0); q.addColorStop(0, 'rgba(0,0,0,.45)'); q.addColorStop(0.12, 'rgba(0,0,0,0)'); q.addColorStop(0.45, 'rgba(255,255,255,.12)'); q.addColorStop(0.88, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = q; g.fillRect(i * 128, 0, 128, 128); }
    const air = new THREE.MeshStandardMaterial({ map: TX.tex(ac), roughness: 0.6, side: THREE.DoubleSide });
    const wall = [[0, 0, 0], [0, 0.95, 1], [0.35, 0.98, 1], [0.35, 0, 1]];
    const armco = [[0, 0.12, 0], [0, 0.28, 0], [0.07, 0.34, 0], [0, 0.42, 0], [0, 0.5, 0], [0.07, 0.56, 0], [0, 0.64, 0], [0, 0.78, 0], [0.07, 0.84, 0], [0, 0.92, 0]];
    const cushion = [[0.75, 0, 0], [0, 0, 0], [-0.12, 0.35, 0.3], [-0.12, 0.8, 0.7], [0, 1.15, 0.95], [0.3, 1.25, 1], [0.8, 1.15, 1]];
    for (const side of [1, -1]) {
      const gr = side > 0 ? T.gravL : T.gravR, straight = i => { const s = i * T.ds; return s < 330 || s > T.len - 330; };
      const isAir = i => (this.city ? (side > 0 ? T.tyreL : T.tyreR)[i] > 0.7 : gr[i] > 0.6), adZone = i => straight(i) || this.city && !isAir(i) || fbm(i * 0.012 + side * 9, 3, 2) > 0.44;
      this.strip(wall, side, adZone, ads, { u: 1 / 32 });
      this.strip(armco, side, i => !adZone(i) || !adZone((i + 1) % T.n), steel);
      this.strip(cushion, side, isAir, air, { u: 1 / 4.4, off: -0.85 });
      this.strip([[0.5, 0.9, 0], [0.5, 3.6, 2.2], [0.15, 4.0, 2.6]], side, i => this.city ? isAir(i) : straight(i) || gr[i] > 0.3, fence, { u: 1 / 1.25, shadow: false });
      // стълбове на оградата и предпазната шина
      const k = new Kit();
      for (let i = 0; i < T.n; i += 2) { const f = this.city ? isAir(i) : straight(i) || gr[i] > 0.3; if (!f && i % 4) continue; const e = side * ((side > 0 ? T.extL : T.extR)[i] - 0.44), x = T.x[i] + T.tz[i] * e, z = T.z[i] - T.tx[i] * e, y = heightAt(T, i * T.ds, e); k.box(0.09, f ? 3.7 : 1, 0.09, x, y + (f ? 1.85 : 0.45), z, '#84898e'); }
      const m = k.build(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.7 })); m.castShadow = false; this.group.add(m);
    }
  }

  frame(s, d, dy = 0) { // матрица: +z по посоката на пистата, +x вляво
    const { T } = this, i = Math.floor(mod(s, T.len) / T.ds) % T.n, x = T.x[i] + T.tz[i] * d, z = T.z[i] - T.tx[i] * d;
    return new THREE.Matrix4().makeRotationY(T.h[i]).setPosition(x, T.y[i] - 0.3 + dy, z);
  }
  clear(x, z, r) { for (const p of this.pts) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < (r + p[3]) ** 2) return false; return (this.solid ||= []).every(o => (o[0] - x) ** 2 + (o[1] - z) ** 2 > (o[2] + r * 0.2) ** 2); }

  structures() {
    const { T, r } = this, night = this.M.night, k = new Kit(), glow = new Kit(), std = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.15 });
    const crowd = [], hue = ['#d3202a', '#f2f2f2', '#1b4fa0', '#f3c21b', '#20222a', '#2e8b57', '#ea6a1c', '#9fb7d6'];
    const stand = (s, side, len, rows, roof) => {
      const i = Math.floor(mod(s, T.len) / T.ds) % T.n, e = (side > 0 ? T.extL : T.extR)[i] + 5, M = this.frame(s, side * e), c = V(side * (rows * 0.5), 0, 0).applyMatrix4(M);
      if (this.city && [-len / 2, 0, len / 2].some(z => { const p = V(side * 6, 0, z).applyMatrix4(M); return this.city.hit(p.x, p.z, 7) || this.near(p.x, p.z).d < Math.abs(e) + 2; })) return;
      if (roof === 2 && T.def.real && this.near(c.x, c.z).d < Math.abs(e) + 1) return;
      if (roof !== 2 && !this.clear(V(side * 9, 0, 0).applyMatrix4(M).x, V(side * 9, 0, 0).applyMatrix4(M).z, 8)) return;
      for (let z = -len / 2; z <= len / 2; z += 14) { const p = V(side * 7, 0, z).applyMatrix4(M); (this.solid ||= []).push([p.x, p.z, 15]); }
      for (let q = 0; q < rows; q++) {
        const x = side * (q * 0.85), y = 1.6 + q * 0.48;
        k.box(0.85, y + 3, len, x, (y - 3) / 2, 0, q % 2 ? '#9a9da1' : '#8e9196', M); k.box(0.4, 0.09, len, x + side * 0.1, y + 0.4, 0, ['#1b4fa0', '#c81420', '#d8d8d8'][Math.floor(q / 3) % 3], M);
        for (let z = -len / 2 + 0.5; z < len / 2 - 0.4; z += 0.56) { if (Math.abs(mod(z, 14) - 7) < 0.6 || r() > 0.8) continue; crowd.push([V(x, y + 0.02, z + (r() - 0.5) * 0.14).applyMatrix4(M), T.h[i] + (side > 0 ? -Math.PI / 2 : Math.PI / 2), hue[r() * 8 | 0], 0.92 + r() * 0.18, r() * 8 | 0]); }
      }
      const D = rows * 0.85, H = 1.6 + rows * 0.48;
      k.box(0.12, 1, len, -side * 0.5, 2.1, 0, '#d8dadc', M); k.box(0.25, H + 5, len, side * (D + 0.2), (H + 5) / 2 - 2, 0, '#5d6268', M);
      if (roof) { const m = new THREE.Matrix4().makeRotationZ(side * 0.09).premultiply(M.clone().multiply(new THREE.Matrix4().makeTranslation(side * D * 0.48, H + 4.2, 0))); k.box(D + 4, 0.22, len + 1, 0, 0, 0, '#e4e6e8', m); k.box(D + 4, 0.5, 0.3, 0, -0.3, 0, '#7a7f85', m); for (let z = -len / 2; z <= len / 2 + 0.1; z += len / 5) { k.tube(V(side * D, 0, z), V(side * D, H + 5, z), 0.16, '#c9ccd0', M); k.tube(V(side * D, H + 2, z), V(side * 1, H + 3.9, z), 0.09, '#c9ccd0', M); } if (night) glow.box(D * 0.7, 0.05, len * 0.9, 0, -0.32, 0, '#fff4dd', m); }
    };
    for (const z of [-130, -62, 6, 74, 142]) stand(z, -1, 60, 15, 2);
    // трибуни на външната страна на най-бавните завои
    const slow = []; for (let i = 0; i < T.n; i += 3) if (Math.abs(T.k[i]) > 0.012 && Math.abs(T.k[i]) >= Math.abs(T.k[mod(i - 3, T.n)]) && Math.abs(T.k[i]) > Math.abs(T.k[(i + 3) % T.n])) slow.push(i);
    slow.forEach((i, q) => { if (q % 2 === 0) for (const o of [26, -30]) stand(i * T.ds + o, -Math.sign(T.k[i]), 24, 10, q % 4 === 0 ? 1 : 0); });

    // Боксове
    if (!this.city) { const e = Math.max(T.extL[0], 15) + 7, M = this.frame(20, e), L = 170;
      for (let z = -L / 2; z <= L / 2; z += 14) { const p = V(6, 0, z).applyMatrix4(M); this.solid.push([p.x, p.z, 17]); }
      k.box(13, 4.4, L, 6.5, 1.6, 0, '#d9dcdf', M); k.box(14.5, 0.35, L + 2, 5.8, 3.95, 0, '#f3f4f5', M); k.box(10, 3.2, L - 4, 7.5, 5.7, 0, '#20262e', M); k.box(13, 0.3, L, 6, 7.4, 0, '#f3f4f5', M); k.box(0.3, 1, L, 0.1, 8, 0, '#c81420', M);
      for (let q = 0; q < 14; q++) { const z = -L / 2 + 8 + q * 11.9; k.box(0.2, 3, 8.2, -0.08, 1.5, z, '#15181d', M); k.box(0.24, 0.6, 8.6, -0.12, 3.35, z, ['#c81420', '#1b4fa0', '#f3c21b', '#0b7f5a', '#ea6a1c', '#20222a', '#7a2bbf'][q % 7], M); glow.box(0.05, 0.1, 7, -0.2, 2.85, z, '#fff3d6', M); for (let w = 0; w < 4; w++) k.box(0.1, 2.6, 0.12, 2.42, 5.7, z - 4 + w * 2.9, '#c9ced4', M); }
      k.box(5, 18, 7, 9, 8, L / 2 + 5, '#e6e8ea', M); k.box(6.4, 3, 8.4, 9, 18, L / 2 + 5, '#1b232c', M); k.box(6.8, 0.4, 8.8, 9, 19.7, L / 2 + 5, '#f3f4f5', M); }
    // Стартов портал със светофар
    { const M = this.frame(2, 0), a = T.extL[1] - 0.2, b = -T.extR[1] + 0.2, y = 7.2;
      for (const x of [a, b]) { k.box(0.9, y + 1.5, 0.9, x, (y + 1.5) / 2 - 0.4, 0, '#2a2f36', M); }
      k.box(a - b, 1.7, 0.8, (a + b) / 2, y + 0.4, 0, '#14181d', M); k.box(3.6, 0.95, 0.35, 0, y - 1.0, -0.2, '#0a0c0e', M);
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(a - b - 1, 1.3), new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = TX.canvas(2048, 96); g.fillStyle = '#c81420'; g.fillRect(0, 0, 2048, 96); g.fillStyle = '#fff'; g.font = 'italic 900 74px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.def.name.toUpperCase(), 1024, 52); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 2) continue; g.fillRect(i * 24, j * 24, 24, 24); g.fillRect(1760 + i * 24, j * 24, 24, 24); } return TX.tex(c, { repeat: false }); })(), roughness: 0.6, emissive: '#fff', emissiveIntensity: night ? 0.25 : 0 }));
      banner.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition((a + b) / 2, y + 0.4, -0.42))); this.group.add(banner);
      this.lamps = []; for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: '#1a0505' })); m.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(1.3 - q * 0.65, y - 1.0, -0.39))); m.matrixAutoUpdate = false; this.group.add(m); this.lamps.push(m); } }
    // Табели за разстояние преди силно спиране
    { const boards = ['200', '100', '50'].map(t => new THREE.MeshStandardMaterial({ map: TX.boardTexture(t, '#f4f4f2', '#15181c'), roughness: 0.6 })), pg = new THREE.PlaneGeometry(1.15, 1.15);
      let last = -999;
      for (let i = 0; i < T.n; i++) { if (T.vbrake[i] > 38 || T.vline[mod(i - 100, T.n)] < 50 || i - last < 120) continue; let e = i; while (Math.abs(T.k[mod(e, T.n)]) > 0.004) e--; last = i;
        [200, 100, 50].forEach((q, j) => { const s = e * T.ds - q, side = -Math.sign(T.k[i]), ii = Math.floor(mod(s, T.len) / T.ds) % T.n, d = side * ((side > 0 ? T.extL : T.extR)[ii] - 2.2), M = this.frame(s, d, 0.2); const m = new THREE.Mesh(pg, boards[j]); m.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.2, 0))); m.castShadow = true; this.group.add(m); k.box(0.1, 1.2, 0.1, 0, 0.4, 0.08, '#555', M); k.box(1.15, 1.15, 0.05, 0, 1.2, 0.04, '#777', M); }); } }
    // Маршалски постове, знамена, прожектори
    const flags = ['#c81420', '#ffffff', '#f3c21b', '#1b4fa0', '#1f9c5a'];
    for (let s = 60; s < T.len; s += 185) { const i = Math.floor(s / T.ds) % T.n, side = (s / 185 | 0) % 2 ? 1 : -1, d = side * ((side > 0 ? T.extL : T.extR)[i] + 2.4), M = this.frame(s, d), p = V(0, 0, 0).applyMatrix4(M); if (this.near(p.x, p.z).d < Math.abs(d) - 1.5) continue; if (this.city?.hit(p.x, p.z, 2) || this.solid.some(o => Math.hypot(o[0] - p.x, o[1] - p.z) < o[2])) continue;
      k.box(2, 1.9, 2.4, 0, 1, 0, '#e07a1c', M); k.box(2.05, 0.7, 1.9, 0, 1.5, 0, '#1b222a', M); k.box(2.4, 0.15, 2.8, 0, 2.05, 0, '#f0f0f0', M); }
    for (let q = 0; q < 14; q++) { const M = this.frame(-150 + q * 24, this.city ? -T.extR[0] - 1.5 : T.extL[0] + 5.5); k.tube(V(0, 0, 0), V(0, 12, 0), 0.07, '#d5d8db', M); k.box(0.04, 1.5, 2.3, 0, 11, -1.2, flags[q % 5], M); }
    if (night) {
      const spr = [], tex = TX.softDot();
      for (let s = 0, side = 1; s < T.len; s += 62, side = -side) { const i = Math.floor(s / T.ds) % T.n, d = side * ((side > 0 ? T.extL : T.extR)[i] + 3), M = this.frame(s, d), H = 17, p = V(0, 0, 0).applyMatrix4(M); if (this.near(p.x, p.z).d < Math.abs(d) - 2) continue;
        k.tube(V(0, -1, 0), V(0, H, 0), 0.2, '#7e858c', M); k.box(0.5, 1.5, 4.2, -side * 0.2, H, 0, '#2a2f35', M); for (let a = 0; a < 2; a++) for (let b = 0; b < 5; b++) glow.box(0.06, 0.55, 0.62, -side * 0.5, H - 0.35 + a * 0.7, -1.6 + b * 0.8, '#ffffff', M); spr.push(...V(-side * 0.8, H, 0).applyMatrix4(M).toArray()); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spr, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 15, color: col('#cfe0ff').multiplyScalar(0.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.group.add(pts);
    }
    this.group.add(k.build(std));
    if (glow.g.length) { const m = glow.build(new THREE.MeshBasicMaterial({ vertexColors: true, color: col('#ffffff').multiplyScalar(night ? 5 : 1.1) })); m.castShadow = false; this.group.add(m); }
    // Публика
    const base = new THREE.PlaneGeometry(0.62, 1.24).translate(0, 0.55, 0), cm = new THREE.MeshStandardMaterial({ map: TX.crowdTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    cm.onBeforeCompile = s => { s.vertexShader = 'attribute float aI;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vec2((uv.x + aI) / 8., uv.y);'); };
    const cells = new Map(); for (const c of crowd) { const key = Math.round(c[0].x / 90) + ',' + Math.round(c[0].z / 90); (cells.get(key) || cells.set(key, []).get(key)).push(c); }
    const step = this.q.crowd, mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), up = V(0, 1, 0);
    for (const list of cells.values()) {
      const L = list.filter((_, i) => i % step === 0), g = base.clone(), im = new THREE.InstancedMesh(g, cm, L.length), id = new Float32Array(L.length);
      L.forEach((c, i) => { im.setMatrixAt(i, mm.compose(c[0], qq.setFromAxisAngle(up, c[1]), V(1, c[3], 1))); im.setColorAt(i, col(c[2])); id[i] = c[4]; });
      g.setAttribute('aI', new THREE.InstancedBufferAttribute(id, 1)); im.computeBoundingSphere(); im.receiveShadow = true; this.group.add(im); const s = im.boundingSphere; this.lod.push({ x: s.center.x, z: s.center.z, near: im, max: 420 });
    }
  }

  trees() {
    const { id, r, T } = this, kinds = { cherno: ['palm', 'pine2', 'oak'], rila: ['fir', 'fir', 'oak'], desert: ['palm'] }[id], models = {};
    for (const k of new Set(kinds)) models[k] = treeModel(k);
    const cells = new Map(), want = Math.round({ cherno: 1100, rila: 3600, desert: 130 }[id] * this.q.trees * (this.city ? 1.3 : 1));
    let placed = 0;
    for (let tries = 0; tries < want * 14 && placed < want; tries++) {
      let x, z;
      if (tries % 3) { const p = this.pts[r() * this.pts.length | 0], a = r() * TAU, d = p[3] + 8 + r() * r() * 190; x = p[0] + Math.cos(a) * d; z = p[1] + Math.sin(a) * d; }
      else { x = this.cx + (r() - 0.5) * (this.R * 2 - 40); z = this.cz + (r() - 0.5) * (this.R * 2 - 40); }
      if (fbm(x * 0.012 + 40, z * 0.012, 2) < (id === 'rila' ? 0.36 : this.city ? 0.3 : 0.5)) continue;
      const y = this.ground(x, z); if (y < 1.6 && this.sea0 || !this.clear(x, z, this.city ? 3 : 7) || this.city && (!this.city.green(x, z) || this.city.hit(x, z, 4))) continue;
      const palmy = T.def.palms != null ? r() < T.def.palms : this.sea0 && y < 9 && z < -250, kind = id === 'cherno' ? (palmy ? 'palm' : r() < 0.5 ? 'pine2' : 'oak') : id === 'rila' ? (r() < 0.86 ? 'fir' : 'oak') : 'palm';
      const key = kind + Math.round(x / 130) + ',' + Math.round(z / 130); (cells.get(key) || cells.set(key, { kind, l: [] }).get(key)).l.push([x, y - 0.15, z, r() * TAU, 0.72 + r() * 0.62]); placed++;
    }
    for (const [x, z] of this.city?.trees || []) { const key = 'oak' + Math.round(x / 130) + ',' + Math.round(z / 130); (cells.get(key) || cells.set(key, { kind: 'oak', l: [] }).get(key)).l.push([x, this.ground(x, z) - 0.15, z, r() * TAU, 0.62 + r() * 0.35]); }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color();
    for (const { kind, l } of cells.values()) {
      const mk = parts => parts.map(([g, mat], pi) => { const im = new THREE.InstancedMesh(g, mat, l.length); l.forEach((t, i) => { im.setMatrixAt(i, m.compose(V(t[0], t[1], t[2]), q.setFromAxisAngle(up, t[3]), V(t[4], t[4] * (0.92 + (t[3] % 0.2)), t[4]))); if (pi) im.setColorAt(i, c.setHSL(0.2 + (t[3] * 7 % 1) * 0.12, 0.25, 0.62 + (t[4] * 13 % 1) * 0.25)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); this.group.add(im); return im; });
      const hi = mk(models[kind].hi), lo = mk(models[kind].lo), s = hi[0].boundingSphere.center; lo.forEach(o => { o.castShadow = false; });
      this.lod.push({ x: s.x, z: s.z, near: hi, far: lo, sw: this.q.treeLod });
    }
  }
  tufts() {
    const { T, r } = this, dry = this.id === 'desert'; if (dry) return;
    const p = new THREE.PlaneGeometry(0.5, 0.2).translate(0, 0.085, 0), g = mergeGeometries([p, p.clone().rotateY(1.05), p.clone().rotateY(2.1)]);
    const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
    const mat = new THREE.MeshStandardMaterial({ map: TX.tuftTexture(), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1, alphaToCoverage: true });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color(), seg = 36;
    for (let i0 = 0; i0 < T.n; i0 += seg) {
      const l = [];
      for (let j = 0; j < this.q.tufts; j++) {
        const i = Math.floor(i0 + r() * seg) % T.n, side = r() < 0.5 ? 1 : -1, L = side > 0; if ((L ? T.gravL : T.gravR)[i] > 0.3) continue;
        const ext = (L ? T.extL : T.extR)[i] - 1, k = (L ? T.kerbL : T.kerbR)[i] > 0.4 ? 1.7 : 0.35, d = HALF + k + Math.pow(r(), 1.4) * (ext - HALF - k); l.push([i, side * d]);
      }
      if (!l.length) continue;
      const im = new THREE.InstancedMesh(g, mat, l.length);
      l.forEach(([i, d], a) => { const h = 0.35 + r() * 0.5; im.setMatrixAt(a, m.compose(V(T.x[i] + T.tz[i] * d + (r() - 0.5), heightAt(T, i * T.ds, d) - 0.01, T.z[i] - T.tx[i] * d + (r() - 0.5)), q.setFromAxisAngle(up, r() * 6), V(1 + r() * 0.5, h, 1))); im.setColorAt(a, c.setHSL(0.17 + r() * 0.06, 0.3, 0.72 + r() * 0.2).multiplyScalar(this.id === 'rila' ? 1.05 : 1.3)); });
      im.computeBoundingSphere(); im.receiveShadow = true; this.group.add(im); const s = im.boundingSphere.center; this.lod.push({ x: s.x, z: s.z, near: im, max: this.q.grass });
    }
  }

  setLights(n) { this.lamps.forEach((m, i) => m.material.color.set(i < n ? '#ff1408' : '#1a0505').multiplyScalar(i < n ? 7 : 1)); }
  update(dt) { for (const f of this.tick) f(dt); }
  // Подготовка за дадена камера: сенки около нея и ниво на детайл
  prepare(cam, focus) {
    const vis = (o, v) => { if (Array.isArray(o)) for (const q of o) q.visible = v; else o.visible = v; };
    for (const l of this.lod) { const d = Math.hypot(l.x - cam.position.x, l.z - cam.position.z); if (l.far) { vis(l.near, d < l.sw); vis(l.far, d >= l.sw); } else vis(l.near, d < l.max); }
    const L = this.light, S = 92 / (L.shadow.mapSize.x), t = _t.copy(focus);
    // закръгляме до тексел, за да не „плуват“ сенките
    _r.set(0, 1, 0).cross(this.sky.sun).normalize(); _u.copy(this.sky.sun).cross(_r);
    const a = Math.round(t.dot(_r) / S) * S - t.dot(_r), b = Math.round(t.dot(_u) / S) * S - t.dot(_u); t.addScaledVector(_r, a).addScaledVector(_u, b);
    L.target.position.copy(t); L.position.copy(t).addScaledVector(this.sky.sun, 200); L.target.updateMatrixWorld(); L.updateMatrixWorld();
  }
  dispose() { this.scene.traverse(o => { if (o.isMesh || o.isPoints) { o.geometry.dispose(); o.dispose?.(); } }); this.light.shadow.map?.dispose(); this.sky.dispose(); }
}
const _t = V(0, 0, 0), _r = V(0, 0, 0), _u = V(0, 0, 0);

// ── Дървета от „карти“ с листа; далечният вариант е с малко, но по-едри карти ──
const treeCache = {};
function treeModel(kind) {
  if (treeCache[kind]) return treeCache[kind];
  const r = rng(kind.length * 101 + 3), bark = new THREE.MeshStandardMaterial({ color: kind === 'palm' ? '#7d6a50' : '#4a382a', roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ map: TX.leaf(kind === 'palm' ? 'frond' : kind === 'fir' ? 'pine' : 'leaf'), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, alphaToCoverage: true });
  // двустранните карти да не обръщат нормалата – короната се осветява като обем
  leafMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  const bend = (g, cy, k = 1) => { const p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), (p.getY(i) - cy) * k + 0.6, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  const crown = hi => {
    const cards = [];
    if (kind === 'fir') {
      const tiers = hi ? 22 : 9, per = hi ? 7 : 5;
      for (let t = 0; t < tiers; t++) { const f = t / (tiers - 1), y = 2.3 + f * 10.1, L = (1 - f) * 2.9 + 0.7; for (let a = 0; a < per; a++) cards.push(new THREE.PlaneGeometry(L * (hi ? 1.25 : 1.9), L * 1.2).translate(0, L * 0.5, 0).rotateX(2.32 - f * 0.25 + (r() - 0.5) * 0.35).rotateY(a / per * TAU + t * 1.3).translate(0, y, 0)); }
      cards.push(new THREE.PlaneGeometry(0.9, 1.8).translate(0, 12.9, 0), new THREE.PlaneGeometry(0.9, 1.8).rotateY(1.57).translate(0, 12.9, 0));
      return bend(mergeGeometries(cards), 5, 0.35);
    }
    if (kind === 'palm') {
      const N = hi ? 22 : 9;
      for (let i = 0; i < N; i++) { const g = new THREE.PlaneGeometry(hi ? 1.5 : 2.2, 3.9, hi ? 2 : 1, 5), p = g.attributes.position, dr = 0.5 + r() * 0.9; for (let v = 0; v < p.count; v++) { const t = p.getY(v) / 3.9 + 0.5; p.setXYZ(v, p.getX(v), Math.sin(t * 1.5) * 1.25 * (1.2 - dr) - t * t * 2.3 * dr - Math.abs(p.getX(v)) * 0.35, t * 3.5); } g.rotateY(i * 2.4 + r() * 0.3).translate(0.75, 7.9, 0); cards.push(g); }
      return bend(mergeGeometries(cards), 7);
    }
    const umb = kind === 'pine2', N = hi ? (umb ? 70 : 95) : (umb ? 16 : 20), sz = hi ? 2.0 : 3.6, cy = umb ? 8.2 : 5.4;
    for (let i = 0; i < N; i++) { const a = r() * TAU, u = r() * 2 - 1, q = Math.pow(r(), 0.4), s = Math.sqrt(1 - u * u) * q; cards.push(new THREE.PlaneGeometry(sz, sz).rotateX(r() * 3).rotateY(r() * TAU).translate(Math.cos(a) * s * (umb ? 3.9 : 3.2), cy + u * q * (umb ? 1.35 : 3.1), Math.sin(a) * s * (umb ? 3.9 : 3.2))); }
    return bend(mergeGeometries(cards), cy);
  };
  const trunk = seg => { if (kind === 'palm') { const g = new THREE.CylinderGeometry(0.16, 0.26, 8.2, seg, 5).translate(0, 4.1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (p.getY(i) / 8.2) ** 2 * 0.75); return g; } const h = { fir: 11, oak: 5, pine2: 8 }[kind]; return new THREE.CylinderGeometry(0.08, kind === 'fir' ? 0.24 : 0.3, h, seg).translate(0, h / 2, 0); };
  return treeCache[kind] = { hi: [[trunk(8), bark], [crown(true), leafMat]], lo: [[trunk(4), bark], [crown(false), leafMat]] };
}
