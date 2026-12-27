// ===== Играта =====
const $=i=>document.getElementById(i);
const OPP=[
 {id:'bobi',name:'Боби Облака',info:['Спокоен. За първи мач.','Спокойна. За първи мач.'],lvl:'Лесно',main:'#1f62d6',trim:'#f4f6fb',skin:'#e2ac8a',hair:'#5a3a22',size:.97,hp:80,ag:.8,re:.12,tele:2.1,dm:.5,sp:.75},
 {id:'viki',name:'Вики Вихъра',info:['Бърз. Избягва удари.','Бърза. Избягва удари.'],lvl:'Средно',main:'#1597a8',trim:'#ffffff',skin:'#d39a74',hair:'#2a1710',size:.96,hp:95,ag:1.25,re:.36,tele:1.45,dm:.55,sp:1.1},
 {id:'krasi',name:'Краси Скалата',info:['Силен. Чака грешката ти.','Силна. Чака грешката ти.'],lvl:'Трудно',main:'#14203f',trim:'#8fb6ff',skin:'#b77f5b',hair:'#120c0a',size:1.05,bulk:.009,hp:120,ag:1.5,re:.55,tele:1.1,dm:.8,sp:1}];
const ME={name:'Ти',main:'#d3202e',trim:'#ffffff',skin:'#dba280',hair:'#3a2415',size:1};
const REF={ref:1,skin:'#d9a583',hair:'#3b3431',size:1.03};
// удар: h ръка (0 лява,1 дясна), w замах, e изстрелване, r връщане, d щета, s умора, g обхват
const PU={jab:{h:0,w:.05,e:.1,r:.17,d:4,s:5,g:1.36,k:'s'},cross:{h:1,w:.08,e:.12,r:.24,d:8,s:9,g:1.36,k:'s'},hookL:{h:0,w:.12,e:.13,r:.24,d:8,s:9,g:1.12,k:'h'},hookR:{h:1,w:.13,e:.14,r:.26,d:9,s:10,g:1.12,k:'h'},upper:{h:1,w:.15,e:.13,r:.28,d:11,s:13,g:1.04,k:'u'}};
const CPU_COL={};
const RING=2.72;let scene,cam,ren,clockT=0,F=[],ref,man,belt,medal,G={g:0,prize:'belt',mode:'load',two:false,opp:0,slow:0,wc:1,ti:0},drops=[],dropM,shake=0;

