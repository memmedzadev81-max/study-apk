// Dərslərin geniş hissəsi: "Həll olunmuş nümunə" və "Niyə belədir". Mətnlər app/data/genis/<mövzu>.txt-də.
// @dərs · S vəziyyət · T cədvəl (ad: sütun|sütun;dəyər|dəyər) · A addım · H həmin addımın işarələri (qaydası sehne.js-də) · G DAX üçün bölgü (Cədvəl.Sütun) · K dil: kod (¶ yeni sətir) · R nəticə · N oxunuşu · Y niyə · V yoxlama kodu => gözlənən (ekranda görünmür)
// Yoxlama: node test/genis.mjs
const tb=s=>s.split(';').map(r=>r.split('|'));
export function oxuGenis(s){const G={};let g;for(const l of s.split(/\r?\n/)){if(l[0]==='@'){g=G[l.slice(1).trim()]={t:[],a:[],y:[]};continue}const m=l.match(/^([STAHGKRNYV])(?: (\w+))?: (.*)$/);if(!m||!g)continue;const[,k,x,v]=m,c=v.replace(/¶/g,'\n');
 if('SNG'.includes(k))g[k.toLowerCase()]=v;else if(k==='A')g.a.push(v);else if(k==='H')(g.h??=[])[g.a.length-1]=v;else if(k==='Y')g.y.push(v);else if(k==='K')g.k=[x,c];else if(k==='R'){g.r=tb(v);g.rt=c}else if(k==='V'){const i=c.lastIndexOf(' => ');g.v=[c.slice(0,i),c.slice(i+4)]}else{const i=v.indexOf(': ');g.t.push({name:v.slice(0,i),rows:tb(v.slice(i+2))})}}
 if(g)for(const x of Object.values(G))if(x.k?.[0]==='xl')x.r=[x.rt.split(';')];return G}
const C={};export const genis=async(sec,n)=>{try{C[sec]??=fetch(`data/genis/${sec}.txt`).then(r=>r.ok?r.text():'').then(oxuGenis);return(await C[sec])[n]}catch{delete C[sec]}};
