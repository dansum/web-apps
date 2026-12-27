// ===== Тела: гладки повърхности от прости форми (SDF), превърнати в мрежа и вързани за скелет =====
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),UP=V(0,1,0);
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=t=>{t=cl(t);return t*t*(3-2*t)};
// форми: c = капсула с два радиуса, e = елипсоид
const C=(a,b,r,s=r)=>({c:1,a,b,r,s}),E=(o,r)=>({o,r});
const mir=l=>l.flatMap(p=>[p,p.c?C([-p.a[0],p.a[1],p.a[2]],[-p.b[0],p.b[1],p.b[2]],p.r,p.s):E([-p.o[0],p.o[1],p.o[2]],p.r)]);
function dist(p,x,y,z){
  if(p.c){const ax=p.a[0],ay=p.a[1],az=p.a[2],bx=p.b[0]-ax,by=p.b[1]-ay,bz=p.b[2]-az;x-=ax;y-=ay;z-=az;
    const t=cl((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz||1));return Math.hypot(x-bx*t,y-by*t,z-bz*t)-(p.r+(p.s-p.r)*t)}
  x-=p.o[0];y-=p.o[1];z-=p.o[2];const[a,b,c]=p.r,k0=Math.hypot(x/a,y/b,z/c),k1=Math.hypot(x/a/a,y/b/b,z/c/c);
  return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const uni=(l,k)=>(x,y,z)=>{let d=1e3;for(const p of l)d=smin(d,dist(p,x,y,z),k);return d};
function mesh(f,lo,hi,h){ // surface nets
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=n,F=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
  // блокове по 5 точки: ако центърът е далеч от повърхността, не смятаме вътрешността
  const B=5,far=B*h*.87*1.7;for(let k=0;k<Z;k+=B)for(let j=0;j<Y;j+=B)for(let i=0;i<X;i+=B){const c=(B-1)/2,v=f(lo[0]+(i+c)*h,lo[1]+(j+c)*h,lo[2]+(k+c)*h),skip=Math.abs(v)>far;
    for(let c=k;c<Math.min(Z,k+B);c++)for(let b=j;b<Math.min(Y,j+B);b++)for(let a=i;a<Math.min(X,i+B);a++)F[id(a,b,c)]=skip?v:f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h)}
  const vid=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],I=[];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    let sx=0,sy=0,sz=0,c=0;const g=(a,b,q)=>F[id(i+a,j+b,k+q)];
    const ed=(a,b,q,d,e,r)=>{const u=g(a,b,q),v=g(d,e,r);if((u<0)!==(v<0)){const t=u/(u-v);sx+=a+(d-a)*t;sy+=b+(e-b)*t;sz+=q+(r-q)*t;c++}};
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){ed(0,a,b,1,a,b);ed(a,0,b,a,1,b);ed(a,b,0,a,b,1)}
    if(!c)continue;
    const x=lo[0]+(i+sx/c)*h,y=lo[1]+(j+sy/c)*h,z=lo[2]+(k+sz/c)*h,e=h*.5;
    let nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(nx,ny,nz)||1;
    vid[id(i,j,k)]=P.length/3;P.push(x,y,z);N.push(nx/l,ny/l,nz/l)}
  const qd=(a,b,c,d,fl)=>fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=F[id(i,j,k)]<0;
    if(s!==(F[id(i+1,j,k)]<0))qd(vid[id(i,j-1,k-1)],vid[id(i,j,k-1)],vid[id(i,j,k)],vid[id(i,j-1,k)],s);
    if(s!==(F[id(i,j+1,k)]<0))qd(vid[id(i-1,j,k-1)],vid[id(i-1,j,k)],vid[id(i,j,k)],vid[id(i,j,k-1)],s);
    if(s!==(F[id(i,j,k+1)]<0))qd(vid[id(i-1,j-1,k)],vid[id(i,j-1,k)],vid[id(i,j,k)],vid[id(i-1,j,k)],s)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setIndex(I);return G}

// ---- скелет в изходна поза ----
const A7=Math.SQRT1_2,L1=.28,L2=.25,T1=.42,T2=.41;
const SH=V(.18,1.43,0),EL=V(.18+L1*A7,1.43-L1*A7,0),WR=V(.18+(L1+L2)*A7,1.43-(L1+L2)*A7,0),HP=V(.095,.92,0),KN=V(.1,.5,.01),AN=V(.105,.09,-.01),TO=V(.11,.035,.13);
const ar=v=>[v.x,v.y,v.z],mx=v=>V(-v.x,v.y,v.z);
const BP=[V(0,.95,0),V(0,1.08,0),V(0,1.25,0),V(0,1.5,0),SH,EL,mx(SH),mx(EL),HP,KN,AN,mx(HP),mx(KN),mx(AN)];
const SEG=[[0,V(0,.88,0),V(0,1,0),.14],[1,V(0,1.02,0),V(0,1.18,0),.13],[2,V(0,1.22,0),V(0,1.42,0),.16],[2,V(-.12,1.42,0),V(.12,1.42,0),.085],[3,V(0,1.5,0),V(0,1.6,0),.055],
 [4,SH,EL,.055],[5,EL,WR,.046],[6,mx(SH),mx(EL),.055],[7,mx(EL),mx(WR),.046],[8,HP,KN,.085],[9,KN,AN,.052],[10,AN,TO,.052],[11,mx(HP),mx(KN),.085],[12,mx(KN),mx(AN),.052],[13,mx(AN),mx(TO),.052]];
