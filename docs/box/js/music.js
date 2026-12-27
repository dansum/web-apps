// ===== Музика: три собствени мелодии (audio/m_*.mp3, правят се с tools/music.py) =====
const MUS=[['ring','На ринга','In the Ring'],['funk','Загрявка','Warm-up'],['horo','Ръченица','Rachenitsa']];
// set.mus: 0 всички подред, 1–3 една мелодия, 4 изключена
let mu=null,muI=Math.random()*3|0,muL=false,muV=0;
const musName=()=>set.mus===4?L_('изключена'):set.mus?MUS[set.mus-1][lang==='en'?2:1]:L_('всички');
function musUI(){const b=$('bmu');if(b)b.textContent=`${L_('Музика')}: ${musName()}`}
function musStop(t=.5){if(!mu)return;const m=mu,n=AC.currentTime;mu=null;m.s.onended=null;m.g.gain.cancelScheduledValues(n);m.g.gain.setTargetAtTime(0,n,t/3);try{m.s.stop(n+t+.2)}catch(e){}}
async function musPlay(){if(muL||!AC)return;muL=true;const i=set.mus?set.mus-1:muI++%3,k='m_'+MUS[i][0],w=set.mus;try{let ab;if(window.SNDB64){const b=atob(SNDB64[k]);ab=Uint8Array.from(b,c=>c.charCodeAt(0)).buffer}else ab=await(await fetch(`audio/${k}.mp3`)).arrayBuffer();const buf=await AC.decodeAudioData(ab);
    if(w===set.mus&&musWant()>0&&!mu){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=G.gym?1500:20000;g.gain.value=0;s.connect(f).connect(g).connect(mas);s.start();mu={s,g,f,i};muV=-1;s.onended=()=>{mu=null}}}catch(e){dbg('музика '+k+': '+e.message);set.mus=4;musUI()}muL=false}
// в менютата музиката е фон; в спаринга е тихо радио във фитнеса; в мач мълчи
const musWant=()=>set.mus===4?0:G.mode==='menu'?.5:G.gym&&G.mode!=='pause'?.13:0;
function musTick(){if(!AC||AC.state!=='running')return;const w=musWant();if(!w){if(mu)musStop(.8);return}if(!mu){musPlay();return}if(w!==muV){muV=w;const n=AC.currentTime;mu.g.gain.cancelScheduledValues(n);mu.g.gain.setTargetAtTime(w,n,.35);mu.f.frequency.setTargetAtTime(G.gym?1500:20000,n,.2)}}
function musNext(){setS('mus',((set.mus||0)+1)%5);musUI();audio();musStop(.2)}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
Object.assign(EN,{'Музика':'Music','всички':'all','изключена':'off'});
