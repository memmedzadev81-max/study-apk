// Vizualları çəkəndə düzləndirmə: qutu qonşuların kənarına, ortasına və ya səhifənin ortasına yapışır, köməkçi xətt göstərilir
export const EN=1280,HUN=720;
const X=b=>[b.x,b.x+b.w/2,b.x+b.w],Y=b=>[b.y,b.y+b.h/2,b.y+b.h],SEH={x:0,y:0,w:EN,h:HUN};
export const qutu=L=>{const x=Math.min(...L.map(v=>v.x)),y=Math.min(...L.map(v=>v.y));return{x,y,w:Math.max(...L.map(v=>v.x+v.w))-x,h:Math.max(...L.map(v=>v.y+v.h))-y}};
// ən yaxın hədəfə qədər sürüşmə (lo..hi arasında), hədəf yoxdursa null
export function yapis(A,B,esik,lo=-Infinity,hi=Infinity){let r=null;for(const a of A)for(const b of B){const d=Math.round(b-a);if(Math.abs(b-a)<=esik&&d>=lo&&d<=hi&&(r===null||Math.abs(d)<Math.abs(r)))r=d}return r}
const say=L=>[...L,SEH];
// köçürmə: b xam yeridir (səhifənin içində), g tor addımıdır
export function kocur(b,L,esik,g=8){const N=say(L),tor=(n,m)=>Math.max(0,Math.min(m,Math.round(n/g)*g)),dx=yapis(X(b),N.flatMap(X),esik,-b.x,EN-b.w-b.x),dy=yapis(Y(b),N.flatMap(Y),esik,-b.y,HUN-b.h-b.y);return{x:dx===null?tor(b.x,EN-b.w):Math.round(b.x+dx),y:dy===null?tor(b.y,HUN-b.h):Math.round(b.y+dy)}}
// ölçü: yalnız çəkilən kənar yapışır. n kənarın xam yeridir
export function kenar(n,L,ox,esik,lo,hi,g=8){const d=yapis([n],say(L).flatMap(ox==='x'?X:Y),esik,lo-n,hi-n);return Math.max(lo,Math.min(hi,d===null?Math.round(n/g)*g:Math.round(n+d)))}
// üst-üstə düşən xətlər: {o:'x',n:yer,a:başlanğıc,b:son}
export function xetler(b,L,oxlar='xy',N=say(L)){const R=[];for(const o of oxlar){const F=o==='x'?X:Y,[p,s]=o==='x'?['y','h']:['x','w'];for(const a of new Set(F(b))){const T=N.filter(t=>F(t).some(n=>Math.abs(n-a)<=.5));if(T.length)R.push({o,n:a,a:Math.min(b[p],...T.map(t=>t[p])),b:Math.max(b[p]+b[s],...T.map(t=>t[p]+t[s]))})}}return R}
export function goster(cv,R,k){sil(cv);for(const r of R){const e=document.createElement('i');e.className='gd '+r.o;e.style.cssText=r.o==='x'?`left:${r.n}px;top:${r.a}px;height:${r.b-r.a}px;border-left-width:${1/k}px`:`top:${r.n}px;left:${r.a}px;width:${r.b-r.a}px;border-top-width:${1/k}px`;cv.append(e)}}
export const sil=cv=>cv?.querySelectorAll('.gd').forEach(e=>e.remove());
