// Öz faylın təhlili üçün hesablar: .xlsx oxumaq, problemləri tapmaq, təmizləmək, qruplaşdırmaq. Ekrana heç nə yazmır, test/oz.mjs yoxlayır
// Cədvəl: {H:[sütun adları], rows:[[mətn]]}, boş xana ''
import {unzip,infer} from './data.js';
// ---------- .xlsx ----------
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"},dec=s=>s.replace(/&(#x?[0-9a-f]+|\w+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(/^#x/i.test(e)?parseInt(e.slice(2),16):+e.slice(1)):ENT[e]??m).replace(/_x([0-9A-F]{4})_/g,(_,x)=>String.fromCharCode(parseInt(x,16)));
const at=(s,n)=>s.match(new RegExp('(?:^|\\s)'+n+'="([^"]*)"'))?.[1],metn=s=>[...s.replace(/<rPh[\s\S]*?<\/rPh>/g,'').matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map(m=>dec(m[1]||'')).join('');
const tarixdir=(id,f)=>{if(id>=14&&id<=17||id===22||id>=27&&id<=36&&!f)return true;return!!f&&/[yd]/i.test(f.replace(/"[^"]*"|\[[^\]]*\]|\\./g,''))};
const seriya=(v,b1904)=>{const d=new Date(Math.round((v-25569+(b1904?1462:0))*864e5));if(isNaN(d))return String(v);const s=d.toISOString();return s.slice(11,19)==='00:00:00'?s.slice(0,10):s.slice(0,10)+' '+s.slice(11,19)};
const sutN=r=>{let n=0;for(const c of r.match(/^[A-Z]+/)[0])n=n*26+c.charCodeAt(0)-64;return n-1};
// Vərəqlər: [{ad, rows}]. Gizli vərəqlər buraxılır
export async function xlsxOxu(buf){const F=new Map((await unzip(buf)).map(f=>[f.name.replace(/^\//,''),f])),tx=async n=>F.has(n)?F.get(n).text():'';const wb=await tx('xl/workbook.xml');if(!wb)throw Error('Bu fayl .xlsx deyil. Köhnə .xls faylını Excel-də "Save As → .xlsx" ilə yenidən saxlayın.');
 const rel=Object.fromEntries([...(await tx('xl/_rels/workbook.xml.rels')).matchAll(/<Relationship\b([^>]*)>/g)].map(m=>[at(m[1],'Id'),at(m[1],'Target')])),SS=[...(await tx('xl/sharedStrings.xml')).matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map(m=>metn(m[1]||'')),st=await tx('xl/styles.xml');
 const nf=Object.fromEntries([...st.matchAll(/<numFmt\b([^>]*)>/g)].map(m=>[at(m[1],'numFmtId'),dec(at(m[1],'formatCode')||'')])),xf=[...(st.match(/<cellXfs\b[\s\S]*?<\/cellXfs>/)?.[0]||'').matchAll(/<xf\b([^>]*)>/g)].map(m=>{const i=+at(m[1],'numFmtId')||0;return tarixdir(i,nf[i])}),b04=/date1904="(1|true)"/.test(wb),O=[];
 for(const m of wb.matchAll(/<sheet\b([^>]*)>/g)){if(at(m[1],'state')&&at(m[1],'state')!=='visible')continue;const t=rel[at(m[1],'r:id')];if(!t)continue;const x=await tx(t[0]==='/'?t.slice(1):'xl/'+t.replace(/^\.\//,''));if(!x)continue;const R=[];let ri=-1;
  for(const r of x.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)){ri=at(r[1],'r')?+at(r[1],'r')-1:ri+1;const row=[];let ci=-1;for(const c of(r[2]||'').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){const a=c[1],b=c[2]||'',ref=at(a,'r'),t=at(a,'t');ci=ref?sutN(ref):ci+1;let v=b.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1]??'';
    if(t==='s')v=SS[+v]??'';else if(t==='inlineStr')v=metn(b);else if(t==='e')v='';else if(t==='b')v=v==='1'?'Bəli':'Xeyr';else if(t==='str')v=dec(v);else if(t==='d')v=v.slice(0,10);else if(v!==''&&xf[+at(a,'s')])v=seriya(+v,b04);else if(v!=='')v=String(+(+v).toPrecision(15));row[ci]=v}
   R[ri]=row}
  O.push({ad:dec(at(m[1],'name')||''),rows:basliq(Array.from(R,r=>Array.from(r||[],v=>v??'')))})}
 return O}
// Cədvəlin üstündəki başlıq yazısını və boş sətirləri atır: ilk dolu sətir ən geniş sətrin yarısından çox olmalıdır
export const basliq=R=>{const n=r=>r.filter(v=>String(v).trim()!=='').length,D=R.filter(r=>n(r)),mx=Math.max(0,...D.slice(0,200).map(n)),i=D.findIndex(r=>n(r)>=Math.max(1,mx*.6));return i<0?[]:D.slice(i)};
export const csvYaz=R=>{const w=Math.max(...R.map(r=>r.length));return R.map((r,i)=>Array.from({length:w},(_,j)=>{const v=String(r[j]??(i?'':'sutun'));return/[",\n\r;]/.test(v)?`"${v.replace(/"/g,'""')}"`:v}).join(',')).join('\n')};
// ---------- Sütunu rəqəmə və ya tarixə çevirmək: yazılış qaydası bütün sütuna baxıb seçilir ----------
const pul=x=>x.replace(/[\s\u00a0₼$€£%]|azn|usd|eur|manat/gi,'').replace(/^\((.+)\)$/,'-$1').replace(/^[−–]/,'-');
export const reqem=V=>{const Q=V.filter(v=>v!=='').map(pul),vergul=Q.some(x=>/,/.test(x)&&!/\./.test(x)&&!/^-?\d{1,3}(,\d{3})+$/.test(x))||Q.some(x=>/\..*,/.test(x));return v=>{let x=pul(v);if(!/^-?[\d.,]*\d$/.test(x)||/^-?0\d/.test(x))return null;x=vergul?x.replace(/\./g,(m,i)=>/,/.test(x)||/^-?\d{1,3}(\.\d{3})+$/.test(x)?'':m).replace(',','.'):x.replace(/,/g,'');return/^-?(\d+\.?\d*|\.\d+)$/.test(x)?String(+x):null}};
export const tarix=V=>{const P=v=>v.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[ T]\d.*)?$/),ay1=V.some(v=>{const m=P(v);return m&&+m[2]>12})&&!V.some(v=>{const m=P(v);return m&&+m[1]>12});return v=>{let m=P(v),y,a,g;if(m){[y,a,g]=ay1?[m[3],m[1],m[2]]:[m[3],m[2],m[1]]}else if(m=v.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T]\d.*)?$/))[,y,a,g]=m;else return null;const s=`${y}-${a.padStart(2,'0')}-${g.padStart(2,'0')}`,d=new Date(s);return!isNaN(d)&&d.toISOString().slice(0,10)===s?s:null}};
const sut=(T,i)=>T.rows.map(r=>r[i]),HRF={ı:'i',ə:'e',ö:'o',ü:'u',ğ:'g',ş:'s',ç:'c'},AZK=s=>s.toLocaleLowerCase('az').replace(/i̇/g,'i').replace(/[ıəöüğşç]/g,c=>HRF[c]).replace(/\s+/g,' ').trim(),NO=/(^|_)(id|no|nomre|nomresi|kod|kodu|code|number|indeks|index|telefon|phone|zip|fin|voen)$/;
export const tip=(T,i)=>infer(sut(T,i));
// ---------- Problemlər: [{id, h: düzəldilir, n, t, w}] ----------
export function problem(T){const O=[],N=T.rows.length,seen=new Set();let d=0;for(const r of T.rows){const k=JSON.stringify(r.map(v=>v.trim()));if(seen.has(k))d++;else seen.add(k)}if(d)O.push({id:'tek',h:1,n:d,t:`${d} sətir tam təkrardır`,w:'Eyni sətir iki dəfə yazılıbsa, cəm şişir. Təkrarın biri saxlanır.'});
 T.H.forEach((ad,i)=>{const V=sut(T,i),D=V.filter(v=>v!==''),b=N-D.length;if(!D.length){O.push({id:'bs:'+i,n:N,t:`${ad}: sütun tam boşdur`,w:'Təhlildə işlədilmir.'});return}const tp=infer(V);
  if(tp==='text'){const f=tarix(D),r=reqem(D),kt=D.filter(v=>f(v)!==null).length,kr=D.filter(v=>r(v)!==null).length;
   if(kt>=D.length*.8)O.push({id:'tr:'+i,h:1,n:D.length,t:`${ad}: tarixlər mətn kimi yazılıb`,w:`2026-12-25 şəklinə çevrilir.${D.length-kt?` ${D.length-kt} dəyər tarix deyil, boş qalacaq.`:''}`});
   else if(kr>=D.length*.8&&!NO.test(ad))O.push({id:'rq:'+i,h:1,n:D.length,t:`${ad}: rəqəmlər mətn kimi yazılıb`,w:`Boşluq, vergül və valyuta işarəsi təmizlənir.${D.length-kr?` ${D.length-kr} dəyər rəqəm deyil, boş qalacaq.`:''}`});
   else{const g={};for(const v of D)((g[AZK(v)]??={})[v]??=0,g[AZK(v)][v]++);let n=0;const ex=[];for(const x of Object.values(g)){const k=Object.entries(x).sort((a,b)=>b[1]-a[1]);if(k.length>1){n+=k.slice(1).reduce((s,q)=>s+q[1],0);ex.push(k.slice(0,2).map(q=>`"${q[0]}"`).join(' və '))}}if(n)O.push({id:'yz:'+i,h:1,n,t:`${ad}: eyni ad fərqli yazılıb (${ex.slice(0,3).join('; ')})`,w:`${n} xana ən çox işlənən yazılışa gətirilir. Bunlar həqiqətən fərqli addırsa, işarəni götürün.`})}}
  else if(tp!=='date'&&!NO.test(ad)){const S=D.map(Number).sort((a,b)=>a-b),q=p=>{const x=(S.length-1)*p,k=Math.floor(x);return S[k]+(S[Math.min(k+1,S.length-1)]-S[k])*(x-k)},iq=q(.75)-q(.25),up=q(.75)+3*iq,k=S.filter(x=>x>up).length,m=S.filter(x=>x<0).length;
   if(m&&m<S.length/2)O.push({id:'mn:'+i,n:m,t:`${ad}: ${m} mənfi dəyər var`,w:'Qaytarma, düzəliş, yoxsa səhvdir? Silinmir, mənbədən soruşun.'});if(iq>0&&k&&k<=S.length*.05)O.push({id:'kn:'+i,n:k,t:`${ad}: ${k} dəyər qalanlardan çox böyükdür (ən böyüyü ${S.at(-1)})`,w:'Real ola bilər, yazı səhvi də. Belə sütunda ortanın yanında mediana da baxın.'})}
  if(b)O.push({id:'bs:'+i,n:b,t:`${ad}: ${b} boş xana (${(100*b/N).toFixed(1)}%)`,w:'Sətirlər qalır, bu sütunun hesabında boşlar sayılmır.'})});return O}
// q: {problem id: false} seçimi söndürür
export function temizle(T,q={}){const P=problem(T).filter(p=>p.h&&q[p.id]!==false);let rows=T.rows.map(r=>r.map(v=>v.trim()));if(P.some(p=>p.id==='tek')){const s=new Set();rows=rows.filter(r=>{const k=JSON.stringify(r);return!s.has(k)&&s.add(k)})}
 for(const p of P){const[k,i]=p.id.split(':');if(k==='tek')continue;const V=rows.map(r=>r[i]),D=V.filter(v=>v!=='');let f;if(k==='tr')f=tarix(D);if(k==='rq')f=reqem(D);if(k==='yz'){const g={},say={};for(const v of D){say[v]=(say[v]||0)+1}for(const v in say){const a=AZK(v);if(!g[a]||say[v]>say[g[a]])g[a]=v}f=v=>g[AZK(v)]}for(const r of rows)if(r[i]!=='')r[i]=f(r[i])??''}
 return{H:T.H,rows}}
// ---------- Təhlil ----------
const VACIB=/mebleg|amount|sales|satis|gelir|revenue|total|cem|profit|menfeet|income|xerc/,VAHID=/price|qiymet|rate|faiz|percent|pct|score|bal$|rating|reytinq|yas$|^age$|discount|endirim/;
// Vahid qiymət, faiz, bal kimi sütunların cəmi məna vermir: susmaya görə ortası götürülür
export const vahid=ad=>!VACIB.test(ad)&&VAHID.test(ad);
export const olculer=T=>T.H.map((ad,i)=>({ad,i,t:tip(T,i)})).filter(x=>/int|numeric/.test(x.t)&&!NO.test(x.ad)&&!/^(il|ay|year|month|gun|day)$/.test(x.ad)&&T.rows.some(r=>r[x.i]!=='')).sort((a,b)=>VACIB.test(b.ad)-VACIB.test(a.ad)||vahid(a.ad)-vahid(b.ad));
export const qruplar=T=>T.H.map((ad,i)=>({ad,i,t:tip(T,i),u:new Set(sut(T,i).filter(v=>v!=='')).size})).filter(x=>x.u>1&&(x.t==='date'||x.u<=60&&(x.t==='text'||x.u<=31&&x.t==='int'))).sort((a,b)=>(b.t==='text')-(a.t==='text')||a.u-b.u);
export const HES={cem:'Cəm',orta:'Orta',med:'Median',say:'Sətir sayı'};
const med=a=>{const s=[...a].sort((x,y)=>x-y),k=s.length>>1;return s.length%2?s[k]:(s[k-1]+s[k])/2};
// m: ölçü sütunu (indeks), a: HES açarı, g: qrup sütunu. Tarix ay üzrə qruplaşır
export function hesabla(T,{m,a,g}){const tr=tip(T,g)==='date',M=new Map(),hs=v=>a==='say'?v.length:a==='cem'?v.reduce((s,x)=>s+x,0):!v.length?null:a==='orta'?v.reduce((s,x)=>s+x,0)/v.length:med(v),al=[];for(const r of T.rows){if(a!=='say'&&r[m]==='')continue;const k=r[g]===''?'(boş)':tr?r[g].slice(0,7):r[g],v=a==='say'?1:+r[m];if(!M.has(k))M.set(k,[]);M.get(k).push(v);al.push(v)}
 const R=[...M].map(([k,v])=>({k,v:hs(v),n:v.length}));R.sort(tr?(x,y)=>x.k<y.k?-1:1:(x,y)=>y.v-x.v);return{R,tr,cem:hs(al),n:al.length}}
// Nəticədən çıxan faktlar, yalnız hesablanan rəqəmlərlə
export function faktlar({R,tr,cem},{ad,a,qr},f=x=>String(Math.round(x*100)/100)){const O=[];if(!R.length)return O;const top=[...R].sort((x,y)=>y.v-x.v)[0],son=[...R].sort((x,y)=>x.v-y.v)[0],pay=a==='cem'||a==='say',o=a==='say'?'sətir sayı':`${ad} (${HES[a].toLowerCase()})`;
 O.push(`Ümumi ${o}: ${f(cem)}.`);if(R.length<2)return O;O.push(`Ən yüksək: ${top.k}, ${f(top.v)}${pay&&cem>0&&R.every(x=>x.v>=0)?` (ümuminin ${(100*top.v/cem).toFixed(1)}%-i)`:''}. Ən aşağı: ${son.k}, ${f(son.v)}.`);
 if(tr){const x=R[0],y=R.at(-1);if(x.v)O.push(`${x.k} ilə ${y.k} arasında dəyişiklik: ${(100*(y.v/x.v-1)).toFixed(1)}%.`);O.push('Birinci və sonuncu ay yarımçıq ola bilər, müqayisədən əvvəl yoxlayın.')}
 const az=R.filter(x=>x.n<5).length;if(az&&!pay)O.push(`${az} qrupda 5-dən az sətir var, onların ortasına güvənməyin.`);return O}
