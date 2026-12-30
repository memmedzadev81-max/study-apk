// Sınaq, abunə, kilid və ödəniş səhifəsi. Bazada qurulmayıbsa (supabase/abune.sql), hal() null qaytarır və heç nə kilidlənmir
import {$,h,store,toast,cleanups} from './ui.js';import {abuneCagir} from './bulud.js';import {me} from './account.js';import {pulsuzDers,pulsuzTap} from './kilid.js';
const ACIQ=['admin','sinif','sinaq','abune'],GUN=864e5;let p;
export const hal=()=>p??=abuneCagir('hal').catch(e=>{if(!e.qurulmayib)p=null;return null});
const dersler=()=>import('./learn.js').then(m=>m.lessons());
export const qiymetHtml=H=>H.qiymet<H.adi?`<s><span class="sr">Əvvəlki qiymət </span>${H.adi} ₼</s> ${H.qiymet} ₼`:H.qiymet+' ₼';
export const bayram=H=>H.qiymet>=H.adi?'':Date.now()<H.son?'Bayram qiyməti yanvarın 15-dək etibarlıdır':'Bayram qiyməti sizin üçün saxlanılıb';
const tarix=t=>new Date(t).toLocaleDateString('ru-RU'),gunQal=t=>Math.max(1,Math.ceil((t-Date.now())/GUN));
export const kilidli=async()=>{const H=await hal();if(!H||ACIQ.includes(H.nov))return null;const all=await dersler();return{H,ders:pulsuzDers(all),tap:pulsuzTap(all)}};
const bagli=(K,k,a)=>k==='ders'||k==='mesq'&&!(+a>100&&+a<200)?!K.ders.has(+a)&&+a<1000:k==='tapsiriq'?!K.tap.has(a)&&!/^c\d+$/.test(a):k==='yekun';
// Səhifə açılmazdan əvvəl: kilidlidirsə, ödəniş və ya qeydiyyat səhifəsini göstərir və true qaytarır
export async function qapi(app,k,a){
 // Hesabsız baxanın ana səhifəsi tanıtım səhifəsidir
 if(k===''){const H=await hal();if(H?.nov==='qonaq'&&!me.user){app.innerHTML='';(await import('./tanitim.js')).tanitim(H);return true}return false}
 if(!['ders','mesq','tapsiriq','yekun'].includes(k)||!a)return false;const K=await kilidli();if(K&&bagli(K,k,a)){me.user?odenisPage(app,k):kilidPage(app,k);return true}
 if(k==='ders'||k==='mesq'){const l=(await dersler()).find(x=>x.n===+a);if(l?.kilid){const x=await abuneCagir('ders',{n:l.n});Object.assign(l,x.l,{z:x.z,g:x.g});delete l.kilid}}return false}
const AD={odenis:'Bütün dərslər',ders:'Bu dərs',mesq:'Bu məşq',tapsiriq:'Bu tapşırıq',yekun:'Praktik yekun'};
export const basla=()=>{localStorage.removeItem('study.guest');sessionStorage.setItem('study.niyyet','yeni');location.reload()};
function kilidPage(app,k){app.innerHTML=`<div class="pg ab"><h1>${AD[k]} abunə ilə açılır</h1><p class="lead">Hesab yaradın, 7 gün bütün dərslər və tapşırıqlar açıq olsun. İndiyə qədər etdikləriniz hesabınıza keçəcək.</p><div class="bar"><button class="btn p" id="abb">7 gün pulsuz başla</button><a class="btn" href="#/dersler">Pulsuz dərslərə qayıt</a></div></div>`;$('#abb',app).onclick=basla}
export async function odenisPage(app,k){const H=await hal();if(!H||['admin','sinif'].includes(H.nov)){app.innerHTML='<div class="pg ab"><h1>Abunə</h1><p class="lead">Sizin hesabınızda bütün dərslər və tapşırıqlar açıqdır, abunə lazım deyil.</p><a class="btn p" href="#/dersler">Dərslərə keç</a></div>';return}
 if(!me.user)return kilidPage(app,AD[k]?k:'odenis');const u=me.user,bit=H.nov==='bitib';
 app.innerHTML=`<div class="pg ab">${bit?`<p class="abz">${H.odeyib?'Abunənizin vaxtı bitdi.':'7 günlük pulsuz sınağınız bitdi.'} İrəliləyişiniz saxlanılıb, abunə olub qaldığınız yerdən davam edin.</p>`:`<p class="abz">${H.nov==='abune'?'Abunəniz':'Pulsuz sınağınız'} ${tarix(H.bit)} tarixinədək açıqdır. İndi ödəsəniz, 1 ay onun üstünə gəlir.</p>`}
 <h1 data-t="Abunə">Study abunəsi: ayda ${qiymetHtml(H)}</h1>${bayram(H)?`<p>${bayram(H)}</p>`:''}
 <ol class="abs">${H.wa?'<li>Düyməni basın, WhatsApp-da hazır mesaj açılacaq.</li><li>Mesajı göndərin, sizə ödəniş üsullarını yazacağıq.</li>':'<li>Düyməni basın, sorğunuz bizə çatacaq.</li><li>Ödəniş üsullarını Gmail ünvanınıza yazacağıq.</li>'}<li>Ödənişdən sonra hesabınız 1 aylıq açılacaq.</li></ol>
 ${H.wa?`<a class="btn abw" id="abo" target="_blank" rel="noopener" href="https://wa.me/${h(H.wa)}?text=${encodeURIComponent(`Salam, Study abunəsi üçün ödəniş etmək istəyirəm. İstifadəçi adım: ${u.login}`)}">Ödəniş etmək istəyirəm</a>`:'<button class="btn abw" id="abo">Ödəniş etmək istəyirəm</button>'}
 <p id="abn" role="status" aria-live="polite">${H.sorgu?`Son sorğunuz: ${tarix(H.sorgu)}`:''}</p>${devet(H)}</div>`;
 $('#abo',app).onclick=()=>{abuneCagir('sorgu').then(x=>{p=Promise.resolve(x);$('#abn',app).textContent=H.wa?'Sorğunuz qeydə alındı. WhatsApp-da mesajı göndərməyi unutmayın.':'Sorğunuz bizə çatdı. Gmail ünvanınıza yazacağıq.'},e=>$('#abn',app).textContent='Sorğu göndərilmədi: '+e.message)};devetQur(app,H)}