class Fighter{
  constructor(i,look){this.i=i;this.look=look;this.b=new Body(scene,look);this.w=this.b.w;this.sw=0;this.sh=0;this.hop=0;this.pos=V(0,0,0);this.vel=V(0,0,0);this.yaw=0;this.ph=Math.random()*6;this.feet=[0,1].map(()=>({x:0,z:0,yaw:0,t:1}));this.reset(true)}
  reset(full){if(full){this.max=Math.round((this.look.hp||100)*this.w.hp);this.sw=0;this.hp=this.max;this.kds=0;this.pts=[];this.tot={t:0,l:0,b:0}}if(full)this.ca=this.cs=this.ce=1;this.sta=100;this.rd={t:0,l:0,b:0,k:0};this.gu=0;this.lx=this.lb=this.ld=0;this.lh=0;this.p=null;this.q=null;this.stun=0;this.kn=0;this.down=0;this.kd=null;this.tk=0;this.rx=0;this.pose='';this.pv=0;this.hs=[0,0,0,0];this.calm=0;this.ghost=this.hp;this.ai={t:1.2,plan:null,seq:[],dir:1,gu:0,dg:null,dgT:0};this.vel.set(0,0,0)}
  place(x,z,yaw){this.pos.set(x,0,z);this.yaw=yaw;for(const i of[0,1]){const f=this.feet[i],w=this.want(i);f.x=w.x;f.z=w.z;f.yaw=w.yaw;f.t=1}}
  want(i){const s=this.b.s,wd=this.w.hw-.095,l=i?V(-.15-wd,0,-.2):V(.13+wd,0,.2);if(this.pose==='win')l.set(i?-.15-wd:.15+wd,0,i?-.03:.05);
    // ритъм: леко напред-назад на пръсти; при „танц“ краката бързо си сменят местата
    if(!this.pose&&!this.p&&this.live)l.z+=Math.sin(this.ph*.5)*.028*(this.w.sp);if(this.sh>0)l.z*=Math.cos(this.sh*17);
    l.multiplyScalar(s).applyQuaternion(qy(this.yaw)).add(this.pos);return{x:l.x,z:l.z,yaw:this.yaw+(this.pose?0:i?-.75:-.18)}}
  punch(t,body){if(this.kn>.05||this.stun>0||G.mode!=='fight')return;if(this.p&&this.p.ph<this.p.T-this.p.rr*.55){this.q=[t,body];return}
    this.sh=0;const D=PU[t],slow=(this.sta<18?1.45:1)*(this.cpu?this.look.tele:1)/Math.sqrt(this.w.sp)/this.ca;this.p={t,D,body,ph:0,w:D.w*slow,e:D.e*(this.sta<18?1.25:1),rr:D.r/this.ca,hit:false,res:null,from:this.hand?this.hand[D.h].clone():null};this.p.T=this.p.w+this.p.e+.03+this.p.rr;
    const rn=G.tr?1:countRep(this,t,body);this.p.rn=rn;this.sta=Math.max(0,this.sta-D.s/this.ce*(1+.14*Math.max(0,rn-2)));this.sw=Math.min(1,this.sw+.011);this.rd.t++;this.q=null;if(this.foe)this.foe.see(this.p);noise(500,.07,.05)}
  see(p){if(!this.cpu||this.kn>0)return;const a=this.ai,ez=Math.max(0,(p.rn||1)-2)*(this.look.id==='bobi'?.05:.17);if(Math.random()<Math.min(.95,this.look.re*(this.sta>25?1:.6)+ez)){const dl=mix(.12,.03,this.look.re);if(Math.random()<(this.look.id==='viki'?.6:.3)&&!p.body)a.dg=[dl,p.D.k==='h'?'d':Math.random()<.5?'l':'r'];else a.guD=dl+.001}}
  aim(){if(this.aimO)return this.aimO();return V(0,(this.p0y||1.55),.13).applyQuaternion(qy(this.yaw)).add(this.pos)}
  step(dt,c){const o=this.foe,s=this.b.s;this.ph+=dt*(5.2+this.vel.length()*2);
    this.stun=Math.max(0,this.stun-dt);const act=G.mode==='fight'&&!this.down&&this.kn<.05;
    // движение
    this.live=act;const sp=1.9*(this.look.sp||1)*this.w.sp*this.ca*(this.gu>.5?.6:1)*(this.p?.55:1)*(this.sta<18?.7:1),tx=act&&!this.stun?c.mx*sp:0,tz=act&&!this.stun?c.mz*sp:0,k=1-Math.exp(-dt*9);
    this.vel.x+=(tx-this.vel.x)*k;this.vel.z+=(tz-this.vel.z)*k;this.pos.x+=this.vel.x*dt;this.pos.z+=this.vel.z*dt;
    const dx=o.pos.x-this.pos.x,dz=o.pos.z-this.pos.z,di=Math.hypot(dx,dz)||1;this.di=di;
    if(act||o.kn<.5&&G.mode==='fight'){const mn=.86;if(di<mn){const u=(mn-di)*.5;this.pos.x-=dx/di*u;this.pos.z-=dz/di*u}}
    const R=RING;this.pos.x=cl(this.pos.x,-R,R);this.pos.z=cl(this.pos.z,-R,R);
    if(this.pose!=='win'){let a=Math.atan2(dx,dz)-this.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));this.yaw+=a*(1-Math.exp(-dt*9))}
    // защита, навеждане
    const gd=act&&c.guard&&!this.p&&this.sta>2;this.gu+=((gd?1:0)-this.gu)*(1-Math.exp(-dt*22));
    const wl=act&&!this.stun?c.lean:[0,0,0],any=Math.abs(wl[0])+wl[1]+wl[2]>.3;this.lh=any?this.lh+dt:0;const lim=this.lh>.75?.15:1,kl=1-Math.exp(-dt*17);
    this.lx+=(wl[0]*lim-this.lx)*kl;this.lb+=(wl[1]*lim-this.lb)*kl;this.ld+=(wl[2]*lim-this.ld)*kl;
    if(act){this.sta=cl(this.sta+dt*(this.p?2:gd?5:15)*this.ce,0,100);this.calm+=dt;if(this.calm>3&&this.hp>0)this.hp=Math.min(this.max,this.hp+dt*1.6);this.sw=Math.min(1,this.sw+dt*(.004+this.vel.length()*.003));this.sh=Math.max(0,this.sh-dt);if(c.dance&&!this.p&&this.sh<=0&&this.sta>15){this.sh=.74;this.sta-=6}if(c.press)this.punch(c.press,c.body);else if(this.q&&!this.p)this.punch(...this.q)}
    this.ghost+=(this.hp-this.ghost)*(1-Math.exp(-dt*2.5));
    // удар във времето
    const p=this.p;if(p){p.ph+=dt;if(!p.hit&&p.ph>=p.w+p.e){p.hit=true;land(this,o,p)}if(p.q0===undefined&&p.ph>p.w)p.q0=1;if(p.ph>=p.T||(this.stun>0&&p.ph<p.w)){this.p=null}else if(this.q&&p.ph>p.T-p.rr*.55)this.punch(...this.q)}
    if(!act&&G.mode!=='fight'&&this.p&&this.p.ph>9)this.p=null;
    if(this.kd){this.kd.t+=dt;if(this.kd.rise&&this.kd.t>=this.kd.end){this.kd=null;this.kn=0;this.live=false;for(const i of[0,1]){const f=this.feet[i],w=this.want(i);f.x=w.x;f.z=w.z;f.yaw=w.yaw;f.t=1}}}
    this.pv+=((this.pose==='win'?1:0)-this.pv)*(1-Math.exp(-dt*5));const talk=G.mode==='talk';this.rx+=((talk||this.pose==='lose'?1:0)-this.rx)*(1-Math.exp(-dt*5));this.tk+=((talk&&G.touch?1:0)-this.tk)*(1-Math.exp(-dt*7));
    // пружина на главата
    const h=this.hs;h[2]+=(-h[0]*170-h[2]*15)*dt;h[3]+=(-h[1]*170-h[3]*15)*dt;h[0]+=h[2]*dt;h[1]+=h[3]*dt;
    this.steps(dt);this.draw(dt)}
  // стъпки: първо тръгва кракът откъм посоката, другият го догонва; кракът се отлепя от петата и каца на пръсти
  steps(dt){const v=this.vel.length(),lv=this.vel.clone().applyQuaternion(qy(-this.yaw)),lead=v>.25?(Math.abs(lv.z)>Math.abs(lv.x)?(lv.z>0?0:1):(lv.x>0?0:1)):-1,fast=this.sh>0;[0,1].forEach(i=>{const f=this.feet[i],w=this.want(i),o=this.feet[1-i];
    if(f.t<1){f.t=Math.min(1,f.t+dt/(fast?.085:f.d||.16));const e=sst(f.t),lx=w.x+this.vel.x*.09,lz=w.z+this.vel.z*.09;f.x=mix(f.ox,lx,e);f.z=mix(f.oz,lz,e);f.lift=Math.sin(e*Math.PI)*(f.h||.04);f.sw=Math.sin(Math.min(1,f.t*1.25)*Math.PI)*.55;f.yaw+=Math.atan2(Math.sin(w.yaw-f.yaw),Math.cos(w.yaw-f.yaw))*Math.min(1,dt*18);if(f.t>=1)this.hop=1}
    else{f.lift=0;f.sw=(f.sw||0)*Math.exp(-dt*16);const d=Math.hypot(w.x-f.x,w.z-f.z),first=lead<0||lead===i,th=first?.075:.12,ok=o.t>=1||o.t>.62&&!first||d>.28;
      if((d>th||Math.abs(Math.sin((w.yaw-f.yaw)/2))>.16)&&ok){f.t=0;f.ox=f.x;f.oz=f.z;f.d=v>.5?mix(.2,.135,cl(v/2)):.21;f.h=.03+cl(d)*.09}}
    if(d_(f,w)>.46){f.x=w.x;f.z=w.z}});this.hop*=Math.exp(-dt*11)}
  draw(dt){if(G.tr&&G.tr.k==='rope'&&this.i===0)return ropeDraw(this,dt);if(this.kd)return this.drawKd(dt);const b=this.b,s=b.s,k=0,w=this.pv,bo=Math.sin(this.ph)*(this.live?1:.35),br=Math.sin(clockT*2+this.i),h=this.hs,p=this.p,tr=1-this.sta/100;
    let cy=mix(-.46,0,w),hy=mix(-.3,0,w),lf=mix(.17,-.06,w)+tr*.06,cr=mix(.085+(1-this.w.sp)*.03,.01,w)+bo*.017*this.w.sp+this.hop*.014-(this.feet[0].lift+this.feet[1].lift)*.16,pz=.0,ex=0,wd=0,rt=0;
    if(p){const t=p.ph;if(t<p.w){wd=sst(t/p.w)}else if(t<p.w+p.e){ex=1-Math.pow(1-(t-p.w)/p.e,2.2);wd=1-ex}else if(t<p.w+p.e+.03)ex=1;else{rt=sst((t-p.w-p.e-.03)/p.rr);ex=1-rt}
      const D=p.D,sg=D.h?1:-1,big=D.k==='s'&&!D.h?.5:1;cy+=sg*ex*(D.h?1.08:D.k==='h'?.75:.42)-sg*wd*.34*big;hy+=sg*ex*(D.h?.7:.35)*1-sg*wd*.18*big;lf+=ex*(D.k==='u'?-.02:.13);pz+=ex*.13;cr+=wd*(D.k==='u'?.13:.02)*(1-ex)+(p.body?(ex+wd)*.17:0);if(p.body)lf+=(ex+wd)*.16}
    cr+=this.ld*.25+this.gu*.03;lf+=this.ld*.2-this.lb*.42+this.gu*.05-h[1]*.55;let ls=this.lx*.42+h[0]*.5;
    cr=mix(cr,.47,k);lf=mix(lf,.42,k);cy=mix(cy,0,k);hy=mix(hy,0,k);
    const sf=(this.feet[1].lift-this.feet[0].lift)*.55;cy=mix(cy,-.12,this.rx*(1-this.tk*.5));lf=mix(lf,.03,this.rx);this.u_(dt);
    this.lv={lf,ls,cy,nod:.13,px:this.lx*.1+sf,pz:pz-this.lb*.1-.01};b.torso({pos:this.pos,yaw:this.yaw,px:this.lx*.1+sf,pz:pz-this.lb*.1-.01,crouch:cr,hipYaw:hy,chestYaw:cy+br*.012,leanF:lf,leanS:ls,nod:mix(.13+this.gu*.1,-.12,w)-h[1]*1.1+k*.15,roll:h[0]*.7,turn:h[2]*.012});
    this.hand=this.hand||[V(),V()];
    for(const i of[0,1]){const sg=i?-1:1,g=this.gu;
      let t=V(sg*mix(.115,.07,g),mix(.17,.235,g)+bo*.006*(i?1:-1),mix(i?.25:.35,.25,g)).multiplyScalar(s).applyQuaternion(b.qL).add(b.H),pole=V(sg*.35,-1,-.25),up=V(sg*.55,.1,1),re=0;
      if(this.rx>.01){t.lerp(V(sg*.2,-.24,.2).multiplyScalar(s).applyQuaternion(b.qL).add(b.H),this.rx*(1-this.tk));if(this.tk>.01){const m=this.foe.pos.clone().add(this.pos).multiplyScalar(.5);m.y=1.2*s;t.lerp(m.add(V(sg*.09,0,-.2).applyQuaternion(b.Y)),this.tk)}}
      if(k>0){t.lerp(V(i?.02:.11,.62,.24).multiplyScalar(s).applyQuaternion(b.Y).add(this.pos),k)}
      if(w>0){t.lerp(V(sg*(.17+b.sw*.6),1.86+Math.sin(clockT*7+i)*.05,.06).multiplyScalar(s).applyQuaternion(b.Y).add(this.pos),w);pole.lerp(V(sg,-.3,.2),w)}
      if(p&&p.D.h===i&&(ex>0||wd>0)){const D=p.D,o=this.foe,A=o.aim();if(p.body)A.y=1.13*o.b.s-.04;else if(p.res==='hit')A.lerp(o.b.headC,.5);
        const S=V(sg*.18,.18,0).multiplyScalar(s).applyQuaternion(b.qC).add(b.H),dir=A.clone().sub(S);const loc=V(sg,0,0).applyQuaternion(b.Y);
        if(D.k==='h')dir.normalize().addScaledVector(loc,-.9).normalize();else if(D.k==='u')dir.normalize().add(V(0,1.1,0)).normalize();else dir.normalize();
        const off=(p.res==='block'?.31:p.body?.28:.245)*s,T=A.clone().addScaledVector(dir,-off),g0=t.clone();
        const wind=D.k==='u'?V(sg*.16,-.16,.2):D.k==='h'?V(sg*.33,.1,.2):V(sg*.14,.15,.14),W=wind.multiplyScalar(s).applyQuaternion(b.qL).add(b.H);
        if(p.ph<p.w)t.lerp(W,wd);else if(rt>0){t.copy(T).lerp(g0,rt)}else{const ct=D.k==='h'?A.clone().addScaledVector(loc,sg*0+.42*1).addScaledVector(V(0,0,1).applyQuaternion(b.Y),-.16):D.k==='u'?A.clone().add(V(0,-.42,0)).addScaledVector(V(0,0,1).applyQuaternion(b.Y),-.2):W.clone().lerp(T,.5),u=ex;
          t.set(0,0,0).addScaledVector(W,(1-u)*(1-u)).addScaledVector(ct,2*u*(1-u)).addScaledVector(T,u*u)}
        const e=Math.max(ex,wd*.6);if(D.k==='h'){pole.lerp(V(sg*1,.12,-.35),e);up.lerp(V(0,1,0),e)}else if(D.k==='u'){up.lerp(V(0,.1,1),e)}else{up.lerp(V(0,1,0),ex);pole.lerp(V(sg*.6,-.7,0),ex)}re=ex}
      this.hand[i].copy(t);b.arm(i,t,pole,up,re)}
    const f=this.feet;f[1].heel=(.38+(p&&p.D.h?ex*.9:0)+f[1].sw*.6-this.hop*.12+Math.max(0,-bo)*.12)*(1-w*.9)*(1-this.rx*.8);f[0].heel=(p&&p.t==='hookL'?ex*.5:.05)+f[0].sw+Math.max(0,-bo)*.14*(this.live?1:0);f[1].kn=.15;f[0].kn=.15;const ry=f[1].yaw;if(p&&p.D.h)f[1].yaw+=ex*.6;b.leg(0,f[0]);b.leg(1,f[1]);f[1].yaw=ry;
    b.eyes(dt,this.stun>.12)}
  u_(dt){const u=this.b.u;u.uS.value=this.sw;u.uW.value+=dt;if(this.sw>.45&&G.mode!=='menu'&&Math.random()<dt*this.sw*2.2)drop(this.b.headC.clone().add(V((Math.random()-.5)*.08,-.09,0).add(V(0,0,.06).applyQuaternion(this.b.Y))),V(0,-.2,0),.5)}
  // текущата поза в местни координати
  grab(){const b=this.b,q=qy(-this.yaw),L=v=>{const r=v.clone().sub(this.pos).applyQuaternion(q).divideScalar(b.s);return[r.x,r.y,r.z]},l=this.lv||{},A=this.feet.map(f=>f.yaw-this.yaw),td=a=>[Math.sin(a),-.4,Math.cos(a)];
    return{...STAND,py:L(b.P)[1],px:l.px||0,pz:l.pz||0,lf:l.lf||0,ls:l.ls||0,cy:l.cy||0,L:L(b.gl[0].position),R:L(b.gl[1].position),fl:L(b.bones[10].position),fr:L(b.bones[13].position),tl:td(A[0]),tr:td(A[1])}}
  fall(n,m){const D=FALLS[n];this.kd={...track(this.grab(),m<0?D.k.map(flip):D.k),t:0,n,hit:D.hit};this.kn=1;this.p=this.q=null}
  getUp(){const k=this.kd;if(!k||k.rise)return;const c={};const P=sample(k,k.t);let j=0;for(const a of KF)c[a]=P[j++];for(const a of KV){c[a]=[P[j],P[j+1],P[j+2]];j+=3}
    const low=c.py<.4,K=[];if(low)K.push({t:.5,py:.4,px:c.px*.6,pz:c.pz*.6,pi:.25,ro:c.ro*.3,ls:0,lf:.5,cy:0,nod:.3,tu:0,L:[.25+c.px*.4,.3,.35+c.pz*.5],R:[-.22+c.px*.4,.28,.32+c.pz*.5],fl:[.15,.1,-.1],fr:[-.13,.09,-.42],kl:[.2,.4,1],kr:[0,-.7,.9],tl:FLAT,tr:[0,-1,.1]});
    const o=low?.5:0;K.push({...KNEEL,t:o+.45},{...KNEEL,t:o+.6,py:.52,lf:.45},{...STAND,t:o+1.15});this.kd={...track(c,K),t:0,rise:true,n:k.n}}
  drawKd(dt){const k=this.kd,b=this.b,s=b.s,P=sample(k,k.t),o={},Y=qy(this.yaw),W=a=>V(a[0],Math.max(a[1],.065),a[2]).multiplyScalar(s).applyQuaternion(Y).add(this.pos),D=a=>V(...a).applyQuaternion(Y);let j=0;for(const a of KF)o[a]=P[j++];for(const a of KV){o[a]=[P[j],P[j+1],P[j+2]];j+=3}
    if(!k.rise){const q=Math.max(0,k.t-k.end+.8);if(q>0){const e=Math.exp(-q*.35);o.tu+=Math.sin(q*6.5)*.3*e*cl(q*2);o.lf+=Math.sin(clockT*3)*.022}
      if(k.t>=k.hit&&!k.done){k.done=1;thud(1.2,true);noise(260,.22,.5);shake=.05;burst(b.headC,10,1.6);rumble(this,.8,200)}}
    const hh=this.hs;b.torso({pos:this.pos,yaw:this.yaw,px:o.px*s,pz:o.pz*s,crouch:.95-Math.max(.1,o.py),pi:o.pi,ro:o.ro,hipYaw:o.cy*.4,chestYaw:o.cy,leanF:o.lf,leanS:o.ls,nod:o.nod-hh[1]*.6,roll:hh[0]*.5,turn:o.tu});this.u_(dt);
    this.hand=this.hand||[V(),V()];for(const i of[0,1]){const sg=i?-1:1,t=W(i?o.R:o.L);this.hand[i].copy(t);b.arm(i,t,V(sg*.7,-.25,-.6),V(sg*.1,.35,1),0);b.legAt(i,W(i?o.fr:o.fl),D(i?o.kr:o.kl),D(i?o.tr:o.tl))}
    b.eyes(dt,!k.rise&&(k.t>k.hit*.6&&k.t<k.hit+.9||Math.sin(clockT*2.3)>.75))}
}
const d_=(f,w)=>Math.hypot(f.x-w.x,f.z-w.z);
function pop(t){$('pop').textContent=L_(t);$('pop').style.opacity=1;G.popT=.7}
// капки пот
function drop(p,v,l=.8){const q=drops[G.di=((G.di||0)+1)%drops.length];q.p.copy(p);q.v.copy(v);q.l=l;q.s=.6+Math.random()*.8}
function burst(p,n,v,dir){for(let i=0;i<n;i++){const d=V((Math.random()-.5)*v,Math.random()*v*.75,(Math.random()-.5)*v);if(dir)d.addScaledVector(dir,v*(.3+Math.random()*.9));drop(p.clone().add(V((Math.random()-.5)*.14,(Math.random()-.3)*.16,(Math.random()-.5)*.14)),d)}}
const land=(a,o,p)=>{land0(a,o,p);ev(a,o,p)};
function land0(a,o,p){const D=p.D,di=a.di;if(G.mode!=='fight')return;
  const reach=D.g*(p.body?.96:1);if(di>reach||o.kn>.1){p.res='miss';comboBreak(a);return}
  const slip=Math.abs(o.lx),dodge=!p.body&&(D.k==='s'?Math.max(slip,o.lb,o.ld)>.5:D.k==='h'?Math.max(o.ld,o.lb)>.5:Math.max(slip,o.lb)>.5)||p.body&&o.lb>.6;
  if(dodge){p.res='miss';comboBreak(a);punish(a,o,p);o.dodged=clockT;o.sta=Math.min(100,o.sta+6);if(!o.cpu)pop('Избегна!');return}
  const pw=(a.cpu?a.look.dm:1)*a.cs*a.w.dm/Math.sqrt(o.w.dm)*(a.sta<18?.6:1)*staleMul(p.rn,o.cpu&&o.look.id==='bobi'),at=(p.body?o.b.H.clone().add(V(0,-.08,0)):o.b.headC.clone()).lerp(a.b.gl[D.h].position,.45);
  if(o.gu>.55){p.res='block';comboBreak(a);punish(a,o,p);o.rd.b++;o.hp=Math.max(1,o.hp-D.d*pw*(p.body?.4:.12));o.sta=Math.max(0,o.sta-D.d*1.1);o.hs[3]+=1.2;push(a,o,.35);thud(.15,true);rumble(o,.25,70);rumble(a,.15,50);burst(at,1+a.sw*4|0,1.2);if(!o.cpu)pop('Блок!');return}
  p.res='hit';const ctr=(o.p&&!o.p.hit)||(clockT-(a.dodged||-9)<.7),cq=G.tr?null:comboHit(a,p),dm=D.d*pw*(ctr?1.5:1)*(p.body?.85:1)*(cq&&!a.cpu?CMUL[cq[2]]:1);if(cq){p.cq=cq;if(!a.cpu){a.sta=Math.min(100,a.sta+CSTA[cq[2]]);comboShow(a,cq)}}comboBreak(o);
  p.dm=dm;p.ctr=ctr;o.hp-=dm;o.calm=0;a.rd.l++;if(p.body)o.sta=Math.max(0,o.sta-D.d*1.8);const f=dm/9,sx=D.k==='h'?(D.h?1:-1):D.h?.35:-.35;
  // sx: дясна ръка бута главата към нейната лява страна (за нападателя), завърта я при противника
  o.hs[2]+=-sx*-3.4*Math.min(1.4,f+.3)*(p.body?.3:1);o.hs[3]+=(p.body?-1.6:D.k==='u'?4.6:3.4)*Math.min(1.4,f+.3);if((dm>4.5||ctr)&&(p.rn||1)<5){o.stun=.16+Math.min(.16,f*.09);if(o.p&&!o.p.hit)o.p=null;o.q=null}
  push(a,o,.5+f*.6);thud(Math.min(1,f),false);burst(at,(o.sw*26+3)*Math.min(1.3,f+.2)|0,1.7+f*.5,o.pos.clone().sub(a.pos).normalize().applyQuaternion(qy(D.k==='h'?(D.h?-.8:.8):0)));G.slow=Math.max(G.slow,.03+f*.03);shake=Math.max(shake,.012+f*.012);rumble(o,.35+f*.4,140);rumble(a,.2,60);crowdU.e.value=Math.min(1,crowdU.e.value+f*.35);cheer(Math.min(1,f*.45));
  if(ctr)pop(a.cpu?L_('Контра на')+' '+L_(a.look.name).split(' ')[0]:'Контра!');
  if(o.hp<=0)knock(a,o,p)}
