// Kiçik Excel düstur mühərriki. Vərəqlər: {ad: [[xana,...],...]}
(function(g){
const ERR=c=>({err:c}); const isErr=v=>v&&typeof v==='object'&&v.err;
class XErr extends Error{constructor(c){super(c);this.code=c}}
const fail=c=>{throw new XErr(c)};
const colN=s=>[...s].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1;
const colS=n=>{let s='';n++;while(n){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26)}return s};
function tokenize(f){
  const re=/\s*(?:("(?:[^"]|"")*")|((?:(?:'[^']+'|[A-Za-z_\u00C0-\u02AF][\w.\u00C0-\u02AF]*)!)?(?:\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}|\$?\d+:\$?\d+))(?![A-Za-z0-9_(!])|((?:(?:'[^']+'|[A-Za-z_\u00C0-\u02AF][\w.\u00C0-\u02AF]*)!)?\$?[A-Za-z]{1,2}\$?\d+#?)(?![A-Za-z0-9_(])|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)(?=\s*\()|(TRUE|FALSE)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*\/^&=<>(),;:%{}\\]))/iy;
  const t=[];let i=0,depth=0;f=f.trim();
  while(i<f.length){re.lastIndex=i;const m=re.exec(f);if(!m)fail('#NAME?');i=re.lastIndex;
    if(m[1]!=null)t.push({k:'str',v:m[1].slice(1,-1).replace(/""/g,'"')});
    else if(m[2])t.push({k:'cref',v:m[2]});else if(m[3])t.push(m[3].endsWith('#')?{k:'sref',v:m[3].slice(0,-1)}:{k:'ref',v:m[3]});else if(m[4])t.push({k:'num',v:+m[4]});
    else if(m[5])t.push({k:'fn',v:m[5].toUpperCase().replace('_XLFN.','')});
    else if(m[6])t.push({k:'bool',v:m[6].toUpperCase()==='TRUE'});else if(m[7])t.push({k:'name',v:m[7]});else{if(m[8]==='{')depth++;else if(m[8]==='}')depth--;t.push({k:'op',v:m[8]===';'&&depth===0?',':m[8]==='\\'?',':m[8]})}}
  return t;
}
function parse(tokens){
  let p=0;const peek=v=>tokens[p]&&tokens[p].k==='op'&&tokens[p].v===v;
  const eat=v=>{if(!peek(v))fail('#SYNTAX!');p++};
  const bin=(next,ops)=>()=>{let a=next();while(tokens[p]&&tokens[p].k==='op'&&ops.includes(tokens[p].v)){const o=tokens[p++].v;a={o,a,b:next()}}return a};
  const range=bin(()=>primary(),[':']);
  const unary=()=>{if(peek('-')){p++;return{neg:unary()}}if(peek('+')){p++;return unary()}let a=range();while(peek('%')){p++;a={o:'/',a,b:{lit:100}}}return a};
  const pow=bin(unary,['^']),mul=bin(pow,['*','/']),add=bin(mul,['+','-']),cat=bin(add,['&']),cmp=bin(cat,['=','<>','<','>','<=','>=']);
  function primary(){const t=tokens[p++];if(!t)fail('#SYNTAX!');
    if(t.k==='num'||t.k==='str'||t.k==='bool')return{lit:t.v};
    if(t.k==='ref')return{ref:t.v};if(t.k==='sref')return{sref:t.v};if(t.k==='cref')return{cref:t.v};
    if(t.k==='name')return{nm:t.v};
    if(t.k==='fn'){eat('(');const args=[];if(!peek(')'))for(;;){args.push(peek(',')||peek(')')?{lit:null}:cmp());if(peek(',')){p++;continue}break}eat(')');return{fn:t.v,args}}
    if(t.v==='('){const e=cmp();eat(')');return e}
    if(t.v==='{'){const rows=[[]];for(;;){rows[rows.length-1].push(cmp());if(peek(',')){p++;continue}if(peek(';')){p++;rows.push([]);continue}break}eat('}');return{arr:rows}}
    fail('#SYNTAX!');}
  const e=cmp();if(p<tokens.length)fail('#SYNTAX!');return e;
}
function create(sheets,current,names){const NAMES=names||{};const LETS={};
  const cache=new Map();const stack=new Set();
  const findSheet=n=>Object.keys(sheets).find(s=>s.toLowerCase()===n.toLowerCase())||fail('#REF!');
  function mkref(s,cur){const m=/^(?:'?([^'!]+)'?!)?\$?([A-Za-z]+)\$?(\d+)$/.exec(s);const sh=m[1]?findSheet(m[1]):cur;const r=+m[3]-1,c=colN(m[2].toUpperCase());return{isRef:true,sh,r1:r,c1:c,r2:r,c2:c,q:!!m[1]}}
  // tam sütun (B:B) və ya sətir (2:2): vərəqdəki dolu hissə qədər
  function mkcref(s,cur){const m=/^(?:'?([^'!]+)'?!)?(?:\$?([A-Za-z]+):\$?([A-Za-z]+)|\$?(\d+):\$?(\d+))$/.exec(s);const sh=m[1]?findSheet(m[1]):cur;const d=sheets[sh]||[];
    if(m[2]){const a=colN(m[2].toUpperCase()),b=colN(m[3].toUpperCase());return{isRef:true,sh,r1:0,r2:Math.max(0,d.length-1),c1:Math.min(a,b),c2:Math.max(a,b),q:!!m[1]}}
    const a=+m[4]-1,b=+m[5]-1,w=d.reduce((x,r)=>Math.max(x,r?r.length:0),1);return{isRef:true,sh,r1:Math.min(a,b),r2:Math.max(a,b),c1:0,c2:w-1,q:!!m[1]}}
  let pos=null;// hesablanan xana: arqumentsiz ROW() və COLUMN() üçün
  const EACH=new Set('MONTH YEAR DAY WEEKDAY LEFT RIGHT MID LEN TRIM UPPER LOWER ROUND ABS INT TEXT VALUE'.split(' '));// aralıq verilsə, hər xanaya ayrıca tətbiq olunur
  const KRIT=(f,i)=>f==='SUMIF'||f==='AVERAGEIF'?i===1:f==='COUNTIF'||f==='COUNTIFS'?i%2===1:/^(SUM|AVERAGE|MAX|MIN)IFS$/.test(f)&&i>1&&i%2===0;// şərt siyahıdırsa (UNIQUE nəticəsi, E2:E5), hər dəyər üçün ayrıca hesablanır
  function cell(sh,r,c){const raw=((sheets[sh]||[])[r]||[])[c];if(typeof raw!=='string'||raw[0]!=='='){if(raw!==undefined&&raw!==''&&raw!==null)return raw;const m=spillMap(sh),k=m&&m.cov.get(r+','+c);if(k){const a=cell(sh,k.r0,k.c0);if(Array.isArray(a)){const v=(a[k.i]||[])[k.j];return v===undefined||v===''?null:v}}return null}
    const k=sh+'!'+r+','+c;if(cache.has(k))return cache.get(k);if(stack.has(k))return ERR('#CIRC!');stack.add(k);const pp=pos;pos=[r,c];const v=run(raw,sh);pos=pp;stack.delete(k);cache.set(k,v);return v}
  // ---- Dinamik massivlərin yayılması (spill) ----
  const SPILL={};
  function spillMap(sh){let m=SPILL[sh];if(m)return m.ready?m:null;m=SPILL[sh]={ready:false,cov:new Map(),blk:new Set()};const rows=sheets[sh]||[];
    for(let r=0;r<rows.length;r++){const row=rows[r]||[];for(let c=0;c<row.length;c++){const x=row[c];if(typeof x!=='string'||x[0]!=='=')continue;const v=cell(sh,r,c);if(!Array.isArray(v)||(v.length<2&&(v[0]||[]).length<2))continue;
      let ok=true;const pos=[];for(let i=0;i<v.length&&ok;i++)for(let j=0;j<v[i].length;j++){if(!i&&!j)continue;const q=((rows[r+i]||[])[c+j]);if((q!==undefined&&q!==''&&q!==null)||m.cov.has((r+i)+','+(c+j))){ok=false;break}pos.push([r+i,c+j,i,j])}
      if(ok)pos.forEach(([y,x2,i,j])=>m.cov.set(y+','+x2,{r0:r,c0:c,i,j}));else m.blk.add(r+','+c)}}
    m.ready=true;cache.clear();return m}
  // ekranda göstəriləcək dəyər: massivin öz xanasına düşən hissəsi, yolu bağlıdırsa #SPILL!
  function disp(sh,r,c){const v=cell(sh,r,c);if(!Array.isArray(v))return v;if(v.length<2&&(v[0]||[]).length<2)return(v[0]||[])[0]??null;const m=spillMap(sh);if(m&&m.blk.has(r+','+c))return ERR('#SPILL!');const t=(v[0]||[])[0];return t===undefined||t===''?null:t}
  const grid=ref=>{const out=[];for(let r=ref.r1;r<=ref.r2;r++){const row=[];for(let c=ref.c1;c<=ref.c2;c++){let v=cell(ref.sh,r,c);if(Array.isArray(v)){const m=(v.length>1||(v[0]||[]).length>1)&&spillMap(ref.sh);v=m&&m.blk.has(r+','+c)?ERR('#SPILL!'):((v[0]||[])[0]??null)}row.push(v)}out.push(row)}return out};
  const val=x=>{if(x&&x.isRef){x=grid(x)}if(Array.isArray(x)&&x.length===1&&x[0].length===1)x=x[0][0];if(isErr(x))fail(x.err);return x};
  const arr=x=>{const v=val(x);return Array.isArray(v)?v:[[v]]};
  const flat=x=>arr(x).flat().map(v=>{if(isErr(v))fail(v.err);return v});
  const num=x=>{const v=val(x);if(v==null)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return+v;if(Array.isArray(v))fail('#VALUE!');const n=Number(v);if(v.trim()==='')fail('#VALUE!');if(isNaN(n)){const d=txtNum(v);if(d==null)fail('#VALUE!');return d}return n};
  function txtNum(t){t=t.trim();let m;const ok=(y,mo,d)=>mo>=1&&mo<=12&&d>=1&&d<=31?serial(y,mo,d):null;
    if(m=/^(-?\d+(?:[.,]\d+)?)\s*%$/.exec(t))return +m[1].replace(',','.')/100;
    if(/^-?\d+,\d+$/.test(t))return +t.replace(',','.');
    if(m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))return ok(+m[1],+m[2],+m[3]);
    if(m=/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(t))return ok(+m[3],+m[2],+m[1]);
    if(m=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(t))return(+m[1]*3600+ +m[2]*60+ +(m[3]||0))/86400;
    return null}
  const str=x=>{const v=val(x);return v==null?'':typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v)};
  const bool=x=>{const v=val(x);if(typeof v==='string')fail('#VALUE!');return!!v};
  function lift(a,b,f){a=val(a);b=val(b);if(!Array.isArray(a)&&!Array.isArray(b))return f(a,b);
    const A=Array.isArray(a)?a:[[a]],B=Array.isArray(b)?b:[[b]];const R=Math.max(A.length,B.length),C=Math.max(A[0].length,B[0].length);
    return Array.from({length:R},(_,r)=>Array.from({length:C},(_,c)=>f(A[A.length===1?0:r]?.[A[0].length===1?0:c],B[B.length===1?0:r]?.[B[0].length===1?0:c])))}
  function compare(a,b){if(a==null)a=typeof b==='string'?'':0;if(b==null)b=typeof a==='string'?'':0;const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
    if(rank(a)!==rank(b))return rank(a)-rank(b);if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
  const OPS={'+':(a,b)=>num(a)+num(b),'-':(a,b)=>num(a)-num(b),'*':(a,b)=>num(a)*num(b),'/':(a,b)=>{const d=num(b);return d===0?ERR('#DIV/0!'):num(a)/d},'^':(a,b)=>num(a)**num(b),'&':(a,b)=>str(a)+str(b),
    '=':(a,b)=>compare(a,b)===0,'<>':(a,b)=>compare(a,b)!==0,'<':(a,b)=>compare(a,b)<0,'>':(a,b)=>compare(a,b)>0,'<=':(a,b)=>compare(a,b)<=0,'>=':(a,b)=>compare(a,b)>=0};
  function wild(x){return new RegExp('^'+x.replace(/~([*?~])|([*?])|([.+^${}()|[\]\\\/-])/g,(m,esc,w,sp)=>esc?'\\'+esc:w?(w==='*'?'[\\s\\S]*':'[\\s\\S]'):'\\'+sp)+'$','i')}
  function crit(c){const v=val(c);let op='=',x=v;if(typeof v==='string'){const m=/^(<=|>=|<>|=|<|>)?(.*)$/s.exec(v);op=m[1]||'=';x=m[2];if(x.trim()!==''&&!isNaN(+x))x=+x}
    // Excel şablonları: * istənilən sayda simvol, ? bir simvol, ~ işarəni adi simvol edir
    if(typeof x==='string'&&(op==='='||op==='<>')&&/[*?~]/.test(x)){
      const re=wild(x);
      return cv=>{const ok=typeof cv==='string'&&re.test(cv);return op==='='?ok:!ok}}
    return cv=>{if(typeof x==='number'&&typeof cv!=='number')return op==='<>';if(typeof x==='string'&&typeof cv==='number')return op==='<>';return OPS[op](cv,x)}}
  function ifs(pairs){let keep=null;for(let i=0;i<pairs.length;i+=2){const r=flat(pairs[i]),t=crit(pairs[i+1]);const k=r.map(t);keep=keep?keep.map((v,j)=>v&&k[j]):k}return keep}
  const nums=args=>args.flatMap(a=>{if(a&&(a.isRef||Array.isArray(a)))return flat(a).filter(v=>typeof v==='number');return[num(a)]});
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:fail('#DIV/0!');
  const sum=a=>a.reduce((x,y)=>x+y,0), mx=a=>a.length?Math.max(...a):0, mn=a=>a.length?Math.min(...a):0;
  const EPOCH=Date.UTC(1899,11,30),toD=n=>new Date(EPOCH+Math.floor(n)*864e5),serial=(y,m,d)=>(Date.UTC(y,m-1,d)-EPOCH)/864e5;
  const nowS=()=>{const d=new Date();return serial(d.getFullYear(),d.getMonth()+1,d.getDate())+(d.getHours()*3600+d.getMinutes()*60+d.getSeconds())/86400};
  const weekday=(n,t)=>{const w=toD(n).getUTCDay();return t===2?(w===0?7:w):t===3?(w+6)%7:w+1};
  const roundTo=(x,d,f)=>{const m=10**d;return Math.sign(x)*f(Math.abs(x)*m+(f===Math.round?1e-9:-1e-9))/m};
  function find(look,list,exact){if(exact){const re=typeof look==='string'&&/[*?~]/.test(look)?wild(look):null;const i=re?list.findIndex(v=>typeof v==='string'&&re.test(v)):list.findIndex(v=>compare(v,look)===0);return i<0?fail('#N/A'):i}let best=-1;for(let i=0;i<list.length;i++){if(typeof list[i]!==typeof look)continue;if(compare(list[i],look)<=0)best=i;else break}return best<0?fail('#N/A'):best}
  // XLOOKUP/XMATCH: mm 0 dəqiq, -1 dəqiq və ya kiçik, 1 dəqiq və ya böyük, 2 şablon; sm 1 əvvəldən, -1 sondan
  function xfind(look,list,mm,sm){const ord=list.map((_,i)=>sm<0?list.length-1-i:i);
    if(mm===2&&typeof look==='string'){const re=wild(look);for(const i of ord)if(typeof list[i]==='string'&&re.test(list[i]))return i;return -1}
    for(const i of ord){const v=list[i];if(v==null&&typeof look==='number')continue;if(compare(v,look)===0)return i}
    if(mm===-1||mm===1){let b=-1;for(const i of ord){const v=list[i];if(v==null||typeof v!==typeof look)continue;const c=compare(v,look);if((mm<0?c<0:c>0)&&(b<0||(mm<0?compare(v,list[b])>0:compare(v,list[b])<0)))b=i}return b}
    return -1}
  const sortIdx=(keys,orders)=>keys[0].map((_,i)=>i).sort((i,j)=>{for(let k=0;k<keys.length;k++){const c=compare(keys[k][i],keys[k][j])*orders[k];if(c)return c}return i-j});
  const F={
    SUM:a=>sum(nums(a)),AVERAGE:a=>avg(nums(a)),MAX:a=>mx(nums(a)),MIN:a=>mn(nums(a)),COUNT:a=>nums(a).length,
    COUNTA:a=>a.flatMap(flat).filter(v=>v!=null).length,COUNTBLANK:a=>flat(a[0]).filter(v=>v==null||v==='').length,
    ABS:a=>Math.abs(num(a[0])),INT:a=>Math.floor(num(a[0])),ROUND:a=>roundTo(num(a[0]),num(a[1]),Math.round),ROUNDUP:a=>roundTo(num(a[0]),num(a[1]),Math.ceil),ROUNDDOWN:a=>roundTo(num(a[0]),num(a[1]),Math.floor),
    AND:a=>a.flatMap(flat).every(Boolean),OR:a=>a.flatMap(flat).some(Boolean),NOT:a=>!bool(a[0]),
    UPPER:a=>str(a[0]).toUpperCase(),LOWER:a=>str(a[0]).toLowerCase(),PROPER:a=>str(a[0]).toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(m,p,c)=>p+c.toUpperCase()),
    LEFT:a=>str(a[0]).slice(0,a[1]?num(a[1]):1),RIGHT:a=>{const s=str(a[0]);return s.slice(s.length-(a[1]?num(a[1]):1))},LEN:a=>str(a[0]).length,
    TEXT:a=>{const n=num(a[0]),f=str(a[1]).toLowerCase(),d=toD(n),p=x=>String(x).padStart(2,'0'),h=Math.floor((n%1)*24+1e-9);return f.replace('dd',p(d.getUTCDate())).replace('mm',p(d.getUTCMonth()+1)).replace('yyyy',d.getUTCFullYear()).replace('hh',p(h))},
    ROWS:a=>arr(a[0]).length,
    COUNTIF:a=>ifs(a).filter(Boolean).length,COUNTIFS:a=>ifs(a).filter(Boolean).length,
    SUMIF:a=>{const k=ifs(a.slice(0,2));return sum(flat(a[2]||a[0]).filter((v,i)=>k[i]&&typeof v==='number'))},
    AVERAGEIF:a=>{const k=ifs(a.slice(0,2));return avg(flat(a[2]||a[0]).filter((v,i)=>k[i]&&typeof v==='number'))},
    SUMIFS:a=>{const k=ifs(a.slice(1));return sum(flat(a[0]).filter((v,i)=>k[i]&&typeof v==='number'))},
    AVERAGEIFS:a=>{const k=ifs(a.slice(1));return avg(flat(a[0]).filter((v,i)=>k[i]&&typeof v==='number'))},
    MAXIFS:a=>{const k=ifs(a.slice(1));return mx(flat(a[0]).filter((v,i)=>k[i]))},MINIFS:a=>{const k=ifs(a.slice(1));return mn(flat(a[0]).filter((v,i)=>k[i]))},
    VLOOKUP:a=>{const t=arr(a[1]),i=find(val(a[0]),t.map(r=>r[0]),a.length>3&&!bool(a[3])),c=num(a[2])-1;return c>=0&&c<t[0].length?t[i][c]:fail('#REF!')},
    HLOOKUP:a=>{const t=arr(a[1]),i=find(val(a[0]),t[0],a.length>3&&!bool(a[3])),r=num(a[2])-1;return t[r]?t[r][i]:fail('#REF!')},
    MATCH:a=>{const t=a.length>2?num(a[2]):1,l=flat(a[1]),v=val(a[0]);if(t>=0)return find(v,l,t===0)+1;let b=-1;for(let i=0;i<l.length;i++){if(typeof l[i]!==typeof v)continue;if(compare(l[i],v)>=0)b=i;else break}return b<0?fail('#N/A'):b+1},
    XLOOKUP:(a,lazy)=>{const L=arr(a[1]),hz=L.length===1&&L[0].length>1,look=val(a[0]),i=xfind(look,L.flat(),lazy[4]?num(lazy[4]()):0,lazy[5]?num(lazy[5]()):1);
      if(i<0){const nf=lazy[3]?lazy[3]():null;if(nf==null)fail('#N/A');return val(nf)}
      const T=arr(a[2]);if(hz){const col=T.map(r=>r[i]);return col.length===1?col[0]:col.map(v=>[v])}const row=T[i]||fail('#REF!');return row.length===1?row[0]:[row]},
    SEQUENCE:a=>{const R=num(a[0]),C=omit(a[1])?1:num(a[1]),st=omit(a[2])?1:num(a[2]),sp=omit(a[3])?1:num(a[3]);if(R<1||C<1)fail('#CALC!');return Array.from({length:R},(_,i)=>Array.from({length:C},(_,j)=>st+(i*C+j)*sp))},
    INDEX:a=>{const x=a[0];if(Array.isArray(a[1])){const t=arr(x);return a[1].map(r=>[(t[r[0]-1]||fail('#REF!'))[0]])}let r=a[1]?num(a[1]):0,c=a[2]?num(a[2]):0;const R=x.isRef?x.r2-x.r1+1:arr(x).length,C=x.isRef?x.c2-x.c1+1:arr(x)[0].length;
      if(R===1&&a[2]===undefined){c=r;r=1}if(C===1&&!c)c=1;if(!r||!c||r>R||c>C||r<0||c<0)fail('#REF!');
      return x.isRef?{isRef:true,sh:x.sh,r1:x.r1+r-1,r2:x.r1+r-1,c1:x.c1+c-1,c2:x.c1+c-1}:arr(x)[r-1][c-1]},
    SORT:a=>{const t=arr(a[0]),col=a[1]?num(a[1])-1:0,o=a[2]?num(a[2]):1;return sortIdx([t.map(r=>r[col])],[o]).map(i=>t[i])},
    SORTBY:a=>{const t=arr(a[0]),keys=[],ord=[];for(let i=1;i<a.length;i+=2){keys.push(flat(a[i]));ord.push(a[i+1]?num(a[i+1]):1)}return sortIdx(keys,ord).map(i=>t[i])},
    FILTER:a=>{const t=arr(a[0]),k=flat(a[1]),out=t.filter((_,i)=>k[i]);return out.length?out:a[2]!==undefined?val(a[2]):fail('#CALC!')},
    LARGE:a=>nums([a[0]]).sort((x,y)=>y-x)[num(a[1])-1]??fail('#NUM!'),SMALL:a=>nums([a[0]]).sort((x,y)=>x-y)[num(a[1])-1]??fail('#NUM!'),
    DATE:a=>serial(num(a[0]),num(a[1]),num(a[2])),MONTH:a=>toD(num(a[0])).getUTCMonth()+1,YEAR:a=>toD(num(a[0])).getUTCFullYear(),DAY:a=>toD(num(a[0])).getUTCDate(),
    WEEKDAY:a=>weekday(num(a[0]),a[1]?num(a[1]):1),TODAY:()=>Math.floor(nowS()),NOW:()=>nowS(),HOUR:a=>Math.floor((num(a[0])%1)*24+1e-9),
    WORKDAY:a=>{let d=Math.floor(num(a[0])),n=num(a[1]);const h=a[2]?flat(a[2]):[],s=Math.sign(n);n=Math.abs(n);while(n>0){d+=s;if(weekday(d,2)<6&&!h.includes(d))n--}return d},
  };

  const fact=n=>{n=Math.floor(n);if(n<0)fail('#NUM!');let r=1;for(let i=2;i<=n;i++)r*=i;return r};
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const sorted=a=>[...a].sort((x,y)=>x-y);
  const pctl=(a,k)=>{a=sorted(a);if(!a.length||k<0||k>1)fail('#NUM!');const p=(a.length-1)*k,i=Math.floor(p);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(p-i)};
  const varS=(a,pop)=>{if(a.length<(pop?1:2))fail('#DIV/0!');const m=avg(a);return sum(a.map(x=>(x-m)**2))/(a.length-(pop?0:1))};
  const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
  const addM=(n,k)=>{const d=toD(n),t=d.getUTCMonth()+k,y=d.getUTCFullYear()+Math.floor(t/12),m=((t%12)+12)%12+1;return serial(y,m,Math.min(d.getUTCDate(),dim(y,m)))};
  const isNum=v=>typeof v==='number';
  const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const fmtText=(n,f)=>{const d=toD(n),p=x=>String(x).padStart(2,'0');
    if(/[dmyh]/i.test(f.replace(/"[^"]*"/g,''))&&!/^[0#,.%\s]+$/.test(f)){const h=Math.floor((n%1)*24+1e-9),mi=Math.floor(((n%1)*1440+1e-6)%60),se=Math.round(((n%1)*86400)%60);
      return f.replace(/yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|ss/gi,t=>{const k=t.toLowerCase();return({yyyy:d.getUTCFullYear(),yy:p(d.getUTCFullYear()%100),mmmm:MON[d.getUTCMonth()],mmm:MON[d.getUTCMonth()].slice(0,3),mm:p(d.getUTCMonth()+1),m:d.getUTCMonth()+1,dddd:DAY[d.getUTCDay()],ddd:DAY[d.getUTCDay()].slice(0,3),dd:p(d.getUTCDate()),d:d.getUTCDate(),hh:p(h),h:h,ss:p(se)})[k]})}
    const pct=f.includes('%'),dec=(f.split('.')[1]||'').replace(/[^0#]/g,'').length,v=pct?n*100:n,txt=Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:f.includes(',')});
    return(v<0?'-':'')+f.replace(/[0#,.]+%?/,txt.replace(/^0(?=\.)/,f.split('.')[0].replace(/[^0]/g,'')?'0':'0')+(pct?'%':'')).replace(/"/g,'')};
  const pmt=(r,n,pv,fv=0,t=0)=>r===0?-(pv+fv)/n:-(pv*(1+r)**n+fv)*r/((1+r*t)*((1+r)**n-1));
  Object.assign(F,{
    SQRT:a=>{const x=num(a[0]);return x<0?fail('#NUM!'):Math.sqrt(x)},POWER:a=>num(a[0])**num(a[1]),MOD:a=>{const d=num(a[1]);if(!d)fail('#DIV/0!');const x=num(a[0]);return x-d*Math.floor(x/d)},PI:()=>Math.PI,EXP:a=>Math.exp(num(a[0])),
    LN:a=>num(a[0])>0?Math.log(num(a[0])):fail('#NUM!'),LOG:a=>num(a[0])>0?Math.log(num(a[0]))/Math.log(a[1]?num(a[1]):10):fail('#NUM!'),LOG10:a=>num(a[0])>0?Math.log10(num(a[0])):fail('#NUM!'),
    SIGN:a=>Math.sign(num(a[0])),TRUNC:a=>{const m=10**(a[1]?num(a[1]):0);return Math.trunc(num(a[0])*m)/m},
    CEILING:a=>{const s=num(a[1]);return s?Math.ceil(num(a[0])/s)*s:0},FLOOR:a=>{const s=num(a[1]);return s?Math.floor(num(a[0])/s)*s:0},MROUND:a=>{const s=num(a[1]);return s?Math.round(num(a[0])/s)*s:0},
    EVEN:a=>{const x=num(a[0]),c=Math.ceil(Math.abs(x)/2)*2;return Math.sign(x)*c},ODD:a=>{const x=num(a[0]),c=Math.abs(x),o=Math.ceil(c)%2?Math.ceil(c):Math.ceil(c)+1;return Math.sign(x)*o||1},
    FACT:a=>fact(num(a[0])),GCD:a=>a.flatMap(flat).reduce((x,y)=>gcd(x,y),0),LCM:a=>a.flatMap(flat).reduce((x,y)=>x*y/gcd(x,y)),QUOTIENT:a=>Math.trunc(num(a[0])/num(a[1])),
    RAND:()=>Math.random(),RANDBETWEEN:a=>Math.floor(num(a[0])+Math.random()*(num(a[1])-num(a[0])+1)),PRODUCT:a=>nums(a).reduce((x,y)=>x*y,1),SUMSQ:a=>sum(nums(a).map(x=>x*x)),
    SIN:a=>Math.sin(num(a[0])),COS:a=>Math.cos(num(a[0])),TAN:a=>Math.tan(num(a[0])),ASIN:a=>Math.asin(num(a[0])),ACOS:a=>Math.acos(num(a[0])),ATAN:a=>Math.atan(num(a[0])),DEGREES:a=>num(a[0])*180/Math.PI,RADIANS:a=>num(a[0])*Math.PI/180,
    MEDIAN:a=>{const n=sorted(nums(a));if(!n.length)fail('#NUM!');const m=n.length>>1;return n.length%2?n[m]:(n[m-1]+n[m])/2},
    MODE:a=>{const n=nums(a),c={};n.forEach(x=>c[x]=(c[x]||0)+1);let b=null,bc=1;n.forEach(x=>{if(c[x]>bc){b=x;bc=c[x]}});return b===null?fail('#N/A'):b},'MODE.SNGL':a=>F.MODE(a),
    STDEV:a=>Math.sqrt(varS(nums(a))),'STDEV.S':a=>Math.sqrt(varS(nums(a))),'STDEV.P':a=>Math.sqrt(varS(nums(a),1)),STDEVP:a=>Math.sqrt(varS(nums(a),1)),VAR:a=>varS(nums(a)),'VAR.S':a=>varS(nums(a)),'VAR.P':a=>varS(nums(a),1),VARP:a=>varS(nums(a),1),
    PERCENTILE:a=>pctl(nums([a[0]]),num(a[1])),'PERCENTILE.INC':a=>pctl(nums([a[0]]),num(a[1])),QUARTILE:a=>pctl(nums([a[0]]),num(a[1])/4),'QUARTILE.INC':a=>pctl(nums([a[0]]),num(a[1])/4),
    RANK:a=>{const x=num(a[0]),n=nums([a[1]]),asc=a[2]&&num(a[2]);if(!n.includes(x))fail('#N/A');return n.filter(v=>asc?v<x:v>x).length+1},'RANK.EQ':a=>F.RANK(a),
    AVERAGEA:a=>avg(a.flatMap(flat).filter(v=>v!=null&&v!=='').map(v=>typeof v==='number'?v:+(v===true)||0)),
    CORREL:a=>{const x=nums([a[0]]),y=nums([a[1]]),mx_=avg(x),my=avg(y);return sum(x.map((v,i)=>(v-mx_)*(y[i]-my)))/Math.sqrt(sum(x.map(v=>(v-mx_)**2))*sum(y.map(v=>(v-my)**2)))},
    SLOPE:a=>{const y=nums([a[0]]),x=nums([a[1]]),mx_=avg(x),my=avg(y);return sum(x.map((v,i)=>(v-mx_)*(y[i]-my)))/sum(x.map(v=>(v-mx_)**2))},
    INTERCEPT:a=>{const y=nums([a[0]]),x=nums([a[1]]);return avg(y)-F.SLOPE(a)*avg(x)},
    FORECAST:a=>{const x=num(a[0]),y=nums([a[1]]),kx=nums([a[2]]),m=sum(kx.map((v,i)=>(v-avg(kx))*(y[i]-avg(y))))/sum(kx.map(v=>(v-avg(kx))**2));return avg(y)+m*(x-avg(kx))},
    CONCAT:a=>a.flatMap(flat).map(v=>v==null?'':String(v)).join(''),CONCATENATE:a=>a.map(x=>str(x)).join(''),
    TEXTJOIN:a=>{const sep=str(a[0]),ig=bool(a[1]);return a.slice(2).flatMap(flat).filter(v=>!ig||(v!=null&&v!=='')).map(v=>v==null?'':String(v)).join(sep)},
    MID:a=>str(a[0]).substr(num(a[1])-1,num(a[2])),TRIM:a=>str(a[0]).trim().replace(/\s+/g,' '),CLEAN:a=>str(a[0]).replace(/[\x00-\x1f]/g,''),
    FIND:a=>{const i=str(a[1]).indexOf(str(a[0]),a[2]?num(a[2])-1:0);return i<0?fail('#VALUE!'):i+1},SEARCH:a=>{const i=str(a[1]).toLowerCase().indexOf(str(a[0]).toLowerCase(),a[2]?num(a[2])-1:0);return i<0?fail('#VALUE!'):i+1},
    SUBSTITUTE:a=>{const s=str(a[0]),o=str(a[1]),n=str(a[2]);if(a[3]){let k=num(a[3]),i=-1;while(k-->0){i=s.indexOf(o,i+1);if(i<0)return s}return s.slice(0,i)+n+s.slice(i+o.length)}return o?s.split(o).join(n):s},
    REPLACE:a=>{const s=str(a[0]),i=num(a[1])-1;return s.slice(0,i)+str(a[3])+s.slice(i+num(a[2]))},REPT:a=>str(a[0]).repeat(Math.max(0,num(a[1]))),EXACT:a=>str(a[0])===str(a[1]),
    VALUE:a=>{const v=val(a[0]);if(typeof v==='number')return v;const n=Number(String(v).replace(/,/g,'').trim());return isNaN(n)||String(v).trim()===''?fail('#VALUE!'):n},CHAR:a=>String.fromCharCode(num(a[0])),CODE:a=>str(a[0]).charCodeAt(0),UNICHAR:a=>String.fromCodePoint(num(a[0])),
    TEXTBEFORE:a=>{const s=str(a[0]),i=s.indexOf(str(a[1]));return i<0?fail('#N/A'):s.slice(0,i)},TEXTAFTER:a=>{const s=str(a[0]),d=str(a[1]),i=s.indexOf(d);return i<0?fail('#N/A'):s.slice(i+d.length)},
    TEXT:a=>{const v=val(a[0]);return typeof v==='number'?fmtText(v,str(a[1])):str(a[0])},
    IFNA:(a)=>a[0],XOR:a=>a.flatMap(flat).filter(Boolean).length%2===1,
    ISNUMBER:a=>isNum(val(a[0])),ISTEXT:a=>typeof val(a[0])==='string',ISBLANK:a=>{const v=val(a[0]);return v==null||v===''},ISLOGICAL:a=>typeof val(a[0])==='boolean',ISEVEN:a=>Math.floor(num(a[0]))%2===0,ISODD:a=>Math.floor(Math.abs(num(a[0])))%2===1,
    NA:()=>fail('#N/A'),HYPERLINK:a=>a[1]!==undefined?val(a[1]):val(a[0]),
    EDATE:a=>addM(num(a[0]),num(a[1])),EOMONTH:a=>{const n=addM(Math.floor(num(a[0]))-toD(num(a[0])).getUTCDate()+1,num(a[1])),d=toD(n);return serial(d.getUTCFullYear(),d.getUTCMonth()+1,dim(d.getUTCFullYear(),d.getUTCMonth()+1))},
    DAYS:a=>Math.floor(num(a[0]))-Math.floor(num(a[1])),MINUTE:a=>Math.floor(((num(a[0])%1)*1440+1e-6)%60),SECOND:a=>Math.round(((num(a[0])%1)*86400)%60),TIME:a=>(num(a[0])*3600+num(a[1])*60+num(a[2]))/86400,
    WEEKNUM:a=>{const d=toD(num(a[0])),j=Date.UTC(d.getUTCFullYear(),0,1),off=new Date(j).getUTCDay();return(Math.floor(((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-j)/864e5+off)/7))+1},
    DATEVALUE:a=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str(a[0]).trim())||/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(str(a[0]).trim());if(!m)fail('#VALUE!');return m[1].length===4?serial(+m[1],+m[2],+m[3]):serial(+m[3],+m[2],+m[1])},
    NETWORKDAYS:a=>{let d=Math.floor(num(a[0])),e=Math.floor(num(a[1]));const h=a[2]?flat(a[2]):[],s=d<=e?1:-1;let n=0;for(;;){if(weekday(d,2)<6&&!h.includes(d))n++;if(d===e)break;d+=s}return n*s},
    DATEDIF:a=>{const s=toD(num(a[0])),e=toD(num(a[1])),u=str(a[2]).toUpperCase();if(e<s)fail('#NUM!');let m=(e.getUTCFullYear()-s.getUTCFullYear())*12+e.getUTCMonth()-s.getUTCMonth()-(e.getUTCDate()<s.getUTCDate()?1:0);
      return u==='Y'?Math.floor(m/12):u==='M'?m:u==='D'?Math.round((e-s)/864e5):u==='YM'?m%12:u==='MD'?(e.getUTCDate()-s.getUTCDate()+(e.getUTCDate()<s.getUTCDate()?dim(e.getUTCFullYear(),e.getUTCMonth()):0)):fail('#NUM!')},
    YEARFRAC:a=>Math.abs(num(a[1])-num(a[0]))/365,
    CHOOSE:a=>{const i=num(a[0]);return i>=1&&i<a.length?a[i]:fail('#VALUE!')},COLUMNS:a=>arr(a[0])[0].length,
    TRANSPOSE:a=>{const t=arr(a[0]);return t[0].map((_,c)=>t.map(r=>r[c]))},
    UNIQUE:a=>{const t=arr(a[0]),seen=new Set(),o=[];t.forEach(r=>{const k=JSON.stringify(r);if(!seen.has(k)){seen.add(k);o.push(r)}});return o},
    XMATCH:a=>{const i=xfind(val(a[0]),flat(a[1]),a.length>2?num(a[2]):0,a.length>3?num(a[3]):1);return i<0?fail('#N/A'):i+1},
    LOOKUP:a=>{const l=flat(a[1]),i=find(val(a[0]),l,false);return flat(a[2]||a[1])[i]},
    PMT:a=>pmt(num(a[0]),num(a[1]),num(a[2]),a[3]?num(a[3]):0,a[4]?num(a[4]):0),
    FV:a=>{const r=num(a[0]),n=num(a[1]),p=num(a[2]),pv=a[3]?num(a[3]):0,t=a[4]?num(a[4]):0;return r===0?-(pv+p*n):-(pv*(1+r)**n+p*(1+r*t)*((1+r)**n-1)/r)},
    PV:a=>{const r=num(a[0]),n=num(a[1]),p=num(a[2]),fv=a[3]?num(a[3]):0,t=a[4]?num(a[4]):0;return r===0?-(fv+p*n):-(fv+p*(1+r*t)*((1+r)**n-1)/r)/(1+r)**n},
    NPER:a=>{const r=num(a[0]),p=num(a[1]),pv=num(a[2]),fv=a[3]?num(a[3]):0;return r===0?-(pv+fv)/p:Math.log((p-fv*r)/(p+pv*r))/Math.log(1+r)},
    NPV:a=>{const r=num(a[0]);return nums(a.slice(1)).reduce((s,v,i)=>s+v/(1+r)**(i+1),0)},
    IRR:a=>{const c=nums([a[0]]);if(!c.some(v=>v>0)||!c.some(v=>v<0))fail('#NUM!');let r=a[1]?num(a[1]):.1;for(let i=0;i<100;i++){let f=0,d=0;c.forEach((v,k)=>{f+=v/(1+r)**k;d-=k*v/(1+r)**(k+1)});if(!d)break;const nr=r-f/d;if(Math.abs(nr-r)<1e-10){r=nr;break}r=nr}return isFinite(r)?r:fail('#NUM!')},
    RATE:a=>{const n=num(a[0]),p=num(a[1]),pv=num(a[2]),fv=a[3]?num(a[3]):0;let r=.1;for(let i=0;i<200;i++){const f=pv*(1+r)**n+p*((1+r)**n-1)/r+fv,h=1e-7,f2=pv*(1+r+h)**n+p*((1+r+h)**n-1)/(r+h)+fv,d=(f2-f)/h;if(!d)break;const nr=r-f/d;if(Math.abs(nr-r)<1e-12){r=nr;break}r=nr}return r}
  });

  const A2=x=>arr(x).map(r=>r.slice()),N1=a=>nums([a]);
  const normPdf=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI),erf=x=>x<0?-gammp(.5,x*x):gammp(.5,x*x);
  const ncdf=z=>.5*(1+erf(z/Math.SQRT2)),ninv=p=>{if(p<=0||p>=1)fail('#NUM!');let lo=-10,hi=10;for(let i=0;i<80;i++){const m=(lo+hi)/2;ncdf(m)<p?lo=m:hi=m}return(lo+hi)/2};
  const comb=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)};
  const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
  const roman=n=>{const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let o='';for(const[v,s]of m)while(n>=v){o+=s;n-=v}return o};
  const pairs=a=>{const x=N1(a[0]),y=N1(a[1]);if(x.length!==y.length||!x.length)fail('#N/A');return[x,y]};
  const rsq=(x,y)=>{const mx=mean(x),my=mean(y);let sxy=0,sxx=0,syy=0;x.forEach((v,i)=>{sxy+=(v-mx)*(y[i]-my);sxx+=(v-mx)**2;syy+=(y[i]-my)**2});return[sxy,sxx,syy]};
  const ipmt=(r,per,n,pv,fv=0,ty=0)=>{const p=r===0?-(pv+fv)/n:-(pv*r*Math.pow(1+r,n)+fv*r)/(Math.pow(1+r,n)-1)/(ty?1+r:1);let bal=pv;for(let k=1;k<per;k++)bal=bal*(1+r)+p;return -(bal*r)};
  const pm=(r,n,pv,fv=0,ty=0)=>r===0?-(pv+fv)/n:-(pv*Math.pow(1+r,n)+fv)*r/((1+r*ty)*(Math.pow(1+r,n)-1));
  const xnpv=(r,v,d)=>v.reduce((a,x,i)=>a+x/Math.pow(1+r,(d[i]-d[0])/365),0);
  const stk=(a,h)=>{const ts=a.map(A2);if(h){const R=Math.max(...ts.map(t=>t.length));return Array.from({length:R},(_,i)=>ts.flatMap(t=>t[0].map((_,c)=>t[i]?t[i][c]:{err:'#N/A'})))}const C=Math.max(...ts.map(t=>t[0].length));return ts.flatMap(t=>t.map(r=>Array.from({length:C},(_,c)=>c<r.length?r[c]:{err:'#N/A'})))};
  Object.assign(F,{
    AVEDEV:a=>{const n=nums(a),m=mean(n);return mean(n.map(v=>Math.abs(v-m)))},DEVSQ:a=>{const n=nums(a),m=mean(n);return n.reduce((s,v)=>s+(v-m)**2,0)},
    GEOMEAN:a=>{const n=nums(a);if(n.some(v=>v<=0))fail('#NUM!');return Math.exp(mean(n.map(Math.log)))},HARMEAN:a=>{const n=nums(a);if(n.some(v=>v<=0))fail('#NUM!');return n.length/n.reduce((s,v)=>s+1/v,0)},
    TRIMMEAN:a=>{const n=sorted(N1(a[0])),k=Math.floor(n.length*num(a[1])/2/1)||0,t=n.slice(Math.floor(k/1),n.length-Math.floor(k/1));const c=Math.floor(n.length*num(a[1])/2);const u=n.slice(c,n.length-c);return mean(u)},
    SKEW:a=>{const n=nums(a),N=n.length,m=mean(n),s=Math.sqrt(n.reduce((t,v)=>t+(v-m)**2,0)/(N-1));return N/((N-1)*(N-2))*n.reduce((t,v)=>t+((v-m)/s)**3,0)},
    KURT:a=>{const n=nums(a),N=n.length,m=mean(n),s=Math.sqrt(n.reduce((t,v)=>t+(v-m)**2,0)/(N-1));return N*(N+1)/((N-1)*(N-2)*(N-3))*n.reduce((t,v)=>t+((v-m)/s)**4,0)-3*(N-1)**2/((N-2)*(N-3))},
    RSQ:a=>{const[x,y]=pairs(a),[sxy,sxx,syy]=rsq(x,y);return sxy*sxy/(sxx*syy)},STEYX:a=>{const[x,y]=pairs(a),[sxy,sxx,syy]=rsq(x,y);return Math.sqrt((syy-sxy*sxy/sxx)/(x.length-2))},
    'COVARIANCE.S':a=>{const[x,y]=pairs(a),[sxy]=rsq(x,y);return sxy/(x.length-1)},'COVARIANCE.P':a=>{const[x,y]=pairs(a),[sxy]=rsq(x,y);return sxy/x.length},COVAR:a=>F['COVARIANCE.P'](a),
    COMBIN:a=>comb(Math.floor(num(a[0])),Math.floor(num(a[1]))),COMBINA:a=>comb(num(a[0])+num(a[1])-1,num(a[1])),PERMUT:a=>{let r=1;const n=num(a[0]),k=num(a[1]);for(let i=0;i<k;i++)r*=n-i;return r},
    SQRTPI:a=>Math.sqrt(Math.PI*num(a[0])),ROMAN:a=>roman(Math.floor(num(a[0]))),
    ARABIC:a=>{const m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},t=str(a[0]).toUpperCase();let r=0;for(let i=0;i<t.length;i++){const v=m[t[i]],w=m[t[i+1]]||0;r+=v<w?-v:v}return r},
    BASE:a=>{let s=Math.floor(num(a[0])).toString(num(a[1])).toUpperCase();const m=a[2]?num(a[2]):0;while(s.length<m)s='0'+s;return s},DECIMAL:a=>parseInt(str(a[0]),num(a[1])),
    BIN2DEC:a=>parseInt(str(a[0]),2),HEX2DEC:a=>parseInt(str(a[0]),16),OCT2DEC:a=>parseInt(str(a[0]),8),
    DEC2BIN:a=>{let s=Math.floor(num(a[0])).toString(2);while(a[1]&&s.length<num(a[1]))s='0'+s;return s},DEC2HEX:a=>{let s=Math.floor(num(a[0])).toString(16).toUpperCase();while(a[1]&&s.length<num(a[1]))s='0'+s;return s},DEC2OCT:a=>Math.floor(num(a[0])).toString(8),
    BITAND:a=>num(a[0])&num(a[1]),BITOR:a=>num(a[0])|num(a[1]),BITXOR:a=>num(a[0])^num(a[1]),BITLSHIFT:a=>num(a[0])<<num(a[1]),BITRSHIFT:a=>num(a[0])>>num(a[1]),
    DOLLAR:a=>{const d=a[1]!==undefined?num(a[1]):2,v=Math.round(num(a[0])*10**d)/10**d;return(v<0?'-':'')+'$'+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:Math.max(0,d),maximumFractionDigits:Math.max(0,d)})},
    FIXED:a=>{const d=a[1]!==undefined?num(a[1]):2;return num(a[0]).toLocaleString('en-US',{minimumFractionDigits:Math.max(0,d),maximumFractionDigits:Math.max(0,d),useGrouping:!(a[2]&&val(a[2]))})},
    N:a=>{const v=val(a[0]);return typeof v==='number'?v:typeof v==='boolean'?+v:0},T:a=>{const v=val(a[0]);return typeof v==='string'?v:''},
    TYPE:a=>{const v=val(a[0]);return Array.isArray(v)?64:typeof v==='number'?1:typeof v==='string'?2:typeof v==='boolean'?4:1},
    ISNONTEXT:a=>typeof val(a[0])!=='string',LENB:a=>str(a[0]).length,NUMBERVALUE:a=>{const n=Number(str(a[0]).replace(/\s/g,'').replace(new RegExp('\\'+(a[2]?str(a[2]):','),'g'),'').replace(a[1]?str(a[1]):'.','.'));if(isNaN(n))fail('#VALUE!');return n},
    MAXA:a=>Math.max(...flat(a[0]).map(v=>typeof v==='number'?v:typeof v==='boolean'?+v:0)),MINA:a=>Math.min(...flat(a[0]).map(v=>typeof v==='number'?v:typeof v==='boolean'?+v:0)),
    ADDRESS:a=>{const r=num(a[0]),c=num(a[1]),ab=a[2]!==undefined?num(a[2]):1;const cs=colS(c-1);const s=ab===1?`$${cs}$${r}`:ab===2?`${cs}$${r}`:ab===3?`$${cs}${r}`:`${cs}${r}`;return a[4]!==undefined?str(a[4])+'!'+s:s},
    SLN:a=>(num(a[0])-num(a[1]))/num(a[2]),SYD:a=>{const c=num(a[0]),s=num(a[1]),l=num(a[2]),p=num(a[3]);return(c-s)*(l-p+1)*2/(l*(l+1))},
    DB:a=>{const c=num(a[0]),s=num(a[1]),l=num(a[2]),p=num(a[3]),r=Math.round((1-Math.pow(s/c,1/l))*1000)/1000;let d=0,v=c;for(let i=1;i<=p;i++){d=v*r;v-=d}return d},DDB:a=>{const c=num(a[0]),s=num(a[1]),l=num(a[2]),p=num(a[3]),f=a[4]!==undefined?num(a[4]):2;let v=c,d=0;for(let i=1;i<=p;i++){d=Math.min(v*f/l,Math.max(0,v-s));v-=d}return d},
    IPMT:a=>ipmt(num(a[0]),num(a[1]),num(a[2]),num(a[3]),a[4]!==undefined?num(a[4]):0,a[5]!==undefined?num(a[5]):0),PPMT:a=>{const r=num(a[0]),n=num(a[2]),pv=num(a[3]),fv=a[4]!==undefined?num(a[4]):0,ty=a[5]!==undefined?num(a[5]):0;return pm(r,n,pv,fv,ty)-ipmt(r,num(a[1]),n,pv,fv,ty)},
    CUMIPMT:a=>{let t=0;for(let k=num(a[4]);k<=num(a[5]);k++)t+=ipmt(num(a[0]),k,num(a[1]),num(a[2]),0,num(a[6]));return t},CUMPRINC:a=>{let t=0;const r=num(a[0]),n=num(a[1]),pv=num(a[2]);for(let k=num(a[4]);k<=num(a[5]);k++)t+=pm(r,n,pv,0,num(a[6]))-ipmt(r,k,n,pv,0,num(a[6]));return t},
    EFFECT:a=>Math.pow(1+num(a[0])/num(a[1]),num(a[1]))-1,NOMINAL:a=>num(a[1])*(Math.pow(1+num(a[0]),1/num(a[1]))-1),FVSCHEDULE:a=>N1(a[1]).reduce((p,r)=>p*(1+r),num(a[0])),
    MIRR:a=>{const v=N1(a[0]),fr=num(a[1]),rr=num(a[2]),n=v.length;const neg=v.reduce((s,x,i)=>s+(x<0?x/Math.pow(1+fr,i):0),0),pos=v.reduce((s,x,i)=>s+(x>0?x*Math.pow(1+rr,n-1-i):0),0);if(!neg||!pos)fail('#DIV/0!');return Math.pow(-pos/neg,1/(n-1))-1},
    XNPV:a=>xnpv(num(a[0]),N1(a[1]),N1(a[2])),XIRR:a=>{const v=N1(a[0]),d=N1(a[1]);let lo=-.99,hi=10;if(xnpv(lo,v,d)*xnpv(hi,v,d)>0)fail('#NUM!');for(let i=0;i<200;i++){const m=(lo+hi)/2;xnpv(lo,v,d)*xnpv(m,v,d)<=0?hi=m:lo=m}return(lo+hi)/2},
    DAYS360:a=>{const d1=new Date(Math.round((num(a[0])-25569)*864e5)),d2=new Date(Math.round((num(a[1])-25569)*864e5));let D1=d1.getUTCDate(),D2=d2.getUTCDate();if(D1===31)D1=30;if(D2===31&&D1>=30)D2=30;return(d2.getUTCFullYear()-d1.getUTCFullYear())*360+(d2.getUTCMonth()-d1.getUTCMonth())*30+D2-D1},
    ISOWEEKNUM:a=>{const d=new Date(Math.round((num(a[0])-25569)*864e5));const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)},
    TIMEVALUE:a=>{const m=/(\d+):(\d+)(?::(\d+))?/.exec(str(a[0]));if(!m)fail('#VALUE!');return(+m[1]*3600+ +m[2]*60+(+m[3]||0))/86400},
    'NORM.S.DIST':a=>a[1]&&val(a[1])?ncdf(num(a[0])):normPdf(num(a[0])),'NORM.DIST':a=>{const z=(num(a[0])-num(a[1]))/num(a[2]);return a[3]&&val(a[3])?ncdf(z):normPdf(z)/num(a[2])},
    'NORM.INV':a=>num(a[1])+num(a[2])*ninv(num(a[0])),'NORM.S.INV':a=>ninv(num(a[0])),NORMSDIST:a=>ncdf(num(a[0])),NORMSINV:a=>ninv(num(a[0])),NORMDIST:a=>F['NORM.DIST'](a),NORMINV:a=>F['NORM.INV'](a),
    PERCENTRANK:a=>{const n=sorted(N1(a[0])),x=num(a[1]);if(x<n[0]||x>n[n.length-1])fail('#N/A');let i=n.findIndex(v=>v>=x);if(n[i]===x)return Math.floor(i/(n.length-1)*1000)/1000;const f=(x-n[i-1])/(n[i]-n[i-1]);return Math.floor((i-1+f)/(n.length-1)*1000)/1000},
    'PERCENTILE.EXC':a=>{const n=sorted(N1(a[0])),p=num(a[1]),k=p*(n.length+1);if(k<1||k>n.length)fail('#NUM!');const i=Math.floor(k);return n[i-1]+(k-i)*((n[i]??n[i-1])-n[i-1])},'PERCENTILE.INC':a=>F.PERCENTILE(a),'QUARTILE.INC':a=>F.QUARTILE(a),'MODE.SNGL':a=>F.MODE(a),
    'RANK.AVG':a=>{const x=num(a[0]),n=N1(a[1]),asc=a[2]&&num(a[2]);if(!n.includes(x))fail('#N/A');const lo=n.filter(v=>asc?v<x:v>x).length+1,eq=n.filter(v=>v===x).length;return lo+(eq-1)/2},
    SUMX2MY2:a=>{const[x,y]=pairs(a);return x.reduce((s,v,i)=>s+v*v-y[i]*y[i],0)},SUMXMY2:a=>{const[x,y]=pairs(a);return x.reduce((s,v,i)=>s+(v-y[i])**2,0)},SUMX2PY2:a=>{const[x,y]=pairs(a);return x.reduce((s,v,i)=>s+v*v+y[i]*y[i],0)},
    MMULT:a=>{const A=A2(a[0]),B=A2(a[1]);if(A[0].length!==B.length)fail('#VALUE!');return A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+num(v)*num(B[k][j]),0)))},
    MDETERM:a=>{const M=A2(a[0]).map(r=>r.map(num)),n=M.length;let d=1;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;if(!M[p][i])return 0;if(p!==i){[M[p],M[i]]=[M[i],M[p]];d=-d}d*=M[i][i];for(let r=i+1;r<n;r++){const f=M[r][i]/M[i][i];for(let c=i;c<n;c++)M[r][c]-=f*M[i][c]}}return d},
    MINVERSE:a=>{const n=A2(a[0]).length,M=A2(a[0]).map((r,i)=>[...r.map(num),...Array.from({length:n},(_,j)=>+(i===j))]);for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;if(!M[p][i])fail('#NUM!');[M[p],M[i]]=[M[i],M[p]];const d=M[i][i];M[i]=M[i].map(v=>v/d);for(let r=0;r<n;r++)if(r!==i){const f=M[r][i];M[r]=M[r].map((v,c)=>v-f*M[i][c])}}return M.map(r=>r.slice(n))},
    FREQUENCY:a=>{const d=N1(a[0]),b=sorted(N1(a[1])),o=Array(b.length+1).fill(0);d.forEach(v=>{let i=b.findIndex(x=>v<=x);o[i<0?b.length:i]++});return o.map(x=>[x])},
    TEXTSPLIT:a=>{const t=str(a[0]),cd=str(a[1]),rd=a[2]!==undefined&&a[2]!==''?str(a[2]):null;const rows=rd?t.split(rd):[t];const cells=rows.map(r=>cd?r.split(cd):[r]);const W=Math.max(...cells.map(r=>r.length));return cells.map(r=>Array.from({length:W},(_,i)=>r[i]!==undefined?r[i]:{err:'#N/A'}))},
    ACOSH:a=>Math.acosh(num(a[0])),ASINH:a=>Math.asinh(num(a[0])),ATANH:a=>{const x=num(a[0]);if(Math.abs(x)>=1)fail('#NUM!');return Math.atanh(x)},SINH:a=>Math.sinh(num(a[0])),COSH:a=>Math.cosh(num(a[0])),TANH:a=>Math.tanh(num(a[0])),SEC:a=>1/Math.cos(num(a[0])),ATAN2:a=>{if(num(a[0])===0&&num(a[1])===0)fail('#DIV/0!');return Math.atan2(num(a[1]),num(a[0]))},
    DELTA:a=>num(a[0])===(a[1]!==undefined?num(a[1]):0)?1:0,FACTDOUBLE:a=>{let n=Math.floor(num(a[0]));if(n<-1)fail('#NUM!');let r=1;for(;n>1;n-=2)r*=n;return r},FISHER:a=>{const x=num(a[0]);if(Math.abs(x)>=1)fail('#NUM!');return .5*Math.log((1+x)/(1-x))},
    GAMMA:a=>{const x=num(a[0]);if(x<=0&&Number.isInteger(x))fail('#NUM!');if(Number.isInteger(x)&&x<=171)return fact(x-1);if(x<.5)return Math.PI/(Math.sin(Math.PI*x)*Math.exp(gammaln(1-x)));return Math.exp(gammaln(x))},
    'CEILING.MATH':a=>{const x=num(a[0]);let s=a[1]!==undefined?Math.abs(num(a[1])):1;if(!s)return 0;const m=a[2]!==undefined?num(a[2]):0;return x<0&&m===0?Math.ceil(x/s)*s:x<0?-Math.ceil(-x/s)*s:Math.ceil(x/s)*s},
    'FLOOR.MATH':a=>{const x=num(a[0]);let s=a[1]!==undefined?Math.abs(num(a[1])):1;if(!s)return 0;const m=a[2]!==undefined?num(a[2]):0;return x<0&&m===0?Math.floor(x/s)*s:x<0?-Math.floor(-x/s)*s:Math.floor(x/s)*s},
    BIN2HEX:a=>{let s=parseInt(str(a[0]),2).toString(16).toUpperCase();while(a[1]&&s.length<num(a[1]))s='0'+s;return s},BIN2OCT:a=>{let s=parseInt(str(a[0]),2).toString(8);while(a[1]&&s.length<num(a[1]))s='0'+s;return s},
    MUNIT:a=>{const n=num(a[0]);if(n<1)fail('#VALUE!');return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0))},
    'PERCENTRANK.INC':a=>F.PERCENTRANK(a),ISPMT:a=>num(a[3])*num(a[0])*(num(a[1])/num(a[2])-1),LEFTB:a=>str(a[0]).slice(0,a[1]?num(a[1]):1),
    STDEVA:a=>Math.sqrt(varS(a.flatMap(flat).map(v=>typeof v==='number'?v:typeof v==='boolean'?+v:0))),VARA:a=>varS(a.flatMap(flat).map(v=>typeof v==='number'?v:typeof v==='boolean'?+v:0)),
    WRAPCOLS:a=>{const v=A2(a[0]).flat(),n=num(a[1]),pad=a[2]!==undefined?val(a[2]):ERR('#N/A'),cols=Math.ceil(v.length/n),o=Array.from({length:n},()=>[]);for(let c=0;c<cols;c++)for(let r=0;r<n;r++){const x=v[c*n+r];o[r].push(x===undefined?pad:x)}return o},
    EXPAND:a=>{const t=A2(a[0]),R=num(a[1]),C=a[2]!==undefined?num(a[2]):t[0].length,pad=a[3]!==undefined?val(a[3]):ERR('#N/A');if(R<t.length||C<t[0].length)fail('#VALUE!');return Array.from({length:R},(_,i)=>Array.from({length:C},(_,j)=>i<t.length&&j<t[0].length?t[i][j]:pad))},
    PROB:a=>{const x=N1(a[0]),p=N1(a[1]),lo=num(a[2]),hi=a[3]!==undefined?num(a[3]):lo;if(x.length!==p.length||Math.abs(sum(p)-1)>1e-9||p.some(v=>v<0||v>1))fail('#NUM!');return sum(x.map((v,i)=>v>=lo&&v<=hi?p[i]:0))},
    'Z.TEST':a=>{const d=N1(a[0]),x=num(a[1]),sg=a[2]!==undefined?num(a[2]):Math.sqrt(varS(d));return 1-ncdf((avg(d)-x)/(sg/Math.sqrt(d.length)))},
    'T.DIST':a=>{const x=num(a[0]),df=Math.floor(num(a[1]));if(df<1)fail('#NUM!');return a[2]&&val(a[2])?tcdf(x,df):tpdf(x,df)},'T.DIST.RT':a=>1-tcdf(num(a[0]),Math.floor(num(a[1]))),'T.DIST.2T':a=>{const x=num(a[0]);if(x<0)fail('#NUM!');return 2*(1-tcdf(x,Math.floor(num(a[1]))))},
    'T.INV':a=>{const p=num(a[0]),df=Math.floor(num(a[1]));if(p<=0||p>=1||df<1)fail('#NUM!');let lo=-1e3,hi=1e3;for(let i=0;i<200;i++){const m=(lo+hi)/2;tcdf(m,df)<p?lo=m:hi=m}return(lo+hi)/2},
    'T.INV.2T':a=>F['T.INV']([1-num(a[0])/2,a[1]]),
    'CHISQ.DIST':a=>{const x=num(a[0]),k=num(a[1]);if(x<0||k<1)fail('#NUM!');return a[2]&&val(a[2])?gammp(k/2,x/2):Math.exp((k/2-1)*Math.log(x)-x/2-(k/2)*Math.log(2)-gammaln(k/2))},'CHISQ.DIST.RT':a=>{const x=num(a[0]),k=num(a[1]);if(x<0||k<1)fail('#NUM!');return 1-gammp(k/2,x/2)},
    TOCOL:a=>A2(a[0]).flat().map(v=>[v]),TOROW:a=>[A2(a[0]).flat()],VSTACK:a=>stk(a,false),HSTACK:a=>stk(a,true),
    TAKE:a=>{let t=A2(a[0]);const r=num(a[1]),c=a[2]!==undefined?num(a[2]):null;t=r>=0?t.slice(0,r):t.slice(r);if(c!=null)t=t.map(x=>c>=0?x.slice(0,c):x.slice(c));return t},
    DROP:a=>{let t=A2(a[0]);const r=num(a[1]),c=a[2]!==undefined?num(a[2]):null;t=r>=0?t.slice(r):t.slice(0,t.length+r);if(c!=null)t=t.map(x=>c>=0?x.slice(c):x.slice(0,x.length+c));return t},
    CHOOSECOLS:a=>{const t=A2(a[0]),ix=a.slice(1).flatMap(x=>flat(x)).map(Number);return t.map(r=>ix.map(i=>r[(i<0?r.length+i:i-1)]))},CHOOSEROWS:a=>{const t=A2(a[0]),ix=a.slice(1).flatMap(x=>flat(x)).map(Number);return ix.map(i=>t[i<0?t.length+i:i-1])},
    WRAPROWS:a=>{const v=A2(a[0]).flat(),n=num(a[1]),o=[];for(let i=0;i<v.length;i+=n)o.push(Array.from({length:n},(_,k)=>v[i+k]!==undefined?v[i+k]:{err:'#N/A'}));return o},
    RANDARRAY:a=>{const r=a[0]!==undefined?num(a[0]):1,c=a[1]!==undefined?num(a[1]):1,lo=a[2]!==undefined?num(a[2]):0,hi=a[3]!==undefined?num(a[3]):1,wh=a[4]&&val(a[4]);return Array.from({length:r},()=>Array.from({length:c},()=>wh?lo+Math.floor(Math.random()*(hi-lo+1)):lo+Math.random()*(hi-lo)))},
    SHEET:()=>1,SHEETS:()=>1,'WORKDAY.INTL':a=>F.WORKDAY([a[0],a[1],a[3]].filter(x=>x!==undefined)),'NETWORKDAYS.INTL':a=>F.NETWORKDAYS([a[0],a[1],a[3]].filter(x=>x!==undefined)),
    'ERROR.TYPE':a=>{const v=a[0]&&a[0].isRef?grid(a[0])[0][0]:null;const m={'#NULL!':1,'#DIV/0!':2,'#VALUE!':3,'#REF!':4,'#NAME?':5,'#NUM!':6,'#N/A':7};if(v&&v.err&&m[v.err])return m[v.err];fail('#N/A')},
    ISERR:a=>{try{const v=val(a[0]);return false}catch(e){return e.code!=='#N/A'&&!!e.code}}
  });

  const dbRows=a=>{const D=A2(a[0]),H=D[0].map(x=>String(x).toLowerCase()),fld=val(a[1]),fi=typeof fld==='number'?fld-1:H.indexOf(String(fld).toLowerCase());if(fi<0||fi>=H.length)fail('#VALUE!');
    const C=A2(a[2]),CH=C[0].map(x=>String(x).toLowerCase()),conds=C.slice(1).filter(r=>r.some(x=>x!==''&&x!=null));
    const rows=D.slice(1).filter(row=>!conds.length||conds.some(cr=>cr.every((cv,j)=>{if(cv===''||cv==null)return true;const ci=H.indexOf(CH[j]);if(ci<0)return false;return crit(cv)(row[ci])})));return rows.map(r=>r[fi])};
  const lin=(ys,xs)=>{const n=ys.length,mx=mean(xs),my=mean(ys);let sxy=0,sxx=0;xs.forEach((x,i)=>{sxy+=(x-mx)*(ys[i]-my);sxx+=(x-mx)**2});const m=sxy/sxx;return[m,my-m*mx]};
  const betacf=(a,b,x)=>{let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=200;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break}return h};
  const ibeta=(x,a,b)=>{if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(gammaln(a+b)-gammaln(a)-gammaln(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b};
  const tcdf=(t,v)=>{const x=v/(v+t*t),p=.5*ibeta(x,v/2,.5);return t>0?1-p:p};
  const tpdf=(t,v)=>Math.exp(gammaln((v+1)/2)-gammaln(v/2))/Math.sqrt(v*Math.PI)*Math.pow(1+t*t/v,-(v+1)/2);
  const gammp=(a,x)=>{if(x<=0)return 0;if(x<a+1){let ap=a,sm=1/a,del=sm;for(let n=0;n<500;n++){ap++;del*=x/ap;sm+=del;if(Math.abs(del)<Math.abs(sm)*1e-14)break}return sm*Math.exp(-x+a*Math.log(x)-gammaln(a))}let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}return 1-Math.exp(-x+a*Math.log(x)-gammaln(a))*h};
  const gammaln=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s2=1.000000000190015;for(const q of c)s2+=q/++y;return-t+Math.log(2.5066282746310005*s2/x)};
  Object.assign(F,{
    DSUM:a=>dbRows(a).filter(v=>typeof v==='number').reduce((s,v)=>s+v,0),DCOUNT:a=>dbRows(a).filter(v=>typeof v==='number').length,DCOUNTA:a=>dbRows(a).filter(v=>v!==''&&v!=null).length,
    DAVERAGE:a=>{const v=dbRows(a).filter(v=>typeof v==='number');if(!v.length)fail('#DIV/0!');return mean(v)},DMAX:a=>Math.max(...dbRows(a).filter(v=>typeof v==='number')),DMIN:a=>Math.min(...dbRows(a).filter(v=>typeof v==='number')),
    DGET:a=>{const v=dbRows(a);if(!v.length)fail('#VALUE!');if(v.length>1)fail('#NUM!');return v[0]},DPRODUCT:a=>dbRows(a).filter(v=>typeof v==='number').reduce((s,v)=>s*v,1),
    TREND:a=>{const y=N1(a[0]),x=a[1]!==undefined?N1(a[1]):y.map((_,i)=>i+1),nx=a[2]!==undefined?N1(a[2]):x,[m,b]=lin(y,x);return nx.map(v=>[m*v+b])},
    GROWTH:a=>{const y=N1(a[0]).map(Math.log),x=a[1]!==undefined?N1(a[1]):y.map((_,i)=>i+1),nx=a[2]!==undefined?N1(a[2]):x,[m,b]=lin(y,x);return nx.map(v=>[Math.exp(m*v+b)])},
    LINEST:a=>{const y=N1(a[0]),x=a[1]!==undefined?N1(a[1]):y.map((_,i)=>i+1),[m,b]=lin(y,x);return[[m,b]]},'FORECAST.LINEAR':a=>{const[m,b]=lin(N1(a[1]),N1(a[2]));return m*num(a[0])+b},
    AGGREGATE:a=>{const f=num(a[0]),vals=a.slice(2).flatMap(x=>flat(x)).filter(v=>typeof v==='number'),m={1:'AVERAGE',2:'COUNT',3:'COUNTA',4:'MAX',5:'MIN',6:'PRODUCT',7:'STDEV',8:'STDEV.P',9:'SUM',10:'VAR',11:'VAR.P',12:'MEDIAN',13:'MODE',14:'LARGE',15:'SMALL'}[f];if(!m)fail('#VALUE!');if(f===14||f===15)return F[m]([vals,a[1]]);return F[m]([vals])},
    FORMULATEXT:a=>{const x=a[0];if(x&&x.isRef){const raw=sheets[x.sh]&&sheets[x.sh][x.r1]&&sheets[x.sh][x.r1][x.c1];if(typeof raw==='string'&&raw[0]==='=')return raw}fail('#N/A')},
    ISFORMULA:a=>{const x=a[0];if(x&&x.isRef){const raw=sheets[x.sh]&&sheets[x.sh][x.r1]&&sheets[x.sh][x.r1][x.c1];return typeof raw==='string'&&raw[0]==='='}return false},ISREF:a=>!!(a[0]&&a[0].isRef),
    CELL:a=>{const t=str(a[0]).toLowerCase(),x=a[1];if(!(x&&x.isRef))fail('#VALUE!');if(t==='address')return'$'+colS(x.c1)+'$'+(x.r1+1);if(t==='row')return x.r1+1;if(t==='col')return x.c1+1;if(t==='contents'||t==='value')return cell(x.sh,x.r1,x.c1);if(t==='type'){const v=cell(x.sh,x.r1,x.c1);return v==null||v===''?'b':typeof v==='number'?'v':'l'}if(t==='width')return 8;return''},
    STANDARDIZE:a=>(num(a[0])-num(a[1]))/num(a[2]),GAMMALN:a=>gammaln(num(a[0])),ERF:a=>erf(num(a[0])),
    'BINOM.DIST':a=>{const k=num(a[0]),n=num(a[1]),p=num(a[2]);const pm2=x=>comb(n,x)*Math.pow(p,x)*Math.pow(1-p,n-x);if(a[3]&&val(a[3])){let t=0;for(let i=0;i<=k;i++)t+=pm2(i);return t}return pm2(k)},
    'POISSON.DIST':a=>{const k=num(a[0]),l=num(a[1]),pm2=x=>Math.exp(-l+x*Math.log(l)-gammaln(x+1));if(a[2]&&val(a[2])){let t=0;for(let i=0;i<=k;i++)t+=pm2(i);return t}return pm2(k)},
    'EXPON.DIST':a=>{const x=num(a[0]),l=num(a[1]);return a[2]&&val(a[2])?1-Math.exp(-l*x):l*Math.exp(-l*x)},BINOMDIST:a=>F['BINOM.DIST'](a),POISSON:a=>F['POISSON.DIST'](a),
    'CONFIDENCE.NORM':a=>ninv(1-num(a[0])/2)*num(a[1])/Math.sqrt(num(a[2])),
    MULTINOMIAL:a=>{const n=nums(a),t=n.reduce((s,v)=>s+v,0);return Math.round(n.reduce((p,v)=>p/fact(v),fact(t)))},SERIESSUM:a=>N1(a[3]).reduce((s,c,i)=>s+c*Math.pow(num(a[0]),num(a[1])+i*num(a[2])),0),
    UNICODE:a=>str(a[0]).codePointAt(0),ASC:a=>str(a[0]),DBCS:a=>str(a[0]),'T.DIST.2T':a=>{const x=Math.abs(num(a[0])),n=num(a[1]);const f=t=>Math.pow(1+t*t/n,-(n+1)/2);let s2=0;const N=4000,h2=x/N;for(let i=0;i<N;i++)s2+=f((i+.5)*h2)*h2;const c=Math.exp(gammaln((n+1)/2)-gammaln(n/2))/Math.sqrt(n*Math.PI);return 1-2*c*s2},
    AREAS:a=>1,ROWS:a=>arr(a[0]).length,HYPGEOMDIST:a=>{const s2=num(a[0]),n=num(a[1]),S=num(a[2]),N=num(a[3]);return comb(S,s2)*comb(N-S,n-s2)/comb(N,n)},
    'CHISQ.DIST.RT':a=>{const x=num(a[0]),k=num(a[1]);let s2=0;const N=4000,top=Math.max(x,1e-9),h2=top/N;const f=t=>Math.pow(t,k/2-1)*Math.exp(-t/2);for(let i=0;i<N;i++)s2+=f((i+.5)*h2)*h2;return 1-s2/(Math.pow(2,k/2)*Math.exp(gammaln(k/2)))}
  });
  // ---- Excel-də olan, burada çatmayan statistik, maliyyə və mühəndislik funksiyaları. Nəticələr Microsoft-un sənədlərindəki nümunələrlə yoxlanır (test/xlfn.mjs)
  const has=x=>x!==undefined&&x!==null,on1=x=>has(x)&&!!val(x),opt=(x,d)=>has(x)?num(x):d,NUMX=()=>fail('#NUM!'),chk=c=>c||NUMX();
  const root=(f,lo,hi)=>{const s=f(lo)>f(hi);for(let i=0;i<300;i++){const m=(lo+hi)/2;if(m===lo||m===hi)break;(f(m)<0)!==s?lo=m:hi=m}return(lo+hi)/2};
  const fcdf=(x,p,q)=>x<=0?0:ibeta(p*x/(p*x+q),p/2,q/2),lbeta=(a,b)=>gammaln(a)+gammaln(b)-gammaln(a+b),finv=(p,a,b)=>{chk(p>=0&&p<1);if(!p)return 0;let hi=1;while(fcdf(hi,a,b)<p&&hi<1e12)hi*=2;return root(x=>fcdf(x,a,b)-p,0,hi)};
  const chinv=(p,k)=>{chk(p>=0&&p<1);if(!p)return 0;let hi=k+1;while(gammp(k/2,hi/2)<p)hi*=2;return root(x=>gammp(k/2,x/2)-p,0,hi)},tinv=(p,v)=>{let hi=2;while(tcdf(hi,v)<p&&hi<1e9)hi*=2;let lo=-2;while(tcdf(lo,v)>p&&lo>-1e9)lo*=2;return root(x=>tcdf(x,v)-p,lo,hi)};
  const bpm=(k,n,p)=>p===0?+(k===0):p===1?+(k===n):Math.exp(gammaln(n+1)-gammaln(k+1)-gammaln(n-k+1)+k*Math.log(p)+(n-k)*Math.log(1-p));
  // tarix köməkçiləri: seriya nömrəsi ↔ il, ay, gün; istiqraz kuponunun dövrü
  const ymd=s=>{const d=new Date(Math.round((Math.floor(s)-25569)*864e5));return[d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()]},ser=(y,m,d)=>Date.UTC(y,m,d)/864e5+25569,eom=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const cpAdd=(s,n,end)=>{const[y,m,d]=ymd(s),t=new Date(Date.UTC(y,m+n,1)),L=eom(t.getUTCFullYear(),t.getUTCMonth());return ser(t.getUTCFullYear(),t.getUTCMonth(),end?L:Math.min(d,L))};
  const d30=(a,b,eu)=>{let[y1,m1,d1]=ymd(a),[y2,m2,d2]=ymd(b);if(eu){d1=Math.min(d1,30);d2=Math.min(d2,30)}else{const f1=m1===1&&d1===eom(y1,1);if(f1&&m2===1&&d2===eom(y2,1))d2=30;if(f1||d1===31)d1=30;if(d2===31&&d1===30)d2=30}return(y2-y1)*360+(m2-m1)*30+d2-d1};
  const days=(a,b,bs)=>bs===0?d30(a,b):bs===4?d30(a,b,1):b-a,yrDays=(a,b,bs)=>{if(bs===3)return 365;if(bs!==1)return 360;const y1=ymd(a)[0],y2=ymd(b)[0];let t=0;for(let y=y1;y<=y2;y++)t+=eom(y,1)===29?366:365;return b<=cpAdd(a,12)?((eom(y1,1)===29&&a<=ser(y1,1,29)&&b>=ser(y1,1,29))||(eom(y2,1)===29&&a<=ser(y2,1,29)&&b>=ser(y2,1,29))||(y1===y2&&eom(y1,1)===29)?366:365):t/(y2-y1+1)},yf=(a,b,bs)=>days(a,b,bs)/yrDays(a,b,bs);
  const coup=(s,m,f,bs)=>{s=Math.floor(s);m=Math.floor(m);chk(s<m&&[1,2,4].includes(f)&&bs>=0&&bs<=4);const[y,mo,d]=ymd(m),end=d===eom(y,mo),st=12/f;let n=1;while(cpAdd(m,-n*st,end)>s)n++;const p=cpAdd(m,-n*st,end),q=cpAdd(m,-(n-1)*st,end),E=bs===1?q-p:(bs===3?365:360)/f,A=days(p,s,bs);return{n,p,q,E,A,D:bs===0||bs===4?E-A:q-s}};
  const price=(s,m,r,y,R,f,bs)=>{const c=coup(s,m,f,bs),k=100*r/f,w=c.D/c.E;if(c.n===1)return(R+k)/(1+w*y/f)-k*c.A/c.E;let t=R/Math.pow(1+y/f,c.n-1+w);for(let i=0;i<c.n;i++)t+=k/Math.pow(1+y/f,i+w);return t-k*c.A/c.E};
  const dur=a=>{const[s,m,r,y,f]=a.slice(0,5).map(num),c=coup(s,m,f,opt(a[5],0)),w=c.D/c.E,k=100*r/f;let t=0,p=0;for(let i=0;i<c.n;i++){const cf=k+(i===c.n-1?100:0),v=cf/Math.pow(1+y/f,i+w);p+=v;t+=v*(i+w)/f}return[t/p,y,f]};
  const wkend=x=>{if(!has(x))return[5,6];const v=val(x);if(typeof v==='string'){if(!/^[01]{7}$/.test(v))fail('#VALUE!');return[...v].flatMap((c,i)=>c==='1'?[i]:[])}const n=Math.floor(num(x));if(n>=1&&n<=7)return[(n+4)%7,(n+5)%7];if(n>=11&&n<=17)return[(n-11+6)%7];return NUMX()},dow=s=>(Math.floor(s)+5)%7;
  // CONVERT: vahid → [qrup, SI əmsalı]
  const CU={};for(const[g,L]of Object.entries({m:'g:1 kg:1000 sg:14593.9029372064 lbm:453.59237 u:1.66053100460465e-24 ozm:28.349523125 grain:0.06479891 cwt:45359.237 shweight:45359.237 lcwt:50802.34544 stone:6350.29318 ton:907184.74 brton:1016046.9088 LTON:1016046.9088',d:'m:1 mi:1609.344 Nmi:1852 in:0.0254 ft:0.3048 yd:0.9144 ang:1e-10 ell:1.143 ly:9460730472580800 parsec:30856775812815500 pc:30856775812815500 Pica:0.000352777777777778 pica:0.00423333333333333 survey_mi:1609.34721869444',t:'yr:31557600 day:86400 d:86400 hr:3600 mn:60 min:60 sec:1 s:1',p:'Pa:1 p:1 atm:101325 at:101325 mmHg:133.322 psi:6894.75729316836 Torr:133.322368421053',f:'N:1 dyn:0.00001 dy:0.00001 lbf:4.4482216152605 pond:0.00980665',e:'J:1 e:0.0000001 c:4.184 cal:4.1868 eV:1.602176487e-19 ev:1.602176487e-19 HPh:2684519.53769617 hh:2684519.53769617 Wh:3600 wh:3600 flb:1.3558179483314 BTU:1055.05585262 btu:1055.05585262',w:'HP:745.69987158227 h:745.69987158227 PS:735.49875 W:1 w:1',v:'l:1 L:1 lt:1 tsp:0.00492892159375 tspm:0.005 tbs:0.01478676478125 oz:0.0295735295625 cup:0.2365882365 pt:0.473176473 us_pt:0.473176473 uk_pt:0.56826125 qt:0.946352946 uk_qt:1.1365225 gal:3.785411784 uk_gal:4.54609 m3:1000 m^3:1000 ft3:28.316846592 ft^3:28.316846592 in3:0.016387064 in^3:0.016387064 yd3:764.554857984 yd^3:764.554857984 barrel:158.987294928 bushel:35.23907016688',a:'m2:1 m^2:1 ha:10000 ar:100 uk_acre:4046.8564224 us_acre:4046.87260987425 ft2:0.09290304 ft^2:0.09290304 in2:0.00064516 in^2:0.00064516 yd2:0.83612736 yd^2:0.83612736 mi2:2589988.110336 mi^2:2589988.110336 Morgen:2500',b:'bit:1 byte:8',s:'m/s:1 m/sec:1 m/h:0.000277777777777778 m/hr:0.000277777777777778 mph:0.44704 kn:0.514444444444444 admkn:0.514773333333333'}))for(const q of L.split(' ')){const i=q.lastIndexOf(':');CU[q.slice(0,i)]=[g,+q.slice(i+1)]}
  const PX={Y:1e24,Z:1e21,E:1e18,P:1e15,T:1e12,G:1e9,M:1e6,k:1e3,h:100,da:10,e:10,d:.1,c:.01,m:1e-3,u:1e-6,n:1e-9,p:1e-12,f:1e-15,a:1e-18},BX={ki:1024,Mi:1024**2,Gi:1024**3,Ti:1024**4,Pi:1024**5};
  const unit=u=>{if(CU[u])return CU[u];for(const[p,k]of[...Object.entries(BX),...Object.entries(PX)])if(u.startsWith(p)){const b=u.slice(p.length),c=CU[b];if(c&&/^(g|u|m|m2|m\^2|m3|m\^3|s|sec|Pa|p|atm|at|mmHg|N|dyn|dy|pond|J|e|c|cal|eV|ev|Wh|wh|W|w|l|L|lt|ang|ly|pc|parsec|ar|bit|byte|m\/s|m\/h)$/.test(b)&&(!(p in BX)||c[0]==='b'))return[c[0],c[1]*k**(/2$/.test(b)?2:/3$/.test(b)?3:1)]}return fail('#N/A')};
  const TK={C:[1,273.15],cel:[1,273.15],F:[5/9,459.67],fah:[5/9,459.67],K:[1,0],kel:[1,0],Rank:[5/9,0],Reau:[1.25,218.52]};
  const cotf=(f,n)=>a=>{const x=num(a[0]);if(!x)fail('#DIV/0!');return f(x)};
  Object.assign(F,{
    'BETA.DIST':a=>{const[x,p,q]=a.slice(0,3).map(num),A=opt(a[4],0),B=opt(a[5],1),z=(x-A)/(B-A);chk(p>0&&q>0&&z>=0&&z<=1);return on1(a[3])?ibeta(z,p,q):Math.exp((p-1)*Math.log(z)+(q-1)*Math.log(1-z)-lbeta(p,q))/(B-A)},
    'BETA.INV':a=>{const[p,al,be]=a.slice(0,3).map(num),A=opt(a[3],0),B=opt(a[4],1);chk(p>0&&p<=1&&al>0&&be>0);return A+(B-A)*root(x=>ibeta(x,al,be)-p,0,1)},
    'BINOM.DIST.RANGE':a=>{const n=Math.floor(num(a[0])),p=num(a[1]),s=Math.floor(num(a[2])),e=Math.floor(opt(a[3],s));chk(p>=0&&p<=1&&s>=0&&e<=n&&s<=e);let t=0;for(let k=s;k<=e;k++)t+=bpm(k,n,p);return t},
    'BINOM.INV':a=>{const n=Math.floor(num(a[0])),p=num(a[1]),al=num(a[2]);chk(n>=0&&p>0&&p<1&&al>0&&al<1);let t=0;for(let k=0;k<=n;k++){t+=bpm(k,n,p);if(t>=al-1e-15)return k}return n},CRITBINOM:a=>F['BINOM.INV'](a),
    'CHISQ.INV':a=>chinv(num(a[0]),Math.floor(num(a[1]))),'CHISQ.INV.RT':a=>{const p=num(a[0]);chk(p>0&&p<=1);return chinv(1-p,Math.floor(num(a[1])))},'CHISQ.DIST.RT':a=>{const x=num(a[0]),k=Math.floor(num(a[1]));chk(x>=0&&k>=1);return 1-gammp(k/2,x/2)},
    'CHISQ.TEST':a=>{const o=A2(a[0]),e=A2(a[1]),R=o.length,C=o[0].length;if(e.length!==R||e[0].length!==C||R*C<2)fail('#N/A');let x=0;o.forEach((r,i)=>r.forEach((v,j)=>{if(!e[i][j])fail('#DIV/0!');x+=(v-e[i][j])**2/e[i][j]}));return 1-gammp((R>1&&C>1?(R-1)*(C-1):R*C-1)/2,x/2)},
    'CONFIDENCE.T':a=>{const al=num(a[0]),s=num(a[1]),n=Math.floor(num(a[2]));chk(al>0&&al<1&&s>0&&n>=1);if(n===1)fail('#DIV/0!');return tinv(1-al/2,n-1)*s/Math.sqrt(n)},'T.DIST.2T':a=>{const x=num(a[0]);chk(x>=0);return 2*(1-tcdf(x,Math.floor(num(a[1]))))},
    'F.DIST':a=>{const[x,p,q]=a.slice(0,3).map(num);chk(x>=0&&p>=1&&q>=1);return on1(a[3])?fcdf(x,p,q):Math.exp(p/2*Math.log(p)+q/2*Math.log(q)+(p/2-1)*Math.log(x)-(p+q)/2*Math.log(q+p*x)-lbeta(p/2,q/2))},'F.DIST.RT':a=>{const[x,p,q]=a.map(num);chk(x>=0&&p>=1&&q>=1);return 1-fcdf(x,p,q)},
    'F.INV':a=>finv(...a.map(num)),'F.INV.RT':a=>{const[p,x,y]=a.map(num);chk(p>0&&p<=1);return finv(1-p,x,y)},'F.TEST':a=>{const x=N1(a[0]),y=N1(a[1]);if(x.length<2||y.length<2)fail('#DIV/0!');const p=fcdf(varS(x)/varS(y),x.length-1,y.length-1);return 2*Math.min(p,1-p)},
    FISHERINV:a=>Math.tanh(num(a[0])),'HYPGEOM.DIST':a=>{const[s,n,S,N]=a.slice(0,4).map(x=>Math.floor(num(x)));chk(s>=0&&s<=Math.min(n,S)&&n<=N&&S<=N);const h=k=>k<Math.max(0,n-N+S)?0:comb(S,k)*comb(N-S,n-k)/comb(N,n);if(!on1(a[4]))return h(s);let t=0;for(let k=0;k<=s;k++)t+=h(k);return t},
    'LOGNORM.DIST':a=>{const[x,m,s]=a.slice(0,3).map(num);chk(x>0&&s>0);const z=(Math.log(x)-m)/s;return on1(a[3])?ncdf(z):normPdf(z)/(x*s)},'LOGNORM.INV':a=>Math.exp(num(a[1])+num(a[2])*ninv(num(a[0]))),
    'NEGBINOM.DIST':a=>{const f=Math.floor(num(a[0])),s=Math.floor(num(a[1])),p=num(a[2]);chk(f>=0&&s>=1&&p>0&&p<1);const m=k=>Math.exp(gammaln(k+s)-gammaln(k+1)-gammaln(s)+s*Math.log(p)+k*Math.log(1-p));if(!on1(a[3]))return m(f);let t=0;for(let k=0;k<=f;k++)t+=m(k);return t},
    'WEIBULL.DIST':a=>{const[x,p,b]=a.slice(0,3).map(num);chk(x>=0&&p>0&&b>0);const e=Math.exp(-((x/b)**p));return on1(a[3])?1-e:p/b**p*x**(p-1)*e},PHI:a=>normPdf(num(a[0])),PEARSON:a=>F.CORREL(a),
    'MODE.MULT':a=>{const n=nums(a),c=new Map();n.forEach(x=>c.set(x,(c.get(x)||0)+1));const m=Math.max(...c.values());if(m<2)fail('#N/A');return[...c].filter(x=>x[1]===m).map(x=>[x[0]])},
    'PERCENTRANK.EXC':a=>{const n=sorted(N1(a[0])),x=num(a[1]),d=10**opt(a[2],3);if(x<n[0]||x>n.at(-1))fail('#N/A');const i=n.indexOf(x);let k;if(i>=0)k=i+1;else{const j=n.findIndex(v=>v>x);k=j+(x-n[j-1])/(n[j]-n[j-1])}return Math.floor(k/(n.length+1)*d+1e-9)/d},
    'QUARTILE.EXC':a=>F['PERCENTILE.EXC']([a[0],Math.floor(num(a[1]))/4]),PERMUTATIONA:a=>Math.floor(num(a[0]))**Math.floor(num(a[1])),'SKEW.P':a=>{const n=nums(a),m=mean(n),s=Math.sqrt(varS(n,true));if(n.length<3||!s)fail('#DIV/0!');return mean(n.map(v=>((v-m)/s)**3))},
    LOGEST:a=>{const y=N1(a[0]);chk(y.every(v=>v>0));const x=has(a[1])?N1(a[1]):y.map((_,i)=>i+1),[m,b]=lin(y.map(Math.log),x);return[[Math.exp(m),Math.exp(b)]]},
    DSTDEV:a=>Math.sqrt(varS(dbRows(a).filter(v=>typeof v==='number'))),DVAR:a=>varS(dbRows(a).filter(v=>typeof v==='number')),DSTDEVP:a=>Math.sqrt(varS(dbRows(a).filter(v=>typeof v==='number'),true)),DVARP:a=>varS(dbRows(a).filter(v=>typeof v==='number'),true),
    COT:cotf(x=>1/Math.tan(x)),CSC:cotf(x=>1/Math.sin(x)),COTH:cotf(x=>1/Math.tanh(x)),CSCH:cotf(x=>1/Math.sinh(x)),SEC:a=>1/Math.cos(num(a[0])),SECH:a=>1/Math.cosh(num(a[0])),ACOT:a=>Math.PI/2-Math.atan(num(a[0])),'ISO.CEILING':a=>{const s=Math.abs(opt(a[1],1));return s?Math.ceil(num(a[0])/s-1e-12)*s:0},
    CONVERT:a=>{const x=num(a[0]),f=str(a[1]),t=str(a[2]);if(TK[f]&&TK[t]){const k=(x+TK[f][1])*TK[f][0];return Math.round((k/TK[t][0]-TK[t][1])*1e10)/1e10}const p=unit(f),q=unit(t);if(p[0]!==q[0])fail('#N/A');return x*p[1]/q[1]},
    ENCODEURL:a=>encodeURIComponent(str(a[0])).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()),
    PDURATION:a=>{const[r,p,f]=a.map(num);chk(r>0&&p>0&&f>0);return(Math.log(f)-Math.log(p))/Math.log(1+r)},RRI:a=>{const[n,p,f]=a.map(num);chk(n>0&&p);return(f/p)**(1/n)-1},
    VDB:a=>{const[c,s,l,b,e]=a.slice(0,5).map(num),f=opt(a[5],2),ns=on1(a[6]);chk(c>=0&&s>=0&&l>0&&b>=0&&b<=e&&e<=l);let t=0,v=c;for(let i=0;i<Math.ceil(e);i++){let d=Math.min(v*f/l,Math.max(0,v-s));if(!ns)d=Math.max(d,Math.min((v-s)/(l-i),Math.max(0,v-s)));t+=d*Math.max(0,Math.min(e,i+1)-Math.max(b,i));v-=d}return t},
    AMORLINC:a=>{const[c,d,f,s,p,r]=a.slice(0,6).map(num),o=c*r*yf(d,f,opt(a[6],0));if(p===0)return Math.min(o,c-s);let left=c-s-o;for(let i=1;i<p;i++)left-=c*r;return Math.max(0,Math.min(c*r,left))},
    ACCRINT:a=>{const[i,,s,r]=a.slice(0,4).map(num),p=opt(a[4],1000),bs=opt(a[6],0);chk(s>i&&r>0&&p>0);return p*r*yf(i,s,bs)},DISC:a=>{const[s,m,p,r]=a.slice(0,4).map(num);chk(s<m&&p>0&&r>0);return(r-p)/r/yf(s,m,opt(a[4],0))},
    INTRATE:a=>{const[s,m,i,r]=a.slice(0,4).map(num);chk(s<m&&i>0);return(r-i)/i/yf(s,m,opt(a[4],0))},RECEIVED:a=>{const[s,m,i,d]=a.slice(0,4).map(num);chk(s<m&&i>0&&d>0);return i/(1-d*yf(s,m,opt(a[4],0)))},
    COUPNUM:a=>coup(num(a[0]),num(a[1]),num(a[2]),opt(a[3],0)).n,COUPPCD:a=>coup(num(a[0]),num(a[1]),num(a[2]),opt(a[3],0)).p,COUPNCD:a=>coup(num(a[0]),num(a[1]),num(a[2]),opt(a[3],0)).q,
    PRICE:a=>price(...a.slice(0,6).map(num),opt(a[6],0)),YIELD:a=>{const[s,m,r,p,R,f]=a.slice(0,6).map(num),bs=opt(a[6],0);chk(p>0&&R>0);return root(y=>price(s,m,r,y,R,f,bs)-p,-.99*Math.min(1,f),10)},DURATION:a=>dur(a)[0],MDURATION:a=>{const[d,y,f]=dur(a);return d/(1+y/f)},
    'WORKDAY.INTL':a=>{let s=Math.floor(num(a[0])),n=Math.trunc(num(a[1]));const w=wkend(a[2]),H=has(a[3])?N1(a[3]):[];if(w.length>6)fail('#VALUE!');const st=Math.sign(n);while(n){s+=st;if(!w.includes(dow(s))&&!H.includes(s))n-=st}return s},
    'NETWORKDAYS.INTL':a=>{let s=Math.floor(num(a[0])),e=Math.floor(num(a[1])),k=1;const w=wkend(a[2]),H=has(a[3])?N1(a[3]):[];if(s>e){[s,e]=[e,s];k=-1}let t=0;for(let d=s;d<=e;d++)if(!w.includes(dow(d))&&!H.includes(d))t++;return k*t},
    SHEETS:a=>a[0]&&a[0].isRef?1:Object.keys(sheets).length,SHEET:a=>a[0]&&a[0].isRef?Object.keys(sheets).indexOf(a[0].sh)+1:Object.keys(sheets).indexOf(current)+1
  });
  function subtotal(code,refs){const k=code%100;const v=nums(refs.map(x=>{if(!(x&&x.isRef))return x;const o=[];for(let r=x.r1;r<=x.r2;r++)for(let c=x.c1;c<=x.c2;c++){const raw=sheets[x.sh]&&sheets[x.sh][r]&&sheets[x.sh][r][c];if(typeof raw==='string'&&/^=\s*SUBTOTAL\(/i.test(raw))continue;o.push(cell(x.sh,r,c))}return[o]}));const m={1:avg,2:x=>x.length,3:null,4:mx,5:mn,9:sum};
    if(k===3)return refs.flatMap(flat).filter(x=>x!=null).length;return(m[k]||fail('#VALUE!'))(v)}
  // ---- Yeni funksiyalar (Excel 365): REGEX*, PERCENTOF, TRIMRANGE, VALUETOTEXT, ARRAYTOTEXT, T.TEST ----
  const omit=x=>x===undefined||x===null||x==='';
  const rx=(p,cs)=>{try{return new RegExp(p,(!omit(cs)&&num(cs)===1?'i':'')+'u')}catch(_){fail('#VALUE!')}};
  const txtOf=(x,strict)=>x==null?'':isErr(x)?x.err:typeof x==='boolean'?(x?'TRUE':'FALSE'):typeof x==='string'?(strict?'"'+x.replace(/"/g,'""')+'"':x):String(Math.round(x*1e10)/1e10);
  Object.assign(F,{
    REGEXTEST:a=>{const re=rx(str(a[1]),a[2]),v=val(a[0]),t=x=>re.test(x==null?'':String(x));return Array.isArray(v)?v.map(r=>r.map(t)):t(v)},
    REGEXEXTRACT:a=>{const t=str(a[0]),mode=omit(a[2])?0:num(a[2]),re=rx(str(a[1]),a[3]);
      if(mode===1){const all=[...t.matchAll(new RegExp(re.source,re.flags+'g'))].map(m=>[m[0]]);return all.length?all:fail('#N/A')}
      const m=t.match(re);if(!m)fail('#N/A');if(mode===2){const g=m.slice(1);return g.length?[g.map(x=>x??'')]:fail('#N/A')}return m[0]},
    REGEXREPLACE:a=>{const t=str(a[0]),re=rx(str(a[1]),a[4]),rp=str(a[2]),occ=omit(a[3])?0:num(a[3]),G=new RegExp(re.source,re.flags+'g');
      if(!occ)return t.replace(G,rp);const ms=[...t.matchAll(G)],m=ms[occ>0?occ-1:ms.length+occ];if(!m)return t;
      return t.slice(0,m.index)+m[0].replace(new RegExp(re.source,re.flags),rp)+t.slice(m.index+m[0].length)},
    PERCENTOF:a=>{const p=sum(nums([a[0]])),q=sum(nums([a[1]]));if(!q)fail('#DIV/0!');return p/q},
    TRIMRANGE:a=>{const g=arr(a[0]),rm=omit(a[1])?3:num(a[1]),cm=omit(a[2])?3:num(a[2]),E=v=>v==null||v==='';
      let r0=0,r1=g.length-1,c0=0,c1=Math.max(0,...g.map(r=>r.length))-1;const rowE=r=>g[r].every(E),colE=c=>g.every(r=>E(r[c]));
      if(rm&1)while(r0<=r1&&rowE(r0))r0++;if(rm&2)while(r1>=r0&&rowE(r1))r1--;if(cm&1)while(c0<=c1&&colE(c0))c0++;if(cm&2)while(c1>=c0&&colE(c1))c1--;
      if(r0>r1||c0>c1)fail('#REF!');return g.slice(r0,r1+1).map(r=>r.slice(c0,c1+1).map(v=>v??''))},
    VALUETOTEXT:a=>{const v=val(a[0]),f=!omit(a[1])&&num(a[1])===1;return Array.isArray(v)?v.map(r=>r.map(x=>txtOf(x,f))):txtOf(v,f)},
    ARRAYTOTEXT:a=>{const g=arr(a[0]),f=!omit(a[1])&&num(a[1])===1;return f?'{'+g.map(r=>r.map(x=>txtOf(x,true)).join(',')).join(';')+'}':g.flat().map(x=>txtOf(x,false)).join(', ')},
    'T.TEST':a=>{const x=nums([a[0]]),y=nums([a[1]]),tails=num(a[2]),type=num(a[3]);if(![1,2].includes(tails)||![1,2,3].includes(type))fail('#NUM!');if(x.length<2||y.length<2)fail('#DIV/0!');
      const mean=v=>sum(v)/v.length,vr=v=>{const m=mean(v);return v.reduce((q,w)=>q+(w-m)**2,0)/(v.length-1)};let t,df;
      if(type===1){if(x.length!==y.length)fail('#N/A');const d=x.map((v,i)=>v-y[i]);t=mean(d)/Math.sqrt(vr(d)/d.length);df=d.length-1}
      else if(type===2){const n1=x.length,n2=y.length,sp=((n1-1)*vr(x)+(n2-1)*vr(y))/(n1+n2-2);t=(mean(x)-mean(y))/Math.sqrt(sp*(1/n1+1/n2));df=n1+n2-2}
      else{const p=vr(x)/x.length,q=vr(y)/y.length;t=(mean(x)-mean(y))/Math.sqrt(p+q);df=(p+q)**2/(p*p/(x.length-1)+q*q/(y.length-1))}
      if(!isFinite(t))fail('#DIV/0!');const p2=F['T.DIST.2T']([Math.abs(t),df]);return tails===1?p2/2:p2}
  });
  F.TTEST=F['T.TEST'];
  // GROUPBY(sətir_sahələri; dəyərlər; funksiya; [başlıqlar]; [cəm_dərinliyi]; [sıralama]; [filtr])
  // PIVOTBY(sətir_sahələri; sütun_sahələri; dəyərlər; funksiya; [başlıqlar]; [sətir_cəmi]; [sətir_sırası]; [sütun_cəmi]; [sütun_sırası]; [filtr])
  function groupBy(kind,A,e,lamArg){const P=kind==='PIVOTBY';
    const o=(i,d)=>{if(!A[i])return d;try{const v=val(e(i));return omit(v)?d:v}catch(x){return d}};
    let rf=arr(e(0)),cf=P?arr(e(1)):null,vs=arr(e(P?2:1));const fn=lamArg(P?3:2);if(!fn||!fn.lam)fail('#VALUE!');
    if(rf.length!==vs.length||(P&&cf.length!==vs.length))fail('#VALUE!');
    let hd=o(P?4:3,null);if(hd===null)hd=vs.length>1&&vs[0].every(v=>typeof v==='string')&&vs[1].some(v=>typeof v==='number')?3:0;hd=num(hd);
    let H=null;if(hd===1||hd===3){H={r:rf[0],c:P?cf[0]:null,v:vs[0]};rf=rf.slice(1);vs=vs.slice(1);if(P)cf=cf.slice(1)}
    const fl=A[P?9:6]?arr(e(P?9:6)).flat():null;let idx=rf.map((_,i)=>i);if(fl){const off=H?1:0;idx=idx.filter(i=>bool(fl[i+off]??fl[i]))}
    const agg=list=>{const v=callLam(fn,[list.map(x=>[x])]);if(Array.isArray(v))fail('#CALC!');return isErr(v)?v:v};
    const keyOf=row=>JSON.stringify(row.map(x=>x??''));const label=row=>row.map(x=>x??'');
    const groups=(rows,src)=>{const m=new Map();for(const i of rows){const k=keyOf(src[i]);if(!m.has(k))m.set(k,{key:label(src[i]),rows:[]});m.get(k).rows.push(i)}return[...m.values()]};
    const sorter=(ord,keyLen)=>(x,y)=>{const k=Math.abs(ord)-1,d=ord<0?-1:1;const ax=x.sortKey[k],bx=y.sortKey[k];return d*compare(ax??'',bx??'')};
    const rT=num(o(P?5:4,1)),rS=num(o(P?6:5,1));
    if(!P){const G=groups(idx,rf),nv=vs[0]?vs[0].length:0;
      G.forEach(g=>{g.vals=Array.from({length:nv},(_,c)=>agg(g.rows.map(i=>vs[i][c])));g.sortKey=[...g.key,...g.vals]});
      if(rS)G.sort(sorter(rS));const out=G.map(g=>[...g.key,...g.vals]);
      if(rT){const tot=['Total',...Array(rf[0].length-1).fill(''),...Array.from({length:nv},(_,c)=>agg(idx.map(i=>vs[i][c])))];rT<0?out.unshift(tot):out.push(tot)}
      if(hd===3||hd===2)out.unshift(hd===3?[...H.r.map(x=>x??''),...H.v.map(x=>x??'')]:[...rf[0].map((_,k)=>'Row '+(k+1)),...(vs[0]||[]).map((_,k)=>'Value '+(k+1))]);
      return out.length?out:fail('#CALC!')}
    const R=groups(idx,rf),C=groups(idx,cf);R.forEach(g=>g.sortKey=g.key);C.forEach(g=>g.sortKey=g.key);
    if(rS)R.sort(sorter(rS));const cS=num(o(8,1)),cT=num(o(7,1));if(cS)C.sort(sorter(cS));
    const cell2=(ri,ci)=>{const rows=ri.filter(i=>ci.includes(i));return rows.length?agg(rows.map(i=>vs[i][0])):''};
    const k=rf[0].length,head=[...Array(k).fill(''),...C.map(c=>c.key.join(' ')),...(cT?['Total']:[])];
    if(hd===3&&H)head.splice(0,k,...H.r.map(x=>x??''));
    const body=R.map(r=>[...r.key,...C.map(c=>cell2(r.rows,c.rows)),...(cT?[agg(r.rows.map(i=>vs[i][0]))]:[])]);
    if(rT){const tot=['Total',...Array(k-1).fill(''),...C.map(c=>agg(c.rows.map(i=>vs[i][0]))),...(cT?[agg(idx.map(i=>vs[i][0]))]:[])];rT<0?body.unshift(tot):body.push(tot)}
    return[head,...body]}
  // ---- FORECAST.ETS: aditiv Holt-Winters (səviyyə + trend + mövsüm) ----
  function etsPrep(vals,tl,seasonArg,comp){const v=N1(vals),t=N1(tl);if(v.length!==t.length)fail('#N/A');if(v.length<3)fail('#NUM!');
    const mp=new Map();t.forEach((x,i)=>{if(!mp.has(x))mp.set(x,[]);mp.get(x).push(v[i])});const ts=[...mp.keys()].sort((a,b)=>a-b),ys=ts.map(k=>{const q=mp.get(k);return q.reduce((s,y)=>s+y,0)/q.length});
    const d=ts.slice(1).map((x,i)=>x-ts[i]);const cnt={};d.forEach(x=>{const k=Math.round(x*1e6)/1e6;cnt[k]=(cnt[k]||0)+1});const step=+Object.entries(cnt).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];if(!(step>0))fail('#NUM!');
    const y=[];for(let i=0;i<ts.length;i++){if(i){const gap=Math.round((ts[i]-ts[i-1])/step);if(Math.abs((ts[i]-ts[i-1])/step-gap)>1e-6)fail('#NUM!');for(let k=1;k<gap;k++)y.push(comp===0?0:ys[i-1]+(ys[i]-ys[i-1])*k/gap)}y.push(ys[i])}
    let m=seasonArg==null?1:Math.round(seasonArg);if(m<0||m>8760)fail('#NUM!');if(m===1)m=etsSeason(y);if(m&&y.length<2*m)m=0;return{y,t0:ts[0],tN:ts[ts.length-1],step,m}}
  function etsSeason(y){const n=y.length;if(n<6)return 0;const xm=(n-1)/2,ym=y.reduce((s,v)=>s+v,0)/n;let sxy=0,sxx=0;y.forEach((v,i)=>{sxy+=(i-xm)*(v-ym);sxx+=(i-xm)**2});const b=sxy/sxx,r=y.map((v,i)=>v-(ym+b*(i-xm)));
    const v0=r.reduce((s,v)=>s+v*v,0);if(v0<1e-12)return 0;const ac=L=>{let s2=0;for(let i=L;i<n;i++)s2+=r[i]*r[i-L];return s2/v0};let best=0,bv=0.25;for(let L=2;L<=Math.floor(n/2);L++){const a=ac(L);if(a>bv&&a>=ac(L-1)&&(L+1>Math.floor(n/2)||a>=ac(L+1))){bv=a;best=L}}return best}
  function etsFit(y,m){const n=y.length;
    const run=(al,be,ga,keep)=>{let l,b,S=[],sse=0,res=[];if(m){const a1=y.slice(0,m).reduce((s,v)=>s+v,0)/m,a2=y.slice(m,2*m).reduce((s,v)=>s+v,0)/m;b=(a2-a1)/m;l=a1+b*(m-1)/2;S=y.slice(0,m).map((v,i)=>v-(a1+b*(i-(m-1)/2)))}else{l=y[0];b=y[1]-y[0]}
      for(let t=m?m:1;t<n;t++){const s0=m?S[t-m]:0,f=l+b+s0,e=y[t]-f;sse+=e*e;if(keep)res.push(e);const l2=al*(y[t]-s0)+(1-al)*(l+b);b=be*(l2-l)+(1-be)*b;if(m)S[t]=ga*(y[t]-l2)+(1-ga)*s0;l=l2}
      return{sse,l,b,S,res,al,be,ga}};
    let best=null;const G=[.05,.15,.3,.5,.7,.9],B=[0,.05,.15,.3,.5],Gm=m?[0,.05,.15,.3,.5,.8]:[0];
    for(const al of G)for(const be of B)for(const ga of Gm){const r=run(al,be,ga);if(!best||r.sse<best.sse)best=r}
    let p=[best.al,best.be,best.ga],h=.05;for(let it=0;it<60&&h>1e-4;it++){let imp=false;for(let k=0;k<(m?3:2);k++)for(const dd of[-h,h]){const q=p.slice();q[k]=Math.min(1,Math.max(0,q[k]+dd));const r=run(q[0],q[1],q[2]);if(r.sse<best.sse-1e-12){best=r;p=q;imp=true}}if(!imp)h/=2}
    return run(p[0],p[1],p[2],true)}
  const etsAt=(fit,P,tgt)=>{const h=(tgt-P.tN)/P.step;if(!(h>=0))fail('#NUM!');const n=P.y.length,f=k=>k===0?P.y[n-1]:fit.l+k*fit.b+(P.m?fit.S[n-P.m+((k-1)%P.m)]:0);const lo=Math.floor(h),hi=Math.ceil(h);return lo===hi?f(lo):f(lo)+(f(hi)-f(lo))*(h-lo)};
  const etsArgs=a=>[omit(a[3])?1:num(a[3]),omit(a[4])?1:num(a[4])];
  Object.assign(F,{
    'FORECAST.ETS':a=>{const[se,co]=etsArgs(a),P=etsPrep(a[1],a[2],se,co),fit=etsFit(P.y,P.m),tv=val(a[0]);return Array.isArray(tv)?tv.map(r=>r.map(t=>etsAt(fit,P,+t))):etsAt(fit,P,num(a[0]))},
    'FORECAST.ETS.CONFINT':a=>{const cl=omit(a[3])?.95:num(a[3]);if(!(cl>0&&cl<1))fail('#NUM!');const se=omit(a[4])?1:num(a[4]),co=omit(a[5])?1:num(a[5]),P=etsPrep(a[1],a[2],se,co),fit=etsFit(P.y,P.m);
      const n=fit.res.length;if(n<2)fail('#NUM!');const sg=Math.sqrt(fit.res.reduce((s,e)=>s+e*e,0)/n),h=Math.max(1,Math.ceil((num(a[0])-P.tN)/P.step));let v=1;for(let j=1;j<h;j++)v+=(fit.al*(1+j*fit.be)+(P.m&&j%P.m===0?fit.ga:0))**2;return ninv((1+cl)/2)*sg*Math.sqrt(v)},
    'FORECAST.ETS.SEASONALITY':a=>{const P=etsPrep(a[0],a[1],1,omit(a[2])?1:num(a[2]));return P.m},
    'FORECAST.ETS.STAT':a=>{const P=etsPrep(a[0],a[1],omit(a[3])?1:num(a[3]),omit(a[4])?1:num(a[4])),fit=etsFit(P.y,P.m),k=num(a[2]),n=fit.res.length,e=fit.res;
      const mse=e.reduce((s,x)=>s+x*x,0)/n,ys=P.y.slice(P.y.length-n),mae=e.reduce((s,x)=>s+Math.abs(x),0)/n,nv=P.y.slice(1).reduce((s,v,i)=>s+Math.abs(v-P.y[i]),0)/(P.y.length-1);
      return({1:fit.al,2:fit.be,3:fit.ga,4:nv?mae/nv:0,5:e.reduce((s,x,i)=>s+Math.abs(x/(ys[i]||1)),0)/n,6:e.reduce((s,x,i)=>{const fv=ys[i]-x,dd=Math.abs(ys[i])+Math.abs(fv);return s+(dd?2*Math.abs(x)/dd:0)},0)/n,7:mae,8:Math.sqrt(mse)})[k]??fail('#NUM!')}
  });
  function callLam(lm,vals){if(lm.native){const v=lm.native(vals);return Array.isArray(v)&&v.length===1&&v[0].length===1?v[0][0]:v}const old={};try{lm.ps.forEach((p,i)=>{old[p]=LETS[p];LETS[p]=vals[i]});const v=ev(lm.body,lm.cur);return Array.isArray(v)&&v.length===1&&v[0].length===1?v[0][0]:v}finally{for(const k in old){if(old[k]===undefined)delete LETS[k];else LETS[k]=old[k]}}}
  function ev(n,cur){
    if(n.arr){const w=Math.max(...n.arr.map(r=>r.length));if(n.arr.some(r=>r.length!==w))fail('#N/A');return n.arr.map(r=>r.map(x=>val(ev(x,cur))))}
    if('lit'in n)return n.lit;if(n.nm){const up=n.nm.toUpperCase();if(up in LETS)return LETS[up];const t=NAMES[up];if(!t)fail('#NAME?');return ev(parse(tokenize(t)),cur)}if(n.ref)return mkref(n.ref,cur);if(n.sref){const a=mkref(n.sref,cur),v=cell(a.sh,a.r1,a.c1);if(!Array.isArray(v))fail('#REF!');const m=spillMap(a.sh);if(m&&m.blk.has(a.r1+','+a.c1))fail('#SPILL!');return{isRef:true,sh:a.sh,r1:a.r1,c1:a.c1,r2:a.r1+v.length-1,c2:a.c1+(v[0]||[]).length-1}}if(n.cref)return mkcref(n.cref,cur);if(n.neg)return lift(ev(n.neg,cur),0,a=>-num(a));
    if(n.o){if(n.o===':'){const a=ev(n.a,cur);let b=ev(n.b,cur);if(!a.isRef||!b.isRef)fail('#REF!');const sh=a.sh;
        return{isRef:true,sh,r1:Math.min(a.r1,b.r1),r2:Math.max(a.r2,b.r2),c1:Math.min(a.c1,b.c1),c2:Math.max(a.c2,b.c2)}}
      return lift(ev(n.a,cur),ev(n.b,cur),OPS[n.o])}
    const A=n.args,e=i=>ev(A[i],cur),lamArg=i=>{const x=A[i];if(x&&x.nm){const up=x.nm.toUpperCase();if(!(up in LETS)&&!NAMES[up]&&F[up])return{lam:true,native:F[up]}}return e(i)};
    switch(n.fn){
      case'IF':{const c=val(e(0));if(Array.isArray(c))return c.map((r,i)=>r.map((v,j)=>v?val(e(1)):A[2]?val(e(2)):false));return bool(c)?e(1):A[2]?e(2):false}
      case'IFNA':try{const v=val(e(0));return v}catch(x){if(x instanceof XErr&&x.code==='#N/A')return e(1);throw x}
      case'ISERROR':try{const v=val(e(0));return Array.isArray(v)?v.map(r=>r.map(isErr)):!!isErr(v)}catch(x){if(x instanceof XErr)return true;throw x}
      case'ISNA':try{const v=val(e(0));return !!(isErr(v)&&v.err==='#N/A')}catch(x){if(x instanceof XErr)return x.code==='#N/A';throw x}
      case'COLUMN':{if(!A.length&&pos)return pos[1]+1;const r=A.length?e(0):fail('#VALUE!');return r.c1===r.c2?r.c1+1:[Array.from({length:r.c2-r.c1+1},(_,i)=>r.c1+i+1)]}
      case'TRUE':return true;case'FALSE':return false;
      case'IFS':for(let i=0;i<A.length;i+=2)if(bool(e(i)))return e(i+1);return fail('#N/A');
      case'IFERROR':try{const v=val(e(0));if(Array.isArray(v)&&v.flat().some(isErr))return e(1);return v}catch(x){if(!(x instanceof XErr))throw x;return e(1)}
      case'SWITCH':{const v=val(e(0));let i=1;for(;i+1<A.length;i+=2)if(compare(v,val(e(i)))===0)return e(i+1);return i<A.length?e(i):fail('#N/A')}
      case'ROW':{if(!A.length&&pos)return pos[0]+1;const r=A.length?e(0):fail('#VALUE!');return r.r1===r.r2?r.r1+1:Array.from({length:r.r2-r.r1+1},(_,i)=>[r.r1+i+1])}
      case'LET':{const old={};try{for(let i=0;i+1<A.length;i+=2){const nm=A[i].nm&&A[i].nm.toUpperCase();if(!nm)fail('#NAME?');if(!(nm in old))old[nm]=LETS[nm];const v=ev(A[i+1],cur);LETS[nm]=v}return ev(A[A.length-1],cur)}finally{for(const k in old){if(old[k]===undefined)delete LETS[k];else LETS[k]=old[k]}}}
      case'LAMBDA':{const ps=A.slice(0,-1).map(x=>x.nm&&x.nm.toUpperCase());if(ps.some(x=>!x))fail('#VALUE!');return{lam:true,ps,body:A[A.length-1],cur}}
      case'MAP':{const lm=lamArg(A.length-1);if(!lm||!lm.lam)fail('#VALUE!');const ars=A.slice(0,-1).map((_,i)=>arr(e(i))),R=ars[0].length,C=ars[0][0].length;return Array.from({length:R},(_,r)=>Array.from({length:C},(_,c)=>callLam(lm,ars.map(t=>t[r][c]))))}
      case'REDUCE':{const lm=lamArg(2);if(!lm||!lm.lam)fail('#VALUE!');let acc=e(0);for(const row of arr(e(1)))for(const v of row)acc=callLam(lm,[acc,v]);return acc}
      case'SCAN':{const lm=lamArg(2);if(!lm||!lm.lam)fail('#VALUE!');let acc=e(0);return arr(e(1)).map(row=>row.map(v=>acc=callLam(lm,[acc,v])))}
      case'BYROW':{const lm=lamArg(1);if(!lm||!lm.lam)fail('#VALUE!');return arr(e(0)).map(row=>[callLam(lm,[[row]])])}
      case'BYCOL':{const lm=lamArg(1);if(!lm||!lm.lam)fail('#VALUE!');const t=arr(e(0));return[t[0].map((_,c)=>callLam(lm,[t.map(r=>[r[c]])]))]}
      case'MAKEARRAY':{const R=num(e(0)),C=num(e(1)),lm=lamArg(2);if(!lm||!lm.lam)fail('#VALUE!');return Array.from({length:R},(_,r)=>Array.from({length:C},(_,c)=>callLam(lm,[r+1,c+1])))}
      case'INDIRECT':{const t=str(e(0)).replace(/\$/g,''),m=/^(?:'?([^'!]+)'?!)?([A-Za-z]+\d+)(?::([A-Za-z]+\d+))?$/.exec(t.trim());if(!m)fail('#REF!');const a1=mkref((m[1]?m[1]+'!':'')+m[2],cur);if(m[3]){const b1=mkref(m[3],cur);return{isRef:true,sh:a1.sh,r1:Math.min(a1.r1,b1.r1),r2:Math.max(a1.r1,b1.r1),c1:Math.min(a1.c1,b1.c1),c2:Math.max(a1.c1,b1.c1)}}return a1}
      case'OFFSET':{const b=e(0),dr=val(e(1)),dc=val(e(2));const mk=d=>({isRef:true,sh:b.sh,r1:b.r1+d,r2:b.r2+d,c1:b.c1+num(dc),c2:b.c2+num(dc)});return Array.isArray(dr)?{multi:dr.map(x=>mk(x[0]))}:mk(num(dr))}
      case'SUBTOTAL':{const code=num(e(0)),refs=A.slice(1).map(x=>ev(x,cur));if(refs[0]&&refs[0].multi)return refs[0].multi.map(r=>[subtotal(code,[r])]);return subtotal(code,refs)}
      case'SUMPRODUCT':{const l=A.map((_,i)=>arr(e(i)).flat());return sum(l[0].map((_,i)=>l.reduce((p,a)=>p*(typeof a[i]==='number'||typeof a[i]==='boolean'?+a[i]:0),1)))}
      case'GROUPBY':case'PIVOTBY':return groupBy(n.fn,A,e,lamArg);
      case'XLOOKUP':return F.XLOOKUP([e(0),e(1),e(2)],A.map((x,i)=>A[i]&&(()=>e(i))));
    }
    let f=F[n.fn];if(!f){const up=n.fn.toUpperCase();let lm=LETS[up];if(!(lm&&lm.lam)&&NAMES[up]){const t=ev(parse(tokenize(NAMES[up].replace(/^=/,''))),cur);if(t&&t.lam)lm=t}if(lm&&lm.lam)return callLam(lm,A.map((_,i)=>e(i)));fail('#NAME?')}const ar=A.map((_,i)=>e(i));{const each=EACH.has(n.fn),m=ar.map((x,k)=>(each||KRIT(n.fn,k))&&(Array.isArray(x)||x&&x.isRef&&(x.r1!==x.r2||x.c1!==x.c2))?arr(x):null);if(m.some(Boolean)){const R=Math.max(...m.map(t=>t?t.length:0)),C=Math.max(...m.map(t=>t?t[0].length:0)),br=each?ar:ar.map((x,k)=>m[k]||!x||!x.isRef?x:arr(x)),yad=new Map();return Array.from({length:R},(_,i)=>Array.from({length:C},(_,j)=>{const g=br.map((x,k)=>m[k]?m[k][Math.min(i,m[k].length-1)]?.[Math.min(j,m[k][0].length-1)]??null:x),key=each?null:JSON.stringify(g.filter((_,k)=>m[k]));if(key!==null&&yad.has(key))return yad.get(key);let v;try{v=f(g)}catch(x){v=ERR(x instanceof XErr?x.code:'#VALUE!')}yad.set(key,v);return v}))}}return f(ar);
  }
  function run(formula,cur){try{let v=val(ev(parse(tokenize(formula.slice(1))),cur));if(v==null)v=0;if(typeof v==='number'&&!isFinite(v))return ERR('#NUM!');return v}catch(x){return ERR(x instanceof XErr?x.code:'#VALUE!')}}
  const SPECIAL=['GROUPBY','PIVOTBY','IF','IFNA','ISERROR','ISNA','COLUMN','IFS','IFERROR','SWITCH','ROW','LET','LAMBDA','MAP','REDUCE','SCAN','BYROW','BYCOL','MAKEARRAY','INDIRECT','OFFSET','SUBTOTAL','SUMPRODUCT','XLOOKUP'];
  return{evaluate:(f,sh)=>run(f,sh||current),cell:(sh,r,c)=>cell(sh,r,c),disp:(sh,r,c)=>disp(sh,r,c),spill:(sh,r,c)=>{const m=spillMap(sh);return m?{covered:m.cov.get(r+','+c)||null,blocked:m.blk.has(r+','+c)}:null},fns:()=>[...new Set([...Object.keys(F),...SPECIAL])].sort()};
}
const api={create,colS,colN,fns:()=>create({S:[[]]},'S').fns()};if(typeof module!=='undefined')module.exports=api;else g.Engine=api;
})(this);
