// Kaggle linki ilə data gətirmək. Fayllar kompüterə enmir, birbaşa saytın yaddaşına düşür:
// CSV-lər data.js kataloquna (SQL, Excel, Power BI), bütün fayllar olduğu kimi Papkalarım → kaggle/<ad> papkasına (Python).
// Datanın ünvanı 'kdata'-da qalır: brauzer faylı itirsə və ya başqa cihazdan girilsə, data.js onu özü yenidən gətirir.
import {sets,load,addCSV,kagZip,KAPI,kagAlma} from './data.js';import * as PK from './papka.js';
const SL='[\\w-]+\\/[\\w.-]+';
// Link, kagglehub sətri, "kaggle datasets download -d" əmri və ya sahib/ad → sahib/ad
export function refTap(t){t=String(t||'').trim();const m=t.match(new RegExp(`kaggle\\.com\\/(?:datasets\\/|api\\/v1\\/datasets\\/(?:download|view)\\/)(${SL})`,'i'))||t.match(new RegExp(`dataset_(?:download|load)\\([^"']*["'](${SL})`))||t.match(new RegExp(`kaggle\\s+datasets\\s+download\\s+(?:-\\S+\\s+)*?(?:-d\\s+|--dataset\\s+)?["']?(${SL})`))||t.match(new RegExp(`^(${SL})$`));return m?m[1].replace(/[.]+$/,''):null}
export const slug=ref=>ref.split('/')[1],qov=ref=>'kaggle/'+PK.temiz(slug(ref));
export async function melumat(ref){const r=await kagAlma(`${KAPI}view/${ref}`);if(r.status===404||r.status===403)throw Error(`Kaggle-da "${ref}" açıq datası tapılmadı. Linki yoxlayın.`);if(!r.ok)throw Error('Kaggle cavab vermədi ('+r.status+')');const d=await r.json();return{ref,title:d.title||slug(ref),subtitle:d.subtitle,licenseName:d.licenseName,ownerName:d.ownerName,totalBytes:d.totalBytes||0}}
// s: Kaggle məlumatı, F: unzip-in faylları. Qaytarır {sets, yollar, xeta}
export async function saxla(s,F){await load();const out={sets:[],yollar:[],xeta:[]},csv=F.filter(f=>/\.csv$/i.test(f.name)),xam=[];
 for(const f of F){const p=qov(s.ref)+'/'+f.name.split('/').map(PK.temiz).join('/');xam.push({p,b:(await f.bytes()).slice().buffer})}
 try{if(xam.length){await PK.yaz(xam);out.yollar=xam.map(x=>x.p)}}catch(e){out.xeta.push(e.message)}
 for(const f of csv){const ad=f.name.split('/').pop();try{if(f.size>4e7)throw Error('40 MB-dan böyükdür, yalnız Python-da açılır');const tek=csv.length===1;out.sets.push(await addCSV(tek?slug(s.ref):ad,await f.text(),{title:tek?s.title:s.title+' · '+ad.replace(/\.csv$/i,''),desc:s.subtitle||'Kaggle-dan gətirilib',cat:'Kaggle',ref:s.ref,file:f.name,license:s.licenseName,owner:s.ownerName}))}catch(e){out.xeta.push(ad+': '+e.message)}}
 return out}
export const faylMi=f=>!/__MACOSX|(?:^|\/)\./.test(f.name)&&!/\/$/.test(f.name);
// Linkdən sona qədər: say(mətn) gedişi göstərir
export async function getir(t,say=()=>{}){const ref=refTap(t);if(!ref)throw Error('Bu, Kaggle data linkinə oxşamır. Nümunə: https://www.kaggle.com/datasets/blastchar/telco-customer-churn');say('Kaggle-dan soruşulur…');const s=await melumat(ref);if(s.totalBytes>3e8)throw Error(`Bu data ${Math.round(s.totalBytes/1e6)} MB-dır, brauzer üçün çox böyükdür (ən çoxu 300 MB)`);
 say(`"${s.title}" yüklənir…`);const F=(await kagZip(ref)).filter(faylMi).filter(f=>f.size<PK.MAXF).slice(0,60);if(!F.length)throw Error('Bu datada oxuna bilən fayl yoxdur');say('Saytda saxlanır…');const r=await saxla(s,F);if(!r.sets.length&&!r.yollar.length)throw Error(r.xeta[0]||'Yadda saxlanmadı');return{...r,s}}