// съперникът наказва предвидимия удар с контра
function punish(a,o,p){if(o.cpu&&!G.tr&&(p.rn||1)>=4&&o.look.id!=='bobi'){o.ai.gu=Math.min(o.ai.gu,.12);o.ai.seq=['cross','hookL'];o.ai.pat=1.3}}
function push(a,o,v){const d=o.pos.clone().sub(a.pos).normalize();o.vel.addScaledVector(d,v*2)}
function knock(a,o,p){o.hp=0;o.kds++;a.rd.k++;o.down=1;o.p=o.q=null;a.p=a.q=null;G.mode='count';G.down=o;G.tire=cl(1-o.sta/100);G.ct=0;G.cn=0;G.mashv=0;G.need=9+o.kds*3;G.upAt=o.cpu?4+Math.random()*3+(o.kds-1)*1.2+G.tire*2:99;G.drain=(.8+2.6*Math.pow(G.tire,1.2)+(o.kds-1)*.35)/Math.pow(o.ce,1.4);$('mf').textContent=o.cpu?'':`${L_('Умора')} ${Math.round(G.tire*100)}%. ${L_(G.tire>.6?'Барчето пада много бързо!':G.tire>.3?'Барчето пада бързо.':'Барчето пада бавно.')}${G.flow&&G.flow.nomath&&C_&&o.i===0?` ${L_('Издръжливост')}: ${L_('ниво')} ${lvl(C_.xp[2])[0]}.`:''}`;G.slow=.5;cheer(1);crowdU.e.value=1;rumble(o,1,400);say('Нокдаун!');const[fn,fm]=pickFall(o,p.D,p.body);o.fall(fn,fm);dbg('нокдаун: '+fn);crowdEv('kd',o.i);setTimeout(()=>speak('stop'),350)
 
  $('mash').hidden=!!o.cpu||o.kds>=3;$('mk').textContent=o.src==='kb'?(G.two&&F[0].src==='kb'?(o.i?'K':'F'):'J'):'A / ✕';hint('')}
function say(t){$('msg').textContent=L_(t)}
function hint(t){$('hint').hidden=!t;$('hint').textContent=L_(t)}
function hud(){for(const i of[0,1]){const f=F[i];$('h'+i).style.transform=`scaleX(${cl(f.hp/f.max)})`;$('g'+i).style.transform=`scaleX(${cl(f.ghost/f.max)})`;$('s'+i).style.transform=`scaleX(${f.sta/100})`;
    const l=f.tot.l+(G.counted?0:f.rd.l),x=`${L_('Нокдауни')}: ${f.foe.kds}   ${L_('Точни удари')}: ${l}`;if(f.tx!==x){f.tx=x;$('t'+i).textContent=x}}
  const t=Math.ceil(G.t);if(t!==G.ts){G.ts=t;$('time').textContent=(t/60|0)+':'+String(t%60).padStart(2,'0');if(t<=10&&t>0&&G.mode==='fight')tick()}}

// ===== Компютърен съперник =====
const CMB=[['jab'],['jab','jab'],['jab','cross'],['jab','cross','hookL'],['cross','hookL'],['hookL','hookR'],['jab','upper'],['hookL!','hookL'],['cross!']];
function think(f,dt){const a=f.ai,o=f.foe,L=f.look,c={mx:0,mz:0,lean:[0,0,0],guard:false,body:false,press:null},d=f.di||2,u=V(o.pos.x-f.pos.x,0,o.pos.z-f.pos.z).normalize(),sd=V(u.z,0,-u.x);
  a.t-=dt;if(a.guD){a.guD-=dt;if(a.guD<=0){a.guD=0;a.gu=.38+Math.random()*.2}}a.gu-=dt;if(a.dg){a.dg[0]-=dt;if(a.dg[0]<=0){a.dgk=a.dg[1];a.dgT=.34;a.dg=null}}a.dgT-=dt;
  if(a.gu>0)c.guard=true;if(a.dgT>0)c.lean=a.dgk==='d'?[0,0,1]:[a.dgk==='l'?1:-1,0,0];
  if(Math.random()<dt*.5)a.dir*=-1;let go=0;
  if(a.seq.length){go=d>1.0?1:0;a.pat-=dt;if(a.pat<0)a.seq=[];else if(!f.p||f.p.ph>f.p.T*.8){let n=a.seq[0],b=n.endsWith('!');n=n.replace('!','');if(d<PU[n].g*.93&&a.gu<=0){c.press=n;c.body=b;a.seq.shift();if(!a.seq.length){if(Math.random()<L.re)a.gu=.3+Math.random()*.4;else{a.ex=.35+Math.random()*.25;if(Math.random()<.6)a.dir*=-1}}}}}
  else{const far=(f.sta<30?1.95:1.5)+Math.sin(clockT*1.7+f.ph*.01)*.16;go=d>far+.1?1:d<far-.14?-.8:0;if(a.ex>0){a.ex-=dt;go=-1}else if(d>1.75&&f.sta>70&&f.w.sp>=1&&Math.random()<dt*(L.id==='viki'?.35:.1))c.dance=1;
    if(a.t<=0){a.t=(1.1+Math.random()*1.5)/L.ag;if(f.sta>32||Math.random()<.2){const m=L.id==='bobi'?4:CMB.length;a.seq=[...CMB[Math.random()*m|0]];a.pat=2}}
    if(L.id==='krasi'&&o.p&&o.p.hit&&o.p.res!=='hit'&&d<1.3&&Math.random()<dt*9){a.seq=['cross','hookL'];a.pat=1}}
  const wall=Math.max(Math.abs(f.pos.x),Math.abs(f.pos.z))>2.3?1:0,s=a.dir*(a.seq.length?.25:a.ex>0?.75:.5+.25*Math.sin(clockT*.9+f.i))*(1+wall*.6);
  c.mx=u.x*go+sd.x*s;c.mz=u.z*go+sd.z*s;const l=Math.hypot(c.mx,c.mz);if(l>1){c.mx/=l;c.mz/=l}return c}

// ===== Вход: джойпад и клавиатура =====
const key={},hit={};let padErr=false,prev={},pads=[];
const KB={KeyJ:'jab',KeyK:'cross',KeyU:'hookL',KeyI:'hookR',KeyO:'upper'},PB={2:'jab',3:'cross',0:'hookL',1:'hookR',5:'upper'};
addEventListener('keydown',e=>{if(e.repeat||e.target.tagName==='INPUT')return;dbg('клавиш '+e.code,1);key[e.code]=1;if(e.code==='F2'){e.preventDefault();setDebug(!G.dbg)}if(G.scr==='hud'&&e.code==='KeyB')stats(!G.st);hit[e.code]=1;if(G.mode!=='menu'&&/Space|Arrow/.test(e.code)&&$('card').hidden)e.preventDefault();if(e.code==='Escape'||e.code==='KeyP'&&!G.two)pause();audio()});
addEventListener('keyup',e=>{key[e.code]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0});addEventListener('pointerdown',()=>audio());
// настройка: за всяко действие пази бутон {b} или ос {a, посока s, покой r}
let maps={},wiz=null,lastB='';try{maps=JSON.parse(localStorage.boksPads||'{}')}catch(e){}
const val=(p,m)=>m.b!==undefined?((p.buttons[m.b]?.pressed||p.buttons[m.b]?.value>.4)?1:0):cl(((p.axes[m.a]??m.r)-m.r)*m.s);
const WZ=[[2,'Ляв прав'],[3,'Десен прав'],[0,'Ляво кроше'],[1,'Дясно кроше'],[5,'Ъперкът'],[4,'Удар в тялото'],[6,'Блок'],[9,'Пауза'],['rx','десния стик надясно'],['ry','десния стик надолу']];
function wizard(){if(wiz){wiz.i++;wiz.wait=true;return wizEnd()}const p=cur()?.p;if(!p){lastB=L_('Първо свържи джойпад и натисни бутон на него.');return}
  wiz={i:0,m:{},wait:true,id:p.id,ix:p.index,rest:[...p.axes]};$('bmap').textContent=L_('Пропусни')}
function wizEnd(){if(wiz&&wiz.i>=WZ.length){maps[wiz.id]=wiz.m;try{localStorage.boksPads=JSON.stringify(maps)}catch(e){}wiz=null;lastB=L_('Готово. Натисни бутоните, за да ги провериш.');$('bmap').textContent=L_('Настрой джойпада');padUI()}}
function wizStep(){const p=pads.find(q=>q.p.index===wiz.ix)?.p;if(!p||G.scr!=='ctl'){wiz=null;$('bmap').textContent=L_('Настрой джойпада');return}
  const b=p.buttons.findIndex(x=>x.pressed||x.value>.6);let a=-1;p.axes.forEach((v,i)=>{if(Math.abs(v-wiz.rest[i])>.65&&(a<0||Math.abs(v-wiz.rest[i])>Math.abs(p.axes[a]-wiz.rest[a])))a=i});
  if(wiz.wait){if(b<0&&a<0)wiz.wait=false;return}const k=WZ[wiz.i][0],st=typeof k==='string';if(b<0&&a<0||st&&a<0)return;
  wiz.m[k]=b>=0&&!st?{b}:{a,s:Math.sign(p.axes[a]-wiz.rest[a]),r:wiz.rest[a]};wiz.i++;wiz.wait=true;wizEnd()}
