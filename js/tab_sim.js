// Tableau məşqinin mühərriki: sahələr, rəflər, filtrlər və hesablanan sahələr. Yalnız dərslərdəki imkanlar var. Ekran tab_ders.js-dədir
// Vəziyyət: c Columns, r Rows, l Detail (sahə nişanları {f, a}), k Color, f filtrlər {f, v:[qalan dəyərlər], x: kontekst}, h hesablanan sahələr {ad: düstur}, s azalan sıra
// Yoxlama: node test/tableau.mjs
export const OLCU=['Region','Category','Sub Category','Segment','State','Ship Mode'],GOS=['Sales','Profit','Quantity','Discount'];
export const AGQ=['SUM','AVG','MIN','MAX','COUNT','COUNTD'];
export const yeni=()=>({c:[],r:[],l:[],k:null,f:[],h:{},s:0});
// CSV sətirləri → sütunlar. Tableau alt xətti özü boşluğa çevirir: sub_category → Sub Category
export const sutunlar=R=>{const D={n:R.length-1};for(const f of[...OLCU,...GOS]){const j=R[0].indexOf(f.toLowerCase().replace(' ','_'));D[f]=R.slice(1).map(r=>GOS.includes(f)?+r[j]:r[j])}return D};
const X=(t)=>{throw Error(t)},BIR={ZN:v=>v??0,ABS:v=>v==null?null:Math.abs(v)};
// ---------- düsturun oxunması ----------
export function oxu(src){const T=[];const re=/\s+|\/\/[^\n]*|\[([^\]]*)\]|'([^']*)'|"([^"]*)"|(\d+\.?\d*|\.\d+)|([A-Za-z_]\w*)|(<=|>=|<>|!=|==|[-+*/()=<>{}:,])/gy;let m,p=0;
 while(p<src.length){re.lastIndex=p;m=re.exec(src);if(!m)X(src[p]==='['?'Kvadrat mötərizə bağlanmayıb: ]':/['"]/.test(src[p])?'Dırnaq bağlanmayıb.':`"${src[p]}" işarəsi burada tanınmır.`);p=re.lastIndex;if(m[1]!==undefined)T.push(['f',m[1].trim()]);else if(m[2]!==undefined||m[3]!==undefined)T.push(['s',m[2]??m[3]]);else if(m[4])T.push(['n',+m[4]]);else if(m[5])T.push(['w',m[5].toUpperCase(),m[5]]);else if(m[6])T.push(['o',m[6]])}
 if(!T.length)X('Düstur boşdur.');let i=0;const is=(k,v)=>T[i]?.[0]===k&&(v===undefined||T[i][1]===v),al=(k,v,t)=>is(k,v)?T[i++]:X(t||`"${v}" gözlənilir${T[i]?`, "${T[i][2]??T[i][1]}" yazılıb`:', düstur isə bitib'}.`);
 const ve=()=>{let a=yox();while(is('w','AND')||is('w','OR')){const o=T[i++][1];a={t:o,a,b:yox()}}return a},yox=()=>is('w','NOT')?(i++,{t:'NOT',a:yox()}):muq();
 const muq=()=>{const a=cem();if(T[i]?.[0]==='o'&&/^([<>]=?|<>|!=|==?)$/.test(T[i][1])){const o=T[i++][1];return{t:'cmp',o:{'==':'=','!=':'<>'}[o]||o,a,b:cem()}}return a};
 const cem=()=>{let a=vur();while(is('o','+')||is('o','-')){const o=T[i++][1];a={t:'op',o,a,b:vur()}}return a},vur=()=>{let a=tek();while(is('o','*')||is('o','/')){const o=T[i++][1];a={t:'op',o,a,b:tek()}}return a};
 const tek=()=>{const x=T[i];if(!x)X('Düstur yarımçıq qalıb.');if(is('o','-')){i++;return{t:'op',o:'-',a:{t:'n',v:0},b:tek()}}if(is('o','(')){i++;const a=ve();al('o',')');return a}if(x[0]==='n'||x[0]==='s'){i++;return{t:x[0],v:x[1]}}if(x[0]==='f'){i++;return{t:'f',f:x[1]}}
  if(is('o','{')){i++;const d=[];if(is('w','FIXED')){i++;while(is('f')){d.push(T[i++][1]);if(is('o',','))i++;else break}al('o',':','FIXED sahələrindən sonra iki nöqtə (:) yazılır.')}else if(is('w','INCLUDE')||is('w','EXCLUDE'))X(x[1]&&'Bu məşqdə yalnız FIXED işləyir. INCLUDE və EXCLUDE əsl Tableau-dadır.');const a=ve();al('o','}');return{t:'lod',d,a}}
  if(is('w','IF')){const q=[];let e=null;i++;for(;;){const s=ve();al('w','THEN');q.push([s,ve()]);if(is('w','ELSEIF')){i++;continue}break}if(is('w','ELSE')){i++;e=ve()}al('w','END','IF düsturu END ilə bitməlidir.');return{t:'if',q,e}}
  if(x[0]==='w'){i++;if(!is('o','('))X(`"${x[2]}" tanınmır. Sahə adı kvadrat mötərizədə yazılır: [${x[2]}]`);i++;const a=ve(),n=x[1];if(n==='ROUND'){let k=0;if(is('o',',')){i++;k=al('n',undefined,'ROUND-da vergüldən sonra onluq sayı yazılır.')[1]}al('o',')');return{t:'yv',k,a}}al('o',')');if(AGQ.includes(n))return{t:'ag',n,a};if(BIR[n])return{t:'bir',n,a};X(`${n} funksiyası bu məşqdə yoxdur.`)}
  X(`"${x[1]}" burada gözlənilmirdi.`)};
 const a=ve();if(T[i])X(`"${T[i][2]??T[i][1]}" artıqdır və ya əvvəlində işarə çatmır.`);return a}
// Düsturun növü: g aqreqatdır (bir qrupa bir ədəd), s mətndir, b şərtdir. Qarışıq yazılsa, Tableau-nun öz xətası çıxır
export function nov(a,h,yol=[]){const N=x=>nov(x,h,yol),sab=x=>x.t==='n'||x.t==='s'||x.t==='op'&&sab(x.a)&&sab(x.b),qat=(...L)=>{const V=L.filter(x=>x&&!sab(x)).map(N);if(V.some(v=>v.g)&&V.some(v=>!v.g))X('Cannot mix aggregate and non-aggregate: bir tərəf qrupun cəmidir, o biri tək sətrin dəyəri. Hər sahəni SUM(…) kimi aqreqata salın.');return V.some(v=>v.g)};
 switch(a.t){case'n':return{};case's':return{s:1};
  case'f':if(GOS.includes(a.f))return{};if(OLCU.includes(a.f))return{s:1};if(!(a.f in h))X(`[${a.f}] adlı sahə yoxdur.`);if(yol.includes(a.f))X(`[${a.f}] özünə istinad edir.`);return nov(oxu(h[a.f]),h,[...yol,a.f]);
  case'ag':{const v=N(a.a);if(v.g)X('Aqreqatın içində aqreqat olmaz: '+a.n+' artıq hesablanmış cəmin üstünə qoyulub.');if(v.s&&!/COUNT|MIN|MAX/.test(a.n))X(`${a.n} mətnə tətbiq olunmur.`);return{g:1,s:v.s&&/MIN|MAX/.test(a.n)}}
  case'lod':for(const d of a.d)if(!OLCU.includes(d))X(`FIXED-dən sonra dimension yazılır, [${d}] uyğun deyil.`);if(!N(a.a).g)X('FIXED-in içində aqreqat olmalıdır, məsələn SUM([Sales]).');return{s:N(a.a).s,q:1};
  case'if':{const g=qat(...a.q.flat(),a.e);for(const[s]of a.q)if(!N(s).b)X('IF-dən sonra şərt yazılır, məsələn SUM([Profit]) < 0.');const V=[...a.q.map(q=>N(q[1])),...(a.e?[N(a.e)]:[])];if(V.some(v=>!!v.s!==!!V[0].s))X('THEN və ELSE eyni növdə olmalıdır: ya hamısı mətn, ya hamısı ədəd.');return{g,s:V[0].s}}
  case'cmp':{const x=N(a.a),y=N(a.b);if(!!x.s!==!!y.s)X('Mətn ədədlə müqayisə olunmur.');return{g:qat(a.a,a.b),b:1}}case'AND':case'OR':return{g:qat(a.a,a.b),b:1};case'NOT':return{g:N(a.a).g,b:1};
  case'op':if(N(a.a).s||N(a.b).s)X('Mətnlə hesab əməliyyatı olmur.');return{g:qat(a.a,a.b)};default:if(N(a.a).s)X('Bu funksiya ədəd üçündür.');return{g:N(a.a).g}}}
// ---------- hesablama ----------
const AG={SUM:v=>v.reduce((s,x)=>s+x,0),AVG:v=>v.reduce((s,x)=>s+x,0)/v.length,MIN:v=>v.reduce((s,x)=>x<s?x:s),MAX:v=>v.reduce((s,x)=>x>s?x:s),COUNT:v=>v.length,COUNTD:v=>new Set(v).size};
const agq=(n,v)=>{v=v.filter(x=>x!=null);return v.length?AG[n](v):/COUNT/.test(n)?0:null};
// FIXED yalnız kontekst filtrindən keçən sətirləri görür, adi filtr ondan sonra işləyir
export function muherrik(D,s){const Q={},A={},hm=[...Array(D.n).keys()],sz=(I,F)=>F.reduce((I,f)=>I.filter(i=>f.v.includes(D[f.f][i])),I),K=sz(hm,s.f.filter(f=>f.x)),I0=sz(K,s.f.filter(f=>!f.x));
 const ast=f=>A[f]??=oxu(s.h[f]),aci=a=>a.t==='f'&&a.f in s.h?aci(ast(a.f)):a;
 const fix=a=>{const k=JSON.stringify(a);if(Q[k])return Q[k];const G=new Map();for(const i of K){const x=a.d.map(d=>D[d][i]).join('\u0001');G.has(x)?G.get(x).push(i):G.set(x,[i])}for(const[x,I]of G)G.set(x,ev(a.a,I));return Q[k]=G},acar=(a,i)=>a.d.map(d=>D[d][i]).join('\u0001');
 // I ədəddirsə, tək sətir hesablanır, massivdirsə, qrup
 const ev=(a,I)=>{const E=x=>ev(x,I);switch(a.t){case'n':case's':return a.v;case'f':return a.f in s.h?ev(ast(a.f),I):D[a.f][I];case'lod':return fix(a).get(acar(a,I));
  case'ag':{const x=aci(a.a);if(x.t==='lod'){const G=fix(x);return agq(a.n,[...new Set(I.map(i=>acar(x,i)))].map(k=>G.get(k)))}return agq(a.n,I.map(i=>ev(a.a,i)))}
  case'if':for(const[c,v]of a.q)if(E(c))return E(v);return a.e?E(a.e):null;case'AND':return E(a.a)&&E(a.b);case'OR':return E(a.a)||E(a.b);case'NOT':return!E(a.a);
  case'cmp':{const x=E(a.a),y=E(a.b);if(x==null||y==null)return false;return{'=':x===y,'<>':x!==y,'<':x<y,'>':x>y,'<=':x<=y,'>=':x>=y}[a.o]}
  case'op':{const x=E(a.a),y=E(a.b);if(x==null||y==null)return null;return a.o==='+'?x+y:a.o==='-'?x-y:a.o==='*'?x*y:y===0?null:x/y}case'yv':{const x=E(a.a);return x==null?null:Math.round(x*10**a.k)/10**a.k}case'bir':return BIR[a.n](E(a.a))}};
 return{I0,ev,D}}
// Sahənin növü: d dimension, m measure, g özü aqreqat olan hesablanan sahə (rəfdə AGG yazılır)
export const sahe=(s,f)=>{if(OLCU.includes(f))return{d:1};if(GOS.includes(f))return{m:1};const v=nov(oxu(s.h[f]),s.h,[f]);if(v.b)X('Şərt tək qalıb. IF … THEN … ELSE … END ilə nəticə yazın.');return v.g?{m:1,g:1,s:v.s}:v.s?{d:1}:{m:1}};
export const nisan=(s,f)=>{const v=sahe(s,f);return v.d?{f}:{f,a:v.g?'AGG':'SUM'}};
export const yaz=p=>p.a?`${p.a}(${p.f})`:p.f;
const qur=p=>p.a==='AGG'?{t:'f',f:p.f}:{t:'ag',n:p.a,a:{t:'f',f:p.f}};
// Ekranın datası: d ölçülər, m göstəricilər, g qruplar {k: ölçü dəyərləri, v: göstəricilər, c: rəng dəyəri}
export function gorunus(D,s){for(const p of[...s.c,...s.r,...s.l,s.k].filter(Boolean))sahe(s,p.f);const M=muherrik(D,s),P=[...s.r,...s.c],dm=[...P,...s.l].filter(p=>!p.a),ms=P.filter(p=>p.a),kd=s.k&&!s.k.a?[s.k]:[],hd=[...dm,...kd.filter(k=>!dm.some(d=>d.f===k.f))],dv=(p,i)=>p.f in s.h?M.ev(oxu(s.h[p.f]),i):D[p.f][i];
 const G=new Map();for(const i of M.I0){const k=hd.map(p=>dv(p,i)),x=k.join('\u0001');let g=G.get(x);if(!g)G.set(x,g={k,I:[]});g.I.push(i)}if(!hd.length&&!G.size)G.set('',{k:[],I:[]});
 const mA=ms.map(qur),kA=s.k?.a&&qur(s.k),g=[...G.values()].map(({k,I})=>({k:k.slice(0,dm.length),v:mA.map(a=>M.ev(a,I)),c:kd.length?k[hd.findIndex(p=>p.f===kd[0].f)]:kA?M.ev(kA,I):null}));
 return{d:dm.map(p=>p.f),m:ms,g,say:M.I0.length}}
// ---------- addımların yoxlanması ----------
const S=(L,...f)=>L.length===f.length&&f.every((x,i)=>L[i].f===x),P=(L,f,a)=>L.some(p=>p.f===f&&p.a===a),tm=s=>!s.f.length;
// Rəfdəki nişan verilən düsturla eyni rəqəmləri verirmi (ad və yazılış fərqli ola bilər)
export const eyni=(D,s,p,src,by)=>{if(!p?.a)return false;try{const t={...yeni(),h:{...s.h,'\u0002':src}},M=muherrik(D,t),G={};M.I0.forEach(i=>(G[D[by][i]]??=[]).push(i));return Object.values(G).every(I=>{const x=M.ev(qur(p),I),y=M.ev({t:'f',f:'\u0002'},I);return typeof x==='number'&&typeof y==='number'?Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y)):x===y})}catch{return false}};
const MJ='SUM([Profit])/SUM([Sales])',PAY='SUM([Sales])/SUM({FIXED : SUM([Sales])})';
export const TAB={
89:{p:[
 {t:'**Sales** sahəsini **Columns** rəfinə qoyun. Tableau özü `SUM` tətbiq edir və bir zolaq çəkir.',i:'Soldakı siyahıda Sales-ə basın, sonra Columns seçin. Kompüterdə sürüyüb də apara bilərsiniz.',ok:s=>P(s.c,'Sales','SUM'),et:s=>{s.c=[nisan(s,'Sales')]}},
 {t:'**Region** sahəsini **Rows** rəfinə qoyun. Bir zolaq dörd zolağa bölünür.',i:'Region-a basın, Rows seçin.',ok:s=>P(s.c,'Sales','SUM')&&S(s.r,'Region'),et:s=>{s.r=[nisan(s,'Region')]}},
 {t:'Zolaqları **azalan sıra** ilə düzün. Birinci kimdir?',i:'Qrafikin üstündəki "Azalan sıra" düyməsinə basın.',ok:s=>P(s.c,'Sales','SUM')&&S(s.r,'Region')&&!!s.s,et:s=>{s.s=1}}]},
90:{p:[
 {t:'Kateqoriya üzrə mənfəəti göstərin: **Category** `Rows`-a, **Profit** `Columns`-a.',i:'Category-ni Rows-a, Profit-i Columns-a qoyun. Rəflərdə başqa heç nə qalmasın.',ok:s=>S(s.r,'Category')&&S(s.c,'Profit')&&s.c[0].a==='SUM',et:s=>{s.r=[nisan(s,'Category')];s.c=[nisan(s,'Profit')]}},
 {t:'Aqreqasiyanı dəyişin: `SUM(Profit)` əvəzinə `AVG(Profit)`. İndi bir satış sətrinin orta mənfəəti görünür.',i:'Rəfdəki yaşıl SUM(Profit) nişanına basın, siyahıdan AVG seçin.',ok:s=>S(s.r,'Category')&&S(s.c,'Profit')&&s.c[0].a==='AVG',et:s=>{s.c[0].a='AVG'}},
 {t:'`SUM`-a qaytarın və **Sub Category**-ni `Rows`-da Category-nin sağına qoyun. 3 zolaq 17 olur: dimension detal səviyyəsini dəyişir.',i:'AVG(Profit) nişanına basıb SUM seçin. Sonra Sub Category-ni Rows-a qoyun.',ok:s=>S(s.r,'Category','Sub Category')&&S(s.c,'Profit')&&s.c[0].a==='SUM',et:s=>{s.c[0].a='SUM';s.r.push(nisan(s,'Sub Category'))}},
 {t:'**Profit**-i `Color`-a da qoyun. Zərər edənlər başqa rəngdə görünür.',i:'Profit-ə yenidən basın, bu dəfə Color seçin.',ok:s=>S(s.r,'Category','Sub Category')&&P(s.c,'Profit','SUM')&&s.k?.f==='Profit'&&s.k.a==='SUM',et:s=>{s.k=nisan(s,'Profit')}}]},
91:{p:[
 {t:'Mənfəət marjası üçün hesablanan sahə yaradın: cəmi mənfəət bölünsün cəmi satışa. Onu `Columns`-a, **Category**-ni `Rows`-a qoyun.',i:'"Hesablanan sahə" düyməsi, ad: Marja, düstur: SUM([Profit]) / SUM([Sales]). Sonra Marja-nı Columns-a, Category-ni Rows-a qoyun.',ok:(s,D)=>S(s.r,'Category')&&s.c.some(p=>eyni(D,s,p,MJ,'Category')),et:s=>{s.h.Marja='SUM([Profit]) / SUM([Sales])';s.r=[nisan(s,'Category')];s.c=[nisan(s,'Marja')]}},
 {t:'İndi tipik səhvi özünüz görün. `[Profit] / [Sales]` düsturu ilə ikinci sahə yaradın, `Columns`-da birincinin yanına qoyun və aqreqasiyasını `AVG` edin.',i:'Yeni sahə: [Profit] / [Sales]. Rəfdə SUM(…) kimi düşəcək, üstünə basıb AVG seçin. Marja da rəfdə qalmalıdır.',ok:(s,D)=>S(s.r,'Category')&&s.c.some(p=>eyni(D,s,p,MJ,'Category'))&&s.c.some(p=>p.a==='AVG'&&eyni(D,s,p,'AVG([Profit]/[Sales])','Category')),et:s=>{s.h['Sətir marjası']='[Profit] / [Sales]';s.c.push({f:'Sətir marjası',a:'AVG'})}},
 {t:'`Rows`-da **Sub Category** olsun. `IF` ilə "Zərər" və ya "Qazanc" yazan sahə yaradın və onu `Color`-a qoyun.',i:"Rows-dan Category-ni silin, Sub Category qoyun. Yeni sahə: IF SUM([Profit]) < 0 THEN 'Zərər' ELSE 'Qazanc' END. Onu Color-a qoyun.",ok:(s,D)=>S(s.r,'Sub Category')&&s.c.length>0&&s.k?.a==='AGG'&&['Zərər','Qazanc'].every(x=>gorunus(D,s).g.some(g=>g.c===x))&&eyni(D,s,s.k,"IF SUM([Profit]) < 0 THEN 'Zərər' ELSE 'Qazanc' END",'Sub Category'),et:s=>{s.h['Nəticə']="IF SUM([Profit]) < 0 THEN 'Zərər' ELSE 'Qazanc' END";s.r=[nisan(s,'Sub Category')];s.k=nisan(s,'Nəticə')}}]},
92:{p:[
 {t:'Regionda **bir ştat orta hesabla nə qədər satır?** `{FIXED [State] : SUM([Sales])}` sahəsini yaradın, `Columns`-a `AVG` ilə, **Region**-u `Rows`-a qoyun.',i:'Sahənin adı: Ştat satışı. Rəfdə SUM kimi düşür, üstünə basıb AVG seçin.',ok:(s,D)=>S(s.r,'Region')&&tm(s)&&s.c.some(p=>p.a==='AVG'&&eyni(D,s,p,'AVG({FIXED [State] : SUM([Sales])})','Region')),et:s=>{s.h['Ştat satışı']='{FIXED [State] : SUM([Sales])}';s.r=[nisan(s,'Region')];s.c=[{f:'Ştat satışı',a:'AVG'}]}},
 {t:'İndi regionun **ümumi satışdakı payı**. Düstur: `SUM([Sales]) / SUM({FIXED : SUM([Sales])})`. Onu da `Columns`-a qoyun.',i:'Sahənin adı: Pay. FIXED-dən sonra sahə yazılmır, dərhal iki nöqtə gəlir: bütün data deməkdir.',ok:(s,D)=>S(s.r,'Region')&&tm(s)&&s.c.some(p=>eyni(D,s,p,PAY,'Region')),et:s=>{s.h.Pay='SUM([Sales]) / SUM({FIXED : SUM([Sales])})';s.c=[nisan(s,'Pay')]}},
 {t:'**Region**-u `Filters`-ə qoyun və yalnız `West` saxlayın. Pay dəyişmədi: 0,316, yəni 31,6%. `FIXED` adi filtrdən əvvəl hesablanıb.',i:'Region-a basın, Filters seçin, açılan siyahıda yalnız West işarəli qalsın.',ok:(s,D)=>s.c.some(p=>eyni(D,s,p,PAY,'Region'))&&s.f.length===1&&s.f[0].f==='Region'&&String(s.f[0].v)==='West',et:s=>{s.f=[{f:'Region',v:['West']}]}},
 {t:'Həmin filtri **kontekst filtri** edin. İndi pay 1-dir, yəni 100%: `FIXED` də yalnız West-i görür.',i:'Filters-dəki Region nişanına basın, "Kontekst filtri" qutusunu işarələyin.',ok:(s,D)=>s.c.some(p=>eyni(D,s,p,PAY,'Region'))&&s.f.length===1&&s.f[0].f==='Region'&&String(s.f[0].v)==='West'&&!!s.f[0].x,et:s=>{s.f[0].x=1}}]},
93:{p:[
 {t:'**Harada itiririk?** `Rows`: Sub Category, `Columns`: Profit, `Color`: Profit, azalan sıra. Ən aşağıdakı zolaq hansıdır?',i:'Üç sahəni yerinə qoyun və "Azalan sıra" düyməsinə basın.',ok:s=>S(s.r,'Sub Category')&&S(s.c,'Profit')&&s.c[0].a==='SUM'&&s.k?.f==='Profit'&&!!s.s,et:s=>{s.r=[nisan(s,'Sub Category')];s.c=[nisan(s,'Profit')];s.k=nisan(s,'Profit');s.s=1}},
 {t:'**Tables harada zərər edir?** Filtrdə yalnız `Tables` qalsın, `Rows`-da isə Region olsun.',i:'Sub Category-ni Filters-ə qoyun, yalnız Tables saxlayın. Rows-dakı Sub Category-ni silib Region qoyun.',ok:s=>S(s.r,'Region')&&S(s.c,'Profit')&&s.c[0].a==='SUM'&&s.f.length===1&&s.f[0].f==='Sub Category'&&String(s.f[0].v)==='Tables',et:s=>{s.f=[{f:'Sub Category',v:['Tables']}];s.r=[nisan(s,'Region')]}},
 {t:'**Satış çoxdursa, mənfəət də çoxdurmu?** Filtri silin. `Columns`: Sales, `Rows`: Profit, `Detail`: State. Hər nöqtə bir ştatdır.',i:'Bütün rəfləri boşaldın. Sales Columns-a, Profit Rows-a, State Detail-ə. Color-da Profit qala bilər.',ok:s=>tm(s)&&S(s.c,'Sales')&&S(s.r,'Profit')&&s.c[0].a==='SUM'&&s.r[0].a==='SUM'&&S(s.l,'State'),et:s=>{s.f=[];s.c=[nisan(s,'Sales')];s.r=[nisan(s,'Profit')];s.l=[nisan(s,'State')];s.s=0}}]}
};