function skin(G,pw=6){const P=G.attributes.position,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),p=V();
  for(let i=0;i<n;i++){p.fromBufferAttribute(P,i);const w=new Array(14).fill(0);
    for(const[b,a,c,r]of SEG){const ab=c.clone().sub(a),t=cl(p.clone().sub(a).dot(ab)/ab.lengthSq()),d=p.distanceTo(a.clone().addScaledVector(ab,t))/r;
      let v=Math.pow(Math.max(d,.2),-pw);if(b>=8)v*=sst((b<11?p.x:-p.x)/.05+.5);w[b]=Math.max(w[b],v)}
    const o=w.map((v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=o.reduce((q,e)=>q+e[0],0);
    o.forEach((e,k)=>{si[i*4+k]=e[1];sw[i*4+k]=e[0]/s})}
  G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return G}
const along=(a,b,t,z)=>[mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t)+z];
// точка върху ръката: t по дължината, z напред, u нагоре
const onA=(a,b,t,z,u=0)=>[mix(a.x,b.x,t)+u*A7,mix(a.y,b.y,t)+u*A7,mix(a.z,b.z,t)+z],onL=(a,b,t,z,x=0)=>[mix(a.x,b.x,t)+x,mix(a.y,b.y,t),mix(a.z,b.z,t)+z];
function bodyGeo({m,f:q,g=0,sm=0}){ // m = мускулатура, f = корем и пълнота, g = жена
  const d=sm?0:1-g*.35-q*5,l=[E([0,1.3,0],[.148+m+q*.5,.19,.103+m+q*.6]),E([0,1.39,.005],[.163+m,.085,.092+q*.3]),E([0,1.11,q*.45],[.118+m+q-.011*g,.15+q*.3,.087+m+q-.004*g]),E([0,.95,-.005],[.148+m*.5+q*.6+.01*g,.11,.105+q*.5]),C([0,1.42,-.012],[0,1.6,.008],.05+m*.8+q*.2-.006*g),...(g?mir([E([.07,1.322,.07+q*.4],[.064,.062,.054])]):[]),
  ...mir([E([.1,1.29,-.03],[.07+m,.13,.066]),E([.075,.92,-.055],[.08+q*.4,.085,.08+q*.4]),C([.02,1.5,-.02],[.15,1.452,-.008],.034+m*.6-.006*g),
  C(ar(SH),ar(EL),.04+m*.7+q*.35,.034+m*.3),C(ar(EL),ar(WR),.035+m*.4+q*.1,.0265),C(ar(HP),ar(KN),.078+m*.5+q*.5,.046+m*.3),E([.1,.5,.012],[.044+m*.3,.05,.044+m*.3]),C(ar(KN),ar(AN),.041+m*.3,.0355+m*.2),
  C([.105,.2,-.01],[.105,.08,-.012],.05,.05),C([.105,.05,-.045],[.112,.04,.14],.046,.043),C([.105,.1,.0],[.111,.055,.1],.045,.035)])];
  // отделни мускули: слепват се малко, затова между тях остават бразди
  const M=mir([E([.082,1.362,.066],[.08,.054,.034+m*1.2]),C([.03,1.462,.052],[.155,1.452,.03],.0115,.0095),C([.03,1.45,.045],[.052,1.56,-.012],.0125,.013),
   E([.19,1.425,.03],[.046+m,.058+m,.04+m]),E([.216,1.418,-.004],[.045+m,.064+m,.042+m]),E([.188,1.42,-.036],[.046+m,.055+m,.038+m]),
   C(onA(SH,EL,.36,.03),onA(SH,EL,.74,.026),.029+m*1.35,.024+m*.8),C(onA(SH,EL,.24,-.026,.012),onA(SH,EL,.62,-.024,.01),.027+m*1.2,.02+m*.6),C(onA(SH,EL,.3,-.024,-.016),onA(SH,EL,.74,-.018,-.012),.026+m*1.1,.02+m*.5),C(onA(SH,EL,.5,.006,.026),onA(SH,EL,.86,.008,.02),.016+m*.5,.012),
   C(onA(EL,WR,-.1,.014,.016),onA(EL,WR,.48,.016,.012),.024+m*.7,.015),C(onA(EL,WR,.04,.006,-.018),onA(EL,WR,.5,.006,-.01),.024+m*.7,.014),C(onA(EL,WR,.05,-.018,.004),onA(EL,WR,.55,-.012,.002),.021+m*.5,.014),
   C(onL(HP,KN,.2,.038),onL(HP,KN,.78,.028),.045+m*.8,.027),C(onL(HP,KN,.24,.018,.04),onL(HP,KN,.82,.012,.03),.043+m*.8,.024),E(onL(HP,KN,.84,.024,-.027),[.025+m*.4,.052,.027+m*.4]),C(onL(HP,KN,.2,-.036,.012),onL(HP,KN,.86,-.026,.018),.042+m*.7,.02),C(onL(HP,KN,.2,-.036,-.02),onL(HP,KN,.86,-.026,-.02),.038+m*.6,.018),
   E([.1,.503,.043],[.022,.026,.014]),E(onL(KN,AN,.27,-.03,.019),[.026+m*.6,.088,.028+m*.6]),E(onL(KN,AN,.31,-.029,-.019),[.028+m*.6,.098,.03+m*.6]),C(onL(KN,AN,.15,.012,.014),onL(KN,AN,.7,.014,.006),.022+m*.3,.015),C(onL(KN,AN,.66,-.034),onL(KN,AN,.95,-.034),.013,.011)]);
  const b=uni(l,.045),k=.012+(1-d)*.03,x0=.62,f=(x,y,z)=>{let r=b(x,y,z);if(r>.09)return r;for(const p of M){const e=dist(p,x,y,z);if(e<r+k)r=smin(r,e+(1-d)*.004,k)}return r};
  return skin(ao(mesh((x,y,z)=>Math.max(f(x,y,z),-y+.002),[-.67,-.03,-.24],[.67,1.62,.28],.0125),f,.03))}
