// Sual bankı və faktlar. Mətnlər app/data/suallar/*.txt-də: səviyyə ¦ sual ¦ düz cavab ¦ səhv ¦ səhv ¦ izah [¦ sınaq üçün ifadə]
// Yeni sualı həmişə faylın SONUNA yazın: id sətrin nömrəsidir. Cavablar store 'sual'-da: {id: 1 düz, 0 səhv}
import {$,$$,h,rich,store} from './ui.js';
export const MOVZU={excel:'Excel',sql:'SQL',powerbi:'Power BI',python:'Python',statistika:'Statistika',analitik:'Analitik düşüncə',biznes:'Biznes'};
const SEV=['','Asan','Orta','Çətin'],rows=s=>s.trim().split(/\r?\n/).map(l=>l.split(' ¦ '));
export const oxu=(k,s)=>rows(s).map(([l,q,a,b,c,w,t],i)=>({id:k+(i+1),n:i+1,k,l:+l,q,o:[a,b,c],w,t}));
export const oxuFakt=s=>rows(s).map(([k,b,t,d,u])=>({k,b,t,d,u:'https://en.wikipedia.org/wiki/'+u}));
let B,F;const al=async f=>{const r=await fetch(`data/suallar/${f}.txt`);if(!r.ok)throw Error('Suallar yüklənmədi: '+f);return r.text()};
export const bank=async()=>B??=(await Promise.all(Object.keys(MOVZU).map(async k=>oxu(k,await al(k))))).flat();
export const faktlar=async()=>F??=oxuFakt(await al('faktlar'));
const cav=()=>store.get('sual',{}),gun=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
// Ağıllı təkrar: səhv cavablanan sual 1, 3, 7, 16 gün sonra qayıdır, dörd dəfə düz cavabdan sonra çıxır. store 'sualrev': {id:{i,at}}
const GUN=864e5,ADD=[1,3,7,16],bas=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
export const novTekrar=(r,ok,sehvIdi,t=Date.now())=>{if(!ok)return{i:0,at:bas(t)+GUN};if(!r&&!sehvIdi)return null;if(r&&r.at>t)return r;const i=(r?.i||0)+1;return i<ADD.length?{i,at:bas(t)+ADD[i]*GUN}:null};
export const sualDue=(t=Date.now())=>{const c=cav(),r=store.get('sualrev',{});return[...new Set([...Object.keys(r).filter(i=>r[i].at<=t),...Object.keys(c).filter(i=>c[i]===0&&!r[i])])]};
const tekrarYaz=(id,ok)=>{const r=store.get('sualrev',{}),n=novTekrar(r[id],ok,cav()[id]===0);if(n)r[id]=n;else if(r[id])delete r[id];else return;store.set('sualrev',r)};
// Günün sualları: hər mövzudan bir, hər gün başqa. 7 addımla 50 sualın hamısını gəzir
export const gunun=(b,g=gun())=>Object.keys(MOVZU).map((k,i)=>{const a=b.filter(x=>x.k===k);return a[(g*7+i*11)%a.length]});
const faktHtml=f=>`<div class="fkt"><span class="mut sm">${h(f.k)}</span><h3>${h(f.b)}</h3><p>${rich(f.t)}</p><p><strong>Nəticə:</strong> ${rich(f.d)}</p><a class="sm" target="_blank" rel="noopener" href="${h(f.u)}">Mənbə: Vikipediya (ingiliscə)</a></div>`;
// Bir sual: cavabdan sonra düzgün variant və izah görünür. v: bu ekranda seçilən variant
export const sira=x=>[0,1,2].map(j=>(j+x.n*2+x.k.length)%3);
function sualHtml(x,v,tek){
 const o=sira(x),bitib=v!==undefined;
 return`<fieldset class="qz" data-s="${x.id}"><legend class="mv">${tek?'':`<span class="al f-${x.k}">${MOVZU[x.k]}</span>`}${SEV[x.l]}</legend><strong>${rich(x.q)}</strong>${o.map(j=>`<button data-j="${j}"${bitib?' disabled':''} class="${!bitib?'':j===0?'ok':j===v?'bad':''}"><span>${rich(x.o[j])}</span></button>`).join('')}${bitib?`<p class="${v?'err':'good'}" role="status">${v?'Düz deyil. ':'Düzdür. '}${rich(x.w)}</p>`:''}</fieldset>`}