function diag(){const e=$('dg');let s;if(wiz)s=`${L_('Джойпад')} ${pads.findIndex(p=>p.p.index===wiz.ix)+1}. ${L_('Натисни:')} ${L_(WZ[wiz.i][1])} (${wiz.i+1}/${WZ.length})`;
  else if(pads.length){s=pads.map((p,i)=>`${L_('Джойпад')} ${i+1}: ${p.p.id.replace(/\s*\(.*$/,'')}, ${!p.act?L_('натисни бутон на него'):(needs(p)?L_('трябва настройка'):L_('работи'))+(p.last>=0?`, ${L_('бутон')} ${p.last}`:'')}`).join('\n')+'\n'+(lastB||L_('Настройва се последният натиснат джойпад.'))}
  else s=padErr?L_('Страницата няма право да чете джойпада. Отвори играта като отделен файл в Chrome.'):!document.hasFocus()?L_('Щракни с мишката в играта и после натисни бутон на джойпада.'):lastB||L_('Браузърът още не вижда джойпад. Натисни бутон на него. Ако нищо не стане, свържи го наново и презареди страницата.');
  if(e.textContent!==s)e.textContent=s}
// ред на играчите: по реда, в който са натиснали бутон; устройства без натискане остават накрая
let seen=[],lastP=-1;const needs=p=>p.p.mapping!=='standard'&&!maps[p.p.id],cur=()=>pads.find(p=>p.p.index===lastP)||pads[0],padOf=f=>pads.find(p=>p.p.index===f.src);
function resetPads(){seen=[];lastP=-1;maps={};wiz=null;prev={};G.np=-1;try{localStorage.removeItem('boksPads')}catch(e){}$('bmap').textContent=L_('Настрой джойпада');lastB=L_('Джойпадите са нулирани. Натисни бутон на всеки от тях.')}
function bind(){const act=pads.filter(p=>p.act),[a,b]=F;if(G.mode==='menu')return;const free=o=>act.find(p=>p.p.index!==o);
  if(!G.two){if(!padOf(a)&&act[0])a.src=act[0].p.index;return}
  if(!padOf(a)){const p=free(b.src);if(p)a.src=p.p.index;else a.src='kb'}if(!padOf(b)){const p=free(a.src);b.src=p?p.p.index:'kb'}b.kbd=b.src==='kb'}
const K1={KeyF:'jab',KeyG:'cross',KeyR:'hookL',KeyT:'hookR',KeyV:'upper'},K2={KeyK:'jab',KeyL:'cross',KeyI:'hookL',KeyO:'hookR',KeyM:'upper'};
const dz=v=>Math.abs(v)<.2?0:(v-Math.sign(v)*.2)/.8;
function poll(){let l=[];try{l=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected)}catch(e){padErr=true}
  try{if((document.permissionsPolicy||document.featurePolicy)?.allowsFeature('gamepad')===false)padErr=true}catch(e){}
  for(const p of l)if(p.buttons.some(b=>b.pressed||b.value>.4)){if(!seen.includes(p.index))seen.push(p.index);if(!wiz)lastP=p.index}
  const od=p=>{const i=seen.indexOf(p.index);return i<0?50+p.index:i};l.sort((a,b)=>od(a)-od(b));
  pads=l.slice(0,4).map(p=>{const i=p.index;prev[i]??={};const raw=p.buttons.findIndex(b=>b.pressed);if(raw>=0)prev[i].last=raw;const M=maps[p.id],B=p.buttons.map(b=>b.pressed||b.value>.4),e={},pr=prev[i];if(M){for(const k of[0,1,2,3,4,5,6,7,8,9])B[k]=false;for(const k in M)if(k<10)B[k]=val(p,M[k])>.5;if(p.mapping!=='standard')for(const k of[12,13,14,15])B[k]=false}const ax=(k,d)=>M&&M[k]?((p.axes[M[k].a]??0)-M[k].r)*M[k].s:A[d]||0;B.forEach((v,k)=>{if(v&&!pr[k])e[k]=1;pr[k]=v});const A=p.axes;let x=dz(A[0]||0),y=dz(A[1]||0);if(B[14])x=-1;if(B[15])x=1;if(B[12])y=-1;if(B[13])y=1;
    const nx=x<-.6?'l':x>.6?'r':y<-.6?'u':y>.6?'d':'';e.nav=nx&&nx!==pr.nav?nx:'';pr.nav=nx;return{p,B,e,x,y,act:seen.includes(i),last:pr.last??-1,rx:dz(ax('rx',2)),ry:dz(ax('ry',3))}});
  if(pads.length!==G.np){if(G.np>pads.length&&(G.mode==='fight'))pause();G.np=pads.length;padUI()}
  const na=pads.filter(p=>p.act).length;if(na!==G.na){G.na=na;padUI()}bind()}
function rumble(f,v,ms){const p=padOf(f);if(!p)return;try{p.p.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:cl(v),weakMagnitude:cl(v*.7)})?.catch?.(()=>{})}catch(e){}}
function read(f){const c={mx:0,mz:0,lean:[0,0,0],guard:false,body:false,press:null,mash:0};let x=0,y=0,rx=0,ry=0;
  const pd=padOf(f),kb=f.src==='kb'||(f.i===0&&!F[1].kbd);
  if(pd){x=pd.x;y=pd.y;rx=pd.rx;ry=pd.ry;c.guard=pd.B[6]||pd.B[7];c.body=pd.B[4];for(const b in PB)if(pd.e[b])c.press=PB[b];if(pd.e[0])c.mash=1;if(pd.e[10])c.dance=1}
  if(G.two&&F[0].src==='kb'){const a=f.i===0,M=a?K1:K2,q=(l,r)=>(key[a?l:r]?1:0);x+=q('KeyD','ArrowRight')-q('KeyA','ArrowLeft');y+=q('KeyS','ArrowDown')-q('KeyW','ArrowUp');c.guard=!!(a?key.KeyQ||key.Space:key.KeyJ||key.ShiftRight);if(a?key.KeyC:key.Comma)ry=1;for(const k in M)if(hit[k]){c.press=M[k];c.mash=1}}
  else if(kb){if(hit.KeyV)c.dance=1;x+=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0);y+=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0);rx+=(key.KeyE?1:0)-(key.KeyQ?1:0);if(key.KeyC)ry=1;if(key.KeyX)ry=-1;c.guard=c.guard||key.Space;c.body=c.body||key.ShiftLeft||key.ShiftRight;for(const k in KB)if(hit[k])c.press=KB[k];if(hit.KeyJ||hit.Enter)c.mash=1}
  const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
  const fw=V();cam.getWorldDirection(fw);fw.y=0;fw.normalize();c.mx=-fw.z*x-fw.x*y;c.mz=fw.x*x-fw.z*y;
  if(G.two){const tw=((-fw.z)*(f.foe.pos.x-f.pos.x)+fw.x*(f.foe.pos.z-f.pos.z))>0?1:-1,q=rx*tw;c.lean=[ry<-.4?1:q>.4?-1:0,q<-.4?1:0,ry>.4?1:0]}
  else c.lean=[Math.abs(rx)>.35?-rx:0,ry<-.4&&Math.abs(rx)<.6?1:0,ry>.4?1:0];return c}

// ===== Камера, съдия, частици =====
const cp=V(0,2.4,5),ct=V(0,1.1,0);
function camera(dt,snap){const a=F[0],b=F[1],asp=cam.aspect,nar=asp<1?1.35:1;let P,T;const mid=a.pos.clone().add(b.pos).multiplyScalar(.5),u=b.pos.clone().sub(a.pos);const L=u.length()||1;u.divideScalar(L);const r=V(-u.z,0,u.x);
  if(G.tr&&G.tr.cam){[P,T]=G.tr.cam(nar)}
  else if(G.tr&&G.tr.k==='hen'){const a=G.tr.R.pos,b=hen0.p,g=G.tr.got;P=g?V(a.x+.7,1.35,a.z+2.1):V(a.x*.6+b.x*.12,2.75,a.z*.55+5.0*nar);T=g?V(a.x,1.05,a.z):V(a.x*.7+b.x*.25,.35,a.z*.5+b.z*.35-.5)}
  else if(G.scr==='car'&&G.mode==='menu'){const o=F[0],t=Math.sin(clockT*.35)*.4,f=V(Math.sin(o.yaw+t),0,Math.cos(o.yaw+t)),rr=V(f.z,0,-f.x);P=o.pos.clone().addScaledVector(f,2.5*nar).add(V(0,1.25,0));T=o.pos.clone().add(V(0,.95,0));if(carV==='aw'&&trG){const q=asp>1.05?.98:0;P=V(o.pos.x+1.75*nar,1.35,trG.position.z+q);T=V(trG.position.x,1.02-(q?0:.6),trG.position.z+q)}else if(asp>1.05){P.addScaledVector(rr,-.62);T.addScaledVector(rr,-.62)}else T.y-=.5}
  else if(G.tr&&G.tr.k==='rope'){const o=F[0].pos;P=V(o.x+1.15,1.35,o.z+2.75*nar);T=V(o.x+.1,1.22,o.z)}
  else if(G.scr==='story'&&G.mode==='menu'){const o=coach.pos,f=V(Math.sin(coach.yaw),0,Math.cos(coach.yaw));P=o.clone().addScaledVector(f,1.75*nar).add(V(f.z*.5,1.5,-f.x*.5));T=o.clone().add(V(0,asp>1.05?1.35:1.05,0));if(asp>1.05)T.addScaledVector(V(f.z,0,-f.x),-.45)}
  else if(G.scr==='gear'){const o=F[G.ti],t=Math.sin(clockT*.5)*.45,f=V(Math.sin(o.yaw+t),0,Math.cos(o.yaw+t));P=o.pos.clone().addScaledVector(f,2.35*nar).add(V(0,1.25,0));T=o.pos.clone().add(V(0,.95,0));const rr=V(f.z,0,-f.x);if(asp>1.05){P.addScaledVector(rr,-.5);T.addScaledVector(rr,-.5)}else T.y-=.45}
  else if(G.mode==='talk'&&G.ar&&G.tt<4.6){const q=sst(cl(G.tt/4.4)),a=2.5-q*1.7,h=mix(15.5,3.4,q);P=V(Math.sin(a)*h,mix(8.4,1.8,q),Math.cos(a)*h);T=V(0,mix(4.2,1.25,q),0);snap=1}
  else if(G.mode==='talk'){P=mid.clone().addScaledVector(r,(1.75-Math.min(.35,G.tt*.05))*nar);P.y=1.55;T=mid.clone().addScaledVector(r,-.4);T.y=1.32}
  else if(G.mode==='menu'&&place==='home'){const s=Math.sin(clockT*.16)*.22,w=asp>1.05;P=V((w?.42:1.6)+s,1.5,w?3.75:4.5);T=V((w?.14:1.65)+s*.3,w?1.36:1.5,-.4)}
  else if(G.mode==='menu'){const t=clockT*.09;P=V(Math.sin(t+.6)*3.3,1.65,Math.cos(t+.6)*3.3);T=V(0,1.05,0);const s=V(0,0,0).sub(P).normalize(),rr=V(-s.z,0,s.x);if(asp>1.05){T.addScaledVector(rr,-.85);P.addScaledVector(rr,-.3)}}
  else if(G.mode==='end'&&G.win){const f=V(Math.sin(G.win.yaw),0,Math.cos(G.win.yaw));const z=G.et>2&&G.et<5.2?2.35:3.1,q=.55*Math.sin(G.et*.25);P=G.win.pos.clone().addScaledVector(f,z*nar).add(V(f.z*q,1.5,-f.x*q));P.x=cl(P.x,-4,4);P.z=cl(P.z,-4,4);T=G.win.pos.clone().add(V(0,G.et>2&&G.et<5.2?1.15:1.3,0))}
  else if(G.mode==='count'){const o=G.down;P=mid.clone().addScaledVector(r,3.1*nar).add(V(0,1.7,0)).addScaledVector(o===b?u:u.clone().negate(),-.9);T=o.b.P?o.pos.clone().lerp(V(o.b.P.x,0,o.b.P.z),.7).lerp(mid,.2):mid;P.y=1.55;T.y=.62}
  else if(G.two){P=mid.clone().addScaledVector(r,(2.7+Math.max(0,L-1)*.75)*nar);P.y=1.62;T=mid.clone();T.y=1.2}
  else{P=a.pos.clone().addScaledVector(u,-1.5*nar).addScaledVector(r,.95/nar);P.y=G.ar?1.66:1.9;T=a.pos.clone().lerp(b.pos,.8);T.y=G.ar?1.46:1.27}
  const k=snap?1:1-Math.exp(-dt*(G.mode==='fight'?5:2.6));cp.lerp(P,k);ct.lerp(T,k);shake*=Math.exp(-dt*9);cam.position.copy(cp).add(V((Math.random()-.5)*shake,(Math.random()-.5)*shake,0));cam.lookAt(ct)}
