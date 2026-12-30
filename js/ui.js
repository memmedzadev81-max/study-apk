export const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tt;export const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
export const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('study.'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('study.'+k,JSON.stringify(v));store.onset?.(k);store.onact?.(k)}catch{toast('Brauzerdə yer qalmayıb, yadda saxlanmadı')}}};
export const cleanups=[];export const onLeave=f=>cleanups.push(f);
export const fmt=(v,d=2)=>typeof v==='number'?v.toLocaleString('ru-RU',{maximumFractionDigits:d,signDisplay:'negative'}):v;
export const rich=s=>h(s).replace(/`(?:(?:sql0?|py):)?([^`]+)`/g,(_,c)=>`<code>${c.replace(/¶/g,'\n')}</code>`).replace(/\*\*([^*<]+)\*\*/g,'<strong>$1</strong>');
export const isNum=v=>v!==null&&v!==''&&(typeof v==='number'||typeof v==='string'&&/^-?\d+(\.\d+)?$/.test(v));
export function table(cols,rows,max=500){const nc=cols.map((_,j)=>{const s=rows.slice(0,50).map(r=>r[j]).filter(v=>v!=null);return s.length&&s.every(isNum)});
 return`<div class="tw"><table class="d"><thead><tr>${cols.map(c=>`<th>${h(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,max).map(r=>`<tr>${r.map((v,j)=>v==null?'<td class="nl">NULL</td>':`<td${nc[j]?' class="n"':''} title="${h(v)}">${h(typeof v==='object'?JSON.stringify(v):v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length>max?`<p class="mut sm">İlk ${max} sətir göstərilir, cəmi ${rows.length}.</p>`:''}`}
export const PAL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2','#ec4647'];
// Qrafik kitabxanası və redaktor 1 MB-dan çoxdur: yalnız lazım olan səhifə açılanda yüklənir
const skript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(Error('Fayl yüklənmədi. İnterneti yoxlayıb səhifəni yeniləyin.'))};document.head.append(s)});
let qp;export const qrafikAl=()=>window.echarts?Promise.resolve():qp??=skript('vendor/echarts.min.js').catch(e=>{qp=null;throw e});
export function chart(el,opt){const c=echarts.getInstanceByDom(el)||echarts.init(el,null,{renderer:/Android/.test(navigator.userAgent)?'svg':'canvas'});const ax=a=>a&&[].concat(a).map(x=>({axisLine:{lineStyle:{color:'#c2c2c2'}},axisTick:{show:false},splitLine:{show:x.type==='value'&&!x.noGrid,lineStyle:{color:'#e7e7e7'}},nameLocation:'middle',nameGap:28,...x,axisLabel:{color:'#666',hideOverlap:true,...x.axisLabel},nameTextStyle:{color:'#666'}}));
 c.setOption({color:PAL,animationDuration:200,textStyle:{fontFamily:'Segoe UI, sans-serif'},grid:{left:12,right:18,top:opt.legend?38:18,bottom:opt.xAxis?.name?30:10,containLabel:true},tooltip:{trigger:'item',confine:true},...opt,xAxis:ax(opt.xAxis),yAxis:ax(opt.yAxis)},true);
 if(!el._ro){el._ro=new ResizeObserver(()=>c.resize());el._ro.observe(el)}return c}
export const gece=()=>document.documentElement.classList.contains('gece');export const setGece=on=>{document.documentElement.classList.toggle('gece',on);store.set('gece',on);if(!document.querySelector('.vs,.pbi'))window.monaco?.editor.setTheme(on?'vs-dark':'vs')};
let mp;export const monaco=()=>mp??=(window.require?.config?Promise.resolve():skript('vendor/vs/loader.js')).then(()=>new Promise((ok,no)=>{const base=new URL('vendor/vs',document.baseURI).href;require.config({paths:{vs:base}});require(['vs/editor/editor.main'],()=>ok(window.monaco),no)})).catch(e=>{mp=null;throw e});
export async function editor(el,{lang,value,onRun,onChange,opts={}}){const m=await monaco();if(!el.isConnected)return null;
 const e=m.editor.create(el,{value,language:lang,automaticLayout:true,minimap:{enabled:false},fontSize:14,...(/Android/.test(navigator.userAgent)?{fontFamily:'"Droid Sans Mono",monospace,Roboto,sans-serif'}:{}),scrollBeyondLastLine:false,tabSize:4,theme:gece()?'vs-dark':'vs',padding:{top:8},fixedOverflowWidgets:true,quickSuggestions:true,...opts});
 if(onRun)e.addAction({id:'run',label:'İşlət',keybindings:[m.KeyMod.CtrlCmd|m.KeyCode.Enter],run:onRun});if(onChange)e.onDidChangeModelContent(()=>onChange(e.getValue()));onLeave(()=>{e.getModel()?.dispose();e.dispose()});return e}
export const download=(name,text,type='text/plain')=>{const b=new Blob([text],{type});
 // Telefon tətbiqində (APK) faylı Android özü yazır
 if(window.StudyApp){const r=new FileReader();r.onload=()=>window.StudyApp.save(name,r.result.split(',')[1]||'',type.split(';')[0]);r.readAsDataURL(b);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
// Azərbaycan hərfləri olmadan yazılan söz də tapılsın: "musteri" = "müştəri"
export const duz=s=>String(s).toLocaleLowerCase('az').replace(/[əıöüğşç]|i̇/g,c=>({ə:'e',ı:'i',ö:'o',ü:'u',ğ:'g',ş:'s',ç:'c'}[c]||'i'));
