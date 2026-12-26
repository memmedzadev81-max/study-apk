// Dərs addımlarının yoxlanması: Excel vərəqi və Power BI modeli. Nəticə: true və ya nəyin çatmadığını deyən cümlə
import {evalTable} from './dax.js';
const colN=s=>[...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1,colS=n=>{let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
const rc=a=>{const m=a.match(/^([A-Z]+)(\d+)$/);return[+m[2]-1,colN(m[1])]};
export const rng=a=>{const[p,q=p]=a.split(':'),[r1,c1]=rc(p),[r2,c2]=rc(q),o=[];for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)o.push([r,c]);return o};
// düsturu köçürəndə nisbi ünvanlar sürüşür, $ olanlar qalır; dırnaq içi toxunulmur
export const shift=(f,dr,dc)=>f.replace(/"[^"]*"|(\$?)\b([A-Z]{1,2})(\$?)(\d+)\b(?!\()/g,(m,a,c,b,r)=>c===undefined?m:(a?'$'+c:colS(colN(c)+dc))+(b?'$'+r:+r+dr));
export function apply(sheets,s){for(const[k,f]of Object.entries(s)){const i=k.lastIndexOf('!'),sh=k.slice(0,i),L=rng(k.slice(i+1)),[r0,c0]=L[0];for(const[r,c]of L){while(sheets[sh].length<=r)sheets[sh].push([]);sheets[sh][r][c]=shift(f,r-r0,c-c0)}}}
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)?a.length===b.length&&a.every((x,i)=>near(x,b[i])):a===b||typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(b))||a?.err&&a.err===b?.err;
export const xlCtx=x=>{const E=x.mk(x.sheets),v=(sh,a)=>{const[r,c]=typeof a==='string'?rc(a):a,q=x.sheets[sh]?.[r]?.[c];return typeof q==='string'&&q[0]==='='?E.cell(sh,r,c):q};return{x,v,raw:(sh,a)=>{const[r,c]=typeof a==='string'?rc(a):a;return x.sheets[sh]?.[r]?.[c]},vals:(sh,a)=>rng(a).map(p=>v(sh,p))}};
export function checkXl(p,x){const c=xlCtx(x);if(p.s){const T={...x.sheets};for(const k of Object.keys(p.s)){const n=k.slice(0,k.lastIndexOf('!'));if(!T[n])return`"${n}" vərəqi yoxdur. "Yenidən başla" düyməsini basın.`;if(T[n]===x.sheets[n])T[n]=x.sheets[n].map(r=>r.slice())}apply(T,p.s);const E=x.mk(T);
  for(const k of Object.keys(p.s)){const i=k.lastIndexOf('!'),sh=k.slice(0,i),L=rng(k.slice(i+1));for(const[r,q]of L){const a=colS(q)+(r+1),raw=c.raw(sh,[r,q]),w=sh+' vərəqi, '+a+': ';if(raw===''||raw==null)return w+(r===L[0][0]&&q===L[0][1]?'hələ boşdur.':'boşdur. Düsturu sona qədər köçürün.');if(!(typeof raw==='string'&&raw[0]==='='))return w+'rəqəm əl ilə yazılıb, düstur lazımdır.';if(!near(c.v(sh,[r,q]),E.cell(sh,r,q))){const h=p.b?.(c);if(h)return h;const e=c.v(sh,[r,q]);return w+(e?.err?`${e.err} xətası var.`:'nəticə gözlənilən deyil. Aralıqları və $ işarələrini yoxlayın.')}if(p.r&&!p.r.test(raw))return w+'cavab düzdür, amma bu addımda tapşırıqdakı funksiyanı işlədin.'}}return true}
 if(p.pv){const[row,val,col]=p.pv;for(const[n,s]of Object.entries(x.sheets))if(/^PivotTable\d+$/.test(n)){const a=s[0];if(!col&&a[0]===row&&a[1]===val)return true;if(col&&a[0]===val&&a[1]===col&&s[1][0]===row)return true}return`Belə pivot tapılmadı. Rows: ${row}${col?', Columns: '+col:''}, Values: ${val}.`}
 if(p.ch)return x.charts.some(b=>p.ch.includes(b.dataset?.k))||'Bu növdə qrafik hələ yoxdur. Əvvəl datanı seçin, sonra Insert menyusundan qrafiki qoyun.';
 if(p.fl){const[sh,col,keep]=p.fl,off=x.filt[sh]?.[col]||[],all=[...new Set(c.x.sheets[sh].slice(1).map(r=>r[col]).filter(v=>v!==''&&v!=null))];const left=all.filter(v=>!off.includes(String(v)));return left.length===keep.length&&left.every(v=>keep.includes(v))||(off.length?'Görünən dəyərlər: '+left.join(', ')+'. Yalnız '+keep.join(', ')+' qalmalıdır.':'Hələ filtr yoxdur.')}
 return p.k(c)}
// ---------- Power BI ----------
export const biCtx=(S,M)=>{const by=(x,d)=>new Map(evalTable(M,`ADDCOLUMNS(VALUES(${d}), "x", CALCULATE(${x}))`).rows.map(r=>[r[0],r[1]]));
 const same=(a,b,ds)=>ds.every(d=>{const A=by(a,d),B=by(b,d);return[...B].every(([k,v])=>near(A.get(k)??null,v??null))});
 return{S,M,n:t=>M.tables[t]?.n,cols:t=>M.tables[t]?.cols.filter(c=>!c.from),data:(t,c)=>M.tables[t]?.cols.find(x=>x.name.toLowerCase()===c.toLowerCase()),
 // istənilən adda ölçü: hər ölçü istinad düsturu ilə eyni nəticə verirsə, düzdür
 mea(ref,ds){for(const n of Object.keys(S.ms)){try{if(same(`[${n}]`,ref,ds))return n}catch{}}return null},
 rel:(a,b)=>M.rels.some(r=>r.from.t===a&&r.to.t===b),vis:(types,ax,o={})=>S.pages.some(p=>p.vis.some(v=>types.includes(v.type)&&(!ax||[...v.axis,...v.legend,...v.vals].some(f=>f.t===ax[0]&&f.c===ax[1]))&&(o.noval||v.vals.length>0)&&(!o.f||o.f(v))))}};
export function checkBi(p,S,M){if(!M)return'Model hələ hazırlanır.';const c=biCtx(S,M);if(p.m)return c.mea(p.m,p.by)?true:Object.keys(S.ms).length?`Bu nəticəni verən ölçü hələ yoxdur. ${p.hm||'Düsturu yoxlayın.'}`:'Hələ ölçü yoxdur. New measure düyməsini basın.';if(p.v)return c.vis(...p.v)||p.e;return p.k(c)}
export const answer=(p,s)=>{const z=x=>String(x).trim().toLowerCase().replace(/[\s\u00a0]/g,'').replace(',','.');return z(s)===''?'Cavabı yazın.':p.a.some(a=>z(a)===z(s))||'Hələ düz deyil. Yenidən baxın.'};
