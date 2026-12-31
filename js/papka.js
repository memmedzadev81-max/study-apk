// Öz papkaları: yüklənən fayllar bu brauzerdə (IndexedDB) qalır, Python onları adi fayl kimi oxuyur.
// Yazılar: papka {p,d:1}, fayl {p,n:ölçü,v:versiya}. y: faylın kompüterdəki yolu (yapışdırılan yol sonra da tapılsın deyə)
import {store} from './ui.js';
export const KOK='/home/study',MAXF=150e6,MAXN=2000;
let B,kim;
const baza=()=>{const u=store.get('uid',null)??'q';if(B&&kim===u)return B;kim=u;return B=new Promise((ok,no)=>{const r=indexedDB.open('study-papka-'+u,1);r.onupgradeneeded=()=>{r.result.createObjectStore('ad',{keyPath:'p'});r.result.createObjectStore('ic')};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();B=null};ok(r.result)};r.onerror=()=>no(r.error)}).catch(e=>{B=null;throw Error('Brauzerin yaddaşı açılmadı: '+e?.message)})};
const isle=async(mode,f)=>{const b=await baza();return new Promise((ok,no)=>{const t=b.transaction(['ad','ic'],mode),x=f(t.objectStore('ad'),t.objectStore('ic'));t.oncomplete=()=>ok(x?.result);t.onerror=t.onabort=()=>no(/Quota/.test(t.error?.name)?Error('Brauzerdə yer qalmayıb. Lazım olmayan faylları silin.'):t.error||Error('Fayl yazılmadı'))})};
const xeber=()=>dispatchEvent(new Event('papka'));let son=0;const yeniV=()=>son=Math.max(son+1,Date.now()+Math.random());
// ---------- adlar və yollar ----------
export const temiz=s=>s.normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/^\.+/,'').trim().slice(0,120)||'adsiz';
export const ad=p=>p.split('/').pop(),ust=p=>p.split('/').slice(0,-1).join('/'),uz=p=>(ad(p).match(/\.([^.]+)$/)?.[1]||'').toLowerCase();
// "satis.csv" tutulubsa, "satis (2).csv"
export const bosAd=(p,tut)=>{const m=ad(p).match(/^(.*?)(\.[^.]+)?$/),u=ust(p)?ust(p)+'/':'';let q=p;for(let i=2;tut.has(q);i++)q=`${u}${m[1]} (${i})${m[2]||''}`;return q};
// Kompüterdəki tam yol: C:\Users\…, C:/…, \\server\…, file:///C:/…, /Users/…, ~/…
const TAM='(?:file:\\/\\/\\/?)?(?:[A-Za-z]:[\\\\/]|\\\\\\\\[^\\\\\\s]|\\/(?:Users|Volumes|media|mnt|home\\/(?!study\\b|pyodide\\b)[^\\/]+)\\/|~[\\\\/])',TB=new RegExp('^'+TAM);
export const tamYol=s=>TB.test(s);
const hisse=s=>{if(/^file:/.test(s))try{s=decodeURIComponent(s)}catch{}return s.replace(/^file:\/\/\/?/,'').split(/[\\/]+/).filter(x=>x&&!/^[A-Za-z]:$/.test(x)&&x!=='~')},ks=s=>s.normalize('NFC').toLowerCase();
export const acar=s=>hisse(s).map(ks).join('/');
// Yolun sonu ən çox uyğun gələn fayl: əvvəl bağlanmış yol, sonra papka və ad, bərabərdirsə, ən yenisi
export function tap(yol,L){const H=hisse(yol).map(ks);if(!H.length)return null;const y=H.join('/');let en=null,x=0;for(const r of L){if(r.y===y)return r.p;const P=ks(r.p).split('/');let k=0;while(k<P.length&&k<H.length&&P.at(-1-k)===H.at(-1-k))k++;if(k&&(k>x||k===x&&(r.v||0)>(en.v||0))){x=k;en=r}}return en?.p??null}
export const uzantili=s=>/\.[A-Za-z][A-Za-z0-9]{0,7}$/.test(hisse(s).at(-1)||'');
// Koddakı kompüter yollarını saytdakı fayllara bağlayır. yox: hələ yüklənməyənlər (q:1 olanda qovluqdur). Sətir nömrələri dəyişmir
const LIT=new RegExp(`(?<!\\w)([rRbBuUfF]{0,2})(["'])(${TAM}(?:(?!\\2)[^\\n])*)\\2`,'g');
export function yollar(code,L){const yox=[],teleb=(yol,q)=>{if(!yox.some(x=>x.yol===yol))yox.push(q?{yol,q:1}:{yol})};const out=code.split('\n').map(l=>/^\s*#/.test(l)?l:l.replace(LIT,(m,pr,q,s,...a)=>{const i=a.find(x=>typeof x==='number'),ev=l.slice(0,i),so=l.slice(i+m.length),H=hisse(s),sn=H.at(-1)||'',duz=s.replace(/\\+/g,'/'),lit=p=>pr.replace(/r/gi,'')+q+p.replaceAll(q,'\\'+q)+q,kok=p=>lit(KOK+(p?'/'+p:''));
  if(/f/i.test(pr)&&s.includes('{'))return lit(duz);
  const p=tap(s,L);if(p!=null)return kok(p);
  if(/(?:\.to_[a-z]+|savefig|ExcelWriter|imsave|makedirs|mkdir)\s*\(\s*$/.test(ev)||/^\s*,\s*(?:mode\s*=\s*)?["'][wax]/.test(so))return kok(temiz(sn));
  if(/[*?[]/.test(sn)){const d=H.slice(0,-1).join('/'),b=tap(d,L.filter(r=>r.d));if(b==null)teleb(s.replace(/[\\/]+[^\\/]*$/,''),1);return kok((b!=null?b+'/':'')+sn)}
  if(uzantili(s)){teleb(s);return lit(duz)}
  if(/(?:listdir|scandir|walk|chdir|Path|glob)\s*\(\s*$/.test(ev)){teleb(s,1);return lit(duz)}
  // Adi mətndir. Yalnız "C:\Users" kimi, Python-un onsuz da oxuya bilmədiyi yazılış düzəlir
  return!/r/i.test(pr)&&/\\[UNxu]/.test(s.replace(/\\\\/g,''))?lit(duz):m})).join('\n');return{code:out,yox}}
// ---------- yaddaş ----------
export const siyahi=async()=>await isle('readonly',a=>a.getAll())||[];
export const oxu=p=>isle('readonly',(a,i)=>i.get(p));
const yaz1=(a,i,p,b,v,y)=>{const r=a.get(p);r.onsuccess=()=>{const k=y??r.result?.y;a.put({p,n:b.byteLength,v,...k?{y:k}:{}})};i.put(b,p)};
const qovlar=(a,L)=>{const D=new Set();for(let u of L)for(;u;u=ust(u))D.add(u);for(const d of D){const r=a.get(d);r.onsuccess=()=>{if(!r.result)a.put({p:d,d:1})}}};
// L: [{p,b:ArrayBuffer,y?}]; aradakı papkalar özü yaranır. Qaytarır: {yol: versiya}
// Brauzer yer azalanda faylları özü silməsin
export async function yaz(L){globalThis.navigator?.storage?.persist?.().catch(()=>{});const V={};await isle('readwrite',(a,i)=>{qovlar(a,L.map(x=>ust(x.p)));for(const{p,b,y}of L)yaz1(a,i,p,b,V[p]=yeniV(),y)});xeber();return V}
export async function papkaYarat(...P){await isle('readwrite',a=>qovlar(a,P));xeber()}
export async function bagla(p,yol){await isle('readwrite',a=>{const r=a.get(p);r.onsuccess=()=>r.result&&a.put({...r.result,y:acar(yol)})})}
const alt=p=>IDBKeyRange.bound(p+'/',p+'/\uffff');
export async function sil(...P){await isle('readwrite',(a,i)=>{for(const p of P)for(const s of[a,i]){s.delete(p);s.delete(alt(p))}});xeber()}
// Adını və ya yerini dəyişmək. Papka içindəkilərlə birlikdə gedir
export async function kocur(p,q){if(p===q)return;if(q.startsWith(p+'/'))throw Error('Papka öz içinə köçürülə bilməz');const L=await siyahi();if(L.some(r=>r.p===q))throw Error('Orada bu adda fayl və ya papka var');await isle('readwrite',(a,i)=>{qovlar(a,[ust(q)]);for(const r of L)if(r.p===p||r.p.startsWith(p+'/')){const t=q+r.p.slice(p.length);a.delete(r.p);a.put({...r,p:t,...r.d?{}:{v:yeniV()}});if(!r.d){const g=i.get(r.p);g.onsuccess=()=>{i.put(g.result,t);i.delete(r.p)}}}});xeber()}
// Hesab silinəndə bu brauzerdəki fayllar da silinir
export async function hamisiniSil(){const b=await baza();b.close();B=null;await new Promise(ok=>{const r=indexedDB.deleteDatabase('study-papka-'+kim);r.onsuccess=r.onerror=r.onblocked=ok})}