// затъмняване в браздите, сметнато от самата форма
function ao(G,f,r){const p=G.attributes.position,n=G.attributes.normal,A=new Float32Array(p.count);for(let i=0;i<p.count;i++){let s=0,w=0;for(const[k,q]of[[.35,1],[.7,.8],[1.2,.5]]){const e=r*k,d=f(p.getX(i)+n.getX(i)*e,p.getY(i)+n.getY(i)*e,p.getZ(i)+n.getZ(i)*e);s+=q*cl(d/e);w+=q}A[i]=s/w}G.setAttribute('ao',new THREE.BufferAttribute(A,1));return G}
function shortsGeo({m,f:q,g=0}){const w=m*.4+q*.85+.008*g,l=[E([0,.97,q*.25],[.168+w,.13,.127+w]),C([0,.99,0],[0,1.06,0],.0,.0),...mir([C([.09,.93,-.004],[.128+w*.3,.55,.006],.118+w*.5,.128+w*.4)])],f=uni(l,.05);
  return skin(mesh((x,y,z)=>Math.max(f(x,y,z),.6-y,y-1.055,-(Math.abs(x)-.012)-(y>.8?1:0)),[-.36,.56,-.23],[.36,1.09,.25],.015),4)}
// лице: a = вариант (челюст, нос, скули, устни)
const FV=[{j:0,n:0,c:0,l:0},{j:.006,n:.0022,c:-.003,l:-.001},{j:-.004,n:-.0012,c:.004,l:.0015},{j:.003,n:.001,c:.003,l:.0025}];
function headParts(v,g){const j=v.j-(g?.007:0);return[E([0,.12,-.008],[.0765,.1,.094]),E([0,.08,.023],[.0605,.08,.0665]),E([0,.03,.034],[.047+j*.8,.04,.052]),E([0,.034,.072],[.027,.02,.0205]),C([0,-.08,-.005],[0,.03,-.005],.05-(g?.005:0),.052-(g?.003:0)),...mir([E([.047+j*.8,.034,.012],[.016,.032,.032]),E([.04,.064+v.c,.052],[.0235,.02,.0245]),C([.012,.111,.078],[.044,.11,.062],.0125-(g?.003:0),.0115-(g?.003:0))])]}
function headFine(v,g){const n=v.n-(g?.0014:0),L=v.l+(g?.0012:0),j=v.j;return[[E([0,.0025,.077],[.0165+j*.5-(g?.003:0),.0125,.0125]),.016],[C([0,.1,.086],[0,.068,.1015],.0058+n*.5,.0074+n*.6),.012],[E([0,.0575,.1065],[.0092+n,.0082+n*.5,.009+n]),.009],
  ...mir([E([.0096+n,.0545,.099],[.0058+n*.5,.0058,.0068])]).map(p=>[p,.006]),...mir([E([.078,.08,-.005],[.012,.03,.018])]).map(p=>[p,.01]),...mir([E([.0082,.0362,.0885],[.0112,.0036+L*.6,.0056+L])]).map(p=>[p,.0045]),[E([0,.0272,.0875],[.0158,.0043+L,.0062+L]),.0045]]}
function headGeo(i=0,g=0){const v=FV[i],b=uni(headParts(v,g),.028),n=headFine(v,g),soc=uni(mir([E([.0312,.0868,.1],[.0172,.0094,.0225])]),.001),mou=uni([E([0,.0314,.1015],[.0165,.0008,.0125]),...mir([C([.015,.0316,.0885],[.0235,.0338,.0845],.0011,.0016),E([.0058,.0522,.1085],[.0024,.002,.004])])],.0015);
  const f=(x,y,z)=>{let r=b(x,y,z);if(z>.02||Math.abs(x)>.06)for(const[p,k]of n)r=smin(r,dist(p,x,y,z),k);r=-smin(-r,soc(x,y,z),.011);return-smin(-r,mou(x,y,z),.002)};return ao(mesh(f,[-.1,-.1,-.12],[.1,.235,.135],.0042),f,.01)}
// анимационно лице: гладко, с големи очи и малък нос
function headToon(g){const f=uni([E([0,.115,-.008],[.08,.1,.094]),E([0,.055,.02],[.07-g*.004,.062,.072]),C([0,-.08,-.005],[0,.03,-.005],.034,.036),...mir([E([.036,.045,.06],[.026,.024,.022]),E([.08,.08,-.005],[.012,.026,.016])]),E([0,.06,.1],[.011,.009,.011])],.016);return ao(mesh(f,[-.105,-.1,-.12],[.105,.235,.135],.0052),f,.012)}
function gearGeo(){const f=uni([E([0,.12,-.008],[.099,.124,.117]),E([0,.06,-.02],[.09,.09,.09]),C([-.045,.162,.078],[.045,.162,.078],.03),...mir([C([.075,.1,.02],[.062,.035,.055],.03,.026)])],.03),
  face=uni([E([0,.07,.13],[.05,.062,.12]),E([0,.0,.12],[.055,.06,.12])],.03),neck=uni([C([0,-.1,.02],[0,.0,.01],.07,.062)],.01);
  return mesh((x,y,z)=>-smin(-smin(1e3,f(x,y,z),.01),Math.min(face(x,y,z),neck(x,y,z)),.018),[-.14,-.06,-.15],[.14,.27,.145],.0062)}
const hairGeo=(tail)=>{const f=uni([E([0,.128,-.014],[.086,.104,.099]),...(tail?[C([0,.13,-.1],[0,.1,-.15],.022,.03),C([0,.1,-.15],[0,-.06,-.16],.03,.012)]:[])],.02),face=uni([E([0,.055,.11],[.078,.09,.1])],.01);
  return mesh((x,y,z)=>Math.max(f(x,y,z),-face(x,y,z),(tail&&z<-.09?-1:.055-y+(z>0?z*.3:0))),[-.11,-.09,-.2],[.11,.25,.11],.007)};
const gloveGeo=s=>mesh(uni([E([0,.004,.1],[.06,.055,.082]),E([0,.014,.135],[.06,.047,.05]),E([0,-.026,.115],[.054,.04,.056]),C([s*.05,-.006,.05],[s*.047,-.02,.118],.021,.0215),C([0,0,-.065],[0,0,.03],.047,.044)],.022),[-.1,-.1,-.13],[.1,.09,.21],.0068);
const handGeo=s=>mesh(uni([E([0,0,.05],[.038,.018,.045]),C([-.02,0,.08],[-.022,-.012,.15],.0105,.008),C([0,0,.085],[0,-.012,.16],.011,.008),C([.02,0,.08],[.021,-.012,.148],.0105,.008),C([s*.028,0,.03],[s*.052,-.008,.09],.013,.009),C([0,0,-.02],[0,0,.03],.027,.026)],.012),[-.08,-.05,-.06],[.08,.04,.19],.0055);