// Telefon tətbiqinin daxili ünvanı başqasında açılmır, ona görə saytın ünvanı verilir
const SAYT=location.hostname==='appassets.androidplatform.net'?'https://study-analitika.pages.dev/':location.origin+location.pathname;
const devet=H=>`<section class="abd"><h2>Dostunu gətir, 1 ay qazan</h2><p>Dostunuz bu linklə qeydiyyatdan keçib ilk ödənişini edəndə sizə 1 ay əlavə olunur.</p><div class="bar"><input readonly aria-label="Dəvət linkiniz" value="${h(SAYT)}#/qosul/${h(H.ref)}"><button class="btn" id="abk">Kopyala</button></div></section>`;
const devetQur=app=>{const b=$('#abk',app);if(b)b.onclick=()=>navigator.clipboard.writeText($('.abd input',app).value).then(()=>toast('Kopyalandı'),()=>{$('.abd input',app).select();toast('Linki əllə kopyalayın')})};
// Ana səhifədə qalan vaxt, Hesab səhifəsində abunə və dəvət
export async function elaveEt(app,k){const H=await hal();if(!H||['admin','sinif'].includes(H.nov)||!app.isConnected)return;
 if(k===''){const g=H.bit&&gunQal(H.bit);if(H.nov==='abune'&&g>5)return;$('#abz',app)?.insertAdjacentHTML('afterbegin',`<div class="abz abb"><span>${H.nov==='bitib'?(H.odeyib?'Abunənizin vaxtı bitib.':'Pulsuz sınağınız bitib.'):`${H.nov==='abune'?'Abunə':'Pulsuz sınaq'}: ${g} gün qalıb`}</span><a class="btn" href="#/odenis">Abunə ol</a></div>`)}
 if(k==='hesab'&&me.user){$('.pg .bar',app)?.insertAdjacentHTML('afterend',`<h2>Abunə</h2><p>${H.nov==='bitib'?'Vaxtı bitib.':`${H.nov==='abune'?'Abunəniz':'Pulsuz sınağınız'} ${tarix(H.bit)} tarixinədək açıqdır.`} <a href="#/odenis">${H.nov==='abune'?'Uzat':'Abunə ol'}</a></p>${devet(H)}`);devetQur(app)}}
// Siyahılarda kilidli dərs və tapşırıqların yanında qıfıl. Siyahı yenidən çəkiləndə də işləyir
export async function nisan(app){const K=await kilidli();if(!K||!app.isConnected)return;const f=()=>app.querySelectorAll('a[href^="#/ders/"]:not(.kld),a[href^="#/tapsiriq/"]:not(.kld),a[href^="#/yekun/"]:not(.kld)').forEach(a=>{const[,k,v]=a.getAttribute('href').split('/');if(v&&bagli(K,k,v)){a.classList.add('kld');a.title='Abunə ilə açılır'}});f();const o=new MutationObserver(f);o.observe(app,{childList:true,subtree:true});cleanups.push(()=>o.disconnect())}
