// Hansı dərs və tapşırıq pulsuzdur. Həm sayt, həm yayim.mjs (pullu mətnləri nüsxədən çıxaran) bunu oxuyur
export const PULSUZ={excel:3,sql:3,powerbi:3,python:3,statistika:3,layihe:3,git:1,api:1,tableau:1,yekun:0};
export const pulsuzDers=all=>{const s={};return new Set(all.filter(l=>l.own||(s[l.sec]=(s[l.sec]||0)+1)<=(PULSUZ[l.sec]??0)).map(l=>l.n))};
export const pulsuzTap=all=>{const p=pulsuzDers(all);return new Set(all.filter(l=>p.has(l.n)).flatMap(l=>l.T||[]))};
// Nüsxədə qalan hissə: ad, mövzu, qısa fikir. Qalanı bazadan gəlir
export const qabiq=l=>({n:l.n,t:l.t,sec:l.sec,N:l.N,K:l.K,T:l.T,S:[],kilid:1});
