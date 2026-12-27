// Кинематографична обработка на картината: блясък, размиване от скоростта, цветове, винетка.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const Final = {
  uniforms: { tDiffuse: { value: null }, blur: { value: 0 }, exp: { value: 1 }, sat: { value: 1.05 }, time: { value: 0 }, asp: { value: 1 }, hit: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float blur,exp,sat,time,asp,hit;
    float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
    vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537, b=c*(.983729*c+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
    void main(){
      vec2 c=v-vec2(.5,.54), q=c*vec2(asp,1.); float r=length(q); float k=blur*smoothstep(.20,.75,r);
      vec3 s=vec3(0.); if(k>.0004){ float j=h(gl_FragCoord.xy+time); for(int i=0;i<9;i++) s+=min(texture2D(tDiffuse,v-c*k*((float(i)+j)/9.)).rgb,vec3(12.)); s/=9.; } else s=texture2D(tDiffuse,v).rgb;
      s*=exp; s=aces(s/.6); float l=dot(s,vec3(.2126,.7152,.0722)); s=mix(vec3(l),s,sat);
      s*=1.-.30*smoothstep(.45,1.05,length(c*vec2(1.25,1.1))*1.35); s=mix(s,vec3(.6,.04,.03),hit*.35*smoothstep(.3,.8,r));
      s=mix(12.92*s,1.055*pow(max(s,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,s)); s+=(h(gl_FragCoord.xy*.7+time)-.5)*.016;
      gl_FragColor=vec4(s,1.); }`,
};

export class View {
  constructor(renderer, scene, cam, q) {
    this.r = renderer; this.cam = cam; this.q = q; this.w = this.h = 0;
    const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: q.msaa });
    this.c = new EffectComposer(renderer, rt); this.rp = new RenderPass(scene, cam); this.c.addPass(this.rp);
    if (q.bloom) { this.bloom = new UnrealBloomPass(new THREE.Vector2(16, 16), 0.32, 0.55, 1.35); this.c.addPass(this.bloom); }
    this.f = new ShaderPass(Final); this.c.addPass(this.f);
  }
  size(w, h, pr) { const k = w + 'x' + h + 'x' + pr.toFixed(2); if (k === this.k) return; this.k = k; this.c.setPixelRatio(pr); this.c.setSize(w, h); this.f.uniforms.asp.value = w / h; }
  render(scene, x, y, w, h, u) {
    this.rp.scene = scene; Object.assign(this.f.uniforms.blur, { value: u.blur }); this.f.uniforms.exp.value = u.exp; this.f.uniforms.sat.value = u.sat; this.f.uniforms.hit.value = u.hit; this.f.uniforms.time.value = u.time % 7;
    this.r.setViewport(x, y, w, h); this.r.setScissor(x, y, w, h); this.r.setScissorTest(true); this.c.render();
  }
  dispose() { this.c.passes.forEach(p => p.dispose?.()); this.c.renderTarget1.dispose(); this.c.renderTarget2.dispose(); }
}
