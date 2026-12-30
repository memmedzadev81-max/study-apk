// Tapşırıq köməyinin görünüşü: pilləli ipucular, "Bilmirəm, izah et" və həllin sətir-sətir izahı. Məzmun tizah.js-dədir
import {h,rich} from './ui.js';import {kodHtml} from './kod.js';import {oxuKod} from './sehv.js';import * as I from './tizah.js';
const guv=(f,d)=>{try{return f()}catch(e){console.warn('izah',e);return d}};
// Həlli açmaq üçün: bir cəhd və ya üç ipucu
export const HEDD=3;
// sx: [[cədvəl, [sütunlar]]], sol: göstərilən həll
export function yardim(t,sx,sol){const IP=guv(()=>I.ipuclari(t,sx,sol),(t.hints||[]).map(x=>({ad:'',t:x,oz:1})));
 return{IP,hedd:Math.min(HEDD,IP.length),
  // Yan köməkçi üçün adi mətn
  metn:IP.map(x=>(x.ad?x.ad+'. ':'')+x.t+(x.kod?'\n\n'+x.kod:'')),
  ad:n=>n<IP.length?`İpucu ${n+1}/${IP.length}`:'İpucular bitdi',
  ipu:n=>IP.slice(0,n).map((x,i)=>`<div class="ipu"><p><strong>İpucu ${i+1}.${x.ad?' '+x.ad+'.':''}</strong> ${x.oz?h(x.t):rich(x.t)}</p>${x.kod?kodHtml(x.dil,x.kod):''}</div>`).join(''),
  izah(){const E=guv(()=>I.emrler(t),[]),A=guv(()=>I.addimlar(t),[]),n=guv(()=>I.neIstenir(t),'');return`<h2>Tapşırığın izahı</h2>${n?`<h3>Nə istənilir</h3><p>${rich(n)}</p>`:''}${A.length?`<h3>Addımlar</h3><ol>${A.map(x=>`<li>${rich(x)}</li>`).join('')}</ol>`:''}${E.length?`<h3>Lazım olan əmrlər</h3><p class="mut">Nümunələr kitab mağazasının kiçik cədvəli üzərindədir. Eyni quruluşu öz tapşırığınıza köçürün.</p>${E.map((e,i)=>`<details${i?'':' open'}><summary>${h(e.ad)}</summary><p>${rich(e.ne)}</p>${kodHtml(I.DL[t.tool],e.num)}<p><a href="#/ders/${e.d}">Dərsə bax</a></p></details>`).join('')}`:''}<div class="bar"><button class="btn" data-izn>Hələ də bilmirəm, ipucu ver</button></div>`},
  hell(){const O=guv(()=>t.tool==='sql'?oxuKod(sol).map(x=>[null,x]):I.hellSetir(t),[]);return`<div class="tiz"><h2>Həll</h2>${kodHtml({sql:'sql',py:'py',bi:'dax',excel:/^\s*=/.test(sol)?'xl':''}[t.tool],sol)}${O.length?`<h3>Həll necə işləyir</h3><ol>${O.map(([k,x])=>`<li>${k?`<code>${h(k)}</code> `:''}${rich(x)}</li>`).join('')}</ol>`:''}</div>`}}}
