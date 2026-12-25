// Adminin əlavə etdiyi ortaq məzmun: hamıya görünür
let p;export const ortaq=()=>p??=fetch('/api/acc/content').then(r=>r.ok?r.json():{items:[]}).then(j=>j.items||[]).catch(()=>[]);
export const of=async k=>(await ortaq()).filter(x=>x.kind===k);
const code=s=>'`'+(s.lang==='py'?'py':'sql')+':'+s.code.replace(/`/g,'').replace(/\r?\n/g,'¶')+'`';
export const toLesson=x=>{const b=x.body;return{n:1000+x.id,own:true,sec:b.sec||'muellim',t:x.title,N:b.N||'',R:b.R||'',S:(b.S||[]).map(s=>[s.a+(s.code?' '+code(s):''),s.t||'']),D:b.D||'',Y:b.Y||'',Q:b.Q||'',K:b.K||'',E:b.E||'',P:b.P||''}};
export const toTask=x=>{const b=x.body,base={id:'c'+x.id,lvl:+b.lvl||1,area:b.area||'Müəllim',title:x.title,biz:b.biz||'',q:b.q||'',start:b.start||'',hints:(b.hints||[]).filter(Boolean),think:b.think||'Nəticəni bir cümlə ilə necə deyərdiniz?',own:true};
 return b.tool==='sql'?{...base,tool:'sql',db:b.db&&b.db!=='public'?b.db:undefined,ref:b.ref,ordered:!!b.ordered}:{...base,tool:b.tool,data:b.data,ref:'',sol:b.sol||'Həll yazılmayıb. Müəllimdən soruşun.',asks:[[b.ask||'Cavab',"SELECT '"+String(b.ans??'').trim().replace(/'/g,"''")+"'"]]}};