export function qur(el,L,secim,cb){
 const tek=L.length>1&&new Set(L.map(x=>x.k)).size<2;el.innerHTML=L.map(x=>sualHtml(x,secim[x.id],tek)).join('');
 el.onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const f=b.closest('[data-s]'),id=f.dataset.s,j=+b.dataset.j;if(secim[id]!==undefined)return;
  secim[id]=j;tekrarYaz(id,!j);store.set('sual',{...cav(),[id]:j?0:1});f.outerHTML=sualHtml(L.find(x=>x.id===id),j,tek);cb()}}
export const yazCavab=(id,ok)=>{tekrarYaz(id,ok);store.set('sual',{...cav(),[id]:ok?1:0})};
const hesab=b=>{const c=cav(),e=b.filter(x=>c[x.id]!==undefined);return{e:e.length,d:e.filter(x=>c[x.id]).length}};
// Ana səhifə: günün sualları bir-bir, yanında bir fakt, altında mövzular
export async function anaSual(el){
 const b=await bank(),f=await faktlar();if(!el.isConnected)return;
 const G=gunun(b),s0=store.get('sualgun',{}),v=s0.g===gun()?{...s0.v}:{},novb=()=>{const i=G.findIndex(x=>v[x.id]===undefined);return i<0?G.length:i};
 let i=novb(),fi=gun()%f.length;
 el.innerHTML=`<h2>Günün sualları</h2><div class="gs"><div><div class="gsn" id="gsp"></div><div id="gsq"></div><div class="bar"><button class="btn p" id="gsn" hidden></button><a class="btn" href="#/sual">Bütün suallar (${b.length})</a></div></div><div><div id="gsf"></div><div class="bar"><button class="btn s" id="gsm">Başqa fakt</button><a class="btn s" href="#/sual/faktlar">Bütün faktlar (${f.length})</a></div></div></div><div class="mvz" id="gsk"></div>`;
 const fakt=()=>{$('#gsf',el).innerHTML=faktHtml(f[fi])};
 const say=()=>{$('#gsp',el).innerHTML=G.map((x,n)=>`<i class="${v[x.id]===undefined?n===i?'on':'':v[x.id]?'bad':'ok'}" title="${MOVZU[x.k]}"></i>`).join('');
  $('#gsk',el).innerHTML=Object.entries(MOVZU).map(([k,n])=>{const a=b.filter(x=>x.k===k),q=hesab(a);return`<a href="#/sual/${k}"><strong>${n}</strong><span class="mut sm">${q.e?`${q.e} / ${a.length}, düz ${Math.round(q.d/q.e*100)}%`:`${a.length} sual`}</span></a>`}).join('')};
 const sual=()=>{const N=$('#gsn',el);N.hidden=true;say();
  if(i<G.length)return qur($('#gsq',el),[G[i]],v,()=>{store.set('sualgun',{g:gun(),v});say();N.textContent=novb()<G.length?'Növbəti sual':'Nəticə';N.hidden=false});
  $('#gsq',el).innerHTML=`<div class="box"><h3>Bu günün sualları bitdi: ${G.filter(x=>v[x.id]===0).length} / ${G.length} düz</h3><p class="mut">Sabah yeniləri olacaq. Bankda cavabladığınız: ${hesab(b).e} / ${b.length}.</p></div>`};
 $('#gsn',el).onclick=()=>{i=novb();sual()};$('#gsm',el).onclick=()=>{fi=(fi+1)%f.length;fakt()};fakt();sual()}