// ходеща фигура (съдия, официално лице): тръгва и спира с инерция, крачи с насрещни ръце, гледа действието
class Walker{
  constructor(look){this.b=new Body(scene,look);this.pos=V(0,0,0);this.vel=V(0,0,0);this.yaw=0;this.go=false;this.hd=0;this.nod=0;this.cr=0;this.lf=0;this.hl=[V(.24,-.2,.15),V(-.24,-.2,.15)];this.feet=[0,1].map(()=>({x:0,z:0,yaw:0,t:1,lift:0,heel:0}))}
  want(i){const l=V(i?-.105:.105,0,i?-.035:.035).applyQuaternion(qy(this.yaw)).add(this.pos);return{x:l.x,z:l.z,yaw:this.yaw+(i?-.2:.2)}}
  place(x,z,y){this.pos.set(x,0,z);this.yaw=y;this.vel.set(0,0,0);for(const i of[0,1])Object.assign(this.feet[i],this.want(i),{t:1})}
  walk(dt,T,look,max=1.7){const d=T.clone().sub(this.pos);d.y=0;const l=d.length();if(l>.38)this.go=true;if(l<.07)this.go=false;const sp=this.go?cl(l*1.7,.3,max):0;this.vel.lerp(l>.001?d.divideScalar(l).multiplyScalar(sp):V(),1-Math.exp(-dt*4.5));this.pos.addScaledVector(this.vel,dt);
    const v=this.vel.length(),A=(x,z)=>Math.atan2(x,z),df=a=>Math.atan2(Math.sin(a),Math.cos(a)),la=A(look.x-this.pos.x,look.z-this.pos.z),ma=A(this.vel.x,this.vel.z),far=sst((l-1)/.8)*(v>.5?1:0),ta=la+cl(df(ma-la),-1.15,1.15)*far*.85;this.yaw+=df(ta-this.yaw)*(1-Math.exp(-dt*4.2));
    this.hd+=(cl(df(la-this.yaw),-1.1,1.1)-this.hd)*(1-Math.exp(-dt*7));
    let best=-1,be=0;[0,1].forEach(i=>{const f=this.feet[i],w=this.want(i),o=this.feet[1-i];if(f.t<1){f.t=Math.min(1,f.t+dt/f.d);const e=sst(f.t),k=v>.1?.16:0;f.x=mix(f.ox,w.x+this.vel.x*k,e);f.z=mix(f.oz,w.z+this.vel.z*k,e);f.lift=Math.sin(e*Math.PI)*.05*cl(.5+v*.6);f.yaw+=df(w.yaw-f.yaw)*Math.min(1,dt*14);f.heel=Math.sin(Math.min(1,f.t*1.35)*Math.PI)*.55*cl(v+.2)}
      else{f.lift=0;const D=d_(f,w),b=V(f.x-this.pos.x,0,f.z-this.pos.z).dot(this.vel)/(v||1);f.heel+=((b<0&&v>.3?cl(-b*2.4):0)-f.heel)*Math.min(1,dt*14);const er=D+Math.abs(df(w.yaw-f.yaw))*.22;if(er>.09+v*.11&&er>be&&o.t>=1){be=er;best=i}}});
    if(best>=0){const f=this.feet[best];f.t=0;f.ox=f.x;f.oz=f.z;f.d=cl(.42-v*.09,.24,.42)}}
  // g: желани ръце в местни координати [L,R]; без g – махат при ходене или стоят готови пред тялото
  draw(dt,g,o={}){const b=this.b,q=qy(-this.yaw),rel=this.feet.map(f=>V(f.x-this.pos.x,0,f.z-this.pos.z).applyQuaternion(q)),st=rel[0].z-rel[1].z,sd=rel[0].x+rel[1].x,v=this.vel.length(),k=1-Math.exp(-dt*(o.fast||8)),la=(this.feet[1].lift-this.feet[0].lift);
    this.cr+=((o.cr||.02)-this.cr)*k;this.lf+=((o.lf||.04)-this.lf)*k;const br=Math.sin(clockT*1.7)*.008;
    b.torso({pos:this.pos,yaw:this.yaw,px:sd*.3+la*.5+Math.sin(clockT*.6)*.012,pz:(rel[0].z+rel[1].z)*.25,crouch:this.cr+Math.abs(st)*.09-(this.feet[0].lift+this.feet[1].lift)*.25,hipYaw:-st*.42,chestYaw:st*.32+(o.cy||0),leanF:this.lf+v*(v>1.7?.075:.04)+br,leanS:la*-.25,nod:o.nod??.06,turn:this.hd+(o.tu||0),roll:Math.sin(clockT*.8)*.02});
    for(const i of[0,1]){const sg=i?-1:1,sw=(i?1:-1)*st*.75;let t=g&&g[i]?g[i]:v>1.7?V(sg*.2,-.1+sw*.55,.2+sw*.8):v>.45?V(sg*.25,-.2+Math.abs(sw)*.25,.09+sw):V(sg*.19,-.1+br,.29);this.hl[i].lerp(t,k);const w=this.hl[i].clone().multiplyScalar(b.s).applyQuaternion(b.qL).add(b.H);if(o.world&&o.world[i])w.lerp(o.world[i],o.ww??1);b.arm(i,w,(o.pole&&o.pole[i])||V(sg*.55,-.6,-.9),(o.up&&o.up[i])||V(sg,.1,.25),0)}
    b.leg(0,this.feet[0]);b.leg(1,this.feet[1]);b.eyes(dt)}
}
function refStep(dt){if(G.tr){G.tr.ref(dt);return}const A=F[0],B=F[1],a=A.pos,b=B.pos,mid=a.clone().add(b).multiplyScalar(.5),u=b.clone().sub(a).normalize(),r=V(-u.z,0,u.x),M=G.mode,W=G.win;let T,look=mid,g=null,o={},mx=1.7;const um=ref.b.u.uM;um.value+=((G.vt>0?.25+.75*Math.abs(Math.sin(clockT*17)*Math.sin(clockT*7.3)):0)-um.value)*Math.min(1,dt*22);G.vt=Math.max(0,(G.vt||0)-dt);
  if(M==='count'){const d=G.down,P=d.b.P||d.pos;T=V(P.x,0,P.z).addScaledVector(r,-.95).addScaledVector(d===B?u:u.clone().negate(),-.1);look=V(P.x,0,P.z);const f=G.ct<.8?0:(G.ct-.8)%1,be=f<.28?sst(f/.28):1-sst((f-.28)/.5);g=G.ct<.8?[V(.4,.15,.3),V(-.4,.15,.3)]:[V(.22,-.12,.24),V(-.24,.36-be*.42,.24+be*.24)];o={lf:.3,cr:.07,nod:.28,fast:15,up:[null,V(0,.3,1)]};mx=2.4}
  else if(M==='talk'){T=mid.clone().addScaledVector(r,-.42);const q=Math.sin(clockT*1.15);look=G.tt<1?cam.position:G.touch?mid:q>.35?a:q<-.35?b:cam.position;const e=Math.sin(clockT*4.2)*.05;g=G.touch?[V(.3,.02,.38),V(-.3,.02,.38)]:G.tt<2.2?[V(.33,.02+e,.36),V(-.33,.02+e,.36)]:G.tt<3.6?[V(.2,-.12,.26),V(-.17,.3+e,.34)]:[V(.12,.1+e,.33),V(-.12,.1-e,.33)];o={nod:.03+Math.sin(clockT*5)*.03,lf:.07,cr:.03,up:G.tt<2.2||G.touch?[V(.2,1,.2),V(-.2,1,.2)]:null}}
  else if(M==='end'&&W){const f=V(Math.sin(W.yaw),0,Math.cos(W.yaw)),off=G.ko&&G.et<1.5;T=off?mid.clone().addScaledVector(r,-.7):W.pos.clone().add(V(-f.z*.62,0,f.x*.62)).addScaledVector(f,-.12);look=off?G.win.foe.pos:cam.position;mx=2;if(off){const x=Math.sin(G.et*9)*.3;g=[V(.05+x,.55,.3),V(-.05-x,.55,.3)];o={fast:18}}else if(ref.vel.length()<.4&&!G.draw)o={world:[W.hand[1].clone().lerp(ref.pos.clone().add(V(0,1.6,0)),.13),null],ww:G.rw=Math.min(1,(G.rw||0)+dt*2.5)}}
  else{const an=Math.sin(clockT*.31)*.4,q=V(r.x*Math.cos(an)-u.x*Math.sin(an),0,r.z*Math.cos(an)-u.z*Math.sin(an));T=mid.clone().addScaledVector(q,G.two||M==='menu'?-1.75:-1.7);if(!G.two&&M!=='menu')T.addScaledVector(u,.45);const hot=A.p||B.p?1:0;o={lf:.07+hot*.09,cr:.03+hot*.05,nod:.1};if((M==='intro'&&G.bx)||(M==='rise'&&G.rt>1.6))g=[V(.1,.15,.45),V(-.1,.15,.45)]}
  T.x=cl(T.x,-2.8,2.8);T.z=cl(T.z,-2.8,2.8);const away=ref.pos.clone().sub(T);// не минава през боксьорите
  for(const f of F){const d=ref.pos.clone().sub(f.pos);d.y=0;const l=d.length()||1,mn=M==='talk'||M==='end'?.5:.8;if(l<mn){ref.pos.addScaledVector(d.divideScalar(l),(mn-l)*Math.min(1,dt*8))}}
  ref.walk(dt,T,look,mx);ref.draw(dt,g,o);manStep(dt)}
// колан за победителя
function manStep(dt){const W=G.win,on=G.mode==='end'&&W&&!G.draw&&G.et>.5&&!!G.prize,md=G.prize==='medal';man.b.g.visible=on;belt.g.visible=on&&!md;medal.g.visible=on&&md;if(!on){G.mi=0;return}
  const f=V(Math.sin(W.yaw),0,Math.cos(W.yaw)),sd=V(f.z,0,-f.x),et=G.et-.5;if(!G.mi){G.mi=1;G.fx=0;G.away=0;const p=W.pos.clone().addScaledVector(sd,2.1).addScaledVector(f,1.5);man.place(cl(p.x,-2.8,2.8),cl(p.z,-2.8,2.8),W.yaw+Math.PI);belt.draw(G.tour&&G.tour.kind==='obr'?'ОБРАЗОВАНИЕ БЕЗ РАНИЦИ':'')}
  const near=W.pos.clone().addScaledVector(f,.5*W.b.s+W.w.f*2).addScaledVector(sd,.12),done=G.fx>=1;if(done)G.away+=dt;const T=done&&G.away>.25?W.pos.clone().addScaledVector(sd,.66).addScaledVector(f,-.2):near;T.x=cl(T.x,-2.85,2.85);T.z=cl(T.z,-2.85,2.85);
  man.walk(dt,T,done&&G.away>.25&&man.pos.distanceTo(T)<.4?cam.position:W.pos,2);if(man.pos.distanceTo(near)<.16&&!done)G.fx=Math.min(1,G.fx+dt/1.1);
  const s=W.b.s,rx=(.18+W.w.m*.6+W.w.f*.85)*s,rz=(.143+W.w.m*.6+W.w.f*.95)*s,q=W.b.qP,wp=V(0,.075,W.w.f*.25).multiplyScalar(s).applyQuaternion(q).add(W.b.P),e=sst(G.fx),mb=man.b,H=mb.H||man.pos,cp0=V(0,-.1,.4).applyQuaternion(qy(man.yaw)).add(H),mq=qy(man.yaw);
  if(md){const S=W.b,up=sst(G.fx*1.25),arc=Math.sin(Math.min(1,G.fx*1.25)*Math.PI)*.34,o=cp0.clone().add(V(0,-.24,.02).applyQuaternion(mq)),M=medal.g;M.scale.setScalar(S.s*(1+W.w.m*2+W.w.f*3));M.position.copy(o).lerp(S.H,up);M.position.y+=arc;M.quaternion.copy(mq).slerp(S.qC,up);M.updateMatrixWorld(true);
    const sw=i=>{const a=V(-.105,.235,.01).applyMatrix4(M.matrixWorld),b=V(.105,.235,.01).applyMatrix4(M.matrixWorld),r=V(1,0,0).applyQuaternion(mq),l=a.clone().sub(b).dot(r)>0?a:b,n=l===a?b:a;return i?n:l};
    man.draw(dt,null,{lf:.06+arc*.3,cr:.02,world:done&&G.away>.15?null:[sw(0),sw(1)]});if(done&&!G.bz){G.bz=1;W.pose='win';cheer(1);crowdU.e.value=1.1}return}
  belt.shape(e,rx,rz);belt.g.position.copy(cp0).lerp(wp,sst(G.fx*1.6));belt.g.quaternion.copy(mq).slerp(q,sst(G.fx*1.6));
  const hw=i=>{const sg=i?-1:1,c=cp0.clone().add(V(sg*.27,-.045,-.03).applyQuaternion(mq)),w=wp.clone().add(V(sg*(rx+.02),0,rz*.2*(1-e)-rz*.3*e).applyQuaternion(q).multiply(V(1,1,1)));const x=V(-sg*(rx+.03),0,rz*.5-rz*e).applyQuaternion(q).add(wp);return c.lerp(x,sst(G.fx*1.6))};
  man.draw(dt,null,{lf:.06+Math.sin(G.fx*Math.PI)*.25,cr:.02+Math.sin(G.fx*Math.PI)*.12,world:done&&G.away>.15?null:[hw(0),hw(1)],up:done?null:[V(.3,1,.2),V(-.3,1,.2)]});if(done&&!G.bz){G.bz=1;cheer(1);crowdU.e.value=1.1}}