// ---- цвят по изходната позиция, за да са ръбовете остри ----
const g3=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const TOON={value:0};
// анимационен стил: плоски цветове на три степени и светъл кант
const TOONF='if(uT>.5){vec3 b=diffuseColor.rgb;float l=dot(outgoingLight,vec3(.34))/max(.015,dot(b,vec3(.34)));float k=mix(.5,.86,smoothstep(.4,.44,l));k=mix(k,1.22,smoothstep(1.0,1.04,l));outgoingLight=mix(vec3(dot(b,vec3(.33))),b,1.22)*k+vec3(.32)*smoothstep(.72,.75,1.-abs(dot(normalize(normal),normalize(vViewPosition))))*step(.5,l);}\n';
const WET=`
float gB=0.;
float cell(vec3 q,float pr,float r0,float r1){vec3 i=floor(q),c=fract(q)-.5;float r=fract(sin(dot(i,vec3(12.9,78.2,37.7)))*43758.5);vec3 o=(vec3(fract(r*7.1),fract(r*13.7),fract(r*29.3))-.5)*.4;float d=length(c-o)/(r0+(r1-r0)*fract(r*51.));vec3 w=fwidth(q);return step(r,pr)*sqrt(max(0.,1.-d*d))*(1.-smoothstep(.3,.8,max(w.x,max(w.y,w.z))));}
float nz(vec3 p){return .5+.25*sin(p.x*41.+sin(p.y*23.)*2.)+.25*sin(p.y*33.+p.z*37.);}
// мокра кожа: лъскав слой, капчици и вадички, които се стичат надолу
float hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
float pore(vec3 p){vec3 q=p*620.;return .5+.5*sin(q.x+sin(q.y*1.3)*1.7)*sin(q.y*1.1+sin(q.z)*1.9)*sin(q.z*.9+1.3);}
void wet(vec3 p,float k){float s=uS*k;roughnessFactor=mix(roughnessFactor,.2,clamp(s*(.55+.6*nz(p)),0.,1.));
 float a=cell(p*95.,s*.55,.16,.36)*.9;a=max(a,cell(p*52.+3.,s*.3,.12,.26)*1.6);
 float c=fract(sin(dot(floor(p.xz*62.),vec2(27.1,61.7)))*915.3);a=max(a,cell(vec3(p.x*62.,p.y*8.+uW*(.25+c*.5),p.z*62.),s*.14,.2,.34)*1.5);
 gB=max(gB,a);roughnessFactor=mix(roughnessFactor,.05,min(1.,a*1.4));}
vec3 bump(vec3 n,vec3 v,float h){vec3 x=dFdx(v),y=dFdy(v),a=cross(y,n),b=cross(n,x);float d=dot(x,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}
`;
function mat(code,rough,o={},u={}){const m=new THREE.MeshPhysicalMaterial({roughness:rough,...o});u={uS:{value:0},uW:{value:0},uM:{value:0},uT:TOON,...u};
  const de=Object.entries(u).map(([k,v])=>`uniform ${v.value&&v.value.isColor?'vec3':'float'} ${k};`).join('');
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vB;varying float vA;attribute float ao;uniform float uM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vA=ao;'+(o.userData&&o.userData.jaw?'transformed.y-=uM*.013*(1.-smoothstep(.012,.03,position.y))*smoothstep(-.02,.05,position.z);':''));
    s.fragmentShader='varying vec3 vB;varying float vA;\n'+de+'\nfloat e_(float a,float b){float w=fwidth(b)+1e-5;return smoothstep(a-w,a+w,b);}\n#define roughnessFactor rF_\nfloat rF_;\n'+WET+s.fragmentShader
     .replace('#include <roughnessmap_fragment>',`rF_=roughness;{vec3 p=vB;vec3 c=diffuseColor.rgb;float ax=abs(p.x);${code}\nfloat aa=${o.userData&&o.userData.ao?'vA':'1.'};c*=mix(vec3(1.),mix(vec3(.62,.45,.41),vec3(1.),smoothstep(${o.userData&&o.userData.jaw?'-.35,.62':'.1,.92'},aa)),1.-uT*.75);diffuseColor.rgb=c;}`)
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(uT<.5&&gB>0.)normal=bump(normal,-vViewPosition,gB*.0011);').replace('#include <opaque_fragment>',TOONF+'#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>code+!!(o.userData&&o.userData.jaw);return m}
const boxerBody=`c=cK; roughnessFactor=.5;float wd=.2+uB;
 float sh=max((1.-e_(1.325,p.y))*(1.-e_(wd,ax)),1.-e_(-.028,dot(vec2(ax-.18,p.y-1.43),vec2(.707,-.707))));
 float neck=1.455-.1*smoothstep(.1,.0,ax)*step(0.,p.z)-.02*smoothstep(.1,0.,ax); sh*=1.-e_(neck+.03*smoothstep(.06,.14,ax),p.y); sh*=e_(.9,p.y);
 float si=max((1.-e_(1.325,p.y))*(1.-e_(wd,ax)),1.-e_(-.042,dot(vec2(ax-.18,p.y-1.43),vec2(.707,-.707)))); si*=1.-e_(neck-.014+.03*smoothstep(.06,.14,ax),p.y);
 c=mix(c,cT,sh);c=mix(c,cS*(.93+.07*sin(p.y*46.+sin(p.x*30.)*1.6)),si*sh);roughnessFactor=mix(roughnessFactor,.82,sh);
 float pat=smoothstep(.75-uS*.75,.95-uS*.6,(1.-smoothstep(.0,.13,ax))*smoothstep(1.02,1.36,p.y)*.85+nz(p*.7)*.3);c*=1.-.42*uS*pat*sh;
 float so=1.-e_(.285,p.y);c=mix(c,vec3(.86),so);roughnessFactor=mix(roughnessFactor,.85,so);
 float bo=1.-e_(.235,p.y);vec3 bc=cF;float la=step(ax-.105,.02)*step(.085,ax)*step(.02,p.z)*step(.5,fract(p.y*42.+p.z*20.))*step(.07,p.y);bc=mix(bc,vec3(.9),la);bc=mix(bc,vec3(.9),1.-e_(.022,p.y));bc=mix(bc,cT,e_(.218,p.y));c=mix(c,bc,bo);roughnessFactor=mix(roughnessFactor,.45,bo);
 float sk_=(1.-sh)*(1.-so);c=mix(c,c*vec3(1.06,.84,.8),sk_*.35*nz(p*.6));if(uT<.5){float vn=smoothstep(.93,1.,sin(p.x*62.+sin(p.y*41.)*2.2+p.z*30.))*smoothstep(.22,.4,ax)*step(1.0,p.y);c=mix(c,c*vec3(.84,.9,.98),vn*.35*sk_);gB=max(gB,pore(p)*.12*sk_);}wet(p,sk_*(1.-uT));if(p.y>.618&&p.y<1.03&&ax<.26)discard;`;
const refBody=`c=cK;roughnessFactor=.5;float t=dot(vec2(ax-.18,p.y-1.43),vec2(.707,-.707));float ar=e_(.21,ax);float sl=mix(1.,1.-e_(uL,t),ar)*(1.-e_(1.497+.022*smoothstep(.03,-.03,p.z)+1.7*max(ax-.046,0.),p.y));c=mix(c,cS,sl*step(.9,p.y));
 float vv=(1.-e_(.012+(p.y-1.15)*.16,ax))*step(0.,p.z)*step(1.15,p.y)*step(.4,uL)*sl;c=mix(c,vec3(.85),vv);c=mix(c,cF,vv*(1.-e_(.016,ax)));
 roughnessFactor=mix(.5,.85,sl);c=mix(c,cH,(1.-e_(1.0,p.y))*(1.-ar*step(1.,p.y)));c=mix(c,vec3(.05),(1.-e_(1.03,p.y))*e_(1.,p.y)*(1.-e_(.2,ax)));c=mix(c,vec3(.01),1.-e_(.09,p.y));`;
const faceC=`c=cK;roughnessFactor=.5;float fr=step(.0,p.z);
 if(uT<.5){float ch=exp(-dot(vec2(ax-.043,p.y-.056),vec2(ax-.043,p.y-.056))*1500.)*fr+exp(-dot(p-vec3(0.,.056,.112),p-vec3(0.,.056,.112))*5200.)*.8;c=mix(c,c*vec3(1.12,.72,.66),ch*(.42+uS*.45));
  c=mix(c,c*vec3(.8,.66,.64),exp(-dot(vec2(ax-.031,(p.y-.0775)*1.7),vec2(ax-.031,(p.y-.0775)*1.7))*7200.)*.3*step(.05,p.z));c*=.95+.1*nz(p*4.);
  float bz=smoothstep(.062,.03,p.y)*smoothstep(-.045,-.01,p.y+.0)*smoothstep(-.02,.03,p.z)*(1.-uF);float mu=(1.-smoothstep(.004,.009,abs(p.y-.0435)))*step(ax,.027)*(1.-uF);c=mix(c,mix(c,cH,.5)*vec3(.92,.95,1.),max(bz,mu)*uD*.55*(.72+.28*hs(p*1500.)));
  float by=.1092+.16*(ax-.012)*step(ax,.036)+.0038*step(.036,ax)-.3*max(0.,ax-.036);float bw=mix(.0052,.0024,smoothstep(.02,.052,ax))*(1.-.42*uF);float st=.72+.28*sin(p.x*1900.+p.y*1500.);float br=(1.-smoothstep(bw*.45,bw,abs(p.y-by)))*smoothstep(.0105,.0135,ax)*(1.-smoothstep(.046,.052,ax))*step(.05,p.z);c=mix(c,cH*.8,br*.86*st);
  float ey=length(vec2(ax-.0312,(p.y-.0872)*1.42));float la=(1.-smoothstep(.0009,.0024,abs(ey-.0158)))*step(.0865,p.y+.004)*step(.06,p.z);c=mix(c,vec3(.035,.02,.018),la*(.55+.4*uF));
  float lu=step(p.y,.0314+ax*ax*4.);vec2 lp=vec2(p.x/.0215,(p.y-mix(.0352,.0268,lu)-ax*ax*4.)/mix(.0046,.0052,lu));float li=(1.-smoothstep(.62,1.,dot(lp,lp)))*step(.072,p.z);c=mix(c,c*mix(vec3(.86,.55,.52),vec3(.88,.38,.38),uF),li*.85);roughnessFactor=mix(roughnessFactor,.34,li);
  float ml=1.-smoothstep(.0004,.0014,abs(p.y-.0313-ax*ax*4.));c=mix(c,c*.32,ml*step(ax,.0215)*step(.07,p.z));
  vec2 mo=vec2(p.x/.0165,(p.y-.0285)/(.0005+uM*.009));float mk=(1.-smoothstep(.8,1.,dot(mo,mo)))*step(.07,p.z)*step(.05,uM);c=mix(c,vec3(.05,.012,.012),mk);gB=max(gB,pore(p*1.4)*.1*fr);wet(p,1.);
 }else{c=mix(c,c*vec3(1.1,.62,.58),smoothstep(.02,.012,length(vec2(ax-.045,p.y-.045)))*.5*fr);float bw=.0058-.0018*uF,by=.137-.12*abs(ax-.034);float br=(1.-smoothstep(bw*.8,bw,abs(p.y-by)))*step(.014,ax)*step(ax,.054)*fr;c=mix(c,cH,br);
  float my=.03+ax*ax*(14.-uM*10.);float op=.0022+uM*.012;float mk=(1.-smoothstep(op*.85,op,abs(p.y-my)))*step(ax,.026)*step(.05,p.z);c=mix(c,vec3(.23,.03,.04),mk);}`;
const gloveC=`c=cS;float cu=1.-e_(.008,p.z);c=mix(c,vec3(.88),cu);c=mix(c,cS,(1.-e_(-.018,p.z))*e_(-.034,p.z));roughnessFactor=mix(.3,.6,cu);`;
const col=h=>({value:new THREE.Color(h)});
let GEO={};
const lazy=(k,f)=>GEO[k]||(GEO[k]=f());
const eyeT={};
function eyeTex(col,toon){const key=col+!!toon;if(eyeT[key])return eyeT[key];const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),x=128,y=128;if(toon){g.fillStyle='#fff';g.fillRect(0,0,512,256);g.fillStyle=col;g.beginPath();g.ellipse(x,y+4,46,46,0,0,7);g.fill();g.fillStyle='#120c10';g.beginPath();g.ellipse(x,y+4,30,30,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+15,y-14,13,0,7);g.fill()}
  else{const w=g.createRadialGradient(x,y,30,x,y,120);w.addColorStop(0,'#eae4dc');w.addColorStop(.6,'#dfd3c8');w.addColorStop(1,'#c99a8c');g.fillStyle=w;g.fillRect(0,0,512,256);g.strokeStyle='#c4605038';g.lineWidth=1;for(let i=0;i<26;i++){const a=Math.random()*6.3;g.beginPath();g.moveTo(x+Math.cos(a)*110,y+Math.sin(a)*110);g.quadraticCurveTo(x+Math.cos(a+.2)*80,y+Math.sin(a+.1)*80,x+Math.cos(a)*56,y+Math.sin(a)*56);g.stroke()}
   const r=39,i=g.createRadialGradient(x,y,8,x,y,r);const C_=new THREE.Color(col),k=v=>'#'+C_.clone().multiplyScalar(v).getHexString();i.addColorStop(0,k(.5));i.addColorStop(.45,k(1.25));i.addColorStop(.82,k(.8));i.addColorStop(1,'#120c0a');g.fillStyle=i;g.beginPath();g.arc(x,y,r,0,7);g.fill();for(let n=0;n<70;n++){const a=n*.0898;g.strokeStyle=n%2?'#ffffff26':'#00000038';g.beginPath();g.moveTo(x+Math.cos(a)*15,y+Math.sin(a)*15);g.lineTo(x+Math.cos(a)*(r-4),y+Math.sin(a)*(r-4));g.stroke()}g.fillStyle='#050404';g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle='#ffffffe0';g.beginPath();g.arc(x+11,y-12,4.5,0,7);g.fill()}
  const t=eyeT[key]=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

// кватернион, който завърта изходната посока+„полюс“ до желаните
const _m=new THREE.Matrix4();
function basis(d,p,q=Q()){const y=d.clone().normalize(),x=V().crossVectors(p,y).normalize(),z=V().crossVectors(x,y);return q.setFromRotationMatrix(_m.makeBasis(x,y,z))}
const inv=(d,p)=>basis(d,p).invert();
const BACK=V(0,0,-1),FR=V(0,0,1),bA=[inv(EL.clone().sub(SH),BACK),inv(mx(EL).sub(mx(SH)),BACK)],bT=inv(KN.clone().sub(HP),FR),bS=inv(AN.clone().sub(KN),FR),bF=inv(TO.clone().sub(AN),UP);
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=d.length();const M=(l1+l2)*.996;if(L>M){d.multiplyScalar(M/L);L=M}const mn=Math.abs(l1-l2)+.03;if(L<mn){d.multiplyScalar(mn/Math.max(L,1e-4));L=mn}
  const u=d.clone().divideScalar(L),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  return{mid:a.clone().addScaledVector(u,x).addScaledVector(p,h),end:a.clone().add(d),p}}
