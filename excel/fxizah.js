// ================================================================
// İnnab Excel: DÜSTUR HƏKİMİ
// Tələbənin düsturunu Azərbaycan dilində addım-addım izah edir və tipik səhvləri tapır:
// vərəq adı unudulub, aralıqların ölçüsü fərqlidir, VLOOKUP-da FALSE yoxdur, şərtə uyğun xana yoxdur,
// mətn dırnaqsız yazılıb, rəqəmlər mətn kimidir, aralıq məlumatın hamısını tutmur və s.
// İstifadə: FXIZAH.explain('=SUM(Satis!G2:G61)', workbook, 'Cavab', names) → HTML
// ================================================================
(function (g) {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ERRS = {
    '#N/A': 'Axtarılan dəyər tapılmadı. Axtardığınız dəyər axtarış aralığında yoxdur və ya yazılışı fərqlidir (boşluq, rəqəm/mətn fərqi).',
    '#VALUE!': 'Arqumentin növü səhvdir: məsələn, mətnlə riyazi əməliyyat edilir və ya ədəd gözlənilən yerə mətn yazılıb.',
    '#REF!': 'Mövcud olmayan xanaya istinad var: məsələn, VLOOKUP-da sütun nömrəsi cədvəldəki sütunların sayından böyükdür.',
    '#NAME?': 'Excel bu adı tanımır: funksiya adı səhv yazılıb və ya mətn dırnaq ("...") içində yazılmayıb.',
    '#DIV/0!': 'Sıfıra bölmə: bölən sıfırdır və ya orta qiymət üçün heç bir uyğun xana tapılmayıb.',
    '#NUM!': 'Ədəd düzgün deyil: nəticə çox böyükdür və ya funksiya bu ədədlə işləyə bilmir.',
    '#SPILL!': 'Nəticə bir neçə xanaya yayılmalıdır, amma yolunda dolu xanalar var. Aşağıdakı/sağdakı xanaları boşaldın.',
    '#SPILL!': 'Nəticə bir neçə xanaya yayılmalıdır, amma yolda dolu xana var. Düsturun altındakı/sağındakı xanaları boşaldın.',
    '#CALC!': 'Hesablama boş nəticə verdi (məsələn, FILTER heç nə tapmadı).',
    '#NULL!': 'Aralıqlar düzgün birləşdirilməyib (iki aralıq arasında boşluq var).',
    '#SYNTAX!': 'Düsturun yazılışında səhv var: mötərizələri, vergül/nöqtəli vergülü və dırnaqları yoxlayın.',
    '#CIRC!': 'Düstur özü-özünə istinad edir (circular reference). Öz xanasını aralıqdan çıxarın.'
  };
  const REF = /^(?:(?:'[^']+'|[A-Za-z_\u00C0-\u02AF][\w.\u00C0-\u02AF]*)!)?\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?$|^(?:(?:'[^']+'|[A-Za-z_\u00C0-\u02AF][\w.\u00C0-\u02AF]*)!)?\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}$/;
  const num = v => typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : v;

  // Düsturdakı funksiya çağırışlarını və arqumentlərini tapır (dırnaqları və massivləri nəzərə alır)
  function scan(s) {
    const calls = [], stack = []; let i = 0, brace = 0, extra = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === '"') { i++; while (i < s.length) { if (s[i] === '"') { if (s[i + 1] === '"') { i += 2; continue } break } i++ } i++; continue }
      if (ch === "'") { i++; while (i < s.length && s[i] !== "'") i++; i++; continue }
      if (ch === '{') { brace++; i++; continue }
      if (ch === '}') { brace = Math.max(0, brace - 1); i++; continue }
      const m = /^[A-Za-z_][A-Za-z0-9_.]*\(/.exec(s.slice(i));
      if (m && !(i > 0 && /[A-Za-z0-9_.!$:]/.test(s[i - 1]))) {
        const n = { name: m[0].slice(0, -1).toUpperCase(), start: i, depth: stack.filter(x => !x.paren).length, args: [], from: i + m[0].length };
        calls.push(n); stack.push(n); i += m[0].length; continue;
      }
      if (ch === '(') { stack.push({ paren: true }); i++; continue }
      if (ch === ')') {
        const n = stack.pop();
        if (!n) extra++;
        else if (!n.paren) { n.args.push(s.slice(n.from, i).trim()); n.end = i + 1; if (n.args.length === 1 && n.args[0] === '') n.args = [] }
        i++; continue;
      }
      if ((ch === ',' || ch === ';') && !brace && stack.length && !stack[stack.length - 1].paren) {
        const n = stack[stack.length - 1]; n.args.push(s.slice(n.from, i).trim()); n.from = i + 1; i++; continue;
      }
      i++;
    }
    return { calls, unclosed: stack.length, extra };
  }

  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  function explain(formula, wb, sheet, names, hint) {
    try { return run(formula, wb, sheet, names, hint) }
    catch (e) { return '<div class="fz"><p class="fzw">İzah hazırlamaq alınmadı.</p></div>' }
  }

  function run(formula, wb, sheet, names, hint) {
    const f = String(formula || '').trim();
    if (!f) return '<div class="fz"><p class="fzw">Xana boşdur. Düstur = işarəsi ilə başlayır, məsələn: <code>=SUM(Satis!G2:G61)</code></p></div>';
    if (f[0] !== '=') return '<div class="fz"><p class="fzw">Bu düstur deyil: düstur <b>=</b> işarəsi ilə başlamalıdır.</p></div>';
    const en = g.Engine.create(wb, sheet, names);
    const ev = x => { try { return en.evaluate('=' + x, sheet) } catch (_) { return { err: '#CIRC!' } } };
    const body = f.slice(1), { calls, unclosed, extra } = scan(body);
    const bad = [], warn = [];
    const known = new Set(g.Engine.fns());
    const sheetOf = ref => { const m = /^(?:'([^']+)'|([^!]+))!/.exec(ref); return m ? (m[1] || m[2]) : sheet };
    const isRef = a => REF.test(a.replace(/\s+/g, ''));
    const grid = a => { const v = ev(a); return Array.isArray(v) ? v : [[v]] };
    const dims = a => { const v = grid(a); return [v.length, Math.max(0, ...v.map(r => r.length))] };
    const show = v => v && v.err ? `<b class="fzerr">${esc(v.err)}</b>` : Array.isArray(v) ? `${v.length}×${Math.max(...v.map(r => r.length))} massiv` : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : v === '' || v == null ? '<i>boş</i>' : typeof v === 'string' ? `"${esc(v)}"` : esc(num(v));

    // 1) yazılış
    if (unclosed) bad.push(`Mötərizə bağlanmayıb: ${unclosed} dənə <b>(</b> üçün <b>)</b> çatmır.`);
    if (extra) bad.push(`Artıq bağlanan mötərizə var: ${extra} dənə <b>)</b> artıqdır.`);
    if (/[(;,]\s*[<>=]{1,2}\s*[\w"]/.test(body.replace(/"[^"]*"/g, '""'))) bad.push('Müqayisə şərti dırnaq içində yazılmalıdır, məsələn: <code>">100"</code> və ya <code>"&lt;&gt;Bakı"</code>.');
    if ((body.match(/"/g) || []).length % 2) bad.push('Dırnaq bağlanmayıb: mətn <b>"</b> ilə başlayıb <b>"</b> ilə bitməlidir.');

    // 2) naməlum funksiya
    for (const c of calls) if (!known.has(c.name)) {
      let best = null, bd = 9; for (const k of known) { const d = lev(c.name, k); if (d < bd) { bd = d; best = k } }
      bad.push(`<b>${esc(c.name)}</b> adlı funksiya yoxdur.${best && bd <= 2 ? ` Bəlkə <b>${best}</b>?` : ''}`);
    }

    // 3) arqumentlərdəki istinadlar
    const refs = []; (body.replace(/"([^"]|"")*"/g, '""').match(/(?:(?:'[^']+'|[A-Za-z_\u00C0-\u02AF][\w.\u00C0-\u02AF]*)!)?\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?/g) || []).forEach(r => { if (!refs.includes(r)) refs.push(r) });
    const noSheet = refs.filter(r => !r.includes('!') && !(names && names[r.toUpperCase()]));
    if (sheet === 'Cavab' && noSheet.length) {
      const other = Object.keys(wb).filter(k => k !== 'Cavab');
      bad.push(`<code>${esc(noSheet.join(', '))}</code> ünvanında vərəq adı yoxdur, ona görə Excel bu xanaları <b>Cavab</b> vərəqində axtarır. Məlumat başqa vərəqdədirsə, vərəqin adını yazın: <code>${esc(hint && wb[hint] ? hint : other[0] || 'Satis')}!${esc(noSheet[0].replace(/\$/g, ''))}</code>`);
    }
    // aralıq məlumatın hamısını tutmur
    for (const r of refs) {
      const m = /(?:^|!)\$?([A-Za-z]{1,3})\$?(\d+):\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(r); if (!m) continue;
      const sh = sheetOf(r), data = wb[sh]; if (!data) { if (r.includes('!')) bad.push(`<b>${esc(sh)}</b> adlı vərəq yoxdur. Vərəqlər: ${Object.keys(wb).filter(k => k !== 'Cavab').map(esc).join(', ')}`); continue }
      const c1 = g.Engine.colN(m[1].toUpperCase()), c2 = g.Engine.colN(m[3].toUpperCase()), r1 = +m[2] - 1, r2 = +m[4] - 1;
      let last = -1; for (let y = data.length - 1; y >= 0 && last < 0; y--) for (let x = c1; x <= c2; x++) if (data[y] && data[y][x] !== '' && data[y][x] != null) { last = y; break }
      if (last > r2) warn.push(`<code>${esc(r)}</code> aralığı <b>${last + 1}</b>-ci sətirdəki məlumata çatmır: ${esc(m[3].toUpperCase())} sütununda məlumat ${last + 1}-ci sətrə qədərdir.`);
      if (r1 > 1 && data[1] && [...Array(c2 - c1 + 1)].some((_, k) => data[1][c1 + k] !== '' && data[1][c1 + k] != null) && r1 <= last) warn.push(`<code>${esc(r)}</code> aralığı ${r1 + 1}-ci sətirdən başlayır: yuxarıdakı məlumatlar hesaba düşmür.`);
    }

    // 4) funksiyaya xas yoxlamalar
    const quoteHint = a => /^[A-Za-z\u00C0-\u02AF][\w\u00C0-\u02AF ]*$/.test(a) && !isRef(a) && !/^(TRUE|FALSE)$/i.test(a) && !(names && names[a.toUpperCase()]) && !known.has(a.toUpperCase());
    const crit = (rg, cr, label) => {
      if (quoteHint(cr)) bad.push(`Şərt mətndirsə, dırnaq içində yazılmalıdır: <code>"${esc(cr)}"</code> (indi <code>${esc(cr)}</code>).`);
    };
    const sameSize = (list, fn) => {
      const ds = list.filter(isRef).map(a => [a, dims(a)]); if (ds.length < 2) return;
      const [a0, d0] = ds[0];
      for (const [a, d] of ds.slice(1)) if (d[0] !== d0[0] || d[1] !== d0[1]) { bad.push(`${fn} funksiyasında aralıqların ölçüsü eyni olmalıdır: <code>${esc(a0)}</code> ${d0[0]}×${d0[1]}, <code>${esc(a)}</code> isə ${d[0]}×${d[1]}.`); return }
    };
    const noMatch = (pairs, fn) => {
      if (!pairs.length || pairs.some(([rg]) => !isRef(rg))) return;
      const n = ev('COUNTIFS(' + pairs.map(([a, b]) => a + ',' + b).join(',') + ')');
      if (n === 0) {
        const [rg] = pairs[0], vals = [...new Set(grid(rg).flat().filter(v => v !== '' && v != null).map(String))].slice(0, 6);
        warn.push(`${fn}: şərtə uyğun heç bir xana tapılmadı. Yazılışı yoxlayın${vals.length ? ` — <code>${esc(pairs[0][0])}</code> aralığındakı dəyərlərdən: ${vals.map(v => `<code>${esc(v)}</code>`).join(', ')}` : ''}.`);
      }
    };
    for (const c of calls) {
      const a = c.args;
      if (['SUMIF', 'AVERAGEIF'].includes(c.name) && a.length >= 2) { crit(a[0], a[1]); if (a[2]) sameSize([a[0], a[2]], c.name); noMatch([[a[0], a[1]]], c.name) }
      if (c.name === 'COUNTIF' && a.length >= 2) { crit(a[0], a[1]); noMatch([[a[0], a[1]]], c.name) }
      if (['SUMIFS', 'AVERAGEIFS', 'MAXIFS', 'MINIFS', 'COUNTIFS'].includes(c.name)) {
        const off = c.name === 'COUNTIFS' ? 0 : 1, pairs = [];
        for (let k = off; k + 1 < a.length; k += 2) { pairs.push([a[k], a[k + 1]]); crit(a[k], a[k + 1]) }
        if ((a.length - off) % 2) bad.push(`${c.name}: şərtlər cüt-cüt yazılır (aralıq; şərt). Bir arqument çatmır və ya artıqdır.`);
        sameSize([...(off ? [a[0]] : []), ...pairs.map(p => p[0])], c.name); noMatch(pairs, c.name);
      }
      if (['VLOOKUP', 'HLOOKUP'].includes(c.name) && a.length >= 3) {
        if (a.length < 4 || /^(TRUE|1)$/i.test(a[3])) warn.push(`${c.name}-da 4-cü arqument ${a.length < 4 ? 'yazılmayıb' : a[3] + ' yazılıb'}: Excel <b>təxmini</b> axtarış edir və səhv nəticə verə bilər. Dəqiq axtarış üçün sonuna <code>FALSE</code> (və ya <code>0</code>) yazın.`);
        const idx = ev(a[2]);
        if (isRef(a[1]) && typeof idx === 'number') {
          const [rows, cols] = dims(a[1]), max = c.name === 'VLOOKUP' ? cols : rows;
          if (idx > max) bad.push(`${c.name}: ${c.name === 'VLOOKUP' ? 'sütun' : 'sətir'} nömrəsi ${idx}, amma <code>${esc(a[1])}</code> cədvəlində cəmi ${max} ${c.name === 'VLOOKUP' ? 'sütun' : 'sətir'} var.`);
          if (idx < 1) bad.push(`${c.name}: nömrə 1-dən kiçik ola bilməz.`);
          if (idx === 1) warn.push(`${c.name}: nömrə 1 yazılıb — nəticə axtarılan dəyərin özü olacaq. Lazım olan məlumat hansı sütundadırsa, onun nömrəsini yazın.`);
        }
        const lv = ev(a[0]);
        if (isRef(a[1]) && (typeof lv === 'number' || typeof lv === 'string') && lv !== '') {
          const first = c.name === 'VLOOKUP' ? grid(a[1]).map(r => r[0]) : grid(a[1])[0] || [];
          const exact = first.some(v => v === lv), loose = first.some(v => String(v).trim().toLowerCase() === String(lv).trim().toLowerCase());
          if (!exact && loose) warn.push(`Axtarılan dəyər <code>${esc(lv)}</code> cədvəldə var, amma fərqli növdə və ya boşluqla yazılıb (rəqəm/mətn fərqi).`);
          else if (!exact && !loose) warn.push(`Axtarılan dəyər <code>${esc(lv)}</code> cədvəlin ${c.name === 'VLOOKUP' ? 'birinci sütununda' : 'birinci sətrində'} yoxdur.`);
        }
      }
      if (c.name === 'MATCH' && a.length === 2) warn.push('MATCH-da 3-cü arqument yazılmayıb: Excel təxmini axtarış edir. Dəqiq axtarış üçün sonuna <code>0</code> yazın.');
      if (c.name === 'XLOOKUP' && a.length >= 3 && isRef(a[1]) && isRef(a[2])) {
        const d1 = dims(a[1]), d2 = dims(a[2]);
        if (d1[0] !== d2[0] && d1[1] !== d2[1]) bad.push(`XLOOKUP: axtarış aralığı (${d1[0]}×${d1[1]}) ilə nəticə aralığı (${d2[0]}×${d2[1]}) eyni uzunluqda olmalıdır.`);
      }
      if (['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT'].includes(c.name)) {
        const texts = a.filter(isRef).flatMap(x => grid(x).flat()).filter(v => typeof v === 'string' && v.trim() !== '' && !isNaN(+v.replace(',', '.')));
        if (texts.length) warn.push(`${c.name}: aralıqda <b>${texts.length}</b> rəqəm mətn kimi yazılıb (məs. <code>"${esc(texts[0])}"</code>) — ${c.name} onları saymır.`);
      }
      if (c.name === 'IF' && a.length === 1) warn.push('IF-də ən azı iki arqument olmalıdır: şərt və şərt doğru olanda nəticə.');
    }

    // 5) nəticə
    const res = ev(body);
    const errText = res && res.err ? (ERRS[res.err] || '') : '';

    // 6) addım-addım izah (xarici funksiyadan daxiliyə, ən çox 6)
    const steps = calls.filter(c => known.has(c.name)).sort((x, y) => x.depth - y.depth || x.start - y.start).slice(0, 6).map(c => {
      const sg = g.FXH && g.FXH.sig ? g.FXH.sig(c.name) : null;
      const [argsDef, desc] = sg ? sg.split('|') : ['', ''];
      const labels = argsDef ? argsDef.split(';').map(s => s.trim().replace(/^\[|\]$/g, '')).filter(s => s && s !== '…') : [];
      const lab = k => labels[k] || (labels.length ? labels[labels.length - 1].replace(/\d+$/, '') + (k + 1) : 'arqument ' + (k + 1));
      const items = c.args.map((x, k) => {
        let info = '';
        if (isRef(x)) { const d = dims(x), flat = grid(x).flat(), n = flat.filter(v => typeof v === 'number').length, t = flat.filter(v => typeof v === 'string' && v !== '').length, e = flat.length - n - t; info = d[0] * d[1] > 1 ? ` — ${d[0] * d[1]} xana (rəqəm: ${n}, mətn: ${t}, boş: ${e})` : ` — dəyəri: ${show(ev(x))}` }
        else if (/[A-Za-z_]\w*\(|[+\-*\/&]/.test(x) && x.length) info = ` → ${show(ev(x))}`;
        return `<li><i>${esc(lab(k))}</i>: <code>${esc(x)}</code>${info}</li>`;
      }).join('');
      const sub = body.slice(c.start, c.end || body.length);
      return `<div class="fzc"><div class="fzh"><b>${c.name}</b>${desc ? ` — ${esc(desc)}` : ''}</div>${items ? `<ol>${items}</ol>` : ''}${c.end ? `<div class="fzr">Nəticə: ${show(ev(sub))}</div>` : ''}</div>`;
    }).join('');

    return `<div class="fz">
      <div class="fzres">Düsturunuzun nəticəsi: ${show(res)}${errText ? `<div class="fzet">${esc(errText)}</div>` : ''}</div>
      ${bad.length ? `<div class="fzb"><b>Səhvlər</b><ul>${bad.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      ${warn.length ? `<div class="fzw2"><b>Diqqət edin</b><ul>${warn.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      ${!bad.length && !warn.length ? '<div class="fzok">Yazılışda tipik səhv tapılmadı. Nəticə gözləniləndən fərqlidirsə, tapşırığın şərtini (hansı sütun, hansı şərt) yenidən oxuyun.</div>' : ''}
      ${steps ? `<div class="fzs"><b>Düstur addım-addım</b>${steps}</div>` : ''}
    </div>`;
  }

  g.FXIZAH = { explain, scan };
})(this);