// ---------- Python kodu ----------
// Kaggle-dan köçürülən kod olduğu kimi işləsin: yollar saytdakı papkaya çevrilir, olmayan data özü gətirilir. L: PK.siyahi()
// bil(slug): yalnız adı yazılan yolun (/kaggle/input/ad/…) sahibini tapır
const axtar=async a=>{const r=await kagAlma(`${KAPI}list?search=${encodeURIComponent(a)}`).catch(()=>null);if(!r?.ok)return null;return(await r.json()).filter(d=>d.ref?.split('/')[1]===a).sort((x,y)=>(y.voteCount||0)-(x.voteCount||0))[0]?.ref||null};
export const bil=async a=>sets.find(s=>s.ref&&slug(s.ref)===a)?.ref||await axtar(a);
export async function pyKod(code,L,o={}){if(!/kaggle/i.test(code))return{code,refs:[]};const tap=o.bil||bil,al=o.getir||getir,refs=new Set(),K=PK.KOK+'/',T=[];
 code=code.split('\n').map(l=>{if(/^\s*#/.test(l))return l;const d=l.match(/^(\s*)[!%]\s*kaggle\s+datasets\s+download\b/);if(d){const r=refTap(l);if(r){refs.add(r);return`${d[1]}print(${JSON.stringify('Data hazırdır: '+qov(r))})`}}
  return l.replace(new RegExp(`(?:kagglehub\\s*\\.\\s*)?\\bdataset_download\\(\\s*(?:handle\\s*=\\s*)?(["'])(${SL})(?:\\/versions\\/\\d+)?\\1(?:\\s*,\\s*(?:path\\s*=\\s*)?(["'])([^"']+)\\3)?[^)]*\\)`,'g'),(m,q,r,q2,f)=>{refs.add(r);return JSON.stringify(K+qov(r)+(f?'/'+f:''))})}).join('\n');
 if(!/kagglehub\s*\./.test(code)&&!/\bdataset_load\b/.test(code))code=code.replace(/^(\s*)(?:import\s+kagglehub|from\s+kagglehub\s+import\s+dataset_download)\b[^\n]*$/gm,'$1pass');
 code.replace(/(["'])(?:\/kaggle\/input|\.\.\/input)\/(?:datasets\/([\w-]+)\/)?([\w.-]+)(?=\/|\1)/g,(m,q,sahib,a)=>{T.push([sahib,a])});
 for(const[sahib,a]of T){if(/\.\w{2,5}$/.test(a)&&!sahib)continue;const r=sahib?sahib+'/'+a:await tap(a);if(!r)continue;refs.add(r);const e=(sahib?'(?:datasets\\/'+sahib+'\\/)':'(?:)')+a.replace(/\./g,'\\.');code=code.replace(new RegExp(`(["'])(?:\\/kaggle\\/input|\\.\\.\\/input)\\/${e}(?=\\/|\\1)`,'g'),(m,q)=>q+K+qov(r))}
 // Əvvəl gətirilən, sonra itən papka: "kaggle/ad/fayl.csv"
 for(const s of sets)if(s.ref&&code.includes(qov(s.ref)+'/'))refs.add(s.ref);
 const yeni=[];for(const r of refs)if(!L.some(x=>!x.d&&x.p.startsWith(qov(r)+'/'))){await al(r,o.say);yeni.push(r)}
 return{code,refs:[...refs],yeni}}
