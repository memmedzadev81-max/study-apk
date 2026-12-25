// ================================================================
// İnnab Excel: SOLVER (həll axtarıcı) — hesablama hissəsi
// Model xəttidirsə: Simplex LP (+ tam ədədlər üçün budaqlanma), dəqiq nəticə.
// Xətti deyilsə: cərimə funksiyası + Nelder–Mead (bir neçə başlanğıc nöqtədən).
// XSolver.solve({n, x0, f, cons:[{h, op}], ints, nonneg, sense:'max'|'min'|'value', target})
//   f(x)  -> hədəf xananın dəyəri;  h(x) -> (sol tərəf − sağ tərəf);  op: '<=' | '>=' | '='
// ================================================================
(function (g) {
  const E = 1e-9;

  // ---------- Simplex: max c·x,  A x (op) b,  x ≥ 0 ----------
  function simplex(c, A, ops, b) {
    const m = A.length, n = c.length;
    A = A.map(r => r.slice()); b = b.slice(); ops = ops.slice();
    for (let i = 0; i < m; i++) if (b[i] < 0) { A[i] = A[i].map(v => -v); b[i] = -b[i]; ops[i] = ops[i] === '<=' ? '>=' : ops[i] === '>=' ? '<=' : '=' }
    let ns = 0, na = 0; ops.forEach(o => { if (o !== '=') ns++; if (o !== '<=') na++ });
    const N = n + ns + na, T = [], basis = [], art = new Set(); let si = n, ai = n + ns;
    for (let i = 0; i < m; i++) {
      const row = new Array(N + 1).fill(0); for (let j = 0; j < n; j++) row[j] = A[i][j]; row[N] = b[i];
      if (ops[i] === '<=') { row[si] = 1; basis.push(si++) }
      else if (ops[i] === '>=') { row[si++] = -1; row[ai] = 1; art.add(ai); basis.push(ai++) }
      else { row[ai] = 1; art.add(ai); basis.push(ai++) }
      T.push(row);
    }
    const pivot = (r, k) => { const pr = T[r], pv = pr[k]; for (let j = 0; j <= N; j++) pr[j] /= pv; for (let i = 0; i < m; i++) { if (i === r) continue; const f = T[i][k]; if (Math.abs(f) > E) { const ri = T[i]; for (let j = 0; j <= N; j++) ri[j] -= f * pr[j] } } basis[r] = k };
    const run = (obj, ok) => {
      for (let it = 0; it < 20000; it++) {
        let k = -1;
        for (let j = 0; j < N && k < 0; j++) { if (!ok(j) || basis.includes(j)) continue; let rc = obj[j]; for (let i = 0; i < m; i++) rc -= obj[basis[i]] * T[i][j]; if (rc > 1e-9) k = j }
        if (k < 0) return 'opt';
        let r = -1, best = Infinity;
        for (let i = 0; i < m; i++) if (T[i][k] > 1e-9) { const q = T[i][N] / T[i][k]; if (q < best - 1e-12 || (Math.abs(q - best) <= 1e-12 && basis[i] < basis[r])) { best = q; r = i } }
        if (r < 0) return 'unb';
        pivot(r, k);
      }
      return 'opt';
    };
    if (art.size) {
      const o = new Array(N).fill(0); art.forEach(j => o[j] = -1); run(o, () => true);
      let s = 0; basis.forEach((j, i) => { if (art.has(j)) s += T[i][N] }); if (s > 1e-7) return { status: 'inf' };
      for (let i = 0; i < m; i++) if (art.has(basis[i])) { let k = -1; for (let j = 0; j < n + ns; j++) if (Math.abs(T[i][j]) > 1e-9) { k = j; break } if (k >= 0) pivot(i, k) }
    }
    const o = new Array(N).fill(0); for (let j = 0; j < n; j++) o[j] = c[j];
    if (run(o, j => !art.has(j)) === 'unb') return { status: 'unb' };
    const x = new Array(n).fill(0); basis.forEach((j, i) => { if (j < n) x[j] = T[i][N] });
    return { status: 'opt', x, z: c.reduce((s, v, j) => s + v * x[j], 0) };
  }

  // ---------- tam ədədli LP: budaqlanma və sərhəd ----------
  function milp(c, A, ops, b, intRows) {
    let best = null, nodes = 0, unb = false;
    const rec = (A2, o2, b2) => {
      if (++nodes > 4000) return;
      const r = simplex(c, A2, o2, b2);
      if (r.status === 'unb') { unb = true; return }
      if (r.status !== 'opt' || (best && r.z <= best.z + 1e-9)) return;
      let pick = -1, pv = 0;
      for (let q = 0; q < intRows.length; q++) { const v = intRows[q].reduce((s, a, j) => s + a * r.x[j], 0); if (Math.abs(v - Math.round(v)) > 1e-6) { pick = q; pv = v; break } }
      if (pick < 0) { best = r; return }
      rec([...A2, intRows[pick]], [...o2, '<='], [...b2, Math.floor(pv)]);
      rec([...A2, intRows[pick]], [...o2, '>='], [...b2, Math.ceil(pv)]);
    };
    rec(A, ops, b);
    if (best) return best;
    return { status: unb ? 'unb' : nodes > 4000 ? 'limit' : 'inf' };
  }

  // ---------- Nelder–Mead ----------
  function nelder(fn, x0, step, maxIt) {
    const n = x0.length; let P = [x0.slice()];
    for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] += step[i]; P.push(p) }
    let F = P.map(fn);
    for (let it = 0; it < maxIt; it++) {
      const o = F.map((v, i) => i).sort((a, b) => F[a] - F[b]); P = o.map(i => P[i]); F = o.map(i => F[i]);
      if (Math.abs(F[n] - F[0]) <= 1e-12 * (1 + Math.abs(F[0])) && it > 20) break;
      const c = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c[j] += P[i][j] / n;
      const at = t => c.map((v, j) => v + t * (P[n][j] - v));
      const xr = at(-1), fr = fn(xr);
      if (fr < F[0]) { const xe = at(-2), fe = fn(xe); if (fe < fr) { P[n] = xe; F[n] = fe } else { P[n] = xr; F[n] = fr } }
      else if (fr < F[n - 1]) { P[n] = xr; F[n] = fr }
      else { const xc = fr < F[n] ? at(-0.5) : at(0.5), fc = fn(xc);
        if (fc < Math.min(fr, F[n])) { P[n] = xc; F[n] = fc }
        else { for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, j) => P[0][j] + 0.5 * (v - P[0][j])); F[i] = fn(P[i]) } } }
    }
    let bi = 0; F.forEach((v, i) => { if (v < F[bi]) bi = i }); return { x: P[bi], f: F[bi] };
  }

  const safe = fn => x => { try { const v = fn(x); return typeof v === 'number' && isFinite(v) ? v : NaN } catch (e) { return NaN } };

  function solve(M) {
    const n = M.n, x0 = M.x0.map(v => typeof v === 'number' && isFinite(v) ? v : 0), f = safe(M.f), cons = M.cons.map(c => ({ op: c.op, h: safe(c.h) })),
      ints = M.ints || [], nonneg = M.nonneg || [], sense = M.sense || 'max', target = +M.target || 0;
    if (!n) return { ok: false, msg: 'There are no variable cells.' };
    const allF = x => [f(x), ...cons.map(c => c.h(x))];
    const base = allF(x0);
    if (base.some(v => isNaN(v))) return { ok: false, msg: 'Solver encountered an error value in the Objective Cell or a Constraint cell.' };

    // --- xəttilik yoxlaması: vahid addımlarla qradiyent, sonra təsadüfi nöqtələrdə yoxla ---
    const grad = []; for (let j = 0; j < n; j++) { const x = x0.slice(); x[j] += 1; const v = allF(x); grad.push(v.map((q, k) => q - base[k])) }
    let linear = grad.every(r => r.every(v => !isNaN(v)));
    for (let t = 0; t < 3 && linear; t++) {
      const x = x0.map((v, j) => v + (j * 7 + t * 3) % 11 - 4 + 0.37 * (t + 1)), v = allF(x);
      v.forEach((q, k) => { const pr = base[k] + grad.reduce((s, r, j) => s + r[k] * (x[j] - x0[j]), 0); if (isNaN(q) || Math.abs(q - pr) > 1e-7 * (1 + Math.abs(q) + Math.abs(pr))) linear = false });
    }

    const lowerSet = new Array(n).fill(false);
    (M.varLower || []).forEach((v, j) => { if (v) lowerSet[j] = true });

    if (linear) {
      // dəyişənlər: x_j = p_j (≥0)  və ya sərbəstdirsə  x_j = p_j − q_j
      const cols = [], map = [];
      for (let j = 0; j < n; j++) { const free = !(nonneg[j] && !lowerSet[j]); map.push(cols.length); cols.push([j, 1]); if (free) cols.push([j, -1]) }
      const lift = row => cols.map(([j, s]) => row[j] * s);
      const gk = k => grad.map(r => r[k]);
      const rows = [], ops = [], rhs = [];
      cons.forEach((c, i) => { const gr = gk(i + 1), b = gr.reduce((s, a, j) => s + a * x0[j], 0) - base[i + 1]; rows.push(lift(gr)); ops.push(c.op); rhs.push(b) });
      const go = gk(0);
      let cvec;
      if (sense === 'value') { rows.push(lift(go)); ops.push('='); rhs.push(target - base[0] + go.reduce((s, a, j) => s + a * x0[j], 0)); cvec = cols.map(() => 0) }
      else cvec = lift(go.map(v => sense === 'min' ? -v : v));
      const intRows = []; for (let j = 0; j < n; j++) if (ints[j]) intRows.push(lift(x0.map((_, k) => k === j ? 1 : 0)));
      const r = intRows.length ? milp(cvec, rows, ops, rhs, intRows) : simplex(cvec, rows, ops, rhs);
      if (r.status === 'inf') return { ok: false, method: 'Simplex LP', msg: 'Solver could not find a feasible solution.' };
      if (r.status === 'unb') return { ok: false, method: 'Simplex LP', msg: 'The Objective Cell values do not converge.' };
      if (r.status === 'limit') return { ok: false, method: 'Simplex LP', msg: 'Stop chosen when the maximum time limit was reached.' };
      const x = new Array(n).fill(0); cols.forEach(([j, s], q) => { x[j] += s * r.x[q] });
      const xr = x.map((v, j) => ints[j] ? Math.round(v) : Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toPrecision(12));
      return { ok: true, method: 'Simplex LP', x: xr, obj: f(xr), msg: 'Solver found a solution. All constraints and optimality conditions are satisfied.' };
    }

    // --- xətti olmayan: cərimə + Nelder–Mead ---
    const viol = x => { let s = 0; cons.forEach(c => { const h = c.h(x); if (isNaN(h)) { s += 1e6; return } const v = c.op === '<=' ? Math.max(0, h) : c.op === '>=' ? Math.max(0, -h) : Math.abs(h); s += v * v });
      for (let j = 0; j < n; j++) if (nonneg[j] && !lowerSet[j] && x[j] < 0) s += x[j] * x[j]; return s };
    const obj = x => { const v = f(x); if (isNaN(v)) return 1e30; return sense === 'max' ? -v : sense === 'min' ? v : (v - target) * (v - target) };
    const starts = [x0, x0.map(() => 0), x0.map(v => v + 1), x0.map((v, j) => (v || 1) * (1 + 0.5 * ((j % 3) - 1)))];
    let best = null;
    for (const s0 of starts) {
      let x = s0.slice();
      for (const mu of [1e2, 1e4, 1e6, 1e8]) {
        const step = x.map(v => Math.max(0.5, Math.abs(v) * 0.2));
        const r = nelder(z => obj(z) + mu * viol(z), x, step, 400 * n + 200); x = r.x;
      }
      // incə tənzimləmə və "təmiz" ədədlərə yuvarlaqlaşdırma (2.9999986 → 3), əgər nəticəni pisləşdirmirsə
      x = nelder(z => obj(z) + 1e8 * viol(z), x, x.map(v => Math.max(1e-4, Math.abs(v) * 1e-3)), 300 * n + 200).x;
      const score = z => [viol(z), obj(z)];
      for (let j = 0; j < n; j++) for (const dg of [0, 1, 2, 3, 4]) { const p = Math.pow(10, dg), sv = Math.round(x[j] * p) / p; if (sv === x[j] || Math.abs(sv - x[j]) > 1e-4 * (1 + Math.abs(x[j]))) continue;
        const y = x.slice(); y[j] = sv; const [v1, o1] = score(y), [v0, o0] = score(x); if (v1 <= Math.max(v0, 1e-12) && o1 <= o0 + 1e-7 * (1 + Math.abs(o0))) { x = y; break } }
      if (ints.some(Boolean)) { x = x.map((v, j) => ints[j] ? Math.round(v) : v);
        for (let pass = 0; pass < 4; pass++) { let imp = false; for (let j = 0; j < n; j++) if (ints[j]) for (const d of [-1, 1]) { const y = x.slice(); y[j] += d; const a = obj(y) + 1e8 * viol(y), b = obj(x) + 1e8 * viol(x); if (a < b - 1e-12) { x = y; imp = true } } if (!imp) break } }
      const vv = viol(x), ov = obj(x);
      if (!best || (vv < 1e-8 && (best.v >= 1e-8 || ov < best.o - 1e-9)) || (best.v >= 1e-8 && vv < best.v)) best = { x, v: vv, o: ov };
    }
    const x = best.x.map((v, j) => ints[j] ? Math.round(v) : +v.toPrecision(10));
    const feas = viol(x) < 1e-6;
    if (sense === 'value' && Math.abs(f(x) - target) > 1e-6 * (1 + Math.abs(target))) return { ok: false, method: 'Nelder–Mead', x, obj: f(x), msg: 'Solver could not reach the target value. The closest result is shown.' };
    return feas ? { ok: true, method: 'Nelder–Mead (nonlinear)', x, obj: f(x), msg: 'Solver found a solution. All constraints are satisfied. The model is nonlinear, so this may be a local optimum.' }
      : { ok: false, method: 'Nelder–Mead', x, obj: f(x), msg: 'Solver could not find a feasible solution. The closest result is shown.' };
  }

  g.XSolver = { solve, simplex };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.XSolver;
})(typeof window !== 'undefined' ? window : globalThis);