const dO={m:null};
function partStep(dt){const o=dO.m||(dO.m=new THREE.Object3D());drops.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.v.y-=9*dt;q.v.multiplyScalar(1-dt*.9);q.p.addScaledVector(q.v,dt);if(q.p.y<.004)q.l=0}
    if(q.l>0){const v=q.v.length();o.position.copy(q.p);o.quaternion.setFromUnitVectors(UP,q.v.clone().divideScalar(v||1));o.scale.set(q.s,q.s*(1+v*.55),q.s)}else{o.position.set(0,-9,0);o.scale.setScalar(.001)}o.updateMatrix();dropM.setMatrixAt(i,o.matrix)});dropM.instanceMatrix.needsUpdate=true}

// ===== Ход на мача =====
const NEWF=(i,l)=>new Fighter(i,{...l,wc:G.wc,fem:G.g,tail:G.g,lash:G.g});
function setFoe(look){G.foe=look;if(F[1])F[1].b.dispose();const f=NEWF(1,look);F[1]=f;F[0].foe=f;f.foe=F[0];f.cpu=true;paintAll()}
function setStyle(v){STY=v;TOON.value=v;save('boksSty',v);for(const e of fitP){const y=e.b.g.position.y,k=e.b.k;e.b.dispose();e.b=new Body(scene,k);e.b.g.position.y=y;fitG.add(e.b.g)}if(ref0)trEnd();for(const w of[ref,man,coach]){const k=w.b.k,vis_=w.b.g.visible;w.b.dispose();w.b=new Body(scene,k);w.b.g.visible=vis_}rebuild();setFoe(G.foe);if(G.mode==='menu')stageMenu();vis()}
function rebuild(){if(F[0])F[0].b.dispose();F[0]=NEWF(0,ME)}
function newOpp(i){G.opp=i;setFoe(OPP[i]);if(G.mode==='menu')stageMenu();ops()}
function setWeight(i){if(i===G.wc&&F[1])return;G.wc=i;save('boksW',i);rebuild();newOpp(G.opp)}
function setSex(g){if(g===G.g&&F[1])return;G.g=g;save('boksG',g);rebuild();newOpp(G.opp)}
const save=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}},load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch(e){return d}};
// ---- екип: цветове ----
const COLS=[['#d3202e','червено'],['#1f62d6','синьо'],['#14203f','тъмносиньо'],['#f1f3f8','бяло'],['#17181c','черно'],['#1d8f4e','зелено'],['#f2c418','жълто'],['#FA961E','оранжево'],['#7a3fb0','лилаво'],['#e8579a','розово'],['#1597a8','тюркоаз'],['#c9a24a','златно']],PARTS=[['helm','Каска'],['shirt','Фланелка'],['short','Гащи'],['glove','Ръкавици']];
let gear=load('boksGear',{0:{},1:{}});
function paintAll(two=G.two&&G.mode!=='menu'||G.scr==='gear'&&G.ti===1){for(const i of[0,1]){const f=F[i];if(!f)continue;const m=f.look.main;f.b.paint({helm:m,shirt:m,short:m,glove:m,...(i===0||two?gear[i]:{})})}}
function gearUI(){vis();$('gr').innerHTML=PARTS.map(([p,n])=>`<div class="gl"><span>${L_(n)}</span><div role="group" aria-label="${L_(n)}">${COLS.map(([c,l])=>`<button class="sw" data-p="${p}" data-c="${c}" style="background:${c}" aria-label="${L_(n)}, ${L_(l)}" title="${L_(l)}" aria-pressed="${(gear[G.ti][p]||F[G.ti].look.main)===c}"></button>`).join('')}</div></div>`).join('');
  $('gr').querySelectorAll('button').forEach(b=>b.onclick=()=>{gear[G.ti][b.dataset.p]=b.dataset.c;save('boksGear',gear);const k=btns().indexOf(b);paintAll();gearUI();fi=k;mark(false)});$('g0b').setAttribute('aria-pressed',G.ti===0);$('g1b').setAttribute('aria-pressed',G.ti===1)}
function weights(){$('wts').innerHTML=WC.map((w,i)=>`<button data-w="${i}" aria-pressed="${i===G.wc}">${L_(w.name)}</button>`).join('');$('wts').querySelectorAll('button').forEach(b=>b.onclick=()=>{setWeight(+b.dataset.w);weights();fi=btns().indexOf($('wts').children[G.wc]);mark(false)});$('gnd').innerHTML=['Мъже','Жени'].map((n,i)=>`<button data-g="${i}" aria-pressed="${i===G.g}">${L_(n)}</button>`).join('');$('sty').innerHTML=['Реалистични','Анимационни'].map((n,i)=>`<button aria-pressed="${i===STY}">${L_(n)}</button>`).join('');[...$('sty').children].forEach((b,i)=>b.onclick=()=>{if(i!==STY)setStyle(i);weights();fi=btns().indexOf($('sty').children[i]);mark(false)});$('gnd').querySelectorAll('button').forEach(b=>b.onclick=()=>{setSex(+b.dataset.g);weights();fi=btns().indexOf($('gnd').children[G.g]);mark(false)})}
function setName(i,t,flag){const e=$('n'+i);e.textContent=t;if(flag){const s=document.createElement('i');s.className='flg';s.innerHTML=FLAG(flag);i?e.append(s):e.prepend(s)}}
function stats(v){G.st=v;save('boksSt',v);document.body.classList.toggle('nost',!v);$('bst').setAttribute('aria-pressed',v)}
function stageMenu(){F[0].reset(true);F[1].reset(true);F[0].pose=F[1].pose='';F[0].place(-.56,.08,Math.PI/2);F[1].place(.56,-.08,-Math.PI/2);ref.place(0,-1.7,0)}
const placeTick=dt=>{const p=place&&PL[place]&&PL[place].userData.tick;if(p)p(dt);arTick(dt);gymTick(dt);musTick()};
function start(two){trEnd();setPlace(null);cmtOff();if(G.story===undefined||!G.flow)coach.b.g.visible=false;G.bst=null;RB.length=0;G.k10=0;G.led=0;G.skT=0;G.nr=!two&&G.flow&&G.flow.nr||3;G.len=!two&&G.flow&&G.flow.len||60;dbg('старт: '+(two?'двама':'срещу компютъра')+', джойпади '+pads.length+', активни '+pads.filter(p=>p.act).length);G.startT=performance.now();audio();loadK(lang);G.two=two;G.round=1;G.shown=false;G.mode='talk';F[0].cpu=false;F[1].cpu=!two;const ac=pads.filter(p=>p.act);F[0].src=ac[0]?ac[0].p.index:'kb';F[1].src=two?(ac[1]?ac[1].p.index:'kb'):'cpu';F[1].kbd=F[1].src==='kb';
  for(const f of F){f.reset(true);f.pose='';f.down=0;f.rude=f.mq=f.dg=f.kL=0}if(two)F[1].hp=F[1].max=F[1].ghost=F[0].max;G.counted=1;paintAll();G.prize='belt';if(G.tour)tourStart();else if(G.flow)G.flow.names();else{setName(0,L_(two?'Червен':'Ти'));setName(1,L_(two?'Син':OPP[G.opp].name));posters_()}
  // голямата арена е за финалите на турнирите и за турнира на четвъртата година
  {const a=!two&&(G.flow&&G.flow.ar||G.tour&&G.tour.w.length===3);setArena(!!a);setGym(!two&&G.flow&&G.flow.gym);if(a)arText($('n0').textContent,$('n1').textContent,G.flow&&G.flow.ar||G.tour&&G.tour.kind==='obr'?L_('Турнир „Образование без раници“'):L_('Олимпийски турнир'))}
  // съдията говори в центъра на ринга
  F[0].place(-.6,0,Math.PI/2);F[1].place(.6,0,-Math.PI/2);ref.place(.1,-1.1,0);G.win=null;G.tt=0;G.tv=0;G.touch=false;G.t=G.len||60;$('rnd').textContent=`${L_('Рунд')} 1 ${L_('от')} ${G.nr||3}`;say('');show('hud');hud();camera(0,true);if(G.flow&&G.flow.quick)round()}
const TALK=['Искам чист двубой! Слушайте командите ми и се пазете през цялото време.','Докоснете ръкавиците. Успех!'];
function talk(dt){G.tt+=dt;if(!G.tv&&G.tt>.7){const d=speak('talk');if(d||G.tt>1.6){G.tv=1;G.vt=(d||7)-.1;G.t0=G.tt;sub(TALK[0])}}if(G.tv&&!G.touch&&G.tt-G.t0>4.7){G.touch=true;sub(TALK[1]);setTimeout(()=>thud(.1,true),300)}
  const skip=G.tt>.5&&(pads.some(p=>p.e[0]||p.e[9])||hit.Enter||hit.Space||hit.KeyJ);if(skip)G.skT=1;if(skip||G.tv&&G.tt-G.t0>7.6||G.tt>12){hush();G.vt=0;G.touch=false;sub('');round()}}
function vis(){const g=G.scr==='gear';F.forEach((f,i)=>f&&(f.b.g.visible=(!g||i===G.ti)&&G.scr!=='story'&&!(i&&G.tr&&G.tr.k!=='learn')&&!(G.tr&&G.tr.own)&&!(i&&(G.scr==='car'||place==='home'&&!g))));const st=G.scr==='story';if(ref&&ref!==coach)ref.b.g.visible=place!=='home'&&!g&&!st&&!G.tr&&G.scr!=='car';if(coach&&(st||g))coach.b.g.visible=st}
function sub(t){$('sub').hidden=!t;$('sub').textContent=L_(t)}
function round(){for(const f of F){f.rn=0;f.rk='';f.ch=[]}$('cmb').hidden=true;G.hy=.45;G.mo=[0,0];G.k10=0;G.bst=null;coach.b.g.visible=false;document.body.classList.remove('fin');G.counted=0;for(const f of F){f.reset(false);f.pose='';f.down=0;f.sw*=.7}F[0].place(-1.1,1.1,Math.PI*.75);F[1].place(1.1,-1.1,-Math.PI*.25);ref.place(.7,.7,-2.3);G.t=G.len||60;G.mode='intro';G.it=0;G.win=null;$('rnd').textContent=`${L_('Рунд')} ${G.round} ${L_('от')} ${G.nr||3}`;say(L_('Рунд')+' '+G.round);show('hud');hud();camera(0,true);
  hint(G.round===1?(G.two&&F[0].src==='kb'?'Червен: W A S D, F G R T V, блок Q · Син: стрелки, K L I O M, блок J':pads.length?'X/□ и Y/△ прави · A/✕ и B/○ крошета · R1 ъперкът · L2 блок · десен стик избягване':'J K прави · U I крошета · O ъперкът · интервал блок · Q E C избягване · WASD движение'):'')}
