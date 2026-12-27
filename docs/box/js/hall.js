// ===== Зала, ринг, публика, светлини =====
let posters_=()=>{};
let fewer=()=>{};// по-малко публика при бавен компютър
let crowdU={t:{value:0},e:{value:.2},c:{value:0},r:{value:0},b:{value:0},g:{value:0}},matTex,matDraw;
const POST=['Образование\nбез раници','Хайде, нашите!','Българи, юнаци!','Ти можеш!','Давай, шампионе!','БЪЛГАРИЯ','Образование\nбез раници','Сила и чест!'];
// слива геометрии и пази към коя част е всяка точка: 0 тяло, 1 глава, 2 горна част на ръката, 3 долна, 4 длан
function merge(L){let P=[],N=[],A=[],I=[],o=0;for(const[g,pt,sd,mv]of L){const p=g.attributes.position,n=g.attributes.normal,ix=g.index;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i)+(mv||0),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));A.push(pt,sd)}for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+o);o+=p.count}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('pt',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);return g}
function fanGeo(hi){const t=uni([E([0,.3,0],[.165,.2,.11]),C([-.145,.455,-.005],[.145,.455,-.005],.062),E([0,.1,.01],[.16,.14,.13]),C([0,.48,0],[0,.62,.012],.05),...mir([C([.09,.06,.02],[.11,.07,.42],.082,.066),C([.11,.05,.42],[.11,-.36,.42],.062,.045),E([.11,-.4,.47],[.045,.04,.1])])],.05);
  const h=uni([E([0,.118,-.008],[.079,.102,.096]),E([0,.075,.025],[.063,.085,.067]),E([0,.03,.03],[.052,.045,.055]),C([0,.092,.092],[0,.06,.112],.008,.014),...mir([E([.081,.082,-.005],[.013,.03,.02])]),E([0,.14,-.022],[.088,.098,.1])],.02),r=hi?.0155:.029;
  const body=mesh(t,[-.3,-.46,-.2],[.3,.66,.62],hi?.044:.07),head=mesh(h,[-.12,-.05,-.15],[.12,.27,.16],r),L=[[body,0,0],[head,1,0]];
  for(const s of[1,-1]){const u=new THREE.CapsuleGeometry(.046,.2,2,hi?8:5),f=new THREE.CapsuleGeometry(.036,.19,2,hi?8:5),d=new THREE.SphereGeometry(.05,hi?9:6,hi?7:4);d.scale(.8,1.25,.5);L.push([u,2,s,-.12],[f,3,s,-.11],[d,4,s,-.275])}return merge(L)}
