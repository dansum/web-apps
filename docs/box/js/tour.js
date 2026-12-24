// ===== Турнири: държави, боксьори (измислени), схема и факти =====
const star=(x,y,r,f)=>`<path fill="${f}" d="M${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.4:r;return(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}).join('L')}z"/>`;
const H=(...c)=>{const t=c.reduce((s,x)=>s+(x[1]||1),0);let y=0;return c.map(x=>{const[k,w]=Array.isArray(x)?x:[x,1],h=40*w/(c.reduce((s,q)=>s+(Array.isArray(q)?q[1]:1),0)),r=`<path fill="${k}" d="M0 ${y}h60v${h+.2}H0z"/>`;y+=h;return r}).join('')},V3=(a,b,c)=>`<path fill="${a}" d="M0 0h20v40H0z"/><path fill="${b}" d="M20 0h20v40H20z"/><path fill="${c}" d="M40 0h20v40H40z"/>`;
const FLAGS={
 bg:H('#fff','#00966e','#d62612'),cu:H('#002a8f','#fff','#002a8f','#fff','#002a8f')+'<path fill="#cf142b" d="M0 0l34.6 20L0 40z"/>'+star(11.5,20,7,'#fff'),
 us:H(...Array.from({length:13},(_,i)=>i%2?'#fff':'#b22234'))+'<path fill="#3c3b6e" d="M0 0h26v21.6H0z"/>'+Array.from({length:20},(_,i)=>star(3.4+(i%5)*4.8,3.4+(i/5|0)*4.9,1.7,'#fff')).join(''),
 ie:V3('#169b62','#fff','#ff883e'),fr:V3('#0055a4','#fff','#ef4135'),it:V3('#009246','#fff','#ce2b37'),ng:V3('#008751','#fff','#008751'),
 gb:'<path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>',
 jp:'<path fill="#fff" d="M0 0h60v40H0z"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>',ua:H('#0057b7','#ffd700'),th:H('#a51931','#f4f5f8',['#2d2a4a',2],'#f4f5f8','#a51931'),am:H('#d90012','#0033a0','#f2a800'),
 tr:'<path fill="#e30a17" d="M0 0h60v40H0z"/><circle cx="22" cy="20" r="10" fill="#fff"/><circle cx="24.6" cy="20" r="8" fill="#e30a17"/>'+star(35,20,5,'#fff'),gh:H('#ce1126','#fcd116','#006b3f')+star(30,20,7,'#111'),
 cn:'<path fill="#de2910" d="M0 0h60v40H0z"/>'+star(10,10,6,'#ffde00')+[[20,4],[24,8],[24,14],[20,18]].map(p=>star(p[0],p[1],2,'#ffde00')).join(''),co:H(['#fcd116',2],'#003893','#ce1126')};
