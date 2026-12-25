// Dərs şəkilləri: t cədvəllər, o axın, s ulduz sxemi, b zolaqlar, v sütunlar, l xətt. Rənglər CSS dəyişənlərindəndir
import {h} from './ui.js';
const fmt=v=>typeof v==='number'?String(v).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' '):v;
const cell=(c,t)=>{const s=String(c),m=s.length>1&&/[*!]$/.test(s)?s.slice(-1):'',x=m?s.slice(0,-1):s;return`<${t}${m?` class="${m==='*'?'y':'n'}"`:''}>${h(x)}${m==='!'?'<span class="sr"> (səhv)</span>':''}</${t}>`};
const tbl=g=>`<table><thead><tr>${g[0].map(c=>cell(c,'th')).join('')}</tr></thead><tbody>${g.slice(1).map(r=>`<tr>${r.map(c=>cell(c,'td')).join('')}</tr>`).join('')}</tbody></table>`;
const D={
 t:a=>`<div class="skt">${a.map(x=>typeof x==='string'?`<b aria-hidden="true">${h(x)}</b>`:tbl(x)).join('')}</div>`,
 o:a=>`<ol class="sko">${a.map(x=>`<li>${h(x)}</li>`).join('')}</ol>`,
 s:(c,a)=>{const W=560,H=230,n=a.length,p=a.map((_,i)=>{const t=n===2?[0,Math.PI][i]:-Math.PI/2+Math.PI/4+i*2*Math.PI/n;return[W/2+205*Math.cos(t),H/2+(n===2?0:88*Math.sin(t))]});const bx=(x,y,t,k)=>`<g><rect x="${x-70}" y="${y-19}" width="140" height="38" rx="6" class="${k}"/><text x="${x}" y="${y+5}" text-anchor="middle" class="${k}t">${h(t)}</text></g>`;return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(c+': '+a.join(', '))}">${p.map(([x,y])=>`<line x1="${W/2}" y1="${H/2}" x2="${x}" y2="${y}"/>`).join('')}${p.map(([x,y],i)=>bx(x,y,a[i],'q')).join('')}${bx(W/2,H/2,c,'m')}</svg>`},
 b:a=>{const m=Math.max(...a.map(x=>x[1]));return`<div class="skb">${a.map(([n,v,k])=>`<span>${h(n)}</span><div><i class="k${k||0}" style="width:${v/m*100}%"></i></div><b>${fmt(v)}</b>`).join('')}</div>`},
 v:a=>{const m=Math.max(...a.map(x=>x[1]));return`<div class="skv">${a.map(([n,v,k])=>`<div><b>${fmt(v)}</b><i class="k${k||0}" style="height:${Math.max(2,v/m*100)}px"></i><span>${h(n)}</span></div>`).join('')}</div>`},
 l:a=>{const W=560,H=140,m=Math.max(...a)*1.1,x=i=>20+i*(W-40)/(a.length-1),y=v=>H-10-v/m*(H-20);return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Xətt qrafiki: ${a.join(', ')}"><line x1="14" y1="${H-10}" x2="${W-14}" y2="${H-10}"/><polyline points="${a.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${a.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${i===a.length-1?5:3}"><title>${v}</title></circle>`).join('')}</svg>`}};
export const figure=f=>{if(!f)return'';const[k,...a]=f,cap=a.pop();return`<figure class="sk">${D[k](...a)}<figcaption>${h(cap)}</figcaption></figure>`};
