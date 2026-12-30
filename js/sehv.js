// Səhvin izahı: yazılan kodu həll ilə hissə-hissə tutuşdurur, həllin özünü göstərmir. muqayise() və bax() DOM-suzdur
const temiz=s=>String(s).replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,' ').replace(/\s+/g,' ').trim().replace(/;+$/,'');
const metnsiz=s=>s.replace(/'(?:[^']|'')*'/g,"''");
const AQ='SUM|COUNT|AVG|MIN|MAX|STRING_AGG|PERCENTILE_CONT',say=(s,r)=>(s.match(r)||[]).length;
const funk=s=>new Set([...metnsiz(s).matchAll(/\b([A-Z_]+)\s*\(/gi)].map(m=>m[1].toUpperCase()).filter(f=>!/^(IN|AND|OR|ON|AS|WHERE|OVER|VALUES|USING|FROM|SELECT|WITH|EXISTS|NOT|THEN|WHEN|BY|FILTER|GROUP|ANY|ALL|INTERVAL|HAVING|ELSE|JOIN|UNION|CASE)$/.test(f)));
const luqet=s=>new Set([...s.matchAll(/'((?:[^']|'')*)'/g)].map(m=>m[1]).filter(x=>x&&!/^\d{4}-\d\d/.test(x)));
const hisse=(s,a,b)=>{const m=metnsiz(s).match(new RegExp(`\\b${a}\\b([\\s\\S]*?)(?=\\b(?:${b})\\b|$)`,'i'));return m?m[1]:''};
// WHERE şərtinin öz içində aqreqat varmı: alt sorğu və bağlanan mötərizədən sonrası sayılmır
const aqVar=s=>{let d=0,sub=0;for(const t of s.matchAll(/[()]|\b(?:SELECT|GROUP BY|HAVING|ORDER BY|LIMIT|UNION)\b|\b(?:SUM|COUNT|AVG|MIN|MAX)\s*(?=\()/gi)){const x=t[0].toUpperCase().trim();if(x==='(')d++;else if(x===')'){if(--d<0)return false;if(sub>d)sub=0}else if(x==='SELECT'){sub||=d}else if(/^(GROUP|HAVING|ORDER|LIMIT|UNION)/.test(x)){if(!sub&&!d)return false}else if(!sub)return true}return false};
// ---------- Kodun özündə görünən səhvlər (həll lazım deyil) ----------
export function bax(code,dil='sql'){const o=[],s=dil==='sql'?temiz(code):code,m=metnsiz(s),p=(t,n,d)=>o.push({t,n,d});
 if(dil==='sql'){if(/(?:=|<>|!=)\s*NULL\b/i.test(m)&&!/\bSET\b/i.test(m))p('NULL ilə müqayisə','`= NULL` heç vaxt doğru olmur. `IS NULL` və ya `IS NOT NULL` yazın.',17);
  if([...m.matchAll(/\bWHERE\b/gi)].some(x=>aqVar(m.slice(x.index+5))))p('Aqreqat WHERE-də','Cəm və say qruplaşdırmadan sonra yaranır. Bu şərti `HAVING`-ə keçirin.',19);
  if(/\bNOT IN\s*\(\s*SELECT\b/i.test(m)&&!/IS NOT NULL/i.test(m))p('NOT IN və boş dəyər','Alt sorğuda bir dənə NULL olsa, nəticə boş çıxır. `NOT EXISTS` yazın və ya NULL-ları süzün.',28);
  const L=[...m.matchAll(/\bLEFT (?:OUTER )?JOIN\s+[\w."]+\s+(?:AS\s+)?(\w+)\s+ON\b/gi)].map(x=>x[1]),W=hisse(m,'WHERE','GROUP BY|ORDER BY|HAVING|LIMIT|UNION');for(const a of L)if(new RegExp(`\\b${a}\\.\\w+\\s*(?:=|<|>|IN\\b|LIKE\\b|BETWEEN\\b)`,'i').test(W)){p('LEFT JOIN itir',`WHERE-də \`${a}.\` şərti uyğunu olmayan sətirləri silir və LEFT JOIN adi JOIN olur. Şərti ON-a keçirin.`,20);break}
  if(/,\s*FROM\b/i.test(m))p('Artıq vergül','`FROM`-dan əvvəl vergül qalıb. Son sütundan sonra vergül yazılmır.',16);
  if(/\bJOIN\b/i.test(m)&&!/\b(?:ON|USING)\b/i.test(m)&&!/\b(?:CROSS|NATURAL) JOIN\b/i.test(m))p('JOIN şərtsizdir','JOIN-dan sonra hansı sütunla bağlandığını yazın: `ON a.id = b.id`.',20);
  if(/[=>]\s*"[^"]+"/.test(s))p('Cüt dırnaq','Cüt dırnaq sütun adı deməkdir. Mətn dəyərini tək dırnaqda yazın.',17);
  if(/\bGROUP BY\b/i.test(m)&&!new RegExp(`\\b(?:${AQ}|ARRAY_AGG|BOOL_OR|BOOL_AND|JSON_AGG)\\s*\\(`,'i').test(m))p('Hesab yoxdur','`GROUP BY` var, amma SUM, COUNT kimi hesab yoxdur. Yalnız təkrarsız siyahı lazımdırsa, `DISTINCT` yazın.',19);
  if(/\bLIMIT\b/i.test(m)&&!/\bORDER BY\b/i.test(m))p('LIMIT sıralamasız','`ORDER BY` olmadan hansı sətirlərin gələcəyi bəlli deyil.',18);
  if(say(m,/\(/g)!==say(m,/\)/g))p('Mötərizə','Açılan və bağlanan mötərizələrin sayı fərqlidir.',24);
  if(/^\s*SELECT\s*$/i.test(m)||!m)p('Sorğu boşdur','`SELECT` sütunlar `FROM` cədvəl ilə başlayın.',16)}
 else{if(/^\s*(?:if|elif|for|while|def|else|try|with)\b[^\n#:]*$/m.test(s)&&!/lambda|\[.*\bfor\b/.test(s))p('İki nöqtə','if, for, def sətrinin sonunda `:` olmalıdır.',44);
  if(/^\s*(?:if|elif|while)\b[^\n=<>!]*[^=<>!]=[^=][^\n]*:/m.test(s))p('= yoxsa ==','Müqayisə üçün iki bərabər lazımdır: `==`. Bir bərabər dəyər yazır.',44);
  if(/\]\s*(?:and|or)\s+\w+\[|\)\s+(?:and|or)\s+\(\s*df/.test(s))p('and əvəzinə &','pandas sütunlarında `and` və `or` işləmir. `&` və `|` yazın, hər şərti mötərizəyə alın.',52);
  if(/\[[^\[\]\n]*\w+\[[^\]]+\]\s*[<>=!]=?\s*[^()&|\n]+[&|]/.test(s))p('Mötərizə çatmır','`&` müqayisədən əvvəl işləyir. Hər şərti mötərizəyə alın: `(df["a"] > 1) & (df["b"] < 5)`.',52);
  if(/==\s*(?:None|np\.nan|float\(.nan.\))/.test(s))p('Boş dəyər','Boş dəyər `==` ilə tapılmır. `.isna()` yazın.',51);
  if(/\bprint\s+["'\w]/.test(s))p('print mötərizəsiz','`print(...)` kimi, mötərizə ilə yazılır.',42)}
 return o}
// ---------- Həll ilə tutuşdurma ----------
const FS={SUM:'cəm',COUNT:'say',AVG:'orta',MIN:'ən kiçik',MAX:'ən böyük',ROUND:'yuvarlaqlaşdırma',COALESCE:'boşun əvəzi',NULLIF:'sıfırdan qorunma',DATE_TRUNC:'tarixi aya yığmaq',EXTRACT:'tarixin hissəsi',LAG:'əvvəlki sətir',LEAD:'növbəti sətir',ROW_NUMBER:'sıra nömrəsi',RANK:'yer',TRIM:'boşluqları silmək',UPPER:'böyük hərf',LOWER:'kiçik hərf',PERCENTILE_CONT:'median və ya persentil'};
export function muqayise(code,ref,dil='sql',ordered=false){const o=bax(code,dil),p=(t,n,d)=>{if(!o.some(x=>x.t===t))o.push({t,n,d})};if(!ref)return o;
 if(dil==='sql'){const a=temiz(code),b=temiz(ref),A=metnsiz(a),B=metnsiz(b),var1=(r,s)=>r.test(s);
  const cd=s=>new Set([...s.matchAll(/\b(?:FROM|JOIN)\s+([\w.]+)/gi)].map(m=>m[1].toLowerCase().split('.').pop())),ct=new Set([...B.matchAll(/(\w+)\s+AS\s*\(/gi)].map(m=>m[1].toLowerCase()));
  for(const t of cd(B))if(!ct.has(t)&&!cd(A).has(t)){p('Cədvəl çatmır',`Bu suala \`${t}\` cədvəli də lazımdır. Onu FROM və ya JOIN ilə əlavə edin.`,20);break}
  if(var1(/\bLEFT JOIN\b/i,B)&&!var1(/\b(?:LEFT|RIGHT|FULL)\b/i,A)&&var1(/\bJOIN\b/i,A))p('JOIN növü','Uyğunu olmayan sətirlər də lazımdır. Adi JOIN onları atır, LEFT JOIN saxlayır.',20);
  if(var1(/\bWHERE\b|\bFILTER\b/i,B)&&!var1(/\bWHERE\b|\bFILTER\b|\bCASE\b|\bHAVING\b/i,A))p('Filtr yoxdur','Tapşırıqda şərt var, sorğunuzda isə heç bir filtr yoxdur. Şərtin cümləsini tapıb WHERE-ə yazın.',17);
  for(const x of luqet(b))if(!luqet(a).has(x)&&!/^(?:YYYY|MM|DD|month|year|day|week|1 day|[%\s.,-]+)/i.test(x)){const y=[...luqet(a)].find(y=>y.trim().toLowerCase()===x.trim().toLowerCase());p('Filtr dəyəri',y?`\`${y}\` yazmısınız, datada isə yazılış \`${x}\` kimidir. Böyük-kiçik hərf fərqlidir.`:'Şərtdə istənilən dəyərlərdən biri sorğunuzda yoxdur. Tapşırığın mətnindəki adları və statusları bir-bir tutuşdurun.',17);break}
  if(var1(/\bGROUP BY\b/i,B)&&!var1(/\bGROUP BY\b|\bPARTITION BY\b|\bDISTINCT\b/i,A))p('Qruplaşdırma yoxdur','"Hər ... üzrə" deyilibsə, nəticə qrup-qrup olmalıdır. GROUP BY əlavə edin.',19);
  if(!var1(/\bGROUP BY\b/i,B)&&var1(/\bGROUP BY\b/i,A)&&!var1(/\bOVER\b/i,B))p('Artıq qruplaşdırma','Burada qruplara bölmək lazım deyil, GROUP BY nəticəni parçalayır.',19);
  if(var1(/\bHAVING\b/i,B)&&!var1(/\bHAVING\b/i,A)&&!var1(/\bWITH\b|\(\s*SELECT/i,A))p('Qrupa şərt','Hazır cəmə və ya saya şərt qoyulmalıdır. Bunu HAVING edir.',19);
  if(var1(/COUNT\s*\(\s*DISTINCT/i,B)&&!var1(/DISTINCT/i,A))p('Təkrarlar sayılır','Eyni dəyər bir dəfə sayılmalıdır: `COUNT(DISTINCT sütun)`.',15);
  else if(var1(/\bSELECT DISTINCT\b/i,B)&&!var1(/\bDISTINCT\b|\bGROUP BY\b/i,A))p('Təkrarlar qalıb','Nəticədə hər dəyər bir dəfə olmalıdır. `SELECT DISTINCT` yazın.',16);
  const fa=funk(a),ev={AVG:['SUM','COUNT'],COALESCE:['CASE'],DATE_TRUNC:['EXTRACT','TO_CHAR','DATE_PART'],EXTRACT:['DATE_PART','DATE_TRUNC','TO_CHAR'],RANK:['ROW_NUMBER','DENSE_RANK'],ROW_NUMBER:['RANK','DENSE_RANK'],MAX:[],ROUND:[]};
  for(const f of funk(b))if(FS[f]&&!fa.has(f)&&!(ev[f]||[]).some(x=>fa.has(x)||x==='CASE'&&/\bCASE\b/i.test(A))){p('Hesab çatmır: '+f,`Burada ${FS[f]} lazımdır, sorğunuzda \`${f}\` görünmür.`,{ROUND:18,LAG:25,LEAD:25,ROW_NUMBER:25,RANK:25,COALESCE:22,DATE_TRUNC:23,EXTRACT:23,TRIM:23,UPPER:23,PERCENTILE_CONT:205}[f]||18);break}
  if(var1(/\bOVER\s*\(/i,B)&&!var1(/\bOVER\s*\(/i,A))p('Pəncərə funksiyası','Sətirlər yığılmadan hər birinin yanına qrup hesabı yazılmalıdır. Bu, `OVER (...)` ilə olur.',25);
  if(ordered&&!var1(/\bORDER BY\b/i,A))p('Sıralama yoxdur','Tapşırıqda sıra istənilir. Sonda ORDER BY yazın.',18);
  else if(ordered&&/\bDESC\b/i.test(B)!==/\bDESC\b/i.test(A))p('Sıranın istiqaməti','Böyükdən kiçiyə DESC, kiçikdən böyüyə ASC yazılır. İstiqaməti yoxlayın.',18);
  const la=A.match(/\bLIMIT (\d+)/i)?.[1],lb=B.match(/\bLIMIT (\d+)/i)?.[1];if(lb&&la!==lb)p('Sətir sayı',la?`LIMIT ${la} yazmısınız, tapşırıqda başqa say istənilir.`:'Yalnız birinci bir neçə sətir istənilir. LIMIT əlavə edin.',18);
  if(/100\.?0?\s*\*/.test(B)&&!/100/.test(A))p('Faiz','Faiz istənilir: payı 100.0-a vurun. 100 yazsanız, tam ədəd bölməsi ola bilər.',22);
  else if(/\d\.0\s*\*|::numeric/.test(B)&&/\//.test(A)&&!/\d\.\d|::(?:numeric|float|decimal)|CAST/i.test(A))p('Tam ədəd bölməsi','İki tam ədədi böləndə kəsr itir. Birini `1.0 *` və ya `::numeric` ilə çevirin.',22);
  const bt=s=>[/>=/,/<=/,/BETWEEN/i].filter(r=>r.test(s)).length;if(!o.length&&bt(A)!==bt(B)&&/[<>]/.test(A))p('Hədd daxildirmi?','`>` ilə `>=` fərqlidir. Mətndə "ən azı", "çox olan", "daxil olmaqla" sözlərinə baxın.',17)}
 else{const m=s=>new Set([...s.matchAll(/\.([a-z_]+)\s*\(/g)].map(x=>x[1])),a=m(code),b=m(ref),PD={dropna:['Boş sətirlər','Boş dəyərlər atılmalıdır.',51],drop_duplicates:['Təkrarlar','Təkrar sətirlər atılmalıdır.',51],groupby:['Qruplaşdırma','Dəyərlər əvvəl qrup üzrə yığılmalıdır.',52],merge:['Birləşdirmə','İki cədvəl birləşdirilməlidir.',52],nunique:['Fərqli say','Eyni dəyər bir dəfə sayılmalıdır.',50],strip:['Boşluqlar','Mətnin əvvəlində və sonunda boşluq var.',51],median:['Median','Orta yox, ortadakı dəyər istənilir.',59],mean:['Orta','Orta hesablanmalıdır.',54],quantile:['Kvantil','Sərhəd dəyəri kvantillə tapılır.',54],idxmax:['Adı tapmaq','Ən böyük dəyərin özü yox, adı istənilir.',52],to_numeric:['Rəqəmə çevirmə','Sütun mətn kimi oxunub, rəqəmə çevrilməlidir.',51],to_datetime:['Tarixə çevirmə','Sütun mətndir, tarixə çevrilməlidir.',53]};
  for(const f of b)if(PD[f]&&!a.has(f))p(PD[f][0],PD[f][1]+` Bunun üçün \`.${f}()\` var.`,PD[f][2]);
  const r=s=>s.match(/round\([^\n]*,\s*(\d)\)/)?.[1];if(r(ref)&&r(code)!==r(ref))p('Yuvarlaqlaşdırma',`Cavab ${r(ref)} onluğa yuvarlaqlaşdırılmalıdır.`,43);
  if(!/\bcavab\b\s*=/.test(code))p('cavab yoxdur','Son nəticəni `cavab = ...` kimi yazın.',42)}
 return o.slice(0,3)}
// ---------- Sorğunu sadə dildə oxumaq ----------
export function oxuKod(code){const s=temiz(code),m=s,o=[],q=(a,b)=>hisseM(m,a,b);function hisseM(x,a,b){const r=x.match(new RegExp(`\\b${a}\\b([\\s\\S]*?)(?=\\b(?:${b})\\b|$)`,'i'));return r?r[1].trim():''}
 if(!/\bSELECT\b/i.test(m))return o;if(/^WITH\b/i.test(m)){const c=[...m.matchAll(/(\w+)\s+AS\s*\(/gi)].map(x=>x[1]);o.push(`Əvvəl aralıq cədvəl qurulur: ${c.map(x=>'`'+x+'`').join(', ')}. Sonra əsas sorğu onlardan oxuyur.`)}
 const e=m.replace(/^WITH[\s\S]*\)\s*(?=SELECT\b)/i,''),z=(a,b)=>hisseM(e,a,b),S=z('SELECT','FROM'),F=z('FROM','WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|UNION'),W=z('WHERE','GROUP BY|HAVING|ORDER BY|LIMIT|UNION'),G=z('GROUP BY','HAVING|ORDER BY|LIMIT|UNION'),H=z('HAVING','ORDER BY|LIMIT|UNION'),O=z('ORDER BY','LIMIT|UNION'),L=z('LIMIT','UNION|OFFSET');
 const J=F.split(/\b(?:LEFT |RIGHT |FULL |INNER |CROSS )?(?:OUTER )?JOIN\b/i);if(F)o.push(`\`FROM\`: data \`${J[0].trim()}\` cədvəlindən götürülür${J.length>1?`, sonra ${J.length-1} cədvəl birləşdirilir${/\bLEFT\b/i.test(F)?'. LEFT JOIN sol tərəfin bütün sətirlərini saxlayır':''}`:''}.`);
 if(W)o.push(`\`WHERE\`: yalnız bu şərtə uyğun sətirlər qalır: \`${W}\`.`);if(G)o.push(`\`GROUP BY\`: sətirlər \`${G}\` üzrə yığılır, hər fərqli dəyər bir sətir olur.`);if(H)o.push(`\`HAVING\`: hazır qruplardan yalnız bunlar qalır: \`${H}\`.`);
 if(S)o.push(`\`SELECT\`: nəticədə görünən: \`${S}\`${/\bOVER\s*\(/i.test(S)?'. OVER hesabı sətirləri yığmadan aparır':''}.`);if(O)o.push(/^\d+(?:\s+(?:ASC|DESC))?(?:\s*,\s*\d+(?:\s+(?:ASC|DESC))?)*$/i.test(O.trim())?`\`ORDER BY\`: nəticə ${O.split(',').map(x=>`${+x.match(/\d+/)[0]}${{3:'-cü',4:'-cü',6:'-cı',9:'-cu',10:'-cu'}[+x.match(/\d+/)[0]]||'-ci'} sütun üzrə ${/DESC/i.test(x)?'böyükdən kiçiyə':'kiçikdən böyüyə'}`).join(', sonra ')} düzülür.`:`\`ORDER BY\`: nəticə \`${O}\` üzrə düzülür.`);if(L)o.push(`\`LIMIT\`: birinci ${L.trim()} sətir göstərilir.`);return o}
export const sehvHtml=(L,rich)=>L.length?`<ul class="shv">${L.map(x=>`<li><strong>${rich(x.t)}.</strong> ${rich(x.n)}${x.d?` <a href="#/ders/${x.d}">Dərsə bax</a>`:''}</li>`).join('')}</ul>`:'';
