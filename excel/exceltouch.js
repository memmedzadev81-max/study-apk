// ================================================================
// İnnab Excel: telefon və planşet üçün barmaqla idarə
//  - bir toxunuş: xananı seçir (brauzerin özü edir)
//  - uzun basıb sürüşdürmək: bir neçə xananı seçir (düstur yazanda aralığı düstura əlavə edir)
//  - uzun basıb buraxmaq: xananın menyusu (kəs, köçür, yapışdır...)
//  - yaşıl dairəni (doldurma tutacağı) sürükləmək: doldurur
//  - sütun/sətir başlığının kənarını sürükləmək: eni/hündürlüyü dəyişir
//  - iki barmaq: böyüdüb-kiçiltmək
//  - düstur yazanda klaviaturanın üstündə = ( ) : ; $ ... düymələri
// grid.js-in özünə toxunmur: barmaq hərəkətlərini siçan hadisələrinə çevirir.
// ================================================================
(function () {
  const LONG = 380, SLOP = 10, EDGE = 36;
  const coarse = () => matchMedia('(pointer:coarse)').matches;
  const fire = (el, type, x, y) => el && el.dispatchEvent(new MouseEvent(type, {
    bubbles: true, cancelable: true, view: window, clientX: x, clientY: y,
    button: type === 'contextmenu' ? 2 : 0, buttons: type === 'mouseup' || type === 'contextmenu' ? 0 : 1
  }));
  const gridOf = el => el && el.closest && el.closest('#exgrid, .xl #gridbox');

  let g = null, pinch = null, auto = null, last = null;

  function stopAuto() { if (auto) { clearInterval(auto); auto = null } }
  // barmaq cədvəlin kənarına yaxın olanda cədvəli özü sürüşdürür
  function startAuto(box) {
    stopAuto();
    auto = setInterval(() => {
      if (!g || !last) return;
      const r = box.getBoundingClientRect(); let dx = 0, dy = 0;
      if (last.x < r.left + EDGE) dx = -18; else if (last.x > r.right - EDGE) dx = 18;
      if (last.y < r.top + EDGE) dy = -18; else if (last.y > r.bottom - EDGE) dy = 18;
      if (!dx && !dy) return;
      box.scrollBy(dx, dy);
      move(last.x, last.y);
    }, 60);
  }
  function move(cx, cy) {
    const x = cx + (g.dx || 0), y = cy + (g.dy || 0);
    const under = document.elementFromPoint(x, y) || g.el;
    if (g.mode === 'select') {
      const td = under.closest && under.closest('td[data-r]');
      if (td && td !== g.over) { g.over = td; g.moved = true; fire(td, 'mouseover', x, y) }
    } else g.moved = true;
    fire(under, 'mousemove', x, y);
  }
  function finish(t, cancelled) {
    const st = g; g = null; stopAuto(); last = null;
    clearTimeout(st.timer);
    if (st.mode === 'wait') return false;
    const x = (t ? t.clientX : st.x) + (st.dx || 0), y = (t ? t.clientY : st.y) + (st.dy || 0);
    const under = document.elementFromPoint(x, y) || st.el;
    fire(under, 'mouseup', x, y);
    if (!cancelled && st.mode === 'select' && !st.moved && st.el.closest('#exgrid')) fire(st.el, 'contextmenu', x, y);
    return true;
  }

  document.addEventListener('touchstart', e => {
    const box = gridOf(e.target); if (!box) return;
    if (e.touches.length === 2) {
      if (g) finish(null, true);
      const z = document.getElementById('exzoom'), [a, b] = e.touches;
      if (z) { e.preventDefault(); pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, z: +z.value } }
      return;
    }
    if (e.touches.length > 1 || g) return;
    const t = e.touches[0], el = e.target;
    // doldurma tutacağı
    if (el.classList.contains('fh')) {
      e.preventDefault(); g = { mode: 'drag', el, x: t.clientX, y: t.clientY };
      fire(el, 'mousedown', t.clientX, t.clientY); last = { x: t.clientX, y: t.clientY }; startAuto(box); return;
    }
    // sütun eni / sətir hündürlüyü (kənar zona barmaq üçün genişləndirilib)
    const th = el.closest('th');
    if (th) {
      const r = th.getBoundingClientRect();
      if (th.dataset.col != null && t.clientX > r.right - 16) {
        e.preventDefault(); const x = r.right - 2; g = { mode: 'drag', el: th, dx: x - t.clientX, x: t.clientX, y: t.clientY };
        fire(th, 'mousedown', x, t.clientY); return;
      }
      if (th.dataset.row != null && t.clientY > r.bottom - 12) {
        e.preventDefault(); const y = r.bottom - 1; g = { mode: 'drag', el: th, dy: y - t.clientY, x: t.clientX, y: t.clientY };
        fire(th, 'mousedown', t.clientX, y); return;
      }
      return;
    }
    // xana: uzun basma gözlənilir; barmaq tərpənsə, adi sürüşdürmədir
    const td = el.closest('td[data-r]'); if (!td || el.tagName === 'INPUT') return;
    g = { mode: 'wait', el: td, x: t.clientX, y: t.clientY };
    g.timer = setTimeout(() => {
      if (!g || g.mode !== 'wait') return;
      g.mode = 'select'; g.moved = false; g.over = td;
      if (navigator.vibrate) try { navigator.vibrate(12) } catch (_) {}
      fire(td, 'mousedown', g.x, g.y); fire(td, 'mouseover', g.x, g.y);
      last = { x: g.x, y: g.y }; startAuto(box);
    }, LONG);
  }, { passive: false, capture: true });

  document.addEventListener('touchmove', e => {
    if (pinch) {
      if (e.cancelable) e.preventDefault();
      if (e.touches.length < 2) return;
      const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const z = document.getElementById('exzoom'); if (!z) return;
      const v = Math.max(50, Math.min(200, Math.round(pinch.z * d / pinch.d / 5) * 5));
      if (+z.value !== v) { z.value = v; z.dispatchEvent(new Event('input', { bubbles: true })) }
      return;
    }
    if (!g) return;
    const t = e.touches[0];
    if (g.mode === 'wait') {
      if (Math.hypot(t.clientX - g.x, t.clientY - g.y) > SLOP) { clearTimeout(g.timer); g = null }
      return;
    }
    if (e.cancelable) e.preventDefault();
    last = { x: t.clientX, y: t.clientY };
    move(t.clientX, t.clientY);
  }, { passive: false, capture: true });

  document.addEventListener('touchend', e => {
    if (pinch) { if (e.touches.length < 2) pinch = null; if (e.cancelable) e.preventDefault(); return }
    if (!g) return;
    if (finish(e.changedTouches[0], false) && e.cancelable) e.preventDefault();
  }, { passive: false, capture: true });

  document.addEventListener('touchcancel', () => { pinch = null; if (g) finish(null, true) }, { capture: true });

  // brauzerin öz uzun-basma menyusunu cədvəldə söndür (menyunu yuxarıdakı kod özü açır)
  document.addEventListener('contextmenu', e => {
    if (e.isTrusted && gridOf(e.target) && coarse()) { e.preventDefault(); e.stopPropagation() }
  }, true);

  // ===== Düstur düymələri zolağı =====
  const KEYS = ['=', '(', ')', ':', ';', ',', '$', '"', '+', '-', '*', '/', '&', '<', '>', '%'];
  let bar = null;
  const target = () => { const a = document.activeElement; return a && (a.classList.contains('cedit') || a.id === 'exin' || (a.id === 'fx' && a.closest('.xl'))) ? a : null };
  function press(k) {
    const i = target(); if (!i) return;
    if (k === '↵') { i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return }
    if (k === '$' && i.classList.contains('cedit') && /\$?[A-Z]{1,2}\$?\d+/.test(i.value)) {
      // F4 kimi: kursorun yanındakı ünvanı A1 → $A$1 → A$1 → $A1 dəyişir
      const before = i.value;
      i.dispatchEvent(new KeyboardEvent('keydown', { key: 'F4', bubbles: true, cancelable: true }));
      if (i.value !== before) { i.dispatchEvent(new Event('input', { bubbles: true })); return }
    }
    const s = i.selectionStart ?? i.value.length, en = i.selectionEnd ?? s;
    i.setRangeText(k, s, en, 'end');
    i.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function place() {
    if (!bar) return;
    const show = coarse() && !!target();
    bar.hidden = !show;
    const vv = window.visualViewport;
    if (show && vv) bar.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px';
  }
  function makeBar() {
    bar = document.createElement('div'); bar.className = 'xkeys'; bar.hidden = true;
    bar.innerHTML = KEYS.map(k => `<button type="button" data-k="${k.replace('"', '&quot;')}">${k}</button>`).join('') +
      '<button type="button" class="xkok" data-k="↵" aria-label="Enter">✓</button>';
    document.body.appendChild(bar);
    const hit = e => { const b = e.target.closest('button'); e.preventDefault(); if (b) press(b.dataset.k) };
    bar.addEventListener('touchstart', hit, { passive: false });
    bar.addEventListener('mousedown', hit);
    document.addEventListener('focusin', place);
    document.addEventListener('focusout', () => setTimeout(place, 0));
    document.addEventListener('selectionchange', place);
    document.addEventListener('input', place, true);
    if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place) }
  }
  if (document.body) makeBar(); else addEventListener('DOMContentLoaded', makeBar);
})();
