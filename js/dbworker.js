import {PGlite} from '../vendor/pglite/index.js';import {TYPES} from './pg.js';
let db,tx=false,q=Promise.resolve();const id=v=>v;
// Əmrlər növbə ilə işləyir. ROLLBACK yalnız açıq tranzaksiya olanda göndərilir
self.onmessage=e=>{q=q.then(()=>go(e))};
const go=async({data:{n,op,sql,blob}})=>{try{
 if(sql==='ROLLBACK'&&!tx)return postMessage({n,r:{ms:0,res:[]}});if(op==='exec'&&/\b(begin|start\s+transaction)\b/i.test(sql))tx=true;if(sql==='ROLLBACK')tx=false;
 if(op==='init'){db=await PGlite.create({parsers:{1082:id,1083:id,1114:id,1184:id,1700:id,1083:id,20:v=>Number.isSafeInteger(+v)?+v:v}});await db.exec("SET lc_messages='C'; SET timezone='Asia/Baku'");return postMessage({n,r:true})}
 if(op==='copy'){if(!blob?.byteLength)throw Error('Data faylı boşdur');await db.query(sql,[],{blob:{arrayBuffer:async()=>blob}});return postMessage({n,r:true})}
 const note=[],t=performance.now(),r=await db.exec(sql,{rowMode:'array',onNotice:x=>{if(note.length<200)note.push((x.severity||'NOTICE')+':  '+x.message)}});postMessage({n,r:{ms:performance.now()-t,note,res:r.map((x,i)=>({cols:x.fields.map(f=>f.name),types:x.fields.map(f=>TYPES[f.dataTypeID]||''),rows:x.rows.length>5000?x.rows.slice(0,5000):x.rows,total:x.rows.length,affected:(x.affectedRows||0)-(i?r[i-1].affectedRows||0:0)}))}})
}catch(e){postMessage({n,e:{message:e.message,code:e.code,detail:e.detail,hint:e.hint,position:e.position}})}};