const FANV=`
uniform float uT,uE,uC,uR,uB,uG;attribute vec3 tm;attribute vec2 pt;attribute vec3 ph;attribute vec3 sc;attribute vec3 st;varying vec3 vL;varying vec3 vC;varying vec3 vS;varying float vP;varying float vW;
vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
float act(){if(ph.z>1.5)return 1.;float e=uE+.13*sin(uT*.43+ph.x*3.)+(tm.x>.5?uR:tm.x<-.5?uB:0.);return max(smoothstep(ph.y,ph.y+.14,e),uC*step(ph.y,.8)*(uR>uB+.2?step(-.5,tm.x):uB>uR+.2?step(tm.x,.5):1.))*(1.-uG);}
vec3 arm(vec3 p,float t){float w=act();if(pt.x<1.5)return p;float sd=pt.y,b=uT*mix(4.5+ph.y*4.,6.6,uC)+ph.x*(1.-uC);
 float cl=step(.5,ph.z)*step(ph.z,1.5),gs=uG*step(.4,ph.y)*step(ph.z,1.5);if(pt.x>2.5){p=rX(p,mix(mix(-1.35,mix(-.4,-1.0,cl),w),-2.35,gs));p.y-=.25*t;}
 p=rX(p,mix(-.32-1.75*gs,mix(-2.75+.18*sin(b),-1.05,cl)*step(ph.z,1.5)+step(1.5,ph.z)*-2.98,w));
 float wave=mix(-.28-.24*sin(b),-.42+.2*sin(b*1.5),cl);if(ph.z>1.5)wave=-.1+.05*sin(b*.4)*sd;p=rZ(p,sd*mix(.14,wave,w));return p+vec3(sd*.19,.45,0.)*t;}
float hop(){float w=act();return ph.z>1.5?abs(sin(uT*2.2+ph.x))*.03:w*(.05+abs(sin(uT*(4.+ph.y*2.)+ph.x*(1.-uC)))*.1);}
`;
let crowdL=[],farM=null,keyL=null,envMk=()=>{};
function hall(scene,ren,logo){
  scene.background=new THREE.Color('#050c1f');scene.fog=new THREE.Fog('#050c1f',9,30);
  // отражения: малка „студийна“ стая
  const es=new THREE.Scene();es.background=new THREE.Color('#0b1430');const pl=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  pl(0,8,0,7,7,'#fff4e2',7);pl(8,4,3,3,5,'#ffe0c0',2.5);pl(-8,4,-3,3,5,'#a9c8ff',3);pl(0,-5,0,12,12,'#2a5db8',.35);
  envMk=()=>{const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()};envMk();
  scene.add(new THREE.HemisphereLight('#cfe0ff','#28427a',.35));
  const sp=keyL=new THREE.SpotLight('#fff3e0',150,0,.62,.55,2);sp.position.set(1.6,8.2,1.2);sp.target.position.set(0,0,0);sp.castShadow=true;sp.shadow.mapSize.set(2048,2048);sp.shadow.camera.near=4;sp.shadow.camera.far=11;sp.shadow.bias=-.0004;sp.shadow.normalBias=.012;sp.shadow.radius=4;scene.add(sp,sp.target);
  const d1=new THREE.DirectionalLight('#ffd9b8',.9);d1.position.set(6,4,-5);const d2=new THREE.DirectionalLight('#9dc0ff',1.1);d2.position.set(-6,4,4);scene.add(d1,d2);for(const[x,z]of[[3.5,3.5],[-3.5,-3.5]]){const l=new THREE.DirectionalLight('#ffe9d6',.42);l.position.set(x,1.4,z);scene.add(l)}
  const std=(c,r=.6,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}),box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);scene.add(b);return b};
  // платно
  const cv=document.createElement('canvas');cv.width=cv.height=2048;const g=cv.getContext('2d');matTex=new THREE.CanvasTexture(cv);matTex.colorSpace=THREE.SRGBColorSpace;matTex.anisotropy=8;
  matDraw=()=>{g.fillStyle='#1f4f9c';g.fillRect(0,0,2048,2048);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,10,40'},${Math.random()*.035})`;const r=Math.random()*26;g.fillRect(Math.random()*2048,Math.random()*2048,r,r*.4)}
    g.strokeStyle='#ffffffd0';g.lineWidth=10;g.strokeRect(170,170,1708,1708);g.fillStyle='#d3202e';g.beginPath();g.moveTo(170,1878);g.lineTo(170,1520);g.lineTo(528,1878);g.fill();g.fillStyle='#0a2a66';g.beginPath();g.moveTo(1878,170);g.lineTo(1878,528);g.lineTo(1520,170);g.fill();
    if(logo&&logo.width){g.globalAlpha=.92;g.drawImage(logo,1024-480,1024-112,960,224);g.globalAlpha=1}matTex.needsUpdate=true};matDraw();
  const fl=box(7.4,.12,7.4,[0,0,1,0,0,0].map(i=>i?new THREE.MeshStandardMaterial({map:matTex,roughness:.88}):std('#e9edf5')),0,-.06,0);fl.receiveShadow=true;
  // престилка с надпис
  const ac=document.createElement('canvas');ac.width=2048;ac.height=256;const a=ac.getContext('2d');a.fillStyle='#0a2a66';a.fillRect(0,0,2048,256);a.fillStyle='#d3202e';a.fillRect(0,0,2048,22);if(logo&&logo.width){for(const x of[90,800,1510])a.drawImage(logo,x,80,450,105)}
  const at=new THREE.CanvasTexture(ac);at.colorSpace=THREE.SRGBColorSpace;const ap=new THREE.MeshStandardMaterial({map:at,roughness:.8,emissive:'#ffffff',emissiveMap:at,emissiveIntensity:.12});
  for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1),ap);p.position.set(Math.sin(i*Math.PI/2)*3.7,-.62,Math.cos(i*Math.PI/2)*3.7);p.rotation.y=i*Math.PI/2;scene.add(p)}
  // стълбове и въжета
  const K=3.12,cor=[[-1,1,'#d3202e'],[1,-1,'#1c55c4'],[1,1,'#f1f3f8'],[-1,-1,'#f1f3f8']];
  for(const[x,z,c]of cor){const p=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1.55,20),std('#9aa3b5',.3,{metalness:.8}));p.position.set(x*(K+.16),.72,z*(K+.16));p.castShadow=true;scene.add(p);
    const q=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.98,6,16),std(c,.45));q.position.set(x*(K+.05),.83,z*(K+.05));q.scale.set(1,1,1);q.castShadow=true;scene.add(q)}
  const rc=['#f4f4f4','#d3202e','#f4f4f4','#1c55c4'];
  [.42,.72,1.02,1.32].forEach((y,j)=>{for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1,-.5,0,.5,1].map(t=>V(t*K,-(1-t*t)*.02,(1-t*t)*.03))),24,.0185,10),std(rc[j],.5));r.position.set(Math.sin(i*Math.PI/2)*K,y,Math.cos(i*Math.PI/2)*K);r.rotation.y=i*Math.PI/2;r.castShadow=true;scene.add(r)}});
  // под, трибуни
  const gr=new THREE.Mesh(new THREE.CircleGeometry(40,40),std('#10182c',.55));gr.rotation.x=-Math.PI/2;gr.position.y=-1.1;scene.add(gr);crowdL.push(gr);
  const st=std('#121a30',.9),N=7;for(let i=0;i<N;i++)for(let s=0;s<4;s++){const r=6.7+i*1.15,b=box(r*2+1.15,.5+i*.5,1.15,st,0,-1.1+(.5+i*.5)/2,0),an=s*Math.PI/2;b.position.x=Math.sin(an)*r;b.position.z=Math.cos(an)*r;b.rotation.y=an;crowdL.push(b)}
  // публика: хора с лица и ръце; близките редове са по-подробни
  const near=[],far=[],sk=['#f0c4a4','#dba07c','#c98a63','#a8683f','#e8b694'],hr=['#1c120c','#3d2616','#6b4423','#a87b45','#7b7b80','#b5652f','#0c0a0a'],pc=['#c7323c','#2f6fd8','#e9edf5','#3a4a70','#3f9a55','#8a93a8','#22305a','#e7a83a','#7b4aa0','#46b0b8'];
  const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},pick=a=>a[Math.random()*a.length|0],posters=[];
  for(let i=0;i<N;i++){const r=6.7+i*1.15;for(let s=0;s<4;s++){let k=0;for(let x=-r;x<r-.3;x+=.64){k++;if(Math.random()>.93)continue;const an=s*Math.PI/2,c=Math.cos(an),q=Math.sin(an),px=x+Math.random()*.12,z=r+(Math.random()-.5)*.1,post=i<5&&(k+i*4+s*2)%9===4,tr_=Math.random(),tm=tr_<.33?1:tr_<.66?-1:0;
    const o={x:px*c+z*q,y:-1.1+.5+i*.5+.42,z:-px*q+z*c,ry:Math.atan2(-(px*c+z*q),-(-px*q+z*c))+(Math.random()-.5)*.3,s:.92+Math.random()*.18,ph:[Math.random()*6.3,.1+Math.random()*.9,post?2:Math.random()<.35?1:0],tm:[tm,0,0],sc:C3(tm&&Math.random()<.7?(tm>0?pick(['#d3202e','#b3121c','#e8454f']):pick(['#1f62d6','#2f7df0','#1b3f9a'])):pick(pc)),st:[Math.random(),Math.random(),Math.random()]};(i<2?near:far).push(o);if(post)posters.push(o)}}}
  const inst=(geo,mt,L,u)=>{const m=new THREE.InstancedMesh(geo,mt,L.length),o=new THREE.Object3D();L.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.y=p.ry;o.scale.setScalar(p.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});for(const a of['ph','sc','st','tm'])geo.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(p=>p[a])),3));m.frustumCulled=false;scene.add(m);crowdL.push(m);return m};
  const HC=hr.map(g3),SK=sk.map(g3),sel=(a,v)=>a.reduceRight((r,c,i)=>r?`mix(${c},${r},step(${((i+1)/a.length).toFixed(3)},${v}))`:c,'');
  const fm=new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.5});fm.onBeforeCompile=s=>{s.uniforms.uT=crowdU.t;s.uniforms.uE=crowdU.e;s.uniforms.uC=crowdU.c;s.uniforms.uR=crowdU.r;s.uniforms.uB=crowdU.b;s.uniforms.uG=crowdU.g;s.uniforms.uToon=TOON;
    s.vertexShader=FANV+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=arm(normal,0.);').replace('#include <begin_vertex>','vec3 transformed=arm(position,1.);if(pt.x>.5&&pt.x<1.5){transformed=rZ(position,.07*sin(uT*1.1+ph.x*5.))*1.12+vec3(0.,.6,.008);}transformed.y+=hop();vL=position;vC=sc;vS=st;vP=pt.x;vW=act();');
    s.fragmentShader='uniform float uToon;varying vec3 vL,vC,vS;varying float vP,vW;\n'+s.fragmentShader.replace('#include <color_fragment>',`vec3 p=vL,sk=${sel(SK,'vS.x')},ha=${sel(HC,'vS.y')},c;float ax=abs(p.x);
     if(vP<.5){c=vC;if(vS.z>.45&&vS.z<.7&&ax<.035+.05*(p.y-.2)&&p.z>.03&&p.y>.12)c=vec3(.8);if(p.y<.1&&p.z>.12||p.y<.03)c=vec3(.035,.045,.08);if(p.y>.505)c=sk;
       if(vS.z>.86&&p.y>.44&&p.y<.545)c=p.y>.51?vec3(.9):p.y>.475?vec3(0.,.3,.15):vec3(.67,.02,.01);}
     else if(vP<1.5){c=sk;float hl=p.z>.0?.158-ax*.35+.012*step(.4,vS.z):mix(.03,-.02,step(.55,vS.z));float back=smoothstep(.03,-.01,p.z);if(p.y>mix(.158-ax*.3,hl,back)||(ax>.062&&p.y>.1&&p.z<.05))c=ha;if(vS.z<.1&&p.y>.09)c=mix(sk,c,.12);
       if(vS.z>.9&&p.y>.135)c=vC;
       float ey=length(vec2(ax-.031,(p.y-.088)*1.45));if(p.z>.04){if(ey<.0145)c=vec3(.85);if(ey<.0078)c=vec3(.03,.02,.02);float bw=abs(p.y-.112-vW*.008);if(bw<.0045&&ax>.014&&ax<.049)c=ha*.7;
        float mo=length(vec2(p.x/.026,(p.y-.03-ax*ax*(8.-vW*5.))/(.0045+.014*vW)));if(mo<1.)c=mix(vec3(.45,.13,.11),vec3(.12,.02,.02),vW);if(mo<1.&&vW>.5&&p.y>.036)c=vec3(.85);
        if(vS.z>.3&&vS.z<.38&&p.y<.055&&mo>1.)c=mix(c,ha,.65);c=mix(c,c*vec3(1.1,.7,.65),.35*exp(-900.*dot(vec2(ax-.045,p.y-.058),vec2(ax-.045,p.y-.058))));}}
     else c=vP<2.5?vC:vP<3.5&&vS.z>.4?vC:sk;diffuseColor.rgb=c*.78;`).replace('#include <opaque_fragment>',TOONF.replace('uT>','uToon>')+'#include <opaque_fragment>')};
  inst(fanGeo(true),fm,near);const fr=inst(fanGeo(false),fm,far);farM=fr;fewer=()=>{fr.count=far.filter(p=>p.y<-1.1+.5+2.5+.42).length};
  // плакати
  const pc2=document.createElement('canvas');pc2.width=1024;pc2.height=1024;const pg=pc2.getContext('2d'),dp=fl=>POST.forEach((t,i)=>{const x=(i%2)*512,y=(i>>1)*256;pg.save();pg.beginPath();pg.rect(x,y,512,256);pg.clip();const bg=['#ffffff','#ffd84a','#ffffff','#fff3c9','#ffffff','#ffffff','#0a2a66','#fff'][i];pg.fillStyle=bg;pg.fillRect(x,y,512,256);
    if(t==='БЪЛГАРИЯ'){pg.fillStyle='#00966e';pg.fillRect(x,y+85,512,86);pg.fillStyle='#d62612';pg.fillRect(x,y+171,512,85)}pg.fillStyle=i===6?'#fff':i===5?'#10224a':['#0a2a66','#b3121c','#00704f','#0a2a66','#b3121c','','','#0a2a66'][i];pg.textAlign='center';pg.textBaseline='middle';const L=t.split('\n');let f=110;do{pg.font=`700 ${f}px Lato,"Arial Narrow",sans-serif`;f-=4}while(Math.max(...L.map(l=>pg.measureText(l).width))>460);f=Math.min(f,L.length>1?84:120);pg.font=`700 ${f}px Lato,sans-serif`;
    pg.translate(x+256,y+128);pg.rotate((i%3-1)*.02);L.forEach((l,j)=>pg.fillText(l,0,(j-(L.length-1)/2)*f*1.12));if(fl&&[0,3,4,6].includes(i))pg.drawImage(fl[i===0||i===4?0:1],-256,-128,512,256);pg.restore()});dp();
  const ptx=new THREE.CanvasTexture(pc2);ptx.colorSpace=THREE.SRGBColorSpace;ptx.anisotropy=8;const pgm=new THREE.PlaneGeometry(.92,.46);pgm.translate(0,1.17,.07);pgm.setAttribute('cell',new THREE.InstancedBufferAttribute(new Float32Array(posters.map((_,i)=>i*5%8)),1));
  const pmt=new THREE.MeshStandardMaterial({map:ptx,roughness:.9,side:2,envMapIntensity:.4,color:'#ffffff'});pmt.onBeforeCompile=s=>{s.uniforms.uT=crowdU.t;s.vertexShader='uniform float uT;attribute vec3 ph;attribute float cell;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+mod(cell,2.))*.5,(uv.y+3.-floor(cell*.5))*.25);').replace('#include <begin_vertex>','vec3 transformed=position;float sw=.05*sin(uT*1.8+ph.x);transformed.x+=(position.y-.45)*-sw;transformed.y+=abs(sin(uT*2.2+ph.x))*.03+position.x*sw;')};
  posters_=fl=>{dp(fl);ptx.needsUpdate=true};
  inst(pgm,pmt,posters);
  // прожектори
  const tm=std('#20283c',.5,{metalness:.6});for(const s of[-1,1]){box(9,.12,.12,tm,0,6.2,s*3.4);box(.12,.12,9,tm,s*3.4,6.2,0)}
  const lm=new THREE.MeshBasicMaterial({color:new THREE.Color('#fff6e6').multiplyScalar(3),fog:false}),bm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float h;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.75,.85,1.),f*f*h*h*.11);}'});
  for(let i=0;i<8;i++){const an=i*Math.PI/4+Math.PI/8,x=Math.cos(an)*3.4,z=Math.sin(an)*3.4,l=new THREE.Mesh(new THREE.CircleGeometry(.17,20),lm);l.position.set(x,6.1,z);l.lookAt(0,0,0);scene.add(l);
    const c=new THREE.Mesh(new THREE.CylinderGeometry(.17,1.5,6.2,28,1,true),bm);c.position.set(x*.72,3,z*.72);c.quaternion.setFromUnitVectors(UP,V(x*.56,6.2,z*.56).normalize());scene.add(c)}
}
// ===== Звук (синтезиран) =====
let AC,mas,cg;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();mas=AC.createGain();mas.gain.value=.7;mas.connect(AC.destination);
  const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*5*(.7+.3*Math.sin(i/9000))}
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;cg=AC.createGain();cg.gain.value=.05;s.connect(f).connect(cg).connect(mas);s.start();loadClips()}catch(e){AC=null}}
function cheer(v){if(!AC||G.gym)return;const t=AC.currentTime;cg.gain.cancelScheduledValues(t);cg.gain.setTargetAtTime(.04+v*.2,t,.08);cg.gain.setTargetAtTime(.035+.07*(G.hy||0),t+.4+v,.7)}
function thud(p,block){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(block?210:150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.25+p*.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(mas);o.start(t);o.stop(t+.2);noise(block?900:1800,.05,.18+p*.25)}
function noise(fr,d,v){if(!AC)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fr;g.gain.value=v;s.connect(f).connect(g).connect(mas);s.start()}
function bell(n=1){if(!AC)return;for(let k=0;k<n;k++)[660,1320,1985,2790].forEach((h,i)=>{const t=AC.currentTime+k*.28,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=h;g.gain.setValueAtTime(.22/(i+1),t);g.gain.exponentialRampToValueAtTime(.0008,t+1.5);o.connect(g).connect(mas);o.start(t);o.stop(t+1.6)})}
function tick(){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=520;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(mas);o.start(t);o.stop(t+.13)}

// записани гласове: съдия и публика (audio/*.mp3 или вградени в window.SNDB64)
const CR=['c_red','c_blue','c_red2','c_blue2','c_more','c_getup','s_red0','s_red1','s_blue0','s_blue1','s_hands0','s_hold0','s_legs0','s_super0','s_dodge0'];
const CLIPS=['gasp','yeah','clap',...CR.flatMap(c=>[c+'_bg',c+'_en']),'nashite','yunatsi','talk_bg','talk_en','box_bg','box_en','stop_bg','stop_en',...Array.from({length:10},(_,i)=>['n'+(i+1)+'_bg','n'+(i+1)+'_en']).flat()],BUF={};
async function loadClips(){for(const n of CLIPS){try{let ab;if(window.SNDB64){const b=atob(SNDB64[n]);ab=Uint8Array.from(b,c=>c.charCodeAt(0)).buffer}else ab=await(await fetch('audio/'+n+'.mp3')).arrayBuffer();BUF[n]=await AC.decodeAudioData(ab)}catch(e){dbg('звук '+n+': '+e.message)}}}
let voice=null;
function play(n,v=1,isVoice,pan=0){if(!AC||!BUF[n])return 0;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[n];g.gain.value=v;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;s.connect(g).connect(p).connect(mas)}else s.connect(g).connect(mas);s.start();if(isVoice){hush();voice=s}return s.buffer.duration}
function hush(){try{voice&&voice.stop()}catch(e){}voice=null}
const speak=n=>play(n+'_'+lang,1.1,true);

