// Kod rəngləri. rengle(dil, kod, işarələr) HTML qaytarır; işarə kodun içindəki mətn parçasıdır («GROUP BY region»)
import {h} from './ui.js';
const SQL='SELECT|FROM|WHERE|GROUP|BY|HAVING|ORDER|LIMIT|OFFSET|JOIN|LEFT|RIGHT|FULL|INNER|OUTER|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|LIKE|ILIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|WITH|RECURSIVE|UNION|ALL|DISTINCT|OVER|PARTITION|ROWS|RANGE|PRECEDING|FOLLOWING|UNBOUNDED|CURRENT|ROW|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|VIEW|INDEX|DROP|ALTER|ADD|BEGIN|COMMIT|ROLLBACK|EXPLAIN|ANALYZE|ASC|DESC|FILTER|WITHIN|INTERVAL|DATE|PRIMARY|KEY|REFERENCES|EXISTS|NULLS|FIRST|LAST|RETURNING|REPLACE|MATERIALIZED|LATERAL|GRANT|DEFAULT|CHECK|UNIQUE|INT|INTEGER|NUMERIC|TEXT';
const PY='and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield|True|False|None';
// Sıra vacibdir: əvvəl şərh və mətn, sonra rəqəm, söz, funksiya
const D={
 sql:[['c','--[^\\n]*|/\\*[\\s\\S]*?\\*/'],['s',"'(?:[^']|'')*'"],['n','\\b\\d+(?:\\.\\d+)?\\b'],['k',`\\b(?:${SQL})\\b`,'i'],['f','\\b[A-Za-z_]\\w*(?=\\()']],
 py:[['c','#[^\\n]*'],['s','[rfbRFB]{0,2}(?:"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')'],['n','\\b\\d[\\d_]*(?:\\.\\d+)?\\b'],['k',`\\b(?:${PY})\\b`],['f','\\b[A-Za-z_]\\w*(?=\\()']],
 xl:[['s','"(?:[^"]|"")*"'],['r',"(?:'[^']+'!|[A-Za-zƏəÖöÜüĞğŞşÇçİı_]\\w*!)?\\$?[A-Z]{1,3}\\$?\\d+(?::\\$?[A-Z]{1,3}\\$?\\d+)?(?![\\w(])"],['f','\\b[A-Z][A-Z0-9.]*(?=\\()'],['k','\\b(?:TRUE|FALSE)\\b'],['n','\\b\\d+(?:\\.\\d+)?%?']],
 dax:[['c','//[^\\n]*|--[^\\n]*'],['s','"(?:[^"]|"")*"'],['r',"(?:'[^']+'|\\b[A-Za-zƏəÖöÜüĞğŞşÇçİı_]\\w*)?\\[[^\\]]+\\]"],['k','\\b(?:VAR|RETURN|TRUE|FALSE|IN|NOT|BLANK)\\b'],['f','\\b[A-Z][A-Z0-9.]*(?=\\()'],['n','\\b\\d+(?:\\.\\d+)?\\b']],
 m:[['c','//[^\\n]*'],['s','"(?:[^"]|"")*"'],['k','\\b(?:let|in|each|if|then|else|type|true|false|null|and|or|not)\\b'],['r','\\[[^\\]]+\\]'],['f','#?"?[A-Z]\\w*\\.\\w+'],['n','\\b\\d+(?:\\.\\d+)?\\b']],
 sh:[['c','(?:^|\\s)#[^\\n]*'],['s','"[^"\\n]*"|\'[^\'\\n]*\''],['k','\\b(?:git|cd|mkdir|echo|ls|cat|rm|printf)\\b'],['r','(?<=\\s)--?[a-zA-Z][\\w-]*']]};
const RX={};
// Mətn parçalarının yeri: [əvvəl, son, növ]
export function parcala(dil,kod){const d=D[dil];if(!d)return[];RX[dil]??=new RegExp(d.map(([k,r,f])=>`(?<${k}>${f==='i'?r.replace(/[A-Z]{2,}/g,w=>w.split('').map(c=>`[${c}${c.toLowerCase()}]`).join('')):r})`).join('|'),'gm');const T=[];for(const m of kod.matchAll(RX[dil])){const k=Object.keys(m.groups).find(k=>m.groups[k]!==undefined);T.push([m.index,m.index+m[0].length,k,m[0]])}return T}
// İşarələr: 'parça' birinci rast gəldiyi yerdə, ['parça','a'] rənglə, ['parça','',true] hamısında
export function rengle(dil,kod,isare=[],reng){const T=parcala(dil,kod),M=[];
 for(const x of isare){const[s,c='',ham]=Array.isArray(x)?x:[x];let i=kod.indexOf(s);while(i>=0&&s){M.push([i,i+s.length,c]);if(!ham)break;i=kod.indexOf(s,i+s.length)}}
 const cut=[...new Set([0,kod.length,...T.flatMap(t=>[t[0],t[1]]),...M.flatMap(m=>[m[0],m[1]])])].sort((a,b)=>a-b);let o='';
 for(let i=0;i<cut.length-1;i++){const a=cut[i],b=cut[i+1],t=T.find(t=>t[0]<=a&&t[1]>=b),m=M.find(m=>m[0]<=a&&m[1]>=b),x=h(kod.slice(a,b)),cl=[t&&'k-'+t[2],t&&reng?.(t),m&&'hi'+(m[2]?' '+m[2]:''),m&&m[0]===a&&'hb',m&&m[1]===b&&'he'].filter(Boolean).join(' ');o+=cl?`<span class="${cl}">${x}</span>`:x}return o}
export const kodHtml=(dil,kod,isare)=>`<pre class="kod ${dil||'txt'}">${rengle(dil,kod,isare)}</pre>`;