function endRound(){bell(3);cmt('bell',3);crowdEv('bell');G.mode='rest';say('');const[a,b]=F;let A=10,B=10;const sa=a.rd.l+a.rd.k*5,sb=b.rd.l+b.rd.k*5;if(sa>sb)B=9-a.rd.k*(b.rd.k?0:1);else if(sb>sa)A=9-b.rd.k*(a.rd.k?0:1);A=Math.max(7,A);B=Math.max(7,B);a.pts.push(A);b.pts.push(B);tot();
  if(G.round>=(G.nr||3))return finish(null);const T=$('n0').textContent,U=$('n1').textContent;
  const nx=()=>{for(const f of F)f.hp=Math.min(f.max,f.hp+f.max*.3);G.round++;round()};withReplay(()=>card(L_('Край на рунд')+' '+G.round,A>B?`${L_('Рундът е за:')} ${T}`:B>A?`${L_('Рундът е за:')} ${U}`:'Рундът е равен.',[['',T,U],['Точни удари',a.rd.l,b.rd.l],['Блокирани удари',a.rd.b,b.rd.b],['Точки от съдиите',sum(a),sum(b)]],[['Следващ рунд',()=>mathRound(nx)]]))}
const sum=f=>f.pts.reduce((x,y)=>x+y,0),tot=()=>{if(G.counted)return;G.counted=1;for(const f of F)for(const k of'tlb')f.tot[k]+=f.rd[k]};
function finish(ko){const[a,b]=F;if(ko)tot();const w=ko||(sum(a)>sum(b)?a:sum(b)>sum(a)?b:G.tour||G.flow?(b.tot.l>a.tot.l||b.tot.l===a.tot.l&&b.hp/b.max>a.hp/a.max?b:a):null);G.draw=!w;G.win=w||a;G.mode='end';G.et=0;G.shown=false;hint('');$('mash').hidden=true;G.ko=!!ko;crowdEv('win',w?w.i:-1);G.rw=0;G.bz=0;dbg('край: '+(w?'печели '+w.i:'равен'));
  if(w){w.pose='win';w.p=null;const l=w.foe;say(w.i===0&&!G.two?'Победа!':L_('Победител:')+' '+$('n'+w.i).textContent);if(w.i===0&&!G.two&&!G.tour&&!G.flow){try{const s=JSON.parse(localStorage.boks||'[]');if(!s.includes(OPP[G.opp].id+G.g))localStorage.boks=JSON.stringify([...s,OPP[G.opp].id+G.g])}catch(e){}ops()}}else{a.pose=b.pose='win';say('Равен мач')}
  document.body.classList.add('fin');cheer(1);crowdU.e.value=1;const pc=f=>f.tot.t?Math.round(f.tot.l/f.tot.t*100)+'%':'0%',T=$('n0').textContent,U=$('n1').textContent;
  G.card=[w?(w.i===0&&!G.two?'Ти спечели мача':L_('Печели')+' '+$('n'+w.i).textContent):'Равен мач',ko?'Съдията спря мача.':w&&w.i===1&&!G.two?'Добър опит. Дръж блока и отговаряй веднага след избягване.':G.nr===3?'Решение на съдиите след три рунда.':'Решение на съдиите.',[['',T,U],...(ko?[]:[['Точки от съдиите',sum(a),sum(b)]]),['Точни удари',a.tot.l,b.tot.l],['Точност',pc(a),pc(b)],['Свалил съперника',b.kds,a.kds]],G.tour?[['Продължи',()=>showBracket()]]:G.flow?G.flow.acts(w):[['Реванш',()=>start(G.two)],['Към менюто',menu]]];if(G.tour)tourEnd(w===a);else if(G.flow)G.flow.end(w);setTimeout(()=>{if(G.mode!=='end')return;if(ko)cmt('tko',4);setTimeout(()=>G.mode==='end'&&cmt(!w?'draw':w.i?'winB':'winR',4),ko?2600:0)},500);if(G.prize==='medal'&&w)w.pose='lose'}
function card(t,p,rows,acts){$('cf').innerHTML='';$('ct').textContent=L_(t);$('cp').textContent=L_(p);const T=$('cs');T.replaceChildren(...rows.map((r,i)=>{const R=document.createElement('tr');r.forEach(v=>{const c=document.createElement(i?'td':'th');c.textContent=L_(v);R.append(c)});return R}));T.hidden=!rows.length;
  $('ca').replaceChildren(...acts.map(([n,f],i)=>{const b=document.createElement('button');b.textContent=L_(n);if(!i)b.className='go';b.onclick=f;return b}));show('card')}
function pause(){if(G.mode==='pause')return resume();if(!['fight','intro','count','talk'].includes(G.mode))return;G.pm=G.mode;G.mode='pause';hush();card('Пауза',G.np?'':'Натисни „Продължи“, когато си готов.',[],[['Продължи',resume],['Към менюто',menu]])}
function resume(){G.mode=G.pm;show('hud')}
function menu(){$('cmb').hidden=true;setArena(false);setGym(false);if(trG)trG.visible=false;const tr=!!G.tr;trEnd();cmtOff();if(G.mq){G.mq();G.mq=null}G.redraw=null;G.story=undefined;coach.b.g.visible=false;G.rp=null;$('rpl').hidden=true;document.body.classList.remove('fin');G.mode='menu';$('pop').textContent='';say('');hint('');$('mash').hidden=true;sub('');hush();G.two=false;G.flow=null;G.tour=null;if(G.foe!==OPP[G.opp])setFoe(OPP[G.opp]);G.foe=OPP[G.opp];paintAll(false);stageMenu();setPlace('home');show('menu')}
let fi=0;
const SCR=['menu','ctl','card','load','gear','tour','brk','more','story','mathq','cls','alb','car'];
function show(s){for(const n of SCR)$(n).hidden=n!==s;$('lang').hidden=!['menu','ctl','tour','brk','more','story','cls','alb','car'].includes(s);$('bst').hidden=s!=='hud';$('hud').hidden=!(s==='hud'||s==='card');G.scr=s;vis();fi=s==='menu'?btns().indexOf($('bgo')):0;mark(false)}
const btns=()=>[...document.querySelectorAll('#'+G.scr+' button'),...($('lang').hidden?[]:$('lang').children)];
function mark(on=true){document.querySelectorAll('.f').forEach(e=>e.classList.remove('f'));if(on||G.np){const b=btns()[fi];if(b){b.classList.add('f');if(on)b.scrollIntoView({block:'nearest'})}}}
function nav(){if(wiz){wizStep();return}if(G.scr==='hud')return;if(G.scr==='ctl'){if(pads.some(p=>p.e[9]))$('bback').click();return}for(const p of pads){const n=p.e.nav,L=btns();if(n&&L.length){fi=cl(fi+(n==='r'||n==='d'?1:-1),0,L.length-1);if(G.scr==='menu'&&fi<OPP.length)pick(fi);mark()}if(p.e[0]&&L[fi]){audio();L[fi].click();return}}}
function pick(i){if(i!==G.opp)newOpp(i)}
function ops(){let won=[];if(!F[1])return;try{won=JSON.parse(localStorage.boks||'[]')}catch(e){}$('ops').innerHTML=OPP.map((o,i)=>`<button aria-pressed="${i===G.opp}" data-i="${i}"><u style="background:${o.main};box-shadow:0 0 0 2px #fff8"></u><span><b>${L_(o.name)}</b><small>${L_(o.info[G.g])}</small></span><span>${L_(won.includes(o.id+G.g)||!G.g&&won.includes(o.id)?(G.g?'Победена':'Победен'):o.lvl)}</span></button>`).join('');$('ops').querySelectorAll('button').forEach(b=>b.onclick=()=>{fi=+b.dataset.i;pick(fi);mark(false)});mark(false)}
function padUI(){const n=G.np,e=$('pst');e.className=n?'on':'';e.textContent=L_(n&&pads.some(needs)?'Джойпадът е свързан, но трябва настройка. Отвори „Управление“.':n?(G.na>1?'Два джойпада са готови':n>1?'Първият джойпад е готов. За двама: натисни бутон и на втория.':'Джойпадът е готов'):padErr?'Браузърът не дава достъп до джойпада тук. Играй с клавиатура или отвори играта в Chrome.':'Включи джойпада и натисни бутон. Става и с клавиатура.');mark(false)}
const PADB=[[6,96,34,58,24,'L2'],[7,366,34,58,24,'R2'],[4,96,62,72,16,''],[5,352,62,72,16,'']],PADC=[[3,392,110,'Y'],[0,392,178,'A'],[2,358,144,'X'],[1,426,144,'B']];
$('pb').innerHTML=PADB.map(([b,x,y,w,h,t])=>`<rect class="b" data-b="${b}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x+w/2}" y="${y+18}">${t}</text>`).join('')+PADC.map(([b,x,y,t])=>`<circle class="b" data-b="${b}" cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y+6}">${t}</text>`).join('')+'<circle class="b" cx="136" cy="134" r="33"/><circle id="sl" cx="136" cy="134" r="20" fill="#fff"/><circle class="b" cx="318" cy="196" r="33"/><circle id="sr" cx="318" cy="196" r="20" fill="#fff"/><path class="b" d="M190 168h20v18h18v20h-18v18h-20v-18h-18v-20h18z"/><rect class="b" data-b="9" x="282" y="112" width="26" height="16" rx="8"/><rect class="b" data-b="8" x="212" y="112" width="26" height="16" rx="8"/><text x="132" y="22" style="font-size:15px">L1 тяло, L2 блок</text><text x="388" y="22" style="font-size:15px">R1 ъперкът, R2 блок</text>';
const ctb=()=>$('ctb').innerHTML=[['Движение','ляв стик','W A S D'],['Ляв прав','X / □','J'],['Десен прав','Y / △','K'],['Ляво кроше','A / ✕','U'],['Дясно кроше','B / ○','I'],['Ъперкът','RB / R1','O'],['Удар в тялото','LB / L1 + удар','Shift + удар'],['Блок','LT или RT / L2 или R2','интервал'],['Избягване','десен стик','Q E C X'],['Танц с крака','L3 (натисни левия стик)','V'],['Статистика','View / Share','B'],['Пауза','Menu / Options','Esc']].map(r=>'<tr>'+r.map(c=>`<td>${L_(c)}</td>`).join('')+'</tr>').join('');
$('bgo').onclick=()=>start(false);$('b2').onclick=()=>start(true);$('bgr').onclick=()=>{G.ti=0;show('gear');paintAll();gearUI()};$('gbk').onclick=()=>{show('menu');paintAll(false)};$('g0b').onclick=()=>{G.ti=0;paintAll();gearUI()};$('g1b').onclick=()=>{G.ti=1;paintAll();gearUI()};$('bst').onclick=e=>{stats(!G.st);e.currentTarget.blur()};
$('btr').onclick=()=>{show('tour');tourUI()};$('bct').onclick=()=>{lastB='';show('ctl')};$('bmap').onclick=wizard;$('brst').onclick=resetPads;$('bback').onclick=()=>show('menu');
function padDraw(){if(G.scr!=='ctl')return;diag();const p=cur();document.querySelectorAll('#pb [data-b]').forEach(e=>e.classList.toggle('on',!!(p&&p.B[e.dataset.b])));$('sl').setAttribute('transform',`translate(${p?p.x*10:0} ${p?p.y*10:0})`);$('sr').setAttribute('transform',`translate(${p?p.rx*10:0} ${p?p.ry*10:0})`)}

