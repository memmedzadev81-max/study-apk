// .xlsx yazıcı (sıxılmamış zip): dəyərlər, düsturlar, stillər, birləşmələr, en/hündürlük; və stil oxuyucu
(function(g){
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return(~c)>>>0};
const le=(v,n)=>Array.from({length:n},(_,i)=>(v>>>(8*i))&255);
function zip(files){const enc=new TextEncoder(),parts=[],dir=[];let off=0;
 for(const[name,text]of files){const nm=enc.encode(name),d=enc.encode(text),c=crc(d);
  const h=[...le(0x04034b50,4),...le(20,2),...le(0x800,2),...le(0,2),...le(0,4),...le(c,4),...le(d.length,4),...le(d.length,4),...le(nm.length,2),...le(0,2)];
  parts.push(new Uint8Array(h),nm,d);
  dir.push(new Uint8Array([...le(0x02014b50,4),...le(20,2),...le(20,2),...le(0x800,2),...le(0,2),...le(0,4),...le(c,4),...le(d.length,4),...le(d.length,4),...le(nm.length,2),...le(0,12),...le(off,4)]),nm);
  off+=h.length+nm.length+d.length}
 const size=dir.reduce((a,b)=>a+b.length,0);
 return[...parts,...dir,new Uint8Array([...le(0x06054b50,4),...le(0,4),...le(files.length,2),...le(files.length,2),...le(size,4),...le(off,4),...le(0,2)])]}
const x=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---------- rəng / stil köməkçiləri ----------
let CTX=null;
const argb=c=>{if(!c)return null;c=String(c).trim();let m;
 if((m=/^#([0-9a-f]{3})$/i.exec(c)))c='#'+m[1].split('').map(q=>q+q).join('');
 if((m=/^#([0-9a-f]{6})$/i.exec(c)))return'FF'+m[1].toUpperCase();
 if((m=/^rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/i.exec(c)))return'FF'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join('').toUpperCase();
 if(typeof document!=='undefined'){try{CTX=CTX||document.createElement('canvas').getContext('2d');CTX.fillStyle='#010203';CTX.fillStyle=c;const v=CTX.fillStyle;if(v!=='#010203'&&/^#[0-9a-f]{6}$/i.test(v))return'FF'+v.slice(1).toUpperCase()}catch(_){}}
 return null};
const zeros=d=>d>0?'.'+'0'.repeat(d):'';
// saytdakı formatın Excel kodu
function fmtCode(st,n,r,c){const f=st&&st.fmt,d=st&&st.dec;switch(f){
 case'num':return'#,##0'+zeros(d??2);case'azn':return'#,##0'+zeros(d??2)+' "₼"';case'acc':return'#,##0'+zeros(d??2)+' "₼";(#,##0'+zeros(d??2)+' "₼")';
 case'pct':return'0'+zeros(d??0)+'%';case'date':return'dd.mm.yyyy';case'ldate':return'dddd, d mmmm yyyy';case'time':return'hh:mm:ss';
 case'sci':return'0'+zeros(d??2)+'E+00';case'frac':return'# ?/?';case'text':return'@';case'custom':return st.code||null}
 return null}
const BUILTIN={'0':1,'0.00':2,'#,##0':3,'#,##0.00':4,'0%':9,'0.00%':10,'0.00E+00':11,'# ?/?':12,'@':49};
function bord(v){if(!v||v==='none')return null;const w=parseFloat(v)||1,col=argb((String(v).match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/i)||[])[0])||'FF000000';
 const s=/double/.test(v)?'double':/dashed/.test(v)?(w>=2?'mediumDashed':'dashed'):/dotted/.test(v)?'dotted':w>=3?'thick':w>=2?'medium':'thin';return`style="${s}"><color rgb="${col}"/`}
// Stil cədvəli: hər unikal görünüş üçün bir xf
function Styles(){const fonts=['<font><sz val="11"/><name val="Calibri"/></font>'],fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'],fmts=[],xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
 const idx=(list,v)=>{let i=list.indexOf(v);if(i<0){i=list.length;list.push(v)}return i};
 const cache=new Map();
 function xf(st,code){const key=JSON.stringify([st||null,code||null]);if(cache.has(key))return cache.get(key);st=st||{};
  const td=st['text-decoration']||'',b=/^(bold|bolder|[6-9]00)$/.test(String(st['font-weight']||'')),it=st['font-style']==='italic',u=/underline/.test(td),k=/line-through/.test(td),
   sz=st['font-size']?Math.round(parseFloat(st['font-size'])*0.75*2)/2||11:11,nm=String(st['font-family']||'Calibri').split(',')[0].replace(/['"]/g,'').trim()||'Calibri',fc=argb(st.color);
  const font=idx(fonts,`<font>${b?'<b/>':''}${it?'<i/>':''}${k?'<strike/>':''}${u?'<u/>':''}<sz val="${sz}"/>${fc?`<color rgb="${fc}"/>`:''}<name val="${x(nm)}"/></font>`);
  const bg=argb(st.background||st['background-color']);const fill=bg?idx(fills,`<fill><patternFill patternType="solid"><fgColor rgb="${bg}"/><bgColor indexed="64"/></patternFill></fill>`):0;
  const all=st.border,sd=s=>{const q=bord(st['border-'+s]||all);return q?`<${s} ${q}></${s}>`:`<${s}/>`};
  const bx=`<border>${sd('left')}${sd('right')}${sd('top')}${sd('bottom')}<diagonal/></border>`,border=bx===borders[0]?0:idx(borders,bx);
  let nf=0;if(code){nf=BUILTIN[code]??(164+idx(fmts,code))}
  const ha={left:'left',center:'center',right:'right',justify:'justify'}[st['text-align']],va={top:'top',middle:'center',center:'center',bottom:'bottom'}[st['vertical-align']],
   wrap=st['white-space']==='normal'||st['white-space']==='pre-wrap',rot=/vertical/.test(st['writing-mode']||'');
  const al=ha||va||wrap||rot?`<alignment${ha?` horizontal="${ha}"`:''}${va?` vertical="${va}"`:''}${wrap?' wrapText="1"':''}${rot?' textRotation="255"':''}/>`:'';
  const pr=st.unlocked?'<protection locked="0"/>':'';
  const s=`<xf numFmtId="${nf}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0"${nf?' applyNumberFormat="1"':''}${font?' applyFont="1"':''}${fill?' applyFill="1"':''}${border?' applyBorder="1"':''}${al?' applyAlignment="1"':''}${pr?' applyProtection="1"':''}${al||pr?`>${al}${pr}</xf>`:'/>'}`;
  const i=idx(xfs,s);cache.set(key,i);return i}
 const xml=()=>`<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${fmts.length?`<numFmts count="${fmts.length}">${fmts.map((f,i)=>`<numFmt numFmtId="${164+i}" formatCode="${x(f)}"/>`).join('')}</numFmts>`:''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 return{xf,xml}}

// workbook(sheets, opt) — opt (istəyə görə): {style, merges, widths, heights, hidn, frz, hsh}
function workbook(sheets,opt){const names=Object.keys(sheets),ns='http://schemas.openxmlformats.org/',head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const O=opt||{},ST=O.style||{},S=Styles(),colS=c=>Engine.colS(c);
 const fml=v=>x(v.slice(1).split('"').map((p,i)=>i%2?p:p.replace(/;/g,',')).join('"'));
 const sheetXml=(n)=>{const data=sheets[n]||[],rows=new Map(),cell=(r,c)=>{if(!rows.has(r))rows.set(r,new Map());const m=rows.get(r);if(!m.has(c))m.set(c,{});return m.get(c)};
  data.forEach((row,r)=>(row||[]).forEach((v,c)=>{if(v!=null&&v!=='')cell(r,c).v=v}));
  const pre=n+'!';for(const k in ST){if(!k.startsWith(pre))continue;const m=/^([A-Z]+)(\d+)$/.exec(k.slice(pre.length));if(m)cell(+m[2]-1,Engine.colN(m[1])).st=ST[k]}
  const H=(O.hidn||{})[n]||{},hr=new Set(H.r||[]),hc=new Set(H.c||[]),HT=O.heights||{},W=O.widths||{};
  Object.keys(HT).forEach(k=>{const i=k.lastIndexOf('|');if(k.slice(0,i)===n&&!rows.has(+k.slice(i+1)))rows.set(+k.slice(i+1),new Map())});hr.forEach(r=>{if(!rows.has(r))rows.set(r,new Map())});
  const body=[...rows.keys()].sort((a,b)=>a-b).map(r=>{const ht=HT[n+'|'+r];
   const cs=[...rows.get(r).entries()].sort((a,b)=>a[0]-b[0]).map(([c,o])=>{const ref=colS(c)+(r+1),v=o.v;
    let code=fmtCode(o.st);if(!code&&!opt&&typeof v==='number'&&n!=='Qiymet'&&c===7)code='dd.mm.yyyy';if(!code&&opt&&typeof v==='number'&&!(o.st&&o.st.fmt)&&n!=='Sheet1'&&n!=='Qiymet'&&c===7&&r)code='dd.mm.yyyy';
    const si=o.st||code?S.xf(o.st,code):0,sa=si?` s="${si}"`:'';
    if(v===undefined)return si?`<c r="${ref}"${sa}/>`:'';
    if(typeof v==='string'&&v[0]==='=')return`<c r="${ref}"${sa}><f>${fml(v)}</f></c>`;
    if(typeof v==='number')return`<c r="${ref}"${sa}><v>${v}</v></c>`;
    if(typeof v==='boolean')return`<c r="${ref}"${sa} t="b"><v>${v?1:0}</v></c>`;
    return`<c r="${ref}"${sa} t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`}).join('');
   return`<row r="${r+1}"${ht?` ht="${Math.round(ht*0.75*100)/100}" customHeight="1"`:''}${hr.has(r)?' hidden="1"':''}>${cs}</row>`}).join('');
  let cols='';if(!opt)cols='<col min="1" max="10" width="16" customWidth="1"/>';else{const set=new Set(hc);Object.keys(W).forEach(k=>{const i=k.lastIndexOf('|');if(k.slice(0,i)===n)set.add(+k.slice(i+1))});
   cols=[...set].sort((a,b)=>a-b).map(c=>{const w=W[n+'|'+c]??64;return`<col min="${c+1}" max="${c+1}" width="${Math.max(0,Math.round((w-5)/7*100)/100)}" customWidth="1"${hc.has(c)?' hidden="1"':''}/>`}).join('')}
  const f0=(O.frz||{})[n]||{},fz={r:+f0.r||0,c:+f0.c||0},pane=fz.r||fz.c?`<sheetViews><sheetView workbookViewId="0"><pane${fz.c?' xSplit="${fz.c}"':''}${fz.r?' ySplit="${fz.r}"':''} topLeftCell="${colS(fz.c)}${fz.r+1}" activePane="${fz.r&&fz.c?'bottomRight':fz.r?'bottomLeft':'topRight'}" state="frozen"/></sheetView></sheetViews>`:'';
  const mg=((O.merges||{})[n]||[]).filter(m=>m&&(m[0]!==m[2]||m[1]!==m[3]));
  return head+`<worksheet xmlns="${ns}spreadsheetml/2006/main">${pane}<sheetFormatPr defaultRowHeight="15"/>${cols?`<cols>${cols}</cols>`:''}<sheetData>${body}</sheetData>${mg.length?`<mergeCells count="${mg.length}">${mg.map(([r1,c1,r2,c2])=>`<mergeCell ref="${colS(c1)}${r1+1}:${colS(c2)}${r2+1}"/>`).join('')}</mergeCells>`:''}</worksheet>`};
 const sx=names.map(sheetXml),hs=O.hsh||{},vis=names.filter(n=>!hs[n]).length;
 const files=[['[Content_Types].xml',head+`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${names.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
  ['_rels/.rels',head+`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',head+`<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${x(n)}" sheetId="${i+1}"${hs[n]&&vis?' state="hidden"':''} r:id="rId${i+1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
  ['xl/_rels/workbook.xml.rels',head+`<Relationships xmlns="${ns}package/2006/relationships">${names.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${names.length+1}" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',head+S.xml()]];
 sx.forEach((s,i)=>files.push([`xl/worksheets/sheet${i+1}.xml`,s]));
 return zip(files)}

// ---------- .xlsx oxuyanda stilləri saytın formatına çevirmək ----------
const PAL='000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'.split(' ');
const BI={1:'0',2:'0.00',3:'#,##0',4:'#,##0.00',9:'0%',10:'0.00%',11:'0.00E+00',12:'# ?/?',13:'# ??/??',37:'#,##0;(#,##0)',38:'#,##0;(#,##0)',39:'#,##0.00;(#,##0.00)',40:'#,##0.00;(#,##0.00)',48:'##0.0E+0',49:'@'};
function fmtFrom(id,code){if(id===49||code==='@')return{fmt:'text'};if((id>=14&&id<=17)||id===22||(id>=27&&id<=36&&!code))return{fmt:'date'};if((id>=18&&id<=21)||(id>=45&&id<=47))return{fmt:'time'};
 code=code||BI[id];if(!code||/^general$/i.test(code))return null;const c=code.split(';')[0].replace(/"[^"]*"/g,'').replace(/\[[^\]]*\]/g,'').replace(/\\./g,''),dec=((c.match(/\.(0+)/)||[])[1]||'').length;
 if(/₼|AZN|man/i.test(code.split(';')[0])&&/[#0]/.test(c))return{fmt:'azn',dec};if(/%/.test(c))return{fmt:'pct',dec};if(/E\+/i.test(c))return{fmt:'sci',dec};if(/\?\/\?/.test(c))return{fmt:'frac'};
 if(/dddd/i.test(c))return{fmt:'ldate'};if(/[hs]/i.test(c)&&!/[dy]/i.test(c))return{fmt:'time'};if(/[dy]/i.test(c)||(/m/i.test(c)&&!/[#0]/.test(c)))return{fmt:'date'};
 if(/^#,##0(\.0+)?$/.test(c.trim()))return{fmt:'num',dec};return{fmt:'custom',code}}
// styles.xml (və theme1.xml) DOM → (s indeksi) => saytın stil obyekti
function readStyles(doc,theme){if(!doc)return()=>null;const kids=(el,n)=>el?[...el.children].filter(e=>e.localName===n):[],one=(el,n)=>kids(el,n)[0]||null,all=(n)=>[...doc.getElementsByTagName('*')].filter(e=>e.localName===n);
 const TH=['FFFFFF','000000','E7E6E6','44546A','4472C4','ED7D31','A5A5A5','FFC000','5B9BD5','70AD47'];
 if(theme){const cs=[...theme.getElementsByTagName('*')].find(e=>e.localName==='clrScheme');if(cs){const g=nm=>{const e=[...cs.children].find(q=>q.localName===nm),v=e&&[...e.children][0];return v&&(v.getAttribute('val')&&v.localName==='srgbClr'?v.getAttribute('val'):v.getAttribute('lastClr'))};
  ['lt1','dk1','lt2','dk2','accent1','accent2','accent3','accent4','accent5','accent6'].forEach((k,i)=>{const v=g(k);if(v&&/^[0-9a-f]{6}$/i.test(v))TH[i]=v.toUpperCase()})}}
 const col=e=>{if(!e)return null;let h=null;const rgb=e.getAttribute('rgb'),th=e.getAttribute('theme'),ix=e.getAttribute('indexed');
  if(rgb)h=rgb.slice(-6);else if(th!=null)h=TH[+th];else if(ix!=null)h=PAL[+ix];if(!h)return null;const t=parseFloat(e.getAttribute('tint')||0);
  if(t){h=[0,2,4].map(i=>{let v=parseInt(h.slice(i,i+2),16);v=t<0?v*(1+t):v+(255-v)*t;return Math.round(v).toString(16).padStart(2,'0')}).join('')}return'#'+h.toLowerCase()};
 const nf={};all('numFmt').forEach(e=>nf[+e.getAttribute('numFmtId')]=e.getAttribute('formatCode'));
 const fonts=kids(one(all('styleSheet')[0],'fonts'),'font'),fills=kids(one(all('styleSheet')[0],'fills'),'fill'),borders=kids(one(all('styleSheet')[0],'borders'),'border'),xfs=kids(one(all('styleSheet')[0],'cellXfs'),'xf');
 const BW={thin:'1px solid',hair:'1px dotted',dotted:'1px dotted',dashed:'1px dashed',dashDot:'1px dashed',dashDotDot:'1px dashed',medium:'2px solid',mediumDashed:'2px dashed',mediumDashDot:'2px dashed',mediumDashDotDot:'2px dashed',slantDashDot:'2px dashed',thick:'3px solid',double:'3px double'};
 const memo={};
 return i=>{if(i in memo)return memo[i];const xf=xfs[i];if(!xf)return memo[i]=null;const o={},A=n=>xf.getAttribute(n);
  const f=fonts[+(A('fontId')||0)];if(f&&+(A('fontId')||0)!==0||f&&A('applyFont')!=='0'){const has=n=>{const e=one(f,n);return e&&e.getAttribute('val')!=='0'&&e.getAttribute('val')!=='false'};
   if(has('b'))o['font-weight']='700';if(has('i'))o['font-style']='italic';const d=[has('u')&&'underline',has('strike')&&'line-through'].filter(Boolean).join(' ');if(d)o['text-decoration']=d;
   const c=col(one(f,'color'));if(c&&c!=='#000000')o.color=c;const sz=one(f,'sz'),s=sz&&parseFloat(sz.getAttribute('val'));if(s&&s!==11)o['font-size']=Math.round(s*4/3)+'px';
   const nm=one(f,'name'),fn=nm&&nm.getAttribute('val');if(fn&&!/^(calibri|aptos narrow|aptos)$/i.test(fn))o['font-family']=fn}
  const fl=fills[+(A('fillId')||0)],pf=one(fl,'patternFill');if(pf&&pf.getAttribute('patternType')&&!/^(none|gray125)$/.test(pf.getAttribute('patternType'))){const c=col(one(pf,'fgColor'))||col(one(pf,'bgColor'));if(c)o.background=c}
  const b=borders[+(A('borderId')||0)];if(b)['left','right','top','bottom'].forEach(s=>{const e=one(b,s),st=e&&e.getAttribute('style');if(st&&st!=='none')o['border-'+s]=(BW[st]||'1px solid')+' '+(col(one(e,'color'))||'#000000')});
  const al=one(xf,'alignment');if(al){const h={left:'left',center:'center',centerContinuous:'center',right:'right',justify:'justify',distributed:'justify'}[al.getAttribute('horizontal')];if(h)o['text-align']=h;
   const v={top:'top',center:'middle',bottom:'bottom'}[al.getAttribute('vertical')];if(v&&v!=='bottom')o['vertical-align']=v;if(al.getAttribute('wrapText')==='1'||al.getAttribute('wrapText')==='true')o['white-space']='normal';if(al.getAttribute('textRotation')==='255')o['writing-mode']='vertical-rl'}
  const pr=one(xf,'protection');if(pr&&(pr.getAttribute('locked')==='0'||pr.getAttribute('locked')==='false'))o.unlocked=true;
  const id=+(A('numFmtId')||0);if(id){const q=fmtFrom(id,nf[id]);if(q){o.fmt=q.fmt;if(q.dec!=null&&q.fmt!=='custom')o.dec=q.dec;if(q.code)o.code=q.code}}
  return memo[i]=Object.keys(o).length?o:null}}
g.XLSXMake=workbook;g.XLSXReadStyles=readStyles;g.XLSXFmtFrom=fmtFrom;
})(typeof window!=='undefined'?window:globalThis);
