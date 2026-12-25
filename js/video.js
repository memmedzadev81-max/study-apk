// Video dərslər. Siyahı data/videolar.txt faylındadır, videolar buludda qalır və burada oynadılır
import {$,$$,h} from './ui.js';
export const MOVZU=[['excel','Excel'],['sql','SQL'],['powerbi','Power BI'],['python','Python'],['statistika','Statistika'],['layihe','Layihələr'],['ai','AI']];
// "power bi", "POWER BI" və "Power BI" eyni mövzudur (ı/i fərqi nəzərə alınmır)
const ky=s=>s.toLocaleLowerCase('az').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
export function oxuLink(s){let u;try{u=new URL(s)}catch{return null}if(u.protocol!=='https:')return null;const w=u.hostname.replace(/^(www|m)\./,''),[a,b]=u.pathname.split('/').slice(1);let id;
 if(w==='youtu.be')id=a;else if(w==='youtube.com')id=a==='watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(a)?b:null;
 if(id)return/^[\w-]{11}$/.test(id)?{yt:id,tall:a==='shorts'}:null;return/\.(mp4|webm)$/i.test(u.pathname)?{src:u.href}:null}
export function oxuVideo(s){const list=[],bad=[];s.replace(/^\ufeff/,'').split(/\r?\n/).forEach((l,i)=>{l=l.trim();if(!l||l[0]==='#')return;const[m='',t='',u='',n='',x]=l.split('|').map(v=>v.trim()),M=MOVZU.find(k=>ky(k[1])===ky(m)),L=oxuLink(u);
 const why=!M?`"${m}" adlı mövzu yoxdur`:!t?'başlıq yazılmayıb':!L?'link tanınmadı':n&&!/^[1-9]\d*$/.test(n)?'dərsin nömrəsi rəqəm deyil':x!==undefined?'artıq "|" işarəsi var':'';
 why?bad.push({n:i+1,why}):list.push({m:M[0],t,n:n?+n:null,...L})});return{list,bad}}
let V;export const videolar=()=>V??=fetch('data/videolar.txt').then(async r=>{if(!r.ok)throw Error('Video siyahısı yüklənmədi');return oxuVideo(await r.text())}).catch(e=>{V=null;throw e});
// Pleyer. YouTube göstərən səhifənin ünvanını tələb edir, ona görə referrerpolicy açıq yazılıb
export const pleyer=(v,play)=>`<figure class="vd${v.tall?' tl':''}"><div>${v.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${v.yt}?rel=0${play?'&autoplay=1':''}" title="${h(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`:`<video src="${h(v.src)}" controls playsinline preload="metadata"${play?' autoplay':''} aria-label="${h(v.t)}"></video>`}</div><figcaption><strong>${h(v.t)}</strong><a class="sm" target="_blank" rel="noopener" href="${v.yt?'https://www.youtube.com/watch?v='+v.yt:h(v.src)}">Açılmırsa, ${v.yt?'YouTube-da':'ayrıca'} baxın</a></figcaption></figure>`;
// Dərs səhifəsində həmin dərsə bağlanmış videolar. Siyahı açılmasa, dərs yenə işləyir
export const dersVideo=async n=>{try{return(await videolar()).list.filter(v=>v.n===n).map(v=>pleyer(v)).join('')}catch(e){console.warn(e);return''}};
export async function videoPage(app,id){const{list,bad}=await videolar();
 if(!MOVZU.some(m=>m[0]===id))id=MOVZU.find(m=>list.some(v=>v.m===m[0]))?.[0]||'excel';
 const ad=MOVZU.find(m=>m[0]===id)[1],a=list.filter(v=>v.m===id),ai=id==='ai';let k=0;
 app.innerHTML=`<div class="pg"><p class="sm"><a href="#/dersler">Dərslər</a></p><h1>Video dərslər</h1><p class="lead">Mövzunu seçin, videoya elə burada baxın. Videolar internetdən açılır, kompüterinizdə yer tutmur.</p>${bad.length?`<div class="err"><strong>videolar.txt faylında oxunmayan sətir var:</strong> ${bad.map(b=>`${b.n}-ci sətir: ${h(b.why)}`).join('; ')}.</div>`:''}<div class="tabs">${MOVZU.map(([m,n])=>{const c=list.filter(v=>v.m===m).length;return`<a href="#/video/${m}" class="${m===id?'on':''}"${m===id?' aria-current="page"':''}>${n}${c?` <small>${c}</small>`:''}</a>`}).join('')}</div>${a.length?`<div id="vdp"></div><div class="list">${a.map((v,i)=>`<div class="row"><button class="vdb" data-v="${i}"><b aria-hidden="true">▶</b><span>${h(v.t)}</span></button>${v.n?`<a class="sm" href="#/ders/${v.n}">${v.n}-ci dərs</a>`:''}</div>`).join('')}</div>`:`<div class="box"><h3>${ad} üzrə video hələ yoxdur</h3><p>Video əlavə olunanda burada görünəcək. Hələlik ${ai?'AI bölməsini oxuya':'yazılı dərslərlə öyrənə'} bilərsiniz.</p><a class="btn p" href="${ai?'#/ai':'#/dersler/'+id}">${ai?'AI bölməsi':id==='layihe'?'Real layihələr':ad+' dərsləri'}</a></div>`}</div>`;
 if(!a.length)return;const go=p=>{$('#vdp',app).innerHTML=pleyer(a[k],p);$$('[data-v]',app).forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',i===k)})};
 $$('[data-v]',app).forEach(b=>b.onclick=()=>{k=+b.dataset.v;go(true);$('#vdp',app).scrollIntoView({block:'nearest'})});go()}
