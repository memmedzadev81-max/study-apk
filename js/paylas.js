// p.html: işəgötürənin gördüyü portfel. Giriş istəmir. Ünvan: p#<12 simvol>
import {portfelCagir} from './bulud.js';import {sayt,tarix} from './portfelsayt.js';import {h} from './ui.js';
const B=document.getElementById('b'),yaz=(b,t)=>{document.title='Portfel';B.innerHTML=`<div class="x"><h1>${b}</h1><p>${t}</p><a href="./">Study saytını aç</a></div>`};
async function ac(){const id=location.hash.slice(1);if(!/^[a-z0-9]{12}$/.test(id))return yaz('Link tam deyil','Linki göndərən adamdan yenidən istəyin.');
 try{const{v,at}=await portfelCagir('bax',{id}),f=document.createElement('iframe'),s=sayt(v,{son:`Yenilənib: ${tarix(at)}. <a href="${h(new URL('./',location.href).href)}" target="_blank" rel="noopener">Study</a> ilə hazırlanıb.`});
  // Mətni başqası yazıb: çərçivədə skript işləmir və saytın yaddaşına çatmır
  f.setAttribute('sandbox','allow-popups allow-popups-to-escape-sandbox');f.title='Portfel';f.srcdoc=s;B.replaceChildren(f);document.title=(v?.f?.name||'Portfel')+(v?.f?.role?' · '+v.f.role:'')}
 catch(e){e.http===404?yaz('Portfel tapılmadı','Sahibi linki bağlayıb və ya ünvan səhvdir.'):yaz('Səhifə açılmadı','İnterneti yoxlayıb səhifəni yeniləyin.')}}
addEventListener('hashchange',ac);ac();
