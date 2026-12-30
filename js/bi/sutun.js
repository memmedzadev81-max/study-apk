// Power BI cədvəllərində sütunun eni: başlığın sağ kənarını çəkmək, iki klik mətnə uyğunlaşdırır
const YER=6,EN=24;
const kenar=(th,x)=>{const r=th.getBoundingClientRect();return x>r.right-YER?th:x<r.left+YER-1?th.previousElementSibling:null};
// colgroup ilə en verilir: cədvəl sabit olur, yalnız dəyişən sütun tərpənir
export function enler(t,W){let g=t.querySelector('colgroup');if(!g){g=document.createElement('colgroup');t.prepend(g)}g.innerHTML=W.map(w=>`<col style="width:${w}px">`).join('');t.style.tableLayout='fixed';t.style.width=W.reduce((a,b)=>a+b,0)+'px'}
const son=t=>[...t.tHead.rows].at(-1),say=t=>[...son(t).cells].map(c=>c.offsetWidth);
// Mətnin özünə lazım olan en: cədvəlin müvəqqəti nüsxəsi sərbəst ölçülür
const lazim=(t,i)=>{const q=t.cloneNode(true);q.querySelector('colgroup')?.remove();q.style.cssText='position:absolute;visibility:hidden;table-layout:auto;width:auto';for(const r of q.rows)if(r.cells[i]&&r.cells[i].colSpan===1)r.cells[i].style.maxWidth='none';t.parentNode.append(q);const w=son(q).cells[i].offsetWidth;q.remove();return w+1};
export function sutunEni(t,W,save){if(!t?.tHead)return;const n=son(t).cells.length;if(W?.length===n)enler(t,W);let cek=0;
 const hd=e=>{const th=e.target.closest('th');return th&&th.parentNode===son(t)?kenar(th,e.clientX):null};
 t.tHead.addEventListener('mousemove',e=>{t.tHead.style.cursor=hd(e)?'col-resize':'';for(const c of son(t).cells)c.style.cursor=t.tHead.style.cursor});
 t.tHead.addEventListener('pointerdown',e=>{const th=!e.button&&hd(e);if(!th)return;e.preventDefault();e.stopPropagation();const i=th.cellIndex,w=say(t),b=w[i],x=e.clientX,k=t.getBoundingClientRect().width/t.offsetWidth||1;cek=1;
  const mv=q=>{if(cek<2&&Math.abs(q.clientX-x)<2)return;cek=2;w[i]=Math.max(EN,Math.round(b+(q.clientX-x)/k));enler(t,w)},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);const d=cek===2;setTimeout(()=>cek=0,0);if(d)save(w)};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
 // kənara klik sıralama deyil
 t.tHead.addEventListener('click',e=>{if(cek||hd(e)){e.stopPropagation();e.preventDefault()}},true);
 t.tHead.addEventListener('dblclick',e=>{const th=hd(e);if(!th)return;e.stopPropagation();const w=say(t);w[th.cellIndex]=Math.max(EN,lazim(t,th.cellIndex));enler(t,w);save(w)},true)}
// Table view (verilənlər görünüşü) hər dəfə yenidən çəkilir: enlər cədvəlin sütun adlarına görə yadda qalır
const yad=new Map();
export function baxis(m){if(!m||m._sut)return;m._sut=1;const f=()=>{const t=m.querySelector('table.dv');if(!t||t._sut)return;t._sut=1;const k=[...son(t).cells].map(c=>c.dataset.c).join('|');sutunEni(t,yad.get(k),w=>yad.set(k,w))};new MutationObserver(f).observe(m,{childList:true,subtree:true});f()}
