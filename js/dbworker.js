import {PGlite} from '../vendor/pglite/index.js';import {TYPES,split,bare} from './pg.js';import {al,SIXILIB} from './six.js';
let db,tx=false,q=Promise.resolve();const id=v=>v;
// Əmrlər növbə ilə işləyir. ROLLBACK yalnız açıq tranzaksiya olanda göndərilir
self.onmessage=e=>{q=q.then(()=>go(e))};
// Böyük nəticə: kursor yalnız ekrana lazım olan sətirləri gətirir, ona görə yarım milyon sətirlik SELECT * yaddaşı doldurmur
const HD=20000,oxuna=sql=>{if(tx)return null;const P=split(sql);if(P.length!==1)return null;const b=bare(P[0]).replace(/'(?:[^']|'')*'/g,"''");return/^(select|with|table|values)\b/i.test(b)&&!/\b(insert|update|delete|merge|into|for\s+(update|share)|nextval|setval)\b/i.test(b)?P[0]:null};
async function kursor(sql,o){const p='DECLARE study_k NO SCROLL CURSOR FOR ';try{await db.exec("BEGIN;SET LOCAL cursor_tuple_fraction=1");try{await db.exec(p+sql,o)}catch(e){if(e.position)e.position=String(e.position-p.length);throw e}
 const r=(await db.exec('FETCH '+HD+' FROM study_k',o)).at(-1);await db.exec('CLOSE study_k');if(r.rows.length===HD)r.say=(await db.exec('SELECT COUNT(*) FROM ('+sql+'\n) study_q',{rowMode:'array'})).at(-1).rows[0][0];await db.exec('COMMIT');return[r]}catch(e){await db.exec('ROLLBACK').catch(()=>{});throw e}}
const go=async({data:{n,op,sql,blob}})=>{try{
 if(sql==='ROLLBACK'&&!tx)return postMessage({n,r:{ms:0,res:[]}});if(op!=='copy'&&/\b(begin|start\s+transaction)\b/i.test(sql))tx=true;if(sql==='ROLLBACK')tx=false;
 if(op==='init'){// yalnız arrayBuffer() çağırılır, ona görə bu fayl wasm ilə eyni anda yüklənir
const fsBundle=SIXILIB?{arrayBuffer:async()=>{const r=await al(new URL('../vendor/pglite/pglite.data',import.meta.url).href);if(!r.ok)throw Error('Mühərrikin faylı yüklənmədi');return r.arrayBuffer()}}:undefined;db=await PGlite.create({fsBundle,parsers:{1082:id,1083:id,1114:id,1184:id,1700:id,1083:id,20:v=>Number.isSafeInteger(+v)?+v:v}});await db.exec("SET lc_messages='C'; SET timezone='Asia/Baku'");return postMessage({n,r:true})}
 if(op==='copy'){if(!blob?.byteLength)throw Error('Data faylı boşdur');await db.query(sql,[],{blob:{arrayBuffer:async()=>blob}});return postMessage({n,r:true})}
 const note=[],t=performance.now(),O={rowMode:'array',onNotice:x=>{if(note.length<200)note.push((x.severity||'NOTICE')+':  '+x.message)}},K=op==='oxu'&&oxuna(sql),r=K?await kursor(K,O):await db.exec(sql,O);postMessage({n,r:{ms:performance.now()-t,note,res:r.map((x,i)=>({cols:x.fields.map(f=>f.name),types:x.fields.map(f=>TYPES[f.dataTypeID]||''),rows:x.rows.length>HD?x.rows.slice(0,HD):x.rows,total:+(x.say??x.rows.length),affected:(x.affectedRows||0)-(i?r[i-1].affectedRows||0:0)}))}})
}catch(e){postMessage({n,e:{message:e.message,code:e.code,detail:e.detail,hint:e.hint,position:e.position}})}};
