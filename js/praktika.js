// Məşq: solda əsl alət (Excel və ya Power BI), sağda addımlar. Proqram vəziyyətə baxıb addımı özü qəbul edir
import {$,$$,h,rich,store,toast,onLeave} from './ui.js';import {XL} from './xl_ders.js';import {BI} from './bi_ders.js';import {checkXl,checkBi,answer} from './yoxlama.js';import {C} from './bi/vis.js';import {biPage} from './bi/desk.js';import {lessons} from './learn.js';import {setCtx,toggle} from './help.js';
export {steps,got,passed} from './mesqsay.js';
const all=()=>store.get('mesq',{});
const mark=(n,i,v)=>{const a=all();(a[n]||=[])[i]=v;store.set('mesq',a);if(n<100||n>200)store.set('last',n)};
export async function practicePage(app,n){n=+n;const L=XL[n]||BI[n],is=n>100&&n<200,geri=is?'#/is':'#/ders/'+n+'/mesq',l=is&&L?{t:L.ad}:(await lessons()).find(x=>x.n===n);if(!L||!l){location.hash=l?'#/ders/'+n:'#/dersler';return}
 const ex=!!XL[n],key=ex?'xl.d'+n:'bi.l'+n;
 app.innerHTML=`<div class="mq${store.get('mqh',false)?' gz':''}"><div class="mqt" id="mqt">${ex?`<iframe id="xf" title="Excel məşqi" class="xlf" src="excel.html?ders=${n}"></iframe>`:''}</div><aside class="mqp" aria-label="Dərsin addımları"><header><a href="${geri}">← ${is?'İşə qayıt':'Dərsə qayıt'}</a><button id="mqg" title="Paneli gizlət və ya aç" aria-label="Paneli gizlət və ya aç">⇥</button></header><div id="mqb"></div></aside></div>`;
 $('#mqg').onclick=()=>{const v=!store.get('mqh',false);store.set('mqh',v);$('.mq').classList.toggle('gz',v)};
 let open=null,msg='',shown=false,live=true,seen='',last='';
 const st=()=>all()[n]||[],cur=()=>{const s=st();return L.p.findIndex((_,i)=>!s[i])};
 const X=()=>{const a=$('#xf')?.contentWindow?.XLAPI;return a?{sheets:a.sheets,tables:a.tables,filt:a.filt,cf:a.cf,charts:a.charts,mk:a.mk}:null};
 const test=p=>{if(ex){const x=X();return x?checkXl(p,x):'Excel hələ açılır.'}return checkBi(p,C.S,C.M)};
 const sol=p=>p.a?'Cavab: '+p.a[0]:p.u||(typeof p.s==='string'?p.s:Object.entries(p.s||{}).map(([k,f])=>k+'  '+f).join('\n'));
 const nx=()=>{msg='';shown=false;open=null};
 const draw=()=>{const s=st(),c=cur(),d=s.filter(Boolean).length,B=$('#mqb');if(!B)return;const kec=s.filter(x=>x===2).length;
  const body=(p,i)=>`<div class="mqd"><p>${rich(p.w)}</p>${i===c?`${p.a?'<div class="bar"><input id="mqa" autocomplete="off" aria-label="Cavab" placeholder="Cavabınız"></div>':''}<div class="bar"><button class="btn p s" id="mqy">Yoxla</button><button class="btn s" id="mqs">Həllə bax</button><button class="btn s" id="mqk">Keç</button></div><div aria-live="polite">${shown?`<pre>${h(sol(p))}</pre>`:''}${msg?`<p class="err">${h(msg)}</p>`:''}</div>`:''}</div>`;
  B.innerHTML=`<h1>${h(l.t)}</h1><div class="pr" role="progressbar" aria-label="Addımlar" aria-valuemin="0" aria-valuemax="${L.p.length}" aria-valuenow="${d}"><i style="width:${d/L.p.length*100}%"></i></div><ol class="mql">${L.p.map((p,i)=>`<li class="${s[i]===1?'ok':s[i]===2?'sk':i===c?'cu':''}"><button data-o="${i}" aria-expanded="${i===c||i===open}"><b>${s[i]===1?'✓':i+1}</b><span>${rich(p.t)}</span></button>${i===c||i===open?body(p,i):''}</li>`).join('')}</ol>${c<0?`<div class="good"><strong>Məşq bitdi.</strong> ${kec?`${kec} addımı keçmisiniz, istəsəniz yenidən başlayın.`:'Bütün addımları özünüz etdiniz.'}</div><a class="btn p" href="${geri}">${is?'İşə qayıt':'Dərsə qayıt'}</a>`:''}<div class="bar" style="margin-top:14px"><button class="btn s" id="mqr">Yenidən başla</button><button class="btn s" id="mqai">Köməkçi</button></div>`;
  $$('[data-o]',B).forEach(b=>b.onclick=()=>{open=open===+b.dataset.o?null:+b.dataset.o;draw()});
  if(c>=0){$('#mqy').onclick=()=>go(true);$('#mqs').onclick=()=>{shown=!shown;draw()};$('#mqk').onclick=()=>{mark(n,c,2);nx();draw()};if($('#mqa'))$('#mqa').onkeydown=e=>{if(e.key==='Enter')go(true)}}
  $('#mqai').onclick=()=>toggle();$('#mqr').onclick=e=>{const b=e.target;if(!b.dataset.s){b.dataset.s=1;b.textContent='Bu məşq sıfırlansın?';return}const a=all();a[n]=[];store.set('mesq',a);store.set(key,null);location.reload()};
  $('.mql .cu',B)?.scrollIntoView({block:'nearest'})};
 const go=hand=>{const c=cur();if(c<0)return;const p=L.p[c];let r;
  if(p.a){if(!hand)return;const v=$('#mqa').value;r=answer(p,v);if(r!==true){msg=r;draw();$('#mqa').value=v;$('#mqa').focus();return}}
  else try{r=test(p)}catch(e){console.warn(e);r='Yoxlamaq alınmadı: '+e.message}
  if(r===true){mark(n,c,1);nx();draw();toast(cur()<0?'Məşq bitdi':'Düzdür, növbəti addım');seen=''}else if(hand){msg=r;draw()}};
 draw();setCtx({tool:ex?'Excel':'Power BI',extra:'Dərs məşqi: '+l.t});if(ex)window.__xlhelp=()=>toggle();
 // vəziyyət dəyişib sakitləşəndə cari addımı yoxla
 const iv=setInterval(()=>{if(document.hidden)return;let k;try{if(ex){const x=X();if(!x)return;k=JSON.stringify([x.sheets,x.tables,x.filt,x.cf,x.charts.map(b=>b.dataset.k)])}else{if(!C.M)return;k=JSON.stringify(C.S)+(C.M._i||=Math.random())}}catch{return}if(k===last&&k!==seen){seen=k;go(false)}last=k},900);
 onLeave(()=>{live=false;clearInterval(iv);window.__xlhelp=undefined;document.body.classList.remove('xlfull');store.onset?.(key)});
 if(!ex){C.M=null;await biPage($('#mqt'),'l'+n);if(live)setCtx({tool:'Power BI',extra:'Dərs məşqi: '+l.t})}}