for(const b of $('lang').children)b.onclick=()=>{lastB='';setLang(b.dataset.l);musUI();ctb();$('cml').innerHTML=comboList();ops();weights();tourUI();if(G.scr==='brk')showBracket();if(G.scr==='more')moreUI();if(G.scr==='car')carDraw();if(G.scr==='alb')$('abg').innerHTML=FC.map(f=>fcHTML(f[0],load('boksCards',{})[f[0]]||0)).join('');if(G.scr==='cls')$('cls2').hidden?classUI():classShow();if(G.redraw)G.redraw();loadK(lang);$('bmap').textContent=L_('Настрой джойпада');padUI();if(window.d4Consent&&d4Consent.relang)d4Consent.relang();fi=btns().indexOf(b);mark(false)};
setLang(lang);ctb();musUI();$('bmu').onclick=musNext;$('cml').innerHTML=comboList();
const idle={mx:0,mz:0,lean:[0,0,0],guard:false,body:false,press:null};
function step(rdt){poll();nav();padDraw();if(G.mode==='replay'){replay(rdt);for(const k in hit)delete hit[k];return}
  for(const p of pads){if(p.e[9])pause();if(p.e[8]&&G.scr==='hud')stats(!G.st)}
  if(G.mode==='pause'){for(const k in hit)delete hit[k];return}
  let dt=rdt;if(G.slow>0){G.slow-=rdt;dt=rdt*(G.mode==='count'?.45:.12)}clockT+=dt;crowdU.t.value+=rdt;crowdU.e.value+=(.1+.5*(G.hy||0)-crowdU.e.value)*rdt*.9;
  if(G.popT>0&&(G.popT-=rdt)<=0)$('pop').style.opacity=0;
  crowdU.c.value+=((G.chT>0?1:0)-crowdU.c.value)*Math.min(1,rdt*4);G.chT-=rdt;G.chN-=rdt;crowdTick(rdt);if(0){const d=play(Math.random()<.5||G.tour&&G.tour.kind==='oly'&&G.tour.me!=='bg'?'nashite':'yunatsi',.62)||6;G.chT=d-.8;G.chN=d+11+Math.random()*13}
  if(G.mode==='talk')talk(rdt);
  if(G.mode==='intro'){G.it+=rdt;if(G.it>1.5&&!G.bx){G.bx=1;speak('box');setTimeout(()=>cmt(G.round===1?((G.tour&&G.tour.w.length===3||G.flow&&G.prize)?(G.ar&&G.flow?'arena':'final'):'start'):G.round>=G.nr?'round3':'round2',3),900);say('Бокс!');bell(1);cheer(.4)}if(G.it>2.2){G.bx=0;G.mode='fight';say('')}}
  const cs=F.map(f=>G.mode==='fight'?(G.tr&&(f.i===1||G.tr.own)?G.tr.foe(dt):f.cpu?think(f,dt):read(f)):idle);
  if(G.tr&&G.mode==='fight')G.tr.tick(dt);else if(G.mode==='fight'){G.t-=dt;if(G.t<48&&G.round===1)hint('');if(G.t<=0){G.t=0;endRound()}}
  if(G.mode==='count'){const o=G.down;G.ct+=dt;if(!o.foe.cpu&&G.ct>1.2&&read(o.foe).press)o.foe.rude=1;if(!o.cpu&&o.kds<3){const m=read(o);if(G.ct>.3&&G.mashv<G.need)G.mashv=Math.max(0,G.mashv-G.drain*(.5+.5*G.mashv/G.need)*dt);if(m.mash)G.mashv+=1;$('mb').style.background=G.mashv/G.need>.66?'#3ddc68':G.mashv/G.need>.33?'#ffd84a':'#ff6a5a';$('mb').style.transform=`scaleX(${cl(G.mashv/G.need)})`}
    const u=o.foe,aw=u.pos.clone().sub(o.pos);if(aw.length()<1.9){aw.normalize();u.pos.addScaledVector(aw,dt*1.1);u.pos.x=cl(u.pos.x,-RING,RING);u.pos.z=cl(u.pos.z,-RING,RING)}
    const n=Math.floor(G.ct-.8);if(n>=1&&n!==G.cn){G.cn=n;say(n);if(!speak('n'+n))tick()}
    const up=o.cpu?G.ct-.8>G.upAt:G.mashv>=G.need;
    if(o.kds>=3&&G.ct>3.2||n>=10)finish(o.foe);else if(o.kds<3&&up&&G.ct>2.6){o.down=0;o.getUp();o.hp=o.max*(o.kds===1?.5:.38);o.sta=80;$('mash').hidden=true;G.mode='rise';G.rt=0;say('Бокс!')}}
  if(G.mode==='rise'){G.rt+=dt;if(G.rt>1.9){speak('box');G.mode='fight';say('');cmt('up',2);crowdEv('up',G.down.i)}}
  if(G.mode==='end'){G.et+=rdt;if(!G.draw){const w=G.win,l=w.foe,f=V(Math.sin(w.yaw),0,Math.cos(w.yaw)),t=w.pos.clone().add(V(f.z*1.5,0,-f.x*1.5)).addScaledVector(f,-.25),k=l.kd?0:1-Math.exp(-dt*2.2);if(G.et>1.4&&l.kd)l.getUp();l.pose=l.kd?'':'lose';l.pos.x+=(cl(t.x,-RING,RING)-l.pos.x)*k;l.pos.z+=(cl(t.z,-RING,RING)-l.pos.z)*k}const go=G.et>2.5&&(pads.some(p=>p.e[0])||hit.Enter||hit.KeyJ);if((G.et>(G.draw?3:G.prize?8.2:4.6)||go)&&!G.shown){G.shown=true;document.body.classList.remove('fin');say('');withReplay(()=>{card(...G.card);if(!F[0].cpu){const g=fairCards();$('cf').innerHTML=g.map(k=>fcHTML(k)).join('')}})}}
  F[0].step(dt,cs[0]);F[1].step(dt,cs[1]);refStep(dt);if(G.scr==='story')coach.draw(dt,null,{nod:.02+Math.sin(clockT*.9)*.03});camera(rdt);placeTick(rdt);partStep(dt);recFrame(dt);kTick(dt);if(!$('hud').hidden)hud();for(const k in hit)delete hit[k]}

// ===== Режим „За разработчици“ и отчет за грешки =====
let fps=0,errs=0;
function report(){const g=ren&&ren.getContext(),x=g&&g.getExtension('WEBGL_debug_renderer_info'),r=ren&&ren.info.render;return[`Бокс на ринга ${VER}`,`${new Date().toISOString()}  ${location.host||'файл'}`,navigator.userAgent,`екран ${innerWidth}x${innerHeight} @${devicePixelRatio}  графика ${x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'?'}`,`${fps} кадъра/с, ${r?r.calls+' извиквания, '+Math.round(r.triangles/1000)+' хил. триъгълника':''}`,
  `режим ${G.mode}, екран ${G.scr}, двама ${G.two}, рунд ${G.round||0}, категория ${WC[G.wc].id}`,`играчи: ${F.map(f=>`${f.src} (живот ${Math.round(f.hp)}, дъх ${Math.round(f.sta)}, дист. ${(f.di||0).toFixed(2)})`).join(' | ')}`,`звук ${AC?AC.state+', '+Object.keys(BUF).length+' записа':'още не е пуснат'}`,
  `джойпади ${pads.length}${padErr?' (достъпът е забранен)':''}: ${pads.map(p=>`#${p.p.index} ${p.p.id} [${p.p.mapping||'нестандартен'}] ${p.act?'активен':'без натиснат бутон'}`).join('; ')||'няма'}`,`грешки: ${errs}`,'--- дневник ---',...LOG].join('\n')}
function setDebug(v){G.dbg=v;save('boksDbg',v);$('dbx').hidden=!v;$('bdb').setAttribute('aria-pressed',v);if(v)dbgDraw()}
function dbgDraw(){const a=report().split('\n'),i=a.indexOf('--- дневник ---');$('dbt').textContent=[...a.slice(0,i+1),...a.slice(i+1).slice(-14).reverse()].join('\n')}
function fail(m,e){errs++;dbg('ГРЕШКА '+m+(e&&e.stack?'\n'+e.stack.split('\n').slice(0,4).join('\n'):''));if(errs===1||G.dbg){$('ber').hidden=false}}
$('bdb').onclick=()=>setDebug(!G.dbg);$('dbc').onclick=$('erc').onclick=async e=>{const b=e.currentTarget,t=report();try{await navigator.clipboard.writeText(t);b.textContent=L_('Копирано')}catch(x){setDebug(true);const r=document.createRange();$('dbt').textContent=t;r.selectNodeContents($('dbt'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent=L_('Маркирано, натисни Ctrl+C')}setTimeout(()=>b.textContent=L_('Копирай отчета'),2500)};
$('erx').onclick=()=>{$('ber').hidden=true};
addEventListener('error',e=>fail(e.message||'зареждане',e.error));addEventListener('unhandledrejection',e=>fail('обещание: '+(e.reason&&e.reason.message||e.reason),e.reason));
let ctxT=0;$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();dbg('графичният контекст се загуби, възстановяване');if(G.mode!=='pause')pause();ctxT=setTimeout(()=>{fail('графичният контекст не се върна');$('ctx').hidden=false},5000)});
$('c').addEventListener('webglcontextrestored',()=>{clearTimeout(ctxT);$('ctx').hidden=true;setTimeout(()=>{try{envMk();if(arRT)arRT.dispose();matDraw();dbg('графиката се възстанови')}catch(e){fail('възстановяване',e)}},50)});$('ctxr').onclick=()=>location.reload();

async function boot(){const pr=(v,t)=>{$('lb').style.transform=`scaleX(${v})`;if(t)$('lt').textContent=L_(t);return new Promise(r=>setTimeout(r,20))};
  if(!window.THREE){$('lt').textContent=L_('3D библиотеката не се зареди. Провери интернет връзката и презареди страницата.');return}
  try{ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('lt').textContent=L_('Това устройство не може да покаже 3D графика.');fail('WebGL',e);return}
  ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(46,1,.08,60);const logo=document.querySelector('#sup img');try{await logo.decode();await Promise.race([document.fonts.load('700 40px Lato','Бокс'),new Promise(r=>setTimeout(r,1500))])}catch(e){}
  G.wc=cl(load('boksW',1)|0,0,2);G.g=load('boksG',0)?1:0;STY=TOON.value=load('boksSty',0)?1:0;await pr(.1,'Събираме публиката');hall(scene,ren,logo);await pr(.4,'Боксьорите загряват');await pr(.6);lazy('g',gearGeo);await pr(.75);
  ref=new Walker(REF);await pr(.7);for(const s of[-1,1]){lazy('gl'+s,()=>gloveGeo(s));lazy('hd'+s,()=>handGeo(s))}await pr(.85,'Съдията излиза на ринга');
  drops=Array.from({length:180},()=>({p:V(0,-9,0),v:V(),l:0,s:1}));dropM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.0052,1),new THREE.MeshPhysicalMaterial({color:'#eef6ff',roughness:.04,transparent:true,opacity:.62,envMapIntensity:2}),180);dropM.frustumCulled=false;scene.add(dropM);
  man=new Walker({ref:1,suit:1,main:'#1b2b58',boots:'#b3121c',skin:'#e0b08c',hair:'#8b8d93',size:1.02});man.b.g.visible=false;belt=new Belt(scene);medal=new Medal(scene);modesInit();carInit();G.chN=7;G.chT=0;G.mode='menu';F[0]=NEWF(0,ME);newOpp(0);weights();stats(load('boksSt',true));setDebug(load('boksDbg',false));await pr(1);
  const fit=()=>{const w=innerWidth,h=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,G.pr||1.75));ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?58:46;cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
  G.np=-1;ren.compile(scene,cam);menu();camera(0,true);let last=performance.now(),slow=0,n=0;
  if(window.__test)return;
  (function loop(t){requestAnimationFrame(loop);if(G.dbg&&n%30===0)dbgDraw();const d=Math.min(.05,Math.max(0,(t-last)/1000));if(t-last>26)slow++;last=t;if(++n===120){fps=Math.round(120000/(t-(loop.t0||t-2000)));loop.t0=t;if(G.dbg)dbgDraw();if(slow>70&&(G.pr||1.75)>.8){G.pr=Math.max(.8,Math.min(devicePixelRatio||1,G.pr||1.75)*.78);fit()}else if(slow>70&&!G.few){G.few=1;fewer();arFew();dbg('бавно: по-малко публика')}n=slow=0}
    try{step(d)}catch(e){if(errs<20)fail('в играта ('+G.mode+')',e);for(const k in hit)delete hit[k]}ren.render(scene,cam)})(last)}
boot().catch(e=>fail('при зареждане',e));
