// "Bu gün 15 dəqiqə": bir təkrar, bir sual, bir tapşırıq. Seçim gün ərzində dəyişmir. store 'bugun': {g gün, r təkrar, s sual id, t tapşırıq id, b:{r,s}}
import {$,$$,h,rich,store} from './ui.js';import {bank,qur,gunun,sualDue} from './sual.js';import {lessons,done,solved,due,xatirla,basladi,TL,LV} from './learn.js';import {TASKS} from './tasks.js';import {planNov} from './yol.js';
const ALET={excel:'excel',sql:'sql',powerbi:'bi',python:'py',layihe:'sql',yekun:'sql',api:'py'};
export const gunK=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
// Təkrar: vaxtı çatan dərs, yoxsa vaxtı çatan sual, yoxsa ən köhnə bitən dərs. Heç nə yoxdursa, birinci dərsdən əvvəl asan sual
export const sec=({all,b,d,s,dd,sd,q,g,alet})=>{const old=Object.entries(d).filter(([n])=>all.some(l=>l.n===+n)).sort((x,y)=>x[1]-y[1])[0],P=b.filter(x=>q[x.id]===undefined),ge=g.find(x=>q[x.id]===undefined)||P[0]||g[0];
 const r=dd.length?{d:dd[0]}:sd.length?{s:sd[0]}:old?{d:+old[0]}:{s:(P.find(x=>x.l===1&&x.id!==ge.id)||b[0]).id};
 const T=TASKS.filter(t=>!s[t.id]&&!t.own),t=T.find(t=>t.tool===alet)||T[0]||TASKS[0];return{r,s:ge.id,t:t.id}};
export const veziyyet=()=>{const x=store.get('bugun',null);if(x?.g!==gunK())return null;const b={...x.b,t:gunK(solved()[x.t]?.at||0)===x.g};return{...x,b,n:['r','s','t'].filter(k=>b[k]).length}};
export async function hazirla(){const v=veziyyet();if(v)return v;const all=await lessons(),b=await bank(),d=done(),l0=store.get('last',null),cur=l0&&basladi(l0)&&!d[l0]?all.find(l=>l.n===l0):planNov(all)||all.find(l=>!d[l.n]);
 store.set('bugun',{g:gunK(),b:{},...sec({all,b,d,s:solved(),dd:due().filter(n=>all.some(l=>l.n===n)),sd:sualDue().filter(i=>b.some(x=>x.id===i)),q:store.get('sual',{}),g:gunun(b),alet:ALET[cur?.sec]||'sql'})});return veziyyet()}
// Ana səhifədəki qutu
export const anaBugun=()=>{const v=veziyyet(),n=v?.n||0;return`<div class="box bug"><div><h3>Bu gün 15 dəqiqə</h3><p class="mut">${n===3?'Bu günün üç addımı bitib. Sabah yeniləri olacaq.':n?`${n} / 3 addım edilib.`:'Bir təkrar, bir sual, bir tapşırıq. Nə edəcəyinizi seçmək lazım deyil.'}</p></div><a class="btn${n===3?'':' p'}" href="#/bugun">${n===3?'Bax':n?'Davam et':'Başla'}</a></div>`};
export async function bugunPage(app){const all=await lessons(),b=await bank();await hazirla();const bit=k=>{const x=store.get('bugun',{});store.set('bugun',{...x,b:{...x.b,[k]:1}});draw()},cv={};
 const draw=()=>{const v=veziyyet();if(!v){hazirla().then(draw);return}const t=TASKS.find(x=>x.id===v.t),l=v.r.d&&all.find(x=>x.n===v.r.d),rs=v.r.s&&b.find(x=>x.id===v.r.s),s=b.find(x=>x.id===v.s),ad=(k,n,q,m)=>`<h2 class="bgh"><span class="ck${v.b[k]?' on':''}" aria-hidden="true">${v.b[k]?'✓':''}</span> ${n}. ${q} <span class="mut sm">${v.b[k]?'edilib':m}</span></h2>`;
  app.innerHTML=`<div class="pg"><h1>Bu gün 15 dəqiqə</h1><p class="lead" role="status">${v.n===3?'Üç addımın üçü də bitdi. Sabah yeniləri olacaq.':`${v.n} / 3 addım edilib.`}</p><div class="pr"><i style="width:${v.n/3*100}%"></i></div>
  ${ad('r',1,'Təkrar','3 dəqiqə')}${l?`<div class="box"><p><strong>${l.n}. ${h(l.t)}</strong></p><p>${rich(l.Q||'Bu dərsin əsas fikri nə idi?')}</p>${v.b.r?`<p class="good">${rich(l.K)}</p>`:`<button class="btn p" id="bgk">Cavabı göstər</button><div id="bgc" hidden><p class="good">${rich(l.K)}</p><div class="bar"><button class="btn p" data-g="1">Xatırladım</button><button class="btn" data-g="0">Xatırlamadım</button><a class="btn" href="#/ders/${l.n}">Dərsə bax</a></div></div>`}</div>`:'<div id="bgr"></div>'}
  ${ad('s',2,'Bir sual','2 dəqiqə')}<div id="bgs"></div>
  ${ad('t',3,'Bir tapşırıq','10 dəqiqə')}<a class="row" href="#/tapsiriq/${t.id}"><span class="g"><strong>${h(t.title)}</strong><br><span class="mut sm">${h(t.biz)}</span></span><span class="mut sm">${LV[t.lvl]}</span><span class="tag">${TL[t.tool]}</span></a><p class="mut sm">Cavab düz olanda bu addım özü bitir. Çətin gəlsə, tapşırıqda ipucu var.</p>${v.n===3?'<p><a class="btn p" href="#/">Ana səhifə</a></p>':''}</div>`;
  const goster=(el,x,k)=>{if(!x)return;if(v.b[k]&&cv[x.id]===undefined){$(el,app).innerHTML=`<div class="box"><p>${rich(x.q)}</p><p class="good">${rich(x.o[0])}</p></div>`;return}qur($(el,app),[x],cv,()=>bit(k))};
  if(rs)goster('#bgr',rs,'r');goster('#bgs',s,'s');
  if($('#bgk',app))$('#bgk',app).onclick=e=>{e.target.hidden=true;$('#bgc',app).hidden=false;$('#bgc button',app).focus()};
  $$('[data-g]',app).forEach(q=>q.onclick=()=>{xatirla(l.n,+q.dataset.g);bit('r')})};draw()}
