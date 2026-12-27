// ===== Разнообразие: повтореният удар отслабва, а интересните серии се награждават =====
// сила на удара според това за кой пореден път е един и същ; първите два са с пълна сила
const STALE=[1,1,.78,.58,.42,.3,.2],staleMul=(n,easy)=>{const v=STALE[Math.min(Math.max(1,n||1),STALE.length)-1];return easy?Math.max(.45,v):v};// срещу най-лесния съперник спадът е по-мек
// вика се при всеки изстрелян удар; след 5 секунди пауза броенето започва отначало
function countRep(a,t,body){const k=t+(body?'_b':'');a.rn=a.rk===k&&clockT-(a.rt||-9)<5?(a.rn||0)+1:1;a.rk=k;a.rt=clockT;return a.rn}
// серии от точни удари: b = кой да е в тялото, h = кой да е в главата; t = степен 1–3
const COMBO=[
['Виртуоз','Virtuoso',3,['*5']],
['Фойерверк','Fireworks',3,['jab','cross','hookL','upper']],['Голямата четворка','The big four',3,['jab','cross','hookL','cross']],
['Матадор','Matador',3,['*c']],
['Класиката','The classic',2,['jab','cross','hookL']],['Торнадо','Tornado',2,['hookL','hookR','upper']],['Махалото','The pendulum',2,['cross','hookL','cross']],['Двоен етаж','Double decker',2,['b','b','h']],
['Едно-едно-две','One-one-two',1,['jab','jab','cross']],['Асансьорът','The elevator',1,['jab','upper']],['Люлката','The swing',1,['hookL','hookR']],['Едно-две','One-two',1,['jab','cross']],['Долу-горе','Low and high',1,['b','h']]];
for(const c of COMBO)EN[c[0]]=c[1];
const CMUL=[1,1.1,1.25,1.5],CSTA=[0,5,9,15];
function comboHit(a,p){const t=Object.keys(PU).find(k=>PU[k]===p.D),c=a.ch=(a.ch||[]).filter(()=>clockT-(a.ct||-9)<1.5);a.ct=clockT;c.push({t,b:!!p.body,c:clockT-(a.dodged||-9)<.9});if(c.length>6)c.shift();const n=c.length;
  for(const q of COMBO){const s=q[3];let ok;if(s[0]==='*5'){const l=c.slice(-5);ok=l.length===5&&new Set(l.map(x=>x.t)).size===5}else if(s[0]==='*c')ok=n===3&&c[0].c&&new Set(c.map(x=>x.t+x.b)).size>1;else ok=n>=s.length&&s.every((k,i)=>{const x=c[n-s.length+i];return k==='b'?x.b:k==='h'?!x.b:x.t===k&&!x.b});if(ok)return q}return null}
const comboBreak=a=>{a.ch=[]};

// ---- обратна връзка на екрана ----
let cmbT=0,cmbOn=0;
function comboShow(a,q){const e=$('cmb'),t=q[2];if(clockT<cmbOn&&t<+e.dataset.t)return;if(a.lq===q&&clockT-(a.lqt||-9)<3)return;a.lq=q;a.lqt=clockT;cmbOn=clockT+.9;clearTimeout(cmbT);e.hidden=true;void e.offsetWidth;
  e.className=`${STY?'toon':'real'} t${t} ${a.i?'bl':'rd'}`;e.dataset.t=t;$('cmbn').textContent=L_(q[0])+(STY||t>1?'!':'');$('cmbs').textContent=`${L_('Комбинация')}  +${Math.round((CMUL[t]-1)*100)}%`;
  const st=$('cmbx');st.replaceChildren();if(STY)for(let i=0;i<4+t*5;i++){const s=document.createElement('i'),g=i/(4+t*5)*6.283+Math.random()*.5,r=110+Math.random()*(60+t*45);s.style.cssText=`--x:${Math.cos(g)*r}px;--y:${Math.sin(g)*r*.75}px;--r:${Math.random()*500-250}deg;--c:${['#ffd84a','#e0262f','#2f7df0','#fff','#8fd19a'][i%5]};--s:${14+Math.random()*16}px`;st.append(s)}
  e.hidden=false;cmbT=setTimeout(()=>{e.hidden=true},t===3?1900:t===2?1550:1150);chime(t);if(t>1)crowdU.e.value=Math.min(1.1,crowdU.e.value+.2*t);G.hy=cl((G.hy||0)+.06*t);if(STY&&t===3)shake=Math.max(shake,.03)}
function chime(t){if(!AC)return;[0,4,7,12,16].slice(0,t+2).forEach((s,i)=>{const w=AC.currentTime+i*.07,o=AC.createOscillator(),g=AC.createGain();o.type=STY?'square':'triangle';o.frequency.value=523*Math.pow(2,s/12);g.gain.setValueAtTime(.0001,w);g.gain.linearRampToValueAtTime(STY?.05:.1,w+.01);g.gain.exponentialRampToValueAtTime(.0008,w+.28);o.connect(g).connect(mas);o.start(w);o.stop(w+.3)})}
// предупреждение към играча, че ударът му вече е предвидим
function staleShow(a){if(a.cpu||a.rn<3||(a.rn-3)%2)return;pop(`${L_('Смени удара!')} ${L_('Сила')} ${Math.round(staleMul(a.rn,a.foe&&a.foe.cpu&&a.foe.look.id==='bobi')*100)}%`);if(STY&&a.rn>3&&a.foe)comic(a.foe.b.headC,0,Math.random()<.5?SW[0]:SW[1])}
const SW=[['ПАК ЛИ?','AGAIN?','#7b8494',1],['ПУФ…','POOF…','#7b8494',1]];
const comboList=()=>COMBO.map(q=>`<li><b>${L_(q[0])}</b><span>${q[3][0]==='*5'?L_('петте различни удара подред'):q[3][0]==='*c'?L_('избягване и три точни удара'):q[3].map(k=>k==='b'?L_('тяло'):k==='h'?L_('глава'):L_(NM[k]).toLowerCase()).join(', ')}</span><i>+${Math.round((CMUL[q[2]]-1)*100)}%</i></li>`).join('');
Object.assign(EN,{'Комбинация':'Combo','Комбинации':'Combos','Смени удара!':'Change your punch!','петте различни удара подред':'all five different punches in a row','избягване и три точни удара':'a dodge, then three clean punches','тяло':'body','глава':'head','Серия от точни удари носи по-силен последен удар и връща дъх. Един и същ удар подред отслабва.':'A series of clean punches makes the last one stronger and restores breath. The same punch over and over gets weaker.'});