// шампионски колан: лента, която се увива около кръста
class Belt{
  constructor(scene){this.g=new THREE.Group();scene.add(this.g);this.g.visible=false;const n=this.n=56,G=this.geo=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array((n+1)*4*3),3));const I=[];for(let i=0;i<n;i++)for(const[a,b]of[[0,1],[1,3],[3,2],[2,0]]){const p=i*4+a,q=i*4+b;I.push(p,q,p+4,q,q+4,p+4)}G.setIndex(I);
    this.m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:'#15110f',roughness:.45,side:2}));this.m.castShadow=true;this.m.frustumCulled=false;this.g.add(this.m);
    const cv=this.cv=document.createElement('canvas');cv.width=cv.height=512;this.tx=new THREE.CanvasTexture(cv);this.tx.colorSpace=THREE.SRGBColorSpace;const gold=new THREE.MeshStandardMaterial({color:'#e8b23a',metalness:1,roughness:.24}),face=new THREE.MeshStandardMaterial({map:this.tx,metalness:.75,roughness:.3});
    const plate=(r,h,f)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.04,h,48),[gold,f||gold,gold]);m.geometry.rotateX(Math.PI/2);m.geometry.rotateZ(-Math.PI/2);m.castShadow=true;const w=new THREE.Group();w.add(m);this.g.add(w);return w};
    this.pl=[[0,plate(.092,.014,face)],[.155,plate(.05,.011)],[-.155,plate(.05,.011)],[.25,plate(.032,.009)],[-.25,plate(.032,.009)]];this.draw()}
  draw(ring){const c=this.cv.getContext('2d'),t=lang==='en'?'CHAMPION':'ШАМПИОН';c.fillStyle='#e2a92f';c.fillRect(0,0,512,512);c.save();c.translate(256,256);c.strokeStyle='#8a5a10';c.lineWidth=10;for(const r of[238,176]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle='#b3121c';c.beginPath();c.arc(0,0,170,0,7);c.fill();c.fillStyle='#ffe08a';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?42:104;c.lineTo(Math.cos(a)*r,Math.sin(a)*r-22)}c.fill();c.font='700 62px Lato,sans-serif';c.textAlign='center';c.fillText(t,0,128,310);c.fillStyle='#5c3a06';if(ring){const s=ring+' • ';c.font='700 38px Lato,sans-serif';for(let i=0;i<s.length;i++){c.save();c.rotate(i/s.length*2*Math.PI-Math.PI*.95);c.fillText(s[i],0,-193);c.restore()}}else for(let i=0;i<24;i++){c.beginPath();c.arc(Math.cos(i*Math.PI/12)*207,Math.sin(i*Math.PI/12)*207,9,0,7);c.fill()}c.restore();this.tx.needsUpdate=true}
  // w: 0 = изпъната в ръцете, 1 = увита; rx,rz = обиколка на кръста
  shape(w,rx,rz){const P=this.geo.attributes.position,len=2*Math.PI*Math.sqrt((rx*rx+rz*rz)/2),at=u=>{const a=u*2*Math.PI,x=Math.sin(a)*rx,z=Math.cos(a)*rz-rz*(1-w),fx=u*len*.92,fz=-u*u*.22,k=w;return[mix(fx,x,k),mix(-u*u*.5,0,k),mix(fz,z+rz*(1-w),k)]};
    for(let i=0;i<=this.n;i++){const u=i/this.n-.5,p=at(u),q=at(u+.002),dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*.007,nz=dx/l*.007,h=.036;[[0,1],[0,-1],[1,1],[1,-1]].forEach(([o,s],j)=>P.setXYZ(i*4+j,p[0]+nx*o,p[1]+h*s,p[2]+nz*o))}
    P.needsUpdate=true;this.geo.computeVertexNormals();for(const[d,m]of this.pl){const u=d/len,p=at(u),q=at(u+.004);m.position.set(...p);m.rotation.set(0,-Math.atan2(q[2]-p[2],q[0]-p[0]),0);m.translateZ(.009)}}
}

