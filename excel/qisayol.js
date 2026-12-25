// ================================================================
// İnnab Excel: KLAVİATURA QISAYOLLARI
// Böyük Excel səhifəsində ⌨ düyməsi (və ya F1 / Ctrl+/) qısayolların siyahısını açır.
// "Məşq et" rejimi: tapşırıq göstərilir, tələbə düzgün qısayolu basır, xal toplanır.
// Siyahıdakı qısayolların hamısı saytdakı Excel-də işləyir (grid.js).
// ================================================================
(function () {
  const L = [
    ['General', [
      ['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'],
      ['Ctrl+C', 'Copy'], ['Ctrl+X', 'Cut'], ['Ctrl+V', 'Paste'],
      ['Ctrl+F', 'Find'], ['Ctrl+H', 'Find and Replace'], ['Delete', 'Clear contents'],
      ['F2', 'Edit the active cell'], ['Esc', 'Cancel an entry']]],
    ['Format', [
      ['Ctrl+B', 'Bold'], ['Ctrl+I', 'Italic'], ['Ctrl+U', 'Underline'], ['Ctrl+5', 'Strikethrough'],
      ['Ctrl+1', 'Format Cells dialog box'], ['Ctrl+Shift+1', 'Number format'],
      ['Ctrl+Shift+3', 'Date format'], ['Ctrl+Shift+4', 'Currency format'], ['Ctrl+Shift+5', 'Percentage format']]],
    ['Select and navigate', [
      ['Ctrl+A', 'Select the entire worksheet'], ['Ctrl+Space', 'Select an entire column'], ['Shift+Space', 'Select an entire row'],
      ['Home', 'Move to the beginning of a row'], ['Ctrl+Home', 'Move to cell A1'], ['Ctrl+End', 'Move to the last used cell'],
      ['PageDown', 'Move one screen down'], ['PageUp', 'Move one screen up'], ['Ctrl+G', 'Go To dialog box'], ['F5', 'Go To dialog box']]],
    ['Formulas and data', [
      ['Alt+=', 'AutoSum'], ['F4', 'Cycle absolute and relative references: A1 → $A$1 → A$1 → $A1'],
      ['Ctrl+Enter', 'Fill the selected range with the current entry'], ['Ctrl+D', 'Fill Down'],
      ['Ctrl+R', 'Fill Right'], ['Ctrl+;', 'Enter today\'s date'], ['Ctrl+`', 'Show or hide formulas'],
      ['F9', 'Calculate all worksheets'], ['Ctrl+Shift+L', 'Turn filter on or off'], ['Ctrl+T', 'Create Table'], ['Ctrl+K', 'Insert Hyperlink']]],
    ['Rows, columns, and sheets', [
      ['Ctrl++', 'Insert cells, rows, or columns'], ['Ctrl+-', 'Delete cells, rows, or columns'],
      ['Ctrl+9', 'Hide the selected rows'], ['Ctrl+0', 'Hide the selected columns'], ['Shift+F11', 'Insert a new worksheet'],
      ['Ctrl+PageDown', 'Next worksheet'], ['Ctrl+PageUp', 'Previous worksheet'], ['Shift+F2', 'Insert or edit a note']]]
  ];
  // Məşqdə yalnız brauzerin özünə aid olmayan qısayollar
  const DRILL = ['Ctrl+Z', 'Ctrl+Y', 'Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Ctrl+1', 'Ctrl+Shift+4', 'Ctrl+Shift+5', 'Ctrl+Shift+3', 'Ctrl+A',
    'Ctrl+Space', 'Shift+Space', 'Ctrl+Home', 'Ctrl+End', 'Ctrl+G', 'Alt+=', 'F2', 'F4', 'F9', 'Ctrl+D', 'Ctrl+R', 'Ctrl+;',
    'Ctrl+Shift+L', 'Ctrl+K', 'Ctrl+F', 'Ctrl+H', 'Ctrl+9', 'Ctrl+0', 'Shift+F2', 'Ctrl+`'];
  const DESC = Object.fromEntries(L.flatMap(g => g[1]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const keys = combo => combo.split('+').map(k => `<kbd>${esc(k)}</kbd>`).join('<span class="xqp">+</span>');
  const kbd = combo => combo === 'Ctrl++' ? '<kbd>Ctrl</kbd><span class="xqp">+</span><kbd>+</kbd>' : combo === 'Ctrl+-' ? '<kbd>Ctrl</kbd><span class="xqp">+</span><kbd>-</kbd>' : keys(combo);

  function comboOf(e) {
    const c = e.code || '';
    let k = c.startsWith('Key') ? c.slice(3) : c.startsWith('Digit') ? c.slice(5) : ({ Space: 'Space', Equal: '=', Minus: '-', Semicolon: ';', Backquote: '`', NumpadAdd: '+' })[c] || e.key;
    if (k === 'Escape') k = 'Esc';
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(k)) return null;
    return [(e.ctrlKey || e.metaKey) && 'Ctrl', e.shiftKey && 'Shift', e.altKey && 'Alt', k.length === 1 ? k.toUpperCase() : k].filter(Boolean).join('+');
  }

  function open(startDrill) {
    if (document.querySelector('.xqov')) return;
    const ov = document.createElement('div'); ov.className = 'xqov';
    const touch = matchMedia('(pointer:coarse)').matches;
    ov.innerHTML = `<div class="xqd" role="dialog" aria-label="Keyboard shortcuts"><div class="xqh"><b>⌨ Keyboard shortcuts</b>${touch ? '' : '<button type="button" class="xqm">Practice</button>'}<button type="button" class="xqx" aria-label="Close">✕</button></div><div class="xqb"></div></div>`;
    document.body.appendChild(ov);
    const body = ov.querySelector('.xqb');
    const list = () => {
      body.innerHTML = `${touch ? '<p class="xqn">Shortcuts need a physical keyboard.</p>' : ''}` + L.map(([g, items]) => `<h4>${esc(g)}</h4><table>${items.map(([k, d]) => `<tr><td>${kbd(k)}</td><td>${esc(d)}</td></tr>`).join('')}</table>`).join('');
    };
    let drill = null;
    const next = () => {
      if (drill.i >= 10) {
        body.innerHTML = `<div class="xqend"><div class="xqbig">${drill.ok}/10</div><p>${drill.ok >= 8 ? 'Great! You know the shortcuts well.' : drill.ok >= 5 ? 'Good. Review the ones you missed.' : 'Review the list and try again.'}</p>${drill.miss.length ? `<table>${drill.miss.map(k => `<tr><td>${kbd(k)}</td><td>${esc(DESC[k])}</td></tr>`).join('')}</table>` : ''}<p><button type="button" class="xqagain">Try again</button> <button type="button" class="alt xqlist">List</button></p></div>`;
        body.querySelector('.xqagain').onclick = startD; body.querySelector('.xqlist').onclick = () => { drill = null; list() };
        return;
      }
      const k = drill.order[drill.i];
      body.innerHTML = `<div class="xqdr"><div class="xqprog">Question ${drill.i + 1}/10 · Correct: ${drill.ok}</div><div class="xqtask">${esc(DESC[k])}</div><div class="xqhint">Press the matching shortcut</div><div class="xqfb"></div><button type="button" class="alt xqskip">I don't know</button></div>`;
      body.querySelector('.xqskip').onclick = () => answer(null);
    };
    const answer = got => {
      const k = drill.order[drill.i], ok = got === k, fb = body.querySelector('.xqfb');
      if (drill.wait) return; drill.wait = true;
      if (ok) drill.ok++; else drill.miss.push(k);
      fb.innerHTML = ok ? `<span class="xqok">Correct! ${kbd(k)}</span>` : `<span class="xqno">${got ? `You pressed ${kbd(got)}. ` : ''}Correct: ${kbd(k)}</span>`;
      setTimeout(() => { drill.wait = false; drill.i++; next() }, ok ? 700 : 1600);
    };
    const startD = () => {
      const pool = DRILL.slice().sort(() => Math.random() - .5);
      drill = { order: pool.slice(0, 10), i: 0, ok: 0, miss: [], wait: false }; next();
    };
    const onKey = e => {
      if (e.key === 'Escape' && !drill) { close(); return }
      if (!drill || drill.i >= 10) return;
      const c = comboOf(e); if (!c) return;
      e.preventDefault(); e.stopPropagation(); answer(c);
    };
    const close = () => { document.removeEventListener('keydown', onKey, true); ov.remove(); const g = document.getElementById('exgrid'); g && g.focus({ preventScroll: true }) };
    document.addEventListener('keydown', onKey, true);
    ov.querySelector('.xqx').onclick = close;
    ov.addEventListener('mousedown', e => { if (e.target === ov) close() });
    const m = ov.querySelector('.xqm'); if (m) m.onclick = () => { m.blur(); startD() };
    startDrill && !touch ? startD() : list();
  }

  // ⌨ düyməsi böyük Excel-in aşağı zolağına
  const addBtn = () => {
    const s = document.querySelector('.exstatus'); if (!s || s.querySelector('.xqbtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'xqbtn'; b.title = 'Keyboard shortcuts (F1)'; b.textContent = '⌨ Shortcuts';
    b.onclick = () => open(false); s.insertBefore(b, s.children[1] || null);
  };
  new MutationObserver(() => { clearTimeout(window.__xq); window.__xq = setTimeout(addBtn, 50) }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('keydown', e => {
    if (!document.getElementById('exgrid')) return;
    if (e.key === 'F1' || ((e.ctrlKey || e.metaKey) && e.key === '/')) { e.preventDefault(); open(false) }
  });
  window.QISAYOL = { open };
})();