// Bankın səhifəsi: mövzu, səviyyə, vəziyyət
// Vaxtı çatan səhvlər bir-bir gəlir
async function tekrarSual(app){const b=await bank(),L=sualDue().map(i=>b.find(x=>x.id===i)).filter(Boolean).slice(0,10),v={};let i=0;
 const draw=()=>{const x=L[i],d=L.filter(x=>v[x.id]===0).length;app.innerHTML=x?`<div class="pg"><p class="sm"><a href="#/sual">Sual bankı</a></p><h1>Səhvlərin təkrarı</h1><p class="mut">Sual ${i+1} / ${L.length}</p><div id="tsq"></div><button class="btn p" id="tsn" hidden>${i<L.length-1?'Növbəti':'Nəticə'}</button></div>`:`<div class="pg"><h1>${L.length?`Təkrar bitdi: ${d} / ${L.length} düz`:'Bu gün təkrar ediləcək sual yoxdur'}</h1><p class="lead">${L.length?'Düz cavablar 3, 7, sonra 16 gün sonra bir də soruşulacaq. Səhvlər sabah qayıdır.':'Səhv cavablanan sual ertəsi gün özü buraya düşür.'}</p><div class="bar">${sualDue().length?'<a class="btn p" href="#/sual/tekrar" id="tsy">Növbəti 10 sual</a>':''}<a class="btn" href="#/">Ana səhifə</a></div></div>`;if($('#tsy',app))$('#tsy',app).onclick=e=>{e.preventDefault();tekrarSual(app)};if(!x)return;qur($('#tsq',app),[x],v,()=>{const n=$('#tsn',app);n.hidden=false;n.focus({preventScroll:true})});$('#tsn',app).onclick=()=>{i++;draw();app.scrollTop=0}};draw()}
export async function sualPage(app,a){if(a==='tekrar')return tekrarSual(app);
 const b=await bank(),f=await faktlar(),k=MOVZU[a]||a==='faktlar'?a:'';
 const bas=(t,l)=>`<div class="pg"><h1>${t}</h1><p class="lead">${l}</p><div class="tabs">${[['','Hamısı'],...Object.entries(MOVZU),['faktlar','Faktlar']].map(([x,n])=>`<button data-k="${x}" class="${x===k?'on':''}">${n}</button>`).join('')}</div>`;
 const tab=()=>$$('[data-k]',app).forEach(x=>x.onclick=()=>location.hash='#/sual'+(x.dataset.k?'/'+x.dataset.k:''));
 if(k==='faktlar'){app.innerHTML=bas('Maraqlı faktlar',`${f.length} qısa hekayə: məşhur səhvlər, tarix, alətlər. Hər birində işinizə yarayan bir nəticə var.`)+`<div class="fkl">${f.map(faktHtml).join('')}</div></div>`;return tab()}
 const P=b.filter(x=>!k||x.k===k);let sv=0,hl=a==='sehv'?'sehv':'yeni',n=10,secim={},L=[];
 // seçim edəndə siyahı sabit qalır; "Hamısı"nda mövzular növbələşir
 const sec=()=>{const c=cav(),w=P.filter(x=>(!sv||x.l===sv)&&(hl==='hami'||(hl==='sehv'?c[x.id]===0:c[x.id]===undefined)));L=k?w:w.sort((p,q)=>p.n-q.n);n=10;secim={};list();say()};
 const say=()=>{const s=hesab(P);$('#sst',app).textContent=s.e?`Cavablanıb: ${s.e} / ${P.length}. Düz: ${Math.round(s.d/s.e*100)}%.`:`${P.length} sual`};
 const list=()=>{qur($('#ssl',app),L.slice(0,n),secim,say);if(!L.length)$('#ssl',app).innerHTML=`<div class="box"><p>${hl==='sehv'?'Səhv cavabınız yoxdur.':'Bu seçimdə yeni sual qalmayıb.'}</p></div>`;const d=$('#ssd',app);d.hidden=n>=L.length;d.textContent=`Daha ${Math.min(10,L.length-n)} sual`};
 app.innerHTML=bas('Sual bankı','Qısa suallar: cavabı seçin, izahı dərhal görün.')+`<div class="bar"><label>Səviyyə <select id="ssv"><option value="0">Hamısı</option>${[1,2,3].map(i=>`<option value="${i}">${SEV[i]}</option>`).join('')}</select></label><label>Göstər <select id="ssh"><option value="yeni">Cavablamadıqlarım</option><option value="sehv">Səhvlərim</option><option value="hami">Hamısı</option></select></label><span class="mut" id="sst" role="status"></span></div><div id="ssl" style="margin-top:14px"></div><button class="btn p" id="ssd"></button></div>`;
 tab();$('#ssh',app).value=hl;$('#ssv',app).onchange=e=>{sv=+e.target.value;sec()};$('#ssh',app).onchange=e=>{hl=e.target.value;sec()};$('#ssd',app).onclick=()=>{n+=10;list()};sec()}
