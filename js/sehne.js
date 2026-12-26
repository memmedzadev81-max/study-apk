// Canlı nümunə: hər addımda kodun hansı hissəsinin hansı sətirlərə toxunduğu görünür, nəticə hissə-hissə açılır.
// Data genis/*.txt-dəndir. Hər A addımından sonra H sətri onun işarələridir:
//   H: «GROUP BY region» satis:1,3=a satis:2,4=b R:1=a
//   «kod parçası» kodda işıqlanır (=a rəng, * hamısı). cədvəl:yer=rəng xanaları işarələyir. R nəticədir və orada göstərilən sətirlər həmin addımda açılır
//   Yerlər: * hamısı, 2 sətir, 2-4 sətirlər, B sütun, B2 xana, B2-C4 aralıq. Excel-də sətir nömrəsi ekrandakı kimidir (başlıq 1), qalanında 1 birinci data sətridir
//   Rənglər: a b c d qruplar, ok düz, no səhv, ds sönük, g yalnız açır. Rəngsiz yazılsa, seçim çərçivəsi çəkilir. Tək - işarəsiz addımdır
// Excel düsturunda istinadlar Excel-in özündəki kimi rənglənir və cədvəldə eyni rəngli çərçivə alır
import {$,$$,h,rich} from './ui.js';import {rengle,parcala} from './kod.js';
const AD='ABCDEFGHIJKLMNOP',RNG=['a','b','c','d'];
const num=v=>/^-?[\d\s]*\.?\d+$/.test(v)&&v!=='';
export function oxuH(s){const o={k:[],t:[]};for(const m of s.matchAll(/«([^»]+)»(?:=(\w+))?(\*)?|([^\s:«»]+):(\S+?)(?:=(\w+))?(?=\s|$)/g))m[1]!==undefined?o.k.push([m[1].replace(/¶/g,'\n'),m[2]||'',!!m[3]]):o.t.push([m[4],m[5],m[6]||'']);return o}
// Yer yazısı → [sətir1, sütun1, sətir2, sütun2] aralıqları. dr: 0-cı sətir başlıqdırsa 1, Excel-də 0
export function yerler(s,rows,cols,xl){const f=xl?1:0,son=rows-1+f,out=[];for(const p of s.split(',')){let m;
 if(p==='*')out.push([xl?0:1,0,rows-1,cols-1]);
 else if(m=p.match(/^(\d+)(?:-(\d+))?$/))out.push([+m[1]-f,0,+(m[2]||m[1])-f,cols-1]);
 else if(m=p.match(/^([A-Z])(?:-([A-Z]))?$/))out.push([1,AD.indexOf(m[1]),rows-1,AD.indexOf(m[2]||m[1])]);
 else if(m=p.match(/^([A-Z])(\d+)(?:-([A-Z])(\d+))?$/))out.push([+m[2]-f,AD.indexOf(m[1]),+(m[4]||m[2])-f,AD.indexOf(m[3]||m[1])]);
 else throw Error('yer yazısı: '+p);const x=out.at(-1);if(x[0]<0||x[1]<0||x[2]>son-f||x[3]>=cols||x[2]<x[0]||x[3]<x[1])throw Error('cədvəldən kənar: '+p)}return out}
