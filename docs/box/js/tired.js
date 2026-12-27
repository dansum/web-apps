// ===== Знак, че дъхът свършва: краищата на екрана се замъгляват и потъмняват =====
// започва под 50% дъх и е най-силен към 12%; под 18% ударите са по-бавни и по-слаби
const tirV=[0,0],tirW=[0,0];let tirB=0;
const breath=(v,out)=>{if(!AC)return;const d=out?.55:.42,n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(Math.sin(i/n*Math.PI),1.4);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=out?620:1050;f.Q.value=1.1;g.gain.value=v;s.connect(f).connect(g).connect(mas);s.start()};
function tirTick(dt){const live=(G.mode==='fight'||G.mode==='rise')&&!G.tr;let top=0;
  for(const i of[0,1]){const f=F[i],on=f&&!f.cpu&&live,w=on?cl((50-f.sta)/38):0;tirV[i]+=(w-tirV[i])*Math.min(1,dt*(w>tirV[i]?9:3.5));if(tirV[i]<.004)tirV[i]=0;top=Math.max(top,tirV[i]);
    const e=$('tr'+i),v=tirV[i];e.hidden=!v;if(v){e.className=G.two?(i?'rt':'lf'):'';e.style.opacity=Math.min(1,.25+v*.75)*Math.min(1,v*6);e.style.setProperty('--in',`${Math.round(66-v*48)}%`);e.classList.toggle('few',!!G.few)}
    const b=$('s'+i).parentNode;b.classList.toggle('low',!!(on&&f.sta<30));
    if(on&&f.sta<18){if(!tirW[i]){tirW[i]=1;if(!G.two)pop(L_('Поеми дъх!'));rumble(f,.35,160)}}else if(!on||f.sta>42)tirW[i]=0}
  // тежко дишане в такт
  if(top>.35&&live){const k=tirB;tirB+=dt*(1.05+top*.55);if(Math.floor(k*2)!==Math.floor(tirB*2))breath(.1+top*.2,Math.floor(tirB*2)%2)}else tirB=0}
Object.assign(EN,{'Поеми дъх!':'Catch your breath!'});
