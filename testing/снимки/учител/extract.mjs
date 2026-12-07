const out=[];
for (const g of [3,4,5,6,7,8,9,10]) {
  const d=(await import('/home/user/web-apps/docs/history/data/grade'+g+'.js')).default;
  const walk=(x,path)=>{ if(!x||typeof x!=='object')return; if(Array.isArray(x)){x.forEach(y=>walk(y,path));return;}
    if(x.scene&&x.scene.objects){ const id=x.id||path; out.push({id, title:x.title, setting:x.scene.setting, objs:x.scene.objects.map(o=>({id:o.id,model:o.model,label:o.label,note:o.note,action:o.action})), picks:(x.questions||[]).filter(q=>q.type==='pick').map(q=>({q:q.q,a:q.answer}))});}
    for(const k in x){ if(k!=='scene') walk(x[k], k==='article'?(x.id||path)+'-art':path);} };
  walk(d,'g'+g);
}
import fs from 'fs'; fs.writeFileSync('scenes.json',JSON.stringify(out,null,1));
console.log(out.length);
for(const s of out){console.log(`\n## ${s.id} ${s.title} [${s.setting}]`); for(const o of s.objs) console.log(` - ${o.label} (${o.model}) :: ${o.note}`); for(const p of s.picks) console.log(` ? ${p.q} -> ${p.a}`);}