const DIL={sql:'SQL',py:'Python',dax:'DAX',m:'Power Query',sh:'Terminal',txt:'',xl:'Düsturlar'};
const ced=(R,xl,ad,k)=>`<figure class="snt${xl?' xl':''}" data-t="${h(k||ad)}">${ad?`<figcaption>${h(ad)}</figcaption>`:''}<div class="sntw"><table>${xl?`<thead><tr><td></td>${R[0].map((_,j)=>`<th>${AD[j]}</th>`).join('')}</tr></thead>`:`<thead><tr data-r="0">${R[0].map((c,j)=>`<th${R.length>1&&R.slice(1).every(r=>num(r[j])||r[j]==='')?' class="n"':''}>${h(c)}</th>`).join('')}</tr></thead>`}<tbody>${R.slice(xl?0:1).map((r,i)=>`<tr data-r="${xl?i:i+1}">${xl?`<th>${i+1}</th>`:''}${r.map(v=>`<td${num(v)?' class="n"':v[0]==="'"?' class="tx"':''}>${v===''?xl?'':'<i class="nl">boş</i>':h(v.replace(/^'/,''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`;
export function sehneHtml(g,sinif=''){if(!g)return'';const d=g.k?.[0],xl=d==='xl',tbl=['sql','dax','m'].includes(d)&&g.r,st=g.a.length;
 const net=xl||!g.k||!g.r&&!g.rt?'':tbl?ced(g.r,false,'Nəticə','R'):`<figure class="snt snx" data-t="R"><figcaption>Nəticə</figcaption><div class="sntw">${g.rt.split('\n').map((l,i)=>`<div data-r="${i}">${h(l)||'&nbsp;'}</div>`).join('')}</div></figure>`;
 const kod=!g.k?'':xl?`<div class="snk xl"><p>Düsturlar</p>${g.k[1].split('\n').map((c,i)=>`<div class="fx" data-r="${i}"><i aria-hidden="true">fx</i><code>${rengle('xl',c)}</code><b>${h(g.r[0][i])}</b></div>`).join('')}</div>`:`<div class="snk ${d}">${DIL[d]?`<p>${DIL[d]}</p>`:''}<pre class="kod ${d}">${rengle(d,g.k[1])}</pre></div>`;
 return`<div class="sn${sinif?' '+sinif:''}${g.h?'':' hz'}"><div class="sni">${xl&&g.t.length?'':kod}${g.t.length||net?`<div class="snd">${g.t.map(t=>ced(t.rows,xl,t.name)).join('')}${net}</div>`:''}${xl&&g.t.length?kod:''}</div>
 <div class="sns"><ol>${g.a.map((a,i)=>`<li><button data-i="${i}"><b>${i+1}</b><span>${rich(a)}</span></button></li>`).join('')}<li class="son"><button data-i="${st}"><b><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.500 8.500l3.500 3.500 7.500-8" fill="none" stroke="currentColor" stroke-width="2.400"/></svg></b><span><strong>Nə alındı.</strong> ${rich(g.n)}</span></button></li></ol><div class="snc"><button class="btn" data-g="-1">Geri</button><span aria-hidden="true"></span><button class="btn p" data-g="1">Növbəti addım</button></div></div></div>`}
export function sehneQur(el,g,cb){if(!el||!g)return;const xl=g.k?.[0]==='xl',n=g.a.length,H=(g.h||[]).map(s=>oxuH(s||''));let i=0;const T=Object.fromEntries($$('.snt',el).map(f=>[f.dataset.t,f]));
 const ol=(f,x)=>f.classList.contains('snx')?[$$('[data-r]',f).length,1]:[(x==='R'?g.r:g.t.find(t=>t.name===x).rows).length,(x==='R'?g.r:g.t.find(t=>t.name===x).rows)[0].length];
 // Excel düsturundakı istinadlar: [cədvəl, aralıq, rəng]
 const ist=c=>{const o=[],R={};for(const[, ,k,s]of parcala('xl',c)){if(k!=='r')continue;R[s]??=RNG[Object.keys(R).length%4];const m=s.replace(/\$/g,'').match(/^(?:'?(.+?)'?!)?([A-Z]+\d+)(?::([A-Z]+\d+))?$/);o.push([m[1]||g.t[0]?.name,m[2]+(m[3]?'-'+m[3]:''),R[s]])}return[o,R]};
 const cerc=(f,L)=>{const w=$('.sntw',f),O=w.getBoundingClientRect(),F=$$('.frm',f);L.forEach(([a,b,c,e,cl],k)=>{const q=(r,j)=>{const tr=$(`tr[data-r="${r}"]`,f)||$(`[data-r="${r}"]`,f);return tr.tagName==='TR'?[...tr.children].filter(x=>x.tagName==='TD'||!f.classList.contains('xl'))[j]:tr};const p=q(a,b)?.getBoundingClientRect(),s=q(c,e)?.getBoundingClientRect();if(!p||!s)return;const m=F[k]||w.appendChild(document.createElement('i'));m.className='frm '+(cl||'');m.style.cssText=`left:${p.left-O.left+w.scrollLeft}px;top:${p.top-O.top+w.scrollTop}px;width:${s.right-p.left}px;height:${s.bottom-p.top}px`});F.slice(L.length).forEach(x=>x.remove())};
 const ciz=()=>{const s=H[i],son=i>=n||!g.h;el.classList.toggle('bt',i>=n);
  $$('.sns li',el).forEach((l,k)=>{l.className=(k===i?'on':k<i?'ok':'')+(k===n?' son':'');const b=$('button',l);k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
  $('.snc span',el).textContent=`${Math.min(i+1,n+1)} / ${n+1}`;$('[data-g="-1"]',el).disabled=!i;const nx=$('[data-g="1"]',el);nx.textContent=i>=n?'Yenidən bax':i===n-1?'Nəticəni göstər':'Növbəti addım';nx.classList.toggle('p',i<n);
  // kod
  if(g.k&&!xl){const p=$('.snk pre',el);p.innerHTML=rengle(g.k[0],g.k[1],s?s.k:[]);p.classList.toggle('fk',!!s?.k.length)}
  // hansı nəticə sətirləri artıq açılıb
  const ac=new Set(),cari=new Set();H.slice(0,i+1).forEach((x,k)=>x.t.filter(t=>t[0]==='R').forEach(t=>{const nr=xl?g.r[0].length:0,o=xl?[nr,1]:ol(T.R,'R');for(const[a,b,c,e]of yerler(t[1],o[0],o[1],xl||T.R?.classList.contains('snx')))for(let r=a;r<=c;r++)for(let j=b;j<=e;j++){ac.add(r*100+j);if(k===i)cari.add(r*100+j)}}));
  const L={};for(const k in T){L[k]=[];$$('td,th,[data-r]',T[k]).forEach(c=>c.classList.remove('a','b','c','d','ok','no','ds','gz'))}
  if(xl)$$('.fx',el).forEach(f=>{const r=+f.dataset.r,on=!son&&cari.has(r*100),c=g.k[1].split('\n')[r],[o,R]=on?ist(c):[[],{}];f.classList.toggle('on',on);f.classList.toggle('gz',!son&&!ac.has(r*100));$('code',f).innerHTML=rengle('xl',c,[],on?t=>t[2]==='r'?'q'+R[t[3]]:'':undefined);if(!son)for(const[t,y,cl]of o)if(L[t]){const rr=ol(T[t],t);try{for(const x of yerler(y,rr[0],rr[1],true))L[t].push([...x,cl])}catch{}}});
  if(T.R&&!son){const cx=T.R.classList.contains('snx');$$('[data-r]',T.R).forEach(r=>{const q=+r.dataset.r;if(cx)r.classList.toggle('gz',!ac.has(q*100));else if(q)[...r.children].forEach((c,j)=>c.classList.toggle('gz',!ac.has(q*100+j)))})}
  if(s&&!son)for(const[k,y,cl]of s.t){if(xl&&k==='R')continue;const f=T[k];if(!f)continue;const cx=f.classList.contains('snx'),[a0,b0]=ol(f,k);if(cl==='g')continue;for(const x of yerler(y,a0,b0,xl||cx)){if(!cl){L[k].push(x);continue}for(let r=x[0];r<=x[2];r++){const tr=$(`[data-r="${r}"]`,f);if(cx){tr.classList.add(cl);continue}[...tr.children].filter(q=>q.tagName==='TD'||!f.classList.contains('xl')).slice(x[1],x[3]+1).forEach(q=>q.classList.add(cl))}}}
  if(i>=n&&T.R&&!T.R.classList.contains('snx')){const[a,b]=ol(T.R,'R');if(a>1)L.R.push([1,0,a-1,b-1])}
  for(const k in T)cerc(T[k],L[k])};
 const get=j=>{const v=Math.max(0,Math.min(n,j));if(v===i)return;i=v;ciz();cb?.(i>=n)};
 el.addEventListener('click',e=>{const b=e.target.closest('[data-i],[data-g]');if(!b)return;b.dataset.g?get(b.dataset.g==='1'&&i>=n?0:i+ +b.dataset.g):get(+b.dataset.i)});
 el.addEventListener('keydown',e=>{if(!e.target.closest('.sns')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();get(i+1)}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();get(i-1)}else return;$('.sns li.on button',el)?.focus()});
 ciz();const ro=new ResizeObserver(()=>{if(el.isConnected&&el.offsetParent)ciz()});ro.observe(el);return{get,ro}}
