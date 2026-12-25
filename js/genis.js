// Dərslərin geniş hissəsi: "Həll olunmuş nümunə" və "Niyə belədir". Mətnlər app/data/genis/<mövzu>.txt-də.
// @dərs · S vəziyyət · T cədvəl (ad: sütun|sütun;dəyər|dəyər) · A addım · G DAX üçün bölgü (Cədvəl.Sütun) · K dil: kod (¶ yeni sətir) · R nəticə · N oxunuşu · Y niyə · V yoxlama kodu => gözlənən (ekranda görünmür)
// Yoxlama: node test/genis.mjs
import {h,rich} from './ui.js';
const tb=s=>s.split(';').map(r=>r.split('|'));
export function oxuGenis(s){const G={};let g;for(const l of s.split(/\r?\n/)){if(l[0]==='@'){g=G[l.slice(1).trim()]={t:[],a:[],y:[]};continue}const m=l.match(/^([STAGKRNYV])(?: (\w+))?: (.*)$/);if(!m||!g)continue;const[,k,x,v]=m,c=v.replace(/¶/g,'\n');
 if('SNG'.includes(k))g[k.toLowerCase()]=v;else if(k==='A')g.a.push(v);else if(k==='Y')g.y.push(v);else if(k==='K')g.k=[x,c];else if(k==='R'){g.r=tb(v);g.rt=c}else if(k==='V'){const i=c.lastIndexOf(' => ');g.v=[c.slice(0,i),c.slice(i+4)]}else{const i=v.indexOf(': ');g.t.push({name:v.slice(0,i),rows:tb(v.slice(i+2))})}}
 if(g)for(const x of Object.values(G))if(x.k?.[0]==='xl')x.r=[x.rt.split(';')];return G}
const C={};export const genis=async(sec,n)=>{try{C[sec]??=fetch(`data/genis/${sec}.txt`).then(r=>r.ok?r.text():'').then(oxuGenis);return(await C[sec])[n]}catch{delete C[sec]}};
const AD='ABCDEFGH',DIL={sql:'SQL',py:'Python',xl:'Excel',dax:'DAX',m:'Power Query',sh:'Terminal',txt:''};
const tbl=(R,xl,cap)=>`<div class="tw"><table class="d">${cap?`<caption>${h(cap)}</caption>`:''}<thead>${xl?`<tr><th></th>${R[0].map((_,j)=>`<th>${AD[j]}</th>`).join('')}</tr>`:`<tr>${R[0].map(c=>`<th>${h(c)}</th>`).join('')}</tr>`}</thead><tbody>${R.slice(xl?0:1).map((r,i)=>`<tr>${xl?`<th>${i+1}</th>`:''}${r.map(v=>`<td${/^-?[\d.]+$/.test(v)?' class="n"':''}>${v===''&&!xl?'<span class="mut">boş</span>':h(v.replace(/^'/,'‘'))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export function genisHtml(g){if(!g)return'';const xl=g.k?.[0]==='xl';
 const son=!g.k||!g.r?'':xl?`<div class="tw"><table class="d"><thead><tr><th>Düstur</th><th>Nəticə</th></tr></thead><tbody>${g.k[1].split('\n').map((c,i)=>`<tr><td><code>${h(c)}</code></td><td>${h(g.r[0][i])}</td></tr>`).join('')}</tbody></table></div>`:`<pre>${h(g.k[1])}</pre>${['sql','dax','m'].includes(g.k[0])?tbl(g.r):`<p class="mut sm">Nəticə</p><pre>${h(g.rt)}</pre>`}`;
 return`<h2 id="hn">Həll olunmuş nümunə</h2><div class="gn"><p>${rich(g.s)}</p>${g.t.length?`<div class="gt">${g.t.map(t=>tbl(t.rows,xl,t.name)).join('')}</div>`:''}<ol>${g.a.map(a=>`<li>${rich(a)}</li>`).join('')}</ol>${g.k?`<p class="mut sm">${DIL[g.k[0]]??''}</p>`:''}${son||(g.k?`<pre>${h(g.k[1])}</pre>`:'')}<p><strong>Nə alındı:</strong> ${rich(g.n)}</p></div><h2>Niyə belədir</h2><div class="iz">${g.y.map(p=>`<p>${rich(p)}</p>`).join('')}</div>`}