const FLAG=c=>`<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true">${FLAGS[c]}</svg>`;
// код, държава, цвят на екипа, втори цвят, мъж [име, кожа, коса], жена
const CT=[['bg','България','Bulgaria','#00875f','#ffffff',['Никола Стоев','Nikola Stoev','#dba280','#3a2415'],['Елица Донева','Elitsa Doneva','#e6b594','#5a3a22']],
['cu','Куба','Cuba','#0a3fa8','#ffffff',['Раул Мендоса','Raul Mendoza','#9a6240','#120c0a'],['Йоана Паласиос','Yoana Palacios','#c08a62','#2a1710']],
['us','САЩ','United States','#26346e','#ffffff',['Маркъс Рийд','Marcus Reed','#7a4a30','#0c0a0a'],['Джада Колинс','Jada Collins','#e0b090','#8a5a2c']],
['ie','Ирландия','Ireland','#169b62','#ff883e',['Шон Галахър','Sean Gallagher','#efc6a8','#a0522d'],['Нийв Дойл','Niamh Doyle','#f0cbb0','#b5652f']],
['gb','Великобритания','Great Britain','#1b2f6b','#ff5a5f',['Оливър Хейс','Oliver Hayes','#e6b898','#6b4423'],['Ейми Картър','Amy Carter','#8a5a3c','#140e0c']],
['fr','Франция','France','#1c4fb0','#ffffff',['Жюлиен Морел','Julien Morel','#d9a583','#2a1a10'],['Инес Марто','Ines Marteau','#c99570','#1c120c']],
['it','Италия','Italy','#1c6fd0','#ffffff',['Лука Ферети','Luca Ferretti','#d8a17c','#1c120c'],['Джулия Басо','Giulia Basso','#e0ae8a','#4a2c18']],
['jp','Япония','Japan','#f1f3f8','#bc002d',['Кента Мори','Kenta Mori','#e2b48e','#0c0a0a'],['Харука Ода','Haruka Oda','#ebc29f','#120c0a']],
['ua','Украйна','Ukraine','#0057b7','#ffd700',['Тарас Коваль','Taras Koval','#ecc3a4','#8a6238'],['Олена Гриценко','Olena Hrytsenko','#f0cbb0','#c09050']],
['ng','Нигерия','Nigeria','#008751','#ffffff',['Чиди Окафор','Chidi Okafor','#6b4028','#0c0a0a'],['Амара Езе','Amara Eze','#7a4a30','#0c0a0a']],
['th','Тайланд','Thailand','#2d2a7a','#ffffff',['Сомчай Рунгси','Somchai Rungsi','#c08a62','#0c0a0a'],['Малай Чантра','Malai Chantra','#d0a078','#120c0a']],
['am','Армения','Armenia','#f2a800','#0033a0',['Арам Саркисян','Aram Sarkisyan','#d29c78','#140e0c'],['Ани Мелконян','Ani Melkonyan','#deab88','#2a1710']],
['tr','Турция','Turkey','#f1f3f8','#e30a17',['Емре Аксой','Emre Aksoy','#d8a583','#1c120c'],['Елиф Йълдъз','Elif Yildiz','#e2b292','#3a2415']],
['gh','Гана','Ghana','#fcd116','#111111',['Кофи Аду','Kofi Adu','#5e3822','#0c0a0a'],['Абена Боатенг','Abena Boateng','#6b4028','#0c0a0a']],
['cn','Китай','China','#e8a200','#de2910',['Лиу Джън','Liu Zhen','#e6ba94','#0c0a0a'],['Уан Мей','Wang Mei','#eec6a4','#0c0a0a']],
['co','Колумбия','Colombia','#fcd116','#003893',['Матео Варгас','Mateo Vargas','#b87f5b','#1c120c'],['Валентина Риос','Valentina Rios','#cf9a74','#2a1710']]];
// български боксьори: име, град, цвят, втори цвят, кожа, коса
const BGF=[[['Калоян Дочев','Kaloyan Dochev','Пловдив','Plovdiv','#1f62d6','#ffffff','#dfab8a','#3a2415'],['Мартин Желев','Martin Zhelev','Варна','Varna','#1597a8','#ffffff','#e6b898','#8a6238'],['Симеон Русков','Simeon Ruskov','Русе','Ruse','#7a3fb0','#ffffff','#d39a74','#120c0a'],['Теодор Балабанов','Teodor Balabanov','Стара Загора','Stara Zagora','#1d8f4e','#ffffff','#dba280','#2a1710'],['Борислав Гочев','Borislav Gochev','Плевен','Pleven','#FA961E','#14203f','#c98f6a','#1c120c'],['Радослав Минчев','Radoslav Minchev','Бургас','Burgas','#f2c418','#14203f','#e2b08e','#5a3a22'],['Асен Цеков','Asen Tsekov','София','Sofia','#14203f','#FA961E','#d8a17c','#0c0a0a']],
[['Гергана Милушева','Gergana Milusheva','Пловдив','Plovdiv','#1f62d6','#ffffff','#e6b898','#4a2c18'],['Рая Тошева','Raya Tosheva','Варна','Varna','#1597a8','#ffffff','#dfab8a','#120c0a'],['Виктория Начева','Viktoria Nacheva','Русе','Ruse','#7a3fb0','#ffffff','#ecc3a4','#c09050'],['Цветелина Гочева','Tsvetelina Gocheva','Стара Загора','Stara Zagora','#1d8f4e','#ffffff','#d39a74','#2a1710'],['Магдалена Ценева','Magdalena Tseneva','Плевен','Pleven','#FA961E','#14203f','#e2b08e','#8a5a2c'],['Невена Драгова','Nevena Dragova','Бургас','Burgas','#f2c418','#14203f','#d8a17c','#1c120c'],['Ивайла Руменова','Ivayla Rumenova','София','Sofia','#14203f','#FA961E','#dba280','#3a2415']]];
// Факти за истинските шампиони. Източници: БНР „Bulgarian Olympic Glory – Boxing“, БТА 07.08.2021, olympics.com
const DYK=[['Георги Костадинов е първият български олимпийски шампион по бокс. Печели златото в Мюнхен през 1972 г.','Georgi Kostadinov was Bulgaria’s first Olympic boxing champion. He won gold in Munich in 1972.'],
['Петър Лесов става олимпийски шампион в Москва през 1980 г., когато е само на 20 години.','Petar Lesov became Olympic champion in Moscow in 1980, at just 20 years old.'],
['Ивайло Маринов печели бронз в Москва през 1980 г. и не се отказва: осем години по-късно взема златото в Сеул.','Ivailo Marinov won bronze in Moscow in 1980 and kept going: eight years later he took gold in Seoul.'],
['Даниел Петров печели сребро в Барселона през 1992 г. и злато в Атланта през 1996 г.','Daniel Petrov won silver in Barcelona in 1992 and gold in Atlanta in 1996.'],
['В Атланта през 1996 г. България печели три медала в бокса: злато за Даниел Петров и сребро за Серафим Тодоров и Тончо Тончев.','In Atlanta in 1996 Bulgaria won three boxing medals: gold for Daniel Petrov and silver for Serafim Todorov and Toncho Tonchev.'],
['Стойка Кръстева печели олимпийското злато в Токио през 2021 г. Тя е първата българка, олимпийска шампионка по бокс.','Stoyka Krasteva won Olympic gold in Tokyo in 2021. She is the first Bulgarian woman to become Olympic boxing champion.'],
['Станимира Петрова става световна шампионка по бокс през 2014 г. в Чеджу, Южна Корея – първата в историята на българския женски бокс.','Stanimira Petrova became world boxing champion in 2014 in Jeju, South Korea – the first in the history of Bulgarian women’s boxing.']];
for(const c of CT){EN[c[1]]=c[2];for(const p of[c[5],c[6]])EN[p[0]]=p[1]}for(const l of BGF)for(const p of l){EN[p[0]]=p[1];EN[p[2]]=p[3]}for(const d of DYK)EN[d[0]]=d[1];
const DY=[[0,1,2,3,4,5,6],[6,5,0,2,3,1,4]],RN=['Четвъртфинал','Полуфинал','Финал'];
const LV=[{id:'bobi',hp:88,ag:.95,re:.2,tele:1.85,dm:.5,sp:.86},{hp:98,ag:1.2,re:.34,tele:1.5,dm:.6,sp:1},{hp:112,ag:1.42,re:.48,tele:1.22,dm:.74,sp:1.04}];
let tk='oly',tme='bg',T=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const saveT=()=>{try{localStorage.boksT=JSON.stringify(T)}catch(e){}};
function loadT(){try{const t=JSON.parse(localStorage.boksT||'null');if(t&&t.v===1&&t.w.length)T=t}catch(e){}tme=T&&T.kind==='oly'?T.me:tme}
// w[r] = кой е жив в кръг r; 0 си ти, 1..7 са съперниците
function newT(){const f=tk==='oly'?shuffle(CT.map((c,i)=>i).filter(i=>CT[i][0]!==tme)).slice(0,7):shuffle([0,1,2,3,4,5,6]);T={v:1,kind:tk,g:G.g,wc:G.wc,me:tme,f,w:[[0,1,2,3,4,5,6,7]],st:'on',d:0};saveT();showBracket()}
function who(i){const y=T.kind==='oly';if(i===0)return{n:'Ти',c:y?T.me:'bg',sub:''};const k=T.f[i-1];if(y){const c=CT[k],p=c[5+T.g];return{n:p[0],c:c[0],look:{name:p[0],main:c[3],trim:c[4],skin:p[2],hair:p[3]}}}const p=BGF[T.g][k];return{n:p[0],c:'bg',sub:p[2],look:{name:p[0],main:p[4],trim:p[5],skin:p[6],hair:p[7]}}}
const foeOf=()=>T.w[T.w.length-1][1];
function foeLook(){const r=T.w.length-1,i=foeOf(),w=who(i);return{...LV[r],id:r?(i%2?'viki':'krasi'):'bobi',size:.98+(i%3)*.02,...w.look}}
function tourStart(){const w=who(foeOf()),y=T.kind==='oly',r=T.w.length-1;setName(0,L_('Ти'),y&&T.me);setName(1,L_(w.n),y&&w.c);G.prize=r===2?(y?'medal':'belt'):null;posters_();
  if(y)Promise.all([T.me,w.c].map(c=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src='data:image/svg+xml,'+encodeURIComponent(FLAG(c).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" '))}))).then(posters_).catch(()=>dbg('знамената по плакатите не се заредиха'))}
function playT(){G.tour=T;let ch=G.g!==T.g||G.wc!==T.wc;G.g=T.g;G.wc=T.wc;if(ch)rebuild();setFoe(foeLook());weights();start(false)}
function tourEnd(won){const r=T.w.length-1,c=T.w[r],n=[won?0:c[1]];for(let i=2;i<c.length;i+=2)n.push(Math.random()<.5?c[i]:c[i+1]);T.w.push(n);T.d++;
  if(!won){T.st='out';T.at=r;let k=n;while(k.length>1){const q=[];for(let i=0;i<k.length;i+=2)q.push(Math.random()<.5?k[i]:k[i+1]);T.w.push(q);k=q}}else if(r===2)T.st='win';dbg('турнир: '+T.st+', кръг '+r);saveT()}
function showBracket(){show('brk');$('bkt').textContent=L_(T.kind==='oly'?'Олимпийски турнир':'Турнир „Образование без раници“');const on=T.st==='on',r=T.w.length-1,y=T.kind==='oly';
  $('brs').textContent=on?`${L_('Следва:')} ${L_(RN[r])}, ${L_(who(foeOf()).n)}`:L_(T.st==='win'?(y?'Златен медал! Ти спечели турнира.':'Коланът е твой! Ти спечели турнира.'):T.at===2?(y?'Сребърен медал. Стигна до финала.':'Второ място. Стигна до финала.'):T.at===1?(y?'Бронзов медал. Стигна до полуфинала.':'Стигна до полуфинала. Опитай пак!'):'Отпадна на четвъртфинала. Опитай пак!');
  const P=(i,out)=>{if(i===undefined)return'<p>&nbsp;</p>';const w=who(i);return`<p class="${i===0?'me':''}${out?' out':''}">${y?`<i class="flg">${FLAG(w.c)}</i>`:''}<span>${L_(w.n)}${w.sub?', '+L_(w.sub):''}</span></p>`};
  $('bk').innerHTML=[0,1,2].map(q=>{const a=T.w[q],n=T.w[q+1];let o=`<div><h3>${L_(RN[q])}</h3>`;for(let m=0;m<(4>>q);m++){const s=a?a[m*2]:undefined,t=a?a[m*2+1]:undefined,v=n&&n[m];o+=`<div class="mt${on&&q===r&&m===0?' now':''}">${P(s,n&&v!==s)}${P(t,n&&v!==t)}</div>`}return o+'</div>'}).join('')+`<div><h3>${L_(T.g?'Шампионка':'Шампион')}</h3><div class="mt">${P(T.w[3]&&T.w[3][0])}</div></div>`;
  $('dykt').textContent=L_(DYK[DY[T.g][T.d%7]][0]);const b=(n,f,c)=>{const e=document.createElement('button');e.textContent=L_(n);e.className=c;e.onclick=f;return e},M=()=>{G.tour=T;menu()};
  $('bka').replaceChildren(...(on?[b('Към мача',playT,'go')]:[b('Нов турнир',()=>{G.tour=T;menu();show('tour');tourUI()},'go')]),b('Към менюто',M,'q'));fi=btns().indexOf($('bka').firstChild);mark(false)}
function tourUI(){const e=$('tk');e.innerHTML=[['oly','Олимпийски турнир','Боксьори от 16 държави. За златен медал.'],['obr','Турнир „Образование без раници“','Осем български боксьори. За шампионския колан.']].map(([k,n,d])=>`<button data-k="${k}" aria-pressed="${k===tk}"><b>${L_(n)}</b><span>${L_(d)}</span></button>`).join('');
  const keep=(p,f)=>p.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{f(b);tourUI();fi=btns().indexOf(p.children[i]);mark(false)});keep(e,b=>{tk=b.dataset.k});
  $('tg').innerHTML=['Мъже','Жени'].map((n,i)=>`<button data-g="${i}" aria-pressed="${i===G.g}">${L_(n)}</button>`).join('');keep($('tg'),b=>{setSex(+b.dataset.g);weights()});
  $('tw').innerHTML=WC.map((w,i)=>`<button data-w="${i}" aria-pressed="${i===G.wc}">${L_(w.name)}</button>`).join('');keep($('tw'),b=>{setWeight(+b.dataset.w);weights()});
  $('ctb2').hidden=tk!=='oly';$('ctn').textContent=L_('Твоята държава')+': '+L_(CT.find(c=>c[0]===tme)[1]);$('cty').innerHTML=CT.map(c=>`<button data-c="${c[0]}" aria-pressed="${c[0]===tme}" aria-label="${L_(c[1])}" title="${L_(c[1])}"><i class="flg">${FLAG(c[0])}</i></button>`).join('');keep($('cty'),b=>{tme=b.dataset.c});
  $('tre').hidden=!(T&&T.st==='on');$('tgo').onclick=newT;$('tre').onclick=showBracket;$('tbk').onclick=()=>show('menu')}
loadT();