// златен медал с лента; координатите са спрямо гърдите
class Medal{
  constructor(scene){const g=this.g=new THREE.Group();scene.add(g);g.visible=false;const c=new THREE.CatmullRomCurve3([[0,.262,-.07],[.075,.245,-.03],[.092,.2,.055],[.05,.1,.118],[0,.02,.128],[-.05,.1,.118],[-.092,.2,.055],[-.075,.245,-.03]].map(p=>V(...p)),true),n=80,P=[],I=[],C=[],cc=[[1,1,1],[0,.3,.16],[.68,.02,.01]];
    // лента в три цвята
    for(let i=0;i<=n;i++){const p=c.getPoint(i/n),t=c.getTangent(i/n),w=V(p.x,0,p.z-.02).normalize().cross(t).normalize();for(let j=0;j<6;j++){const k=((j+1)>>1)/3-.5,q=p.clone().addScaledVector(w,k*.03);P.push(q.x,q.y,q.z);C.push(...cc[j>>1])}}
    for(let i=0;i<n;i++)for(const j of[0,2,4]){const a=i*6+j;I.push(a,a+1,a+6,a+1,a+7,a+6)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();g.add(new THREE.Mesh(G,new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.7})));
    const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle='#e9b437';x.fillRect(0,0,256,256);x.translate(128,128);x.strokeStyle='#8a5a10';x.lineWidth=6;x.beginPath();x.arc(0,0,112,0,7);x.stroke();x.fillStyle='#a06c12';for(const s of[-1,1])for(let i=0;i<8;i++){const a=.45+i*.3;x.save();x.rotate(s*a+Math.PI);x.translate(0,-86);x.rotate(s*.6);x.beginPath();x.ellipse(0,0,7,17,0,0,7);x.fill();x.restore()}x.font='700 104px Lato,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('1',0,6);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const gold=new THREE.MeshStandardMaterial({color:'#eab53a',metalness:1,roughness:.22}),d=new THREE.Mesh(new THREE.CylinderGeometry(.052,.052,.009,48),[gold,new THREE.MeshStandardMaterial({map:tx,metalness:.8,roughness:.28}),gold]);d.geometry.rotateX(Math.PI/2);d.geometry.rotateZ(-Math.PI/2);d.position.set(0,-.032,.136);d.castShadow=true;g.add(d)}
}