const qy=a=>Q().setFromAxisAngle(UP,a),qx=a=>Q().setFromAxisAngle(V(1,0,0),a),qz=a=>Q().setFromAxisAngle(V(0,0,1),a);

// категории: размер, мускули, пълнота, ширина на раменете и таза
const WC=[{id:'light',name:'Лека',size:.95,m:-.009,f:0,sw:.166,hw:.09,sp:1.14,dm:.85,hp:.92,neck:.95},{id:'mid',name:'Средна',size:1.01,m:.006,f:0,sw:.187,hw:.097,sp:1,dm:1,hp:1,neck:1},{id:'heavy',name:'Свръхтежка',size:1.09,m:.026,f:.05,sw:.224,hw:.118,sp:.8,dm:1.25,hp:1.15,neck:1.12}];
const wcOf=(i,g)=>{const w=WC[i];return g?{...w,size:w.size*.955,m:w.m-.005,sw:w.sw*.9,hw:w.hw*1.05,g:1}:w};
const SKN={userData:{ao:1},sheen:.35,sheenRoughness:.55,sheenColor:new THREE.Color('#c2452c')},EYC=['#6b4426','#3b2414','#4f7a52','#4b7ba6','#7a6a3a'];
// стил за следващите фигури: 0 реалистичен, 1 анимационен
let STY=0;
const INK=new THREE.MeshBasicMaterial({color:'#14101c',side:1});INK.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.0052;')};
class Body{
  constructor(scene,k){this.k=k;const ty=this.ty=STY;const w=this.w=wcOf(k.wc??1,k.fem);this.s=(k.size||1)*(k.ref?1:w.size);this.sw=k.ref?.186:w.sw;this.hw=k.ref?.096:w.hw;const g=this.g=new THREE.Group();scene.add(g);
    this.bones=BP.map(p=>{const b=new THREE.Bone();b.position.copy(p);g.add(b);return b});g.updateMatrixWorld(true);
    const u=this.u={uS:{value:0},uW:{value:0},uM:{value:0},uF:{value:k.fem?1:0},cK:col(k.skin),cH:col(k.hair),cT:col(k.trim||'#fff'),cF:col(k.boots||k.main||'#000'),cShirt:col(k.shirt||k.main),cShort:col(k.short||k.main),cGlove:col(k.glove||k.main),cHelm:col(k.helm||k.main),uB:{value:k.ref?0:w.m+w.f*.6},uL:{value:k.suit?.5:.17}};if(k.suit){u.cH={value:new THREE.Color(k.main).multiplyScalar(.8)}}else if(k.ref)u.cH=col('#101319');
    const U=(c,o={})=>({uS:u.uS,uW:u.uW,uM:u.uM,cK:u.cK,cT:u.cT,...(c?{cS:c}:{}),...o});
    const sk=new THREE.Skeleton(this.bones),add=(G,M)=>{const m=new THREE.SkinnedMesh(G,M);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;g.add(m);m.bind(sk,new THREE.Matrix4());return m};
    const wc=k.ref?1:(k.wc??1);const kf=wc+(k.fem?'f':'');add(lazy('b'+kf+(ty?'t':''),()=>bodyGeo(ty?{...w,m:w.m*.6,sm:1}:w)),mat(k.ref?refBody:boxerBody,.5,SKN,U(u.cShirt,{cF:u.cF,uB:u.uB,uL:u.uL,cH:u.cH})));
    if(!k.ref)add(lazy('s'+kf,()=>shortsGeo(w)),mat(`c=cS*(.9+.1*sin(ax*70.+p.y*9.));c=mix(c,cT,max(e_(1.005,p.y),(1.-e_(.625,p.y))));c=mix(c,cT,e_(.168+uB*.5,ax)*step(p.y,1.)*(1.-e_(.022,abs(p.z))));c*=mix(.35,1.,e_(.603,p.y));c*=1.-.25*uS*smoothstep(.8,1.,p.y);`,.5,{},U(u.cShort,{uB:u.uB})));
    const rigid=(G,M,par)=>{const m=new THREE.Mesh(G,M);m.castShadow=m.receiveShadow=true;par.add(m);return m};
    this.head=new THREE.Group();g.add(this.head);const hairC=k.ref?col(k.hair):u.cH;const fv=k.face??[...(k.name||'x')].reduce((a,c)=>a+c.charCodeAt(0),0)%4;rigid(ty?lazy('ht'+!!k.fem,()=>headToon(k.fem?1:0)):lazy('h'+fv+!!k.fem,()=>headGeo(fv,k.fem?1:0)),mat(faceC,.5,{...SKN,userData:{jaw:1,ao:1}},U(null,{cH:hairC,uF:u.uF,uD:{value:k.beard??[.35,.6,.2,.5][fv]}})),this.head);
    const lid=new THREE.MeshPhysicalMaterial({color:new THREE.Color(k.skin).multiplyScalar(ty?.95:.74),roughness:.5});this.lids=[];const ec=k.eye??EYC[(fv*3+(k.name||'').length)%5];
    for(const s of[1,-1]){const e=rigid(lazy('eye',()=>new THREE.SphereGeometry(.0142,28,20)),ty?new THREE.MeshBasicMaterial({map:eyeTex(ec,1)}):new THREE.MeshPhysicalMaterial({map:eyeTex(ec),roughness:.08,clearcoat:1,envMapIntensity:.8}),this.head);e.position.set(s*(ty?.029:.0308),ty?.09:.0868,ty?.0775:.0742);if(ty)e.scale.set(1.42,1.85,1.15);e.castShadow=false;
      const l=rigid(lazy('lid',()=>new THREE.SphereGeometry(.0152,22,12,0,Math.PI*2,0,Math.PI*.5)),lid,this.head);l.position.copy(e.position);l.scale.copy(e.scale);l.castShadow=false;this.lids.push(l);
      if(!ty){const w=rigid(lazy('lid2',()=>new THREE.SphereGeometry(.015,22,10,0,Math.PI*2,Math.PI*.5,Math.PI*.5)),lid,this.head);w.position.copy(e.position);w.rotation.x=.3;w.castShadow=false}
      if(k.lash||k.fem){const a=rigid(lazy('lash',()=>new THREE.TorusGeometry(.0155,.0011,6,20,Math.PI)),new THREE.MeshBasicMaterial({color:'#140c0a'}),l);a.rotation.x=Math.PI/2;a.castShadow=false}}
    if(k.ref||k.tail)rigid(lazy('hair'+!!k.tail,()=>hairGeo(k.tail)),new THREE.MeshPhysicalMaterial({color:k.hair,roughness:.6}),this.head);
    if(!k.ref)rigid(lazy('g',gearGeo),mat(`c=cS;float w=(1.-e_(.017,abs(p.y-.163)))*e_(.05,p.z);c=mix(c,cT,w);`,.36,{clearcoat:.3},U(u.cHelm)),this.head);
    else if(!k.suit&&!k.nobow){const t=new THREE.MeshStandardMaterial({color:'#0a0a0c'});for(const s of[1,-1]){const b=rigid(new THREE.ConeGeometry(.022,.05,12),t,this.bones[3]);b.rotation.z=s*Math.PI/2;b.scale.z=.5;b.position.set(s*.022,-.035,.08)}const kn=rigid(new THREE.SphereGeometry(.0095,12,10),t,this.bones[3]);kn.position.set(0,-.035,.083)}
    this.gl=[-1,1].map(s=>{const h=new THREE.Group();g.add(h);rigid(lazy((k.ref?'hd':'gl')+s,()=>(k.ref?handGeo:gloveGeo)(s)),k.ref?mat('c=cK;',.5,{},U()):mat(gloveC,.3,{clearcoat:.55,clearcoatRoughness:.3},U(u.cGlove)),h);return h});
    for(const o of this.bones)o.scale.setScalar(this.s);this.hs=ty?(k.ref?1.45:1.5):1;for(const o of this.gl)o.scale.setScalar(this.s*(ty?(k.ref?1.25:1.28):1));
    if(ty){// тъмен контур: обърната обвивка, леко издута
      for(const m of[...g.children].filter(o=>o.isSkinnedMesh)){const o=new THREE.SkinnedMesh(m.geometry,INK);o.frustumCulled=false;g.add(o);o.bind(m.skeleton,new THREE.Matrix4())}for(const p of[this.head,...this.gl])for(const m of[...p.children])if(m.isMesh&&m.geometry.attributes.position.count>900&&!this.lids.includes(m)){const o=new THREE.Mesh(m.geometry,INK);p.add(o)}}

    this.headC=V();this.blink=2;this.lidv=0}
  paint(p){for(const[a,b]of[['shirt','cShirt'],['short','cShort'],['glove','cGlove'],['helm','cHelm']])if(p[a])this.u[b].value.set(p[a]);if(p.short)this.u.cF.value.set(p.short)}
  // освобождава видеопаметта; общите форми от GEO остават
  dispose(){this.g.removeFromParent();const keep=new Set(Object.values(GEO));this.g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();if(o.isMesh){if(!keep.has(o.geometry))o.geometry.dispose();for(const m of[].concat(o.material))if(m!==INK)m.dispose()}})}
  set(i,p,q){this.bones[i].position.copy(p);this.bones[i].quaternion.copy(q)}
  torso(o){const s=this.s,Yw=qy(o.yaw),Y=Yw.clone().multiply(qx(o.pi||0)).multiply(qz(o.ro||0)),le=qx(o.leanF).multiply(qz(-o.leanS));this.Y=Yw;
    const P=o.pos.clone().add(V(o.px||0,0,o.pz||0).applyQuaternion(Yw));P.y=(.95-o.crouch)*s;
    const qP=Y.clone().multiply(qx(o.leanF*.3)).multiply(qy(o.hipYaw)),qL=Y.clone().multiply(le),qC=qL.clone().multiply(qy(o.chestYaw)),qS=qP.clone().slerp(qC,.5);
    const S=V(0,.13,0).multiplyScalar(s).applyQuaternion(qP).add(P),H=V(0,.17,0).multiplyScalar(s).applyQuaternion(qS).add(S),N=V(0,.25,0).multiplyScalar(s).applyQuaternion(qC).add(H);
    const qH=Y.clone().multiply(qx(o.leanF*.35+(o.nod||0))).multiply(qz(-o.leanS*.55-(o.roll||0))).multiply(qy(o.turn||0)),qN=qC.clone().slerp(qH,.5),D=V(0,this.ty?.03:.052,.014).multiplyScalar(s).applyQuaternion(qN).add(N);
    this.set(0,P,qP);this.set(1,S,qS);this.set(2,H,qC);this.set(3,N,qN);this.head.position.copy(D);this.head.quaternion.copy(qH);
    const hz=s*this.hs;this.head.scale.set(hz*1.1*(.96+this.w.neck*.04+(this.w.f>0?.05:0)),hz*1.1,hz*1.1);this.headC.set(0,.09,.033).multiplyScalar(hz).applyQuaternion(qH).add(D);this.H=H;this.qL=qL;this.qC=qC;this.P=P;this.qP=qP}
  arm(i,t,pole,up,reach=0){const s=this.s,sg=i?-1:1,a=V(sg*this.sw,.18+reach*.02,reach*.07).multiplyScalar(s).applyQuaternion(this.qC).add(this.H),pw=pole.clone().applyQuaternion(this.Y),r=ik(a,t,L1*s,L2*s,pw),d1=r.mid.clone().sub(a),d2=r.end.clone().sub(r.mid);
    this.set(4+i*2,a,basis(d1,r.p).multiply(bA[i]));this.set(5+i*2,r.mid,basis(d2,r.p).multiply(bA[i]));
    const z=d2.normalize(),x=V().crossVectors(up.clone().applyQuaternion(this.Y),z).normalize(),y=V().crossVectors(z,x);this.gl[i].position.copy(r.end);this.gl[i].quaternion.setFromRotationMatrix(_m.makeBasis(x,y,z))}
  leg(i,f){const s=this.s,b=8+i*3,sg=i?-1:1,a=V(sg*this.hw,-.03,0).multiplyScalar(s).applyQuaternion(this.qP).add(this.P),h=f.lift||0,fd=V(Math.sin(f.yaw),0,Math.cos(f.yaw)),heel=f.heel||0;
    const t=V(f.x,0,f.z).addScaledVector(fd,-.01+heel*.05);t.y=(.09+heel*.11)*s+h;const r=ik(a,t,T1*s,T2*s,fd.clone().add(V(0,f.kn||.15,0)));
    this.set(b,a,basis(r.mid.clone().sub(a),r.p).multiply(bT));this.set(b+1,r.mid,basis(r.end.clone().sub(r.mid),r.p).multiply(bS));
    const fo=fd.clone().multiplyScalar(.14);fo.y=-.055-heel*.13;this.set(b+2,r.end,basis(fo,V(0,1,0).addScaledVector(fd,heel*.8)).multiply(bF))}
  // крак с точна позиция на глезена и посока на пръстите (за падане)
  legAt(i,an,pole,toe){const s=this.s,b=8+i*3,a=V((i?-1:1)*this.hw,-.03,0).multiplyScalar(s).applyQuaternion(this.qP).add(this.P),r=ik(a,an,T1*s,T2*s,pole);
    this.set(b,a,basis(r.mid.clone().sub(a),r.p).multiply(bT));const sh=r.end.clone().sub(r.mid);this.set(b+1,r.mid,basis(sh,r.p).multiply(bS));this.set(b+2,r.end,basis(toe,sh.negate()).multiply(bF))}
  eyes(dt,shut){this.blink-=dt;if(this.blink<-.13)this.blink=1.5+Math.random()*3.5;const w=shut||this.blink<0?1:0;this.lidv+=(w-this.lidv)*Math.min(1,dt*30);const a=mix(this.ty?-.9:-.24,.95,this.lidv);for(const l of this.lids)l.rotation.x=a}
}
