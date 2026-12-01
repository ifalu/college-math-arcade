/* Step-by-step problem coach for the Textbook Tutor.
   Recognizes common College Mathematics problems typed by a student, then builds a short
   guided conversation: each step asks the student to do one small piece and checks the
   answer. It never sends anything anywhere and never just prints the final answer:
   the student does each step, with hints, reasons and "show me" when stuck. */
(function () {
  'use strict';
  const M = '−';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ================= exact numbers (fractions) with float fallback =================
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g, ex: true }; };
  const F = (x) => ({ f: x, ex: false });
  const val = (x) => (x.ex ? x.n / x.d : x.f);
  const safe = (x) => (x.ex && !(Number.isSafeInteger(x.n) && Number.isSafeInteger(x.d)) ? F(x.n / x.d) : x);
  const add = (a, b) => safe(a.ex && b.ex ? Q(a.n * b.d + b.n * a.d, a.d * b.d) : F(val(a) + val(b)));
  const neg = (a) => (a.ex ? Q(-a.n, a.d) : F(-a.f));
  const sub = (a, b) => add(a, neg(b));
  const mul = (a, b) => safe(a.ex && b.ex ? Q(a.n * b.n, a.d * b.d) : F(val(a) * val(b)));
  const div = (a, b) => { if (val(b) === 0) throw new Error('div0'); return safe(a.ex && b.ex ? Q(a.n * b.d, a.d * b.n) : F(val(a) / val(b))); };
  const pow = (a, b) => {
    if (a.ex && b.ex && b.d === 1 && Math.abs(b.n) <= 12) { let r = Q(1); for (let i = 0; i < Math.abs(b.n); i++) r = mul(r, a); return b.n < 0 ? div(Q(1), r) : r; }
    return F(Math.pow(val(a), val(b)));
  };
  const root = (a) => {
    if (val(a) < 0) throw new Error('neg');
    if (a.ex) { const rn = Math.round(Math.sqrt(a.n)), rd = Math.round(Math.sqrt(a.d)); if (rn * rn === a.n && rd * rd === a.d) return Q(rn, rd); }
    return F(Math.sqrt(val(a)));
  };
  const isZero = (x) => Math.abs(val(x)) < 1e-12;
  const isOne = (x) => Math.abs(val(x) - 1) < 1e-12;
  const isInt = (x) => (x.ex ? x.d === 1 : Math.abs(x.f - Math.round(x.f)) < 1e-9);
  const term = (x) => { if (!x.ex) return false; let d = x.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  const fromStr = (s) => { if (/^\d*\.?\d+$|^\d+\.$/.test(s)) { const k = (s.split('.')[1] || '').length; return Q(Math.round(parseFloat(s) * Math.pow(10, k)), Math.pow(10, k)); } return F(parseFloat(s)); };
  const rnd = (v, k) => Math.round(v * Math.pow(10, k)) / Math.pow(10, k);
  const sgn = (v) => { let s = String(Math.abs(v)); if (/e/i.test(s)) s = Math.abs(v).toFixed(12).replace(/\.?0+$/, ''); return (v < 0 && s !== '0' ? M : '') + s; };
  function show(x, opt = {}) {
    if (!x.ex) { const v = rnd(x.f, opt.dp != null ? opt.dp : 4); return (opt.approx === false ? '' : Math.abs(v - x.f) > 1e-9 ? '≈ ' : '') + sgn(v); }
    if (x.d === 1) return sgn(x.n);
    if (term(x) && !opt.frac) return sgn(rnd(x.n / x.d, 10));
    const f = (x.n < 0 ? M : '') + Math.abs(x.n) + '/' + x.d;
    return opt.noDec ? f : `${f} (about ${sgn(rnd(x.n / x.d, 2))})`;
  }
  const plain = (x) => show(x, { noDec: true, approx: false });

  // ================= tokenizer and parser =================
  const FUN = { sqrt: 1, sin: 1, cos: 1, tan: 1 };
  function lex(src) {
    let s = String(src).replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/≤|=</g, '<=').replace(/≥|=>/g, '>=').replace(/\bsquare root of\b/gi, 'sqrt ').replace(/\bdivided by\b|\bover\b/gi, '/').replace(/\b(times|multiplied by)\b/gi, '*').replace(/\bplus\b/gi, '+').replace(/\bminus\b/gi, '-').replace(/\bsquared\b/gi, '^2').replace(/\bcubed\b/gi, '^3').replace(/\b(to the power of|raised to)\b/gi, '^').replace(/\bis (less|greater) than or equal to\b/gi, (m, w) => (w.toLowerCase() === 'less' ? '<=' : '>=')).replace(/\bis (less|greater) than\b/gi, (m, w) => (w.toLowerCase() === 'less' ? '<' : '>')).replace(/\bequals\b/gi, '=').replace(/√/g, 'sqrt ').replace(/(?<![a-z])pi(?![a-z])/gi, 'π').replace(/°/g, '');
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const raw = s.slice(i, j); if ((raw.match(/\./g) || []).length > 1 || raw === '.') return null; t.push({ k: 'n', v: raw }); i = j; continue; }
      if (/[a-zA-Z]/.test(c)) {
        let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++; const w = s.slice(i, j).toLowerCase();
        if (FUN[w]) t.push({ k: 'f', v: w }); else if (w.length === 1) t.push({ k: 'v', v: w }); else return null;
        i = j; continue;
      }
      if (c === 'π') { t.push({ k: 'pi' }); i++; continue; }
      if (s.startsWith('<=', i) || s.startsWith('>=', i)) { t.push({ k: 'rel', v: s.slice(i, i + 2) === '<=' ? '≤' : '≥' }); i += 2; continue; }
      if ('<>='.includes(c)) { t.push({ k: 'rel', v: c }); i++; continue; }
      if ('+-*/^()[]%'.includes(c)) { t.push({ k: c === '[' ? '(' : c === ']' ? ')' : c }); i++; continue; }
      return null;
    }
    return t;
  }
  function parse(tokens) {
    let p = 0;
    const peek = () => tokens[p], eat = (k) => (tokens[p] && tokens[p].k === k ? (p++, true) : false);
    const startsAtom = (k) => k === 'n' || k === 'v' || k === '(' || k === 'pi' || k === 'f';
    function expr() { let n = mterm(); while (peek() && (peek().k === '+' || peek().k === '-')) { const op = tokens[p++].k; n = { t: 'op', op, l: n, r: mterm() }; } return n; }
    function mterm() {
      let n = unary();
      for (;;) {
        const k = peek() && peek().k;
        if (k === '*' || k === '/') { p++; n = { t: 'op', op: k, l: n, r: unary() }; }
        else if (startsAtom(k)) n = { t: 'op', op: '*', l: n, r: power(), imp: true };
        else break;
      }
      return n;
    }
    function unary() { if (eat('-')) return { t: 'neg', x: unary() }; if (eat('+')) return unary(); return power(); }
    function power() { const b = atom(); if (eat('^')) return { t: 'op', op: '^', l: b, r: unary() }; return b; }
    function atom() {
      const tk = tokens[p++]; if (!tk) throw new Error('end');
      if (tk.k === 'n') { const v = fromStr(tk.v); if (eat('%')) return { t: 'num', v: div(v, Q(100)), lab: tk.v + '%' }; return { t: 'num', v }; }
      if (tk.k === 'v') return { t: 'var', name: tk.v };
      if (tk.k === 'pi') return { t: 'num', v: F(Math.PI), lab: 'π' };
      if (tk.k === 'f') { const x = peek() && peek().k === '(' ? atom() : power(); return { t: 'fn', f: tk.v, x }; }
      if (tk.k === '(') { const e = expr(); if (!eat(')')) throw new Error('paren'); return { t: 'par', x: e }; }
      throw new Error('unexpected');
    }
    const r = expr(); if (p !== tokens.length) throw new Error('extra'); return r;
  }
  const evalFn = (f, x) => (f === 'sqrt' ? root(x) : F(Math[f]((val(x) * Math.PI) / 180)));
  // linear form a*v + b
  function lin(n) {
    switch (n.t) {
      case 'num': return { a: Q(0), b: n.v };
      case 'var': return { a: Q(1), b: Q(0), v: n.name };
      case 'par': return lin(n.x);
      case 'neg': { const x = lin(n.x); return { a: neg(x.a), b: neg(x.b), v: x.v }; }
      case 'fn': { const x = lin(n.x); if (!isZero(x.a)) throw new Error('nl'); return { a: Q(0), b: evalFn(n.f, x.b) }; }
      case 'op': {
        const L = lin(n.l), R = lin(n.r), v = L.v || R.v;
        if (L.v && R.v && L.v !== R.v) throw new Error('twovar');
        if (n.op === '+') return { a: add(L.a, R.a), b: add(L.b, R.b), v };
        if (n.op === '-') return { a: sub(L.a, R.a), b: sub(L.b, R.b), v };
        if (n.op === '*') { if (!isZero(L.a) && !isZero(R.a)) throw new Error('nl'); return { a: add(mul(L.a, R.b), mul(R.a, L.b)), b: mul(L.b, R.b), v }; }
        if (n.op === '/') { if (!isZero(R.a)) throw new Error('nl'); return { a: div(L.a, R.b), b: div(L.b, R.b), v }; }
        if (n.op === '^') { if (!isZero(L.a) || !isZero(R.a)) throw new Error('nl'); return { a: Q(0), b: pow(L.b, R.b) }; }
      }
    }
    throw new Error('bad');
  }
  const hasVar = (n) => !!n && (n.t === 'var' || ['l', 'r', 'x'].some((k) => n[k] && hasVar(n[k])));

  // ================= reading a student's answer =================
  function readNum(raw) {
    let s = String(raw).trim().toLowerCase().replace(/[−–]/g, '-');
    s = s.replace(/^(it'?s|it is|i got|i think( it'?s)?|is|answer( is)?:?|=)\s*/, '').replace(/^[a-z]\s*(=|<=|>=|<|>|≤|≥)\s*/, '').replace(/[.!]+$/, '').trim();
    let pct = false; if (/%$|percent$/.test(s)) { pct = true; s = s.replace(/\s*(%|percent)$/, ''); }
    s = s.replace(/°$/, '').replace(/\s*(?:(?:square|sq|cubic|cu)\s+)?(?<![a-z])(?!pi\b)[a-z]{1,8}\.?(?:\s*\^?[23])?(?:\s+(?!pi\b)[a-z]{1,8}\.?)?$/, (m) => (/π|pi/.test(m) ? m : '')).trim();
    s = s.replace(/^\$/, '');
    const mixed = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) { const v = +mixed[2] + +mixed[3] / +mixed[4]; return { v: mixed[1] ? -v : v, pct }; }
    try { const t = lex(s); if (!t || !t.length || t.some((x) => x.k === 'v' || x.k === 'rel')) return null; const L = lin(parse(t)); return { v: val(L.b), pct }; } catch (e) { return null; }
  }
  function near(v, exp, loose) {
    const e = val(exp), exact = exp.ex && term(exp) && !loose;
    const tol = exact ? Math.max(1e-9, Math.abs(e) * 1e-9) : Math.max(loose || 0.006, Math.abs(e) * 0.0006);
    return Math.abs(v - e) <= tol;
  }
  // a step's answer checker: returns 'ok' | 'no' | 'format'
  const numCheck = (exp, opt = {}) => { const fn = (raw) => {
    const r = readNum(raw); if (!r) return 'format';
    if (near(r.v, exp, opt.loose)) return 'ok';
    if (r.pct && near(r.v / 100, exp, opt.loose)) return 'ok';
    if (opt.alsoPct && near(r.v * 100, exp, opt.loose)) return 'ok';
    return 'no';
  }; fn.expected = exp; return fn; };
  const wordCheck = (good, allowed) => { const fn = (raw) => { const w = String(raw).toLowerCase().replace(/[^a-z]/g, ' ').trim().split(/\s+/).find((x) => allowed.includes(x)); if (!w) return 'format'; return good.includes(w) ? 'ok' : 'no'; }; fn.word = good[0]; return fn; };

  // ================= pretty printing =================
  const coef = (a, v) => {
    if (isOne(a)) return v; if (isOne(neg(a))) return M + v;
    const s = plain(a); return (a.ex && !term(a) ? `(${s})` : s) + v;
  };
  function linStr(L, v) {
    const A = L.a, B = L.b, parts = [];
    if (!isZero(A)) parts.push(coef(A, v));
    if (!isZero(B) || !parts.length) {
      if (!parts.length) parts.push(plain(B));
      else parts.push((val(B) < 0 ? `${M} ` : '+ ') + plain(val(B) < 0 ? neg(B) : B));
    }
    return parts.join(' ');
  }
  const opWord = { '+': '+', '-': M, '*': '×', '/': '÷', '^': '^' };
  function exprStr(n, parentPrec = 0, right = false) {
    const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
    switch (n.t) {
      case 'num': { const s = n.lab || plain(n.v); return val(n.v) < 0 && (parentPrec > 0) ? `(${s})` : s; }
      case 'var': return n.name;
      case 'par': return `(${exprStr(n.x)})`;
      case 'neg': return `${M}${exprStr(n.x, 4)}`;
      case 'fn': return n.f === 'sqrt' ? `√${n.x.t === 'par' ? exprStr(n.x) : '(' + exprStr(n.x) + ')'}` : `${n.f} ${exprStr(n.x, 4)}°`;
      case 'op': {
        const p = PREC[n.op];
        const l = exprStr(n.l, p), r = exprStr(n.r, p + (n.op === '-' || n.op === '/' ? 0.5 : 0), true);
        const simple = (x) => x.t === 'num' || x.t === 'var';
        const s = n.op === '^' ? `${l}^${r}` : n.op === '/' && simple(n.l) && simple(n.r) && hasVar(n) ? `${l}/${r}` : n.imp && (n.r.t === 'var' || n.r.t === 'par') ? `${n.l.t === 'op' && n.l.op === '/' ? '(' + exprStr(n.l) + ')' : l}${r}` : `${l} ${opWord[n.op]} ${r}`;
        return p < parentPrec || (right && p === Math.floor(parentPrec) && parentPrec % 1) ? `(${s})` : s;
      }
    }
    return '?';
  }
  const relWord = { '=': '=', '<': '<', '>': '>', '≤': '≤', '≥': '≥' };
  const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '=': '=' };
  const interval = (rel, c) => ({ '<': `(${M}∞, ${c})`, '≤': `(${M}∞, ${c}]`, '>': `(${c}, ∞)`, '≥': `[${c}, ∞)` }[rel]);

  // ================= plan builders =================
  // A plan: { title, sec, intro, steps:[{say, ask, check, hint, why, show, after}], done, similar }
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nz = (a, b) => { let v = 0; while (!v) v = ri(a, b); return v; };

  // ---------- arithmetic with order of operations ----------
  function arithmetic(src, tree) {
    let n = JSON.parse(JSON.stringify(tree), (k, v) => v);
    const steps = [];
    const reasonFor = (node, depth) => (depth > 0 ? 'Work inside the parentheses first.' : node.t === 'fn' ? (node.f === 'sqrt' ? 'Find the square root.' : 'Evaluate the trig value first. Use degree mode.') : node.op === '^' ? 'Exponents come before multiplying, dividing, adding and subtracting.' : (node.op === '*' || node.op === '/') ? 'Multiply and divide, working left to right, before you add or subtract.' : 'Add and subtract, working left to right.');
    for (let guard = 0; guard < 12; guard++) {
      // fold negatives and finished parentheses silently
      const fold = (x) => {
        if (!x) return x;
        ['l', 'r', 'x'].forEach((k) => { if (x[k]) x[k] = fold(x[k]); });
        if (x.t === 'neg' && x.x.t === 'num') return { t: 'num', v: neg(x.x.v) };
        if (x.t === 'par' && x.x.t === 'num') return x.x;
        return x;
      };
      n = fold(n);
      if (n.t === 'num') break;
      const cands = []; let idx = 0;
      const walk = (x, depth, parent, key) => {
        if (!x || x.t === 'num' || x.t === 'var') return;
        if (x.t === 'par') return walk(x.x, depth + 1, x, 'x');
        if (x.t === 'neg') return walk(x.x, depth, x, 'x');
        if (x.t === 'fn') { if (x.x.t === 'num' || (x.x.t === 'par' && x.x.x.t === 'num')) cands.push({ x, depth, parent, key, prec: 4, i: idx++ }); else walk(x.x, depth, x, 'x'); return; }
        walk(x.l, depth, x, 'l');
        if (x.l.t === 'num' && x.r.t === 'num') cands.push({ x, depth, parent, key, prec: { '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 }[x.op], i: idx++ }); else idx++;
        walk(x.r, depth, x, 'r');
      };
      walk(n, 0, null, null);
      if (!cands.length) return null;
      cands.sort((a, b) => b.depth - a.depth || b.prec - a.prec || a.i - b.i);
      const c = cands[0], x = c.x;
      let v, q;
      if (x.t === 'fn') { const arg = x.x.t === 'par' ? x.x.x.v : x.x.v; v = evalFn(x.f, arg); q = x.f === 'sqrt' ? `√${plain(arg)}` : `${x.f} ${plain(arg)}°`; }
      else { const a = x.l.v, b = x.r.v; v = { '+': add, '-': sub, '*': mul, '/': div, '^': pow }[x.op](a, b); q = `${exprStr(x.l, 5)} ${opWord[x.op]} ${exprStr(x.r, 5)}`; }
      const before = exprStr(n);
      const node = { t: 'num', v };
      if (!c.parent) n = node; else c.parent[c.key] = node;
      const after = exprStr(n);
      steps.push({ say: steps.length ? `Now you have <b>${esc(before)}</b>.` : '', ask: `${reasonFor(x, c.depth)} What is <b>${esc(q)}</b>?`, check: numCheck(v), hint: x.op === '/' && !isInt(v) ? 'A fraction or a decimal rounded to two places is fine.' : x.op === '^' ? `Multiply the base by itself ${plain(x.r.v)} times.` : x.op === '-' && val(v) < 0 ? 'The answer is negative: the number you subtract is bigger.' : 'Do just this one operation.', why: reasonFor(x, c.depth) + ' This is the order of operations, so everyone gets the same answer.', show: `${q} = ${show(v)}`, after: after !== plain(v) ? `That leaves <b>${esc(after)}</b>.` : '' });
    }
    if (!steps.length || n.t !== 'num') return null;
    return { title: `Let’s work out ${esc(exprStr(tree))} together`, sec: '1.3', intro: steps.length > 1 ? 'We’ll go one operation at a time, in the order of operations.' : 'One step.', steps, done: `So <b>${esc(exprStr(tree))} = ${esc(show(n.v))}</b>.`, similar: () => { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), d = ri(1, 9); return pickOne([`${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c} ${M} ${d}`, `${c}^2 + ${a} × ${b}`, `${a * c} ÷ ${c} + ${b} × ${d}`]); } };
  }
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- linear equations and inequalities ----------
  function linear(src, lhsT, rel, rhsT) {
    let L, R;
    try { L = lin(lhsT); R = lin(rhsT); } catch (e) { return { fail: e.message }; }
    const v = L.v || R.v; if (!v) return null;
    let A1 = L.a, B1 = L.b, A2 = R.a, B2 = R.b, r = rel;
    const steps = []; let say = [];
    const isIneq = r !== '=';
    const eq = () => `${linStr({ a: A1, b: B1 }, v)} ${relWord[r]} ${linStr({ a: A2, b: B2 }, v)}`;
    const norm = (s) => s.replace(/\s+/g, '').replace(/[−-]/g, '-').replace(/\*/g, '').replace(/\+-/g, '-').replace(/^\+/, '').replace(/1(?=[a-z])/g, (m, o, str) => (/\d/.test(str[o - 1] || '') ? m : ''));
    const rawStr = `${exprStr(lhsT)}${rel}${exprStr(rhsT)}`;
    if (norm(rawStr) !== norm(eq().replace(/\s/g, ''))) say.push(`First tidy up each side (distribute and combine like terms). It becomes <b>${esc(eq())}</b>.`);
    // clear fractions when a denominator is not a power of ten
    const dens = [A1, B1, A2, B2].filter((x) => x.ex && x.d > 1).map((x) => x.d);
    if (dens.length && dens.some((d) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d !== 1; })) {
      const L2 = dens.reduce((a, b) => (a * b) / gcd(a, b), 1);
      const before = eq();
      [A1, B1, A2, B2] = [A1, B1, A2, B2].map((x) => mul(x, Q(L2)));
      steps.push({ say: say.join(' '), ask: `There are fractions. To clear them, multiply every term by the least common denominator. What is the LCD of ${[...new Set(dens)].join(', ')}?`, check: numCheck(Q(L2)), hint: 'Find the smallest number that every denominator divides into.', why: 'Multiplying both sides by the same positive number keeps the equation balanced, and it turns the fractions into whole numbers.', show: `The LCD is ${L2}`, after: `Multiply every term by ${L2}: <b>${esc(eq())}</b>.` });
      say = [];
      void before;
    }
    // variable only on the right: swap sides
    if (isZero(A1) && !isZero(A2)) { [A1, B1, A2, B2] = [A2, B2, A1, B1]; r = flip[r]; say.push(`Swap the sides so ${v} is on the left: <b>${esc(eq())}</b>.${isIneq ? ' (Swapping sides turns the inequality around too.)' : ''}`); }
    if (!isZero(A2)) {
      const diff = sub(A1, A2), moveWord = val(A2) > 0 ? `Subtract ${coef(A2, v)} from` : `Add ${coef(neg(A2), v)} to`;
      steps.push({ say: say.join(' '), ask: `Get the ${v}-terms on one side. ${moveWord} both sides. What is ${plain(A1)} ${val(A2) > 0 ? M : '+'} ${plain(val(A2) > 0 ? A2 : neg(A2))}?`, check: numCheck(diff), hint: `Combine the numbers in front of ${v}: ${plain(A1)} and ${plain(neg(A2))}.`, why: `Doing the same thing to both sides keeps it balanced, and it puts every ${v} together.`, show: `${plain(A1)} ${val(A2) > 0 ? M : '+'} ${plain(val(A2) > 0 ? A2 : neg(A2))} = ${plain(diff)}`, after: '' });
      say = [];
      A1 = diff; A2 = Q(0);
      steps[steps.length - 1].after = `Now: <b>${esc(eq())}</b>.`;
      if (isZero(A1)) {
        const ok = r === '=' ? isZero(sub(B1, B2)) : { '<': val(B1) < val(B2), '>': val(B1) > val(B2), '≤': val(B1) <= val(B2), '≥': val(B1) >= val(B2) }[r];
        return { title: `Let’s solve ${esc(rawStr.replace(rel, ` ${rel} `))}`, sec: isIneq ? '7.6' : '7.2', intro: '', steps, done: ok ? `The ${v}-terms cancel and what is left, <b>${esc(linStr({ a: Q(0), b: B1 }, v))} ${r} ${esc(linStr({ a: Q(0), b: B2 }, v))}</b>, is always true. Every number is a solution.` : `The ${v}-terms cancel and what is left, <b>${esc(linStr({ a: Q(0), b: B1 }, v))} ${r} ${esc(linStr({ a: Q(0), b: B2 }, v))}</b>, is false. There is no solution.` };
      }
    }
    if (!isZero(B1)) {
      const C = sub(B2, B1), pos = val(B1) > 0;
      steps.push({ say: say.join(' '), ask: `Undo the ${pos ? '+' : M} ${plain(pos ? B1 : neg(B1))}: ${pos ? 'subtract' : 'add'} ${plain(pos ? B1 : neg(B1))} ${pos ? 'from' : 'to'} both sides. What is ${plain(B2)} ${pos ? M : '+'} ${plain(pos ? B1 : neg(B1))}?`, check: numCheck(C), hint: pos ? `Take ${plain(B1)} away from ${plain(B2)}.` : `Add ${plain(neg(B1))} to ${plain(B2)}.`, why: `${pos ? 'Subtracting' : 'Adding'} the same number on both sides keeps it balanced and leaves the ${v}-term by itself.`, show: `${plain(B2)} ${pos ? M : '+'} ${plain(pos ? B1 : neg(B1))} = ${plain(C)}`, after: '' });
      say = [];
      B1 = Q(0); B2 = C; steps[steps.length - 1].after = `Now: <b>${esc(eq())}</b>.`;
    }
    const sol = div(B2, A1);
    if (!isOne(A1)) {
      let how;
      if (isOne(neg(A1))) how = 'Divide both sides by −1';
      else if (A1.ex && A1.d !== 1 && Math.abs(A1.n) === 1) how = `Multiply both sides by ${plain(Q(A1.d * Math.sign(A1.n)))}`;
      else if (A1.ex && A1.d !== 1 && !term(A1)) how = `Multiply both sides by the reciprocal, ${plain(Q(A1.d, A1.n))}`;
      else how = `Divide both sides by ${plain(A1)}`;
      const flips = isIneq && val(A1) < 0;
      steps.push({ say: say.join(' '), ask: `${how}${flips ? '. Because that number is negative, the inequality sign will flip' : ''}. What number is ${v} ${isIneq ? 'compared to' : 'equal to'}?`, check: numCheck(sol), hint: `Compute ${plain(B2)} ÷ ${plain(A1)}.${isInt(sol) ? '' : ' A fraction or a decimal rounded to two places is fine.'}`, why: `${v} is being multiplied by ${plain(A1)}. Dividing undoes multiplying${flips ? ', and multiplying or dividing an inequality by a negative number reverses which side is bigger' : ''}.`, show: `${plain(B2)} ÷ ${plain(A1)} = ${show(sol)}`, after: '' });
      say = [];
      if (flips) {
        r = flip[r];
        steps.push({ say: '', ask: `Which way does the sign point now? Type the sign: <, >, ≤ or ≥.`, check: (raw) => { const s = String(raw).replace(/<=|=</, '≤').replace(/>=|=>/, '≥').replace(/\s/g, ''); const m = s.match(/[<>≤≥]/); if (!m) return 'format'; return m[0] === r ? 'ok' : 'no'; }, hint: `It was ${flip[r]} before you divided by a negative.`, why: 'Example: 2 < 3, but after multiplying by −1, −2 > −3. Negatives reverse the order.', show: `The sign flips to ${r}`, after: '' });
      }
      A1 = Q(1); B2 = sol;
    } else if (say.length) {
      steps.push({ say: say.join(' '), ask: `What is ${v}?`, check: numCheck(sol), hint: 'Read it from the line above.', why: '', show: `${v} = ${show(sol)}`, after: '' });
    }
    const L0 = (x) => add(mul(L.a, x), L.b), R0 = (x) => add(mul(R.a, x), R.b);
    let done;
    if (!isIneq) done = `So <b>${v} = ${esc(show(sol))}</b>. Check it in the original: left side ${esc(show(L0(sol)))}, right side ${esc(show(R0(sol)))}. They match.`;
    else {
      const tp = { '<': sub(sol, Q(1)), '≤': sub(sol, Q(1)), '>': add(sol, Q(1)), '≥': add(sol, Q(1)) }[r];
      done = `So <b>${v} ${esc(r)} ${esc(show(sol))}</b>. In interval notation that is ${esc(interval(r, plain(sol)))}. Check with a test point: ${v} = ${esc(plain(tp))} gives ${esc(show(L0(tp)))} ${esc(rel)} ${esc(show(R0(tp)))}, which is true.`;
    }
    if (!steps.length) return null;
    return { title: `Let’s solve ${esc(rawStr.replace(/([=<>≤≥])/, ' $1 '))}`, sec: isIneq ? '7.6' : (dens.length ? '7.3' : '7.2'), intro: `Goal: get ${v} by itself. Whatever you do to one side, do to the other.`, steps, done, similar: () => { const a = nz(2, 9), x = ri(-9, 12), b = ri(-20, 20), c = a * x + b; return isIneq ? `${nz(-6, 6)}x + ${ri(1, 15)} ${pickOne(['<', '>', '≤', '≥'])} ${ri(-10, 30)}` : `${a}x ${b < 0 ? '- ' + -b : '+ ' + b} = ${c}`; } };
  }

  // ---------- proportion a/b = c/d ----------
  function proportion(text) {
    const m = text.replace(/\s/g, '').match(/^(\d*\.?\d+|[a-z])\/(\d*\.?\d+|[a-z])=(\d*\.?\d+|[a-z])\/(\d*\.?\d+|[a-z])$/);
    if (!m) return null;
    const parts = m.slice(1), vi = parts.findIndex((p) => /[a-z]/.test(p));
    if (vi < 0 || parts.filter((p) => /[a-z]/.test(p)).length !== 1) return null;
    const v = parts[vi], N = parts.map((p) => (/[a-z]/.test(p) ? null : fromStr(p)));
    const opp = [3, 2, 1, 0][vi], diagA = vi === 0 || vi === 3 ? [1, 2] : [0, 3];
    const prod = mul(N[diagA[0]], N[diagA[1]]), sol = div(prod, N[opp]);
    return { title: `Let’s solve the proportion ${esc(parts[0])}/${esc(parts[1])} = ${esc(parts[2])}/${esc(parts[3])}`, sec: '8.2', intro: 'In a proportion the cross products are equal.', steps: [
      { ask: `Cross-multiply. Multiply the diagonal that has no ${v}: what is ${plain(N[diagA[0]])} × ${plain(N[diagA[1]])}?`, check: numCheck(prod), hint: 'Multiply the two numbers that sit diagonally from each other.', why: 'If two fractions are equal, multiplying both sides by both denominators gives equal cross products.', show: `${plain(N[diagA[0]])} × ${plain(N[diagA[1]])} = ${plain(prod)}`, after: `So ${plain(N[opp])}${v} = ${plain(prod)}.` },
      { ask: `Divide both sides by ${plain(N[opp])}. What is ${v}?`, check: numCheck(sol), hint: `Compute ${plain(prod)} ÷ ${plain(N[opp])}.`, why: `Dividing undoes the multiplication by ${plain(N[opp])}.`, show: `${v} = ${show(sol)}`, after: '' }
    ], done: `So <b>${v} = ${esc(show(sol))}</b>. Check: both fractions are about ${esc(sgn(rnd(val(div(N[diagA[0]] && vi < 2 ? N[2] : N[0], vi < 2 ? N[3] : N[1])), 3)))}.`, similar: () => { const a = ri(2, 9), b = ri(a + 1, 15), k = ri(2, 6); return `${a}/${b} = x/${b * k}`; } };
  }

  // ---------- fractions a/b op c/d ----------
  function fractionOp(text) {
    const m = text.replace(/\s/g, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/:').match(/^(-?\d+)\/(\d+)([+\-*]|\/:)(-?\d+)\/(\d+)$/);
    if (!m) return null;
    const a = Q(+m[1], +m[2]), op = m[3], b = Q(+m[4], +m[5]);
    const A = { n: +m[1], d: +m[2] }, B = { n: +m[4], d: +m[5] };
    if (!A.d || !B.d) return null;
    const res = op === '+' ? add(a, b) : op === '-' ? sub(a, b) : op === '*' ? mul(a, b) : div(a, b);
    const lowest = (raw) => { const s = String(raw).replace(/\s/g, '').replace(/[−–]/g, '-'); const f = s.match(/^(-?\d+)\/(\d+)$/); if (f) { if (!near(+f[1] / +f[2], res)) return 'no'; return gcd(+f[1], +f[2]) === 1 ? 'ok' : 'notlow'; } const r = readNum(s); if (!r) return 'format'; if (!near(r.v, res)) return 'no'; return isInt(res) ? 'ok' : 'asfrac'; };
    const title = `Let’s work out ${A.n}/${A.d} ${op === '/:' ? '÷' : op === '*' ? '×' : op === '-' ? M : '+'} ${B.n}/${B.d}`;
    const final = { ask: 'Write the answer as a fraction in lowest terms.', check: lowest, hint: 'Divide the top and bottom by their greatest common factor.', why: 'Lowest terms is the standard way to report a fraction.', show: `${show(res, { frac: true, noDec: true })}`, after: '' };
    let steps;
    if (op === '+' || op === '-') {
      const L = (A.d * B.d) / gcd(A.d, B.d), n1 = A.n * (L / A.d), n2 = B.n * (L / B.d), top = op === '+' ? n1 + n2 : n1 - n2;
      steps = [
        { ask: `To ${op === '+' ? 'add' : 'subtract'} fractions you need a common denominator. What is the least common denominator of ${A.d} and ${B.d}?`, check: numCheck(Q(L)), hint: `List multiples of ${Math.max(A.d, B.d)} until you find one ${Math.min(A.d, B.d)} divides into.`, why: 'You can only add pieces that are the same size.', show: `LCD = ${L}`, after: '' },
        { ask: `Rewrite ${A.n}/${A.d} with denominator ${L}. What is the new numerator?`, check: numCheck(Q(n1)), hint: `${L} ÷ ${A.d} = ${L / A.d}, so multiply the top by ${L / A.d}.`, why: 'Multiplying the top and bottom by the same number keeps the fraction’s value.', show: `${A.n}/${A.d} = ${n1}/${L}`, after: '' },
        { ask: `Rewrite ${B.n}/${B.d} with denominator ${L}. What is the new numerator?`, check: numCheck(Q(n2)), hint: `${L} ÷ ${B.d} = ${L / B.d}.`, why: 'Same idea: scale the top and bottom together.', show: `${B.n}/${B.d} = ${n2}/${L}`, after: '' },
        { ask: `Now ${op === '+' ? 'add' : 'subtract'} the numerators and keep ${L} on the bottom. What is ${n1} ${op === '+' ? '+' : M} ${n2}?`, check: numCheck(Q(top)), hint: 'Only the tops combine.', why: 'The denominator names the size of the pieces; it does not change.', show: `${top}/${L}`, after: `That gives ${top}/${L}.` },
        final
      ];
    } else {
      const bb = op === '/:' ? { n: B.d, d: B.n } : B;
      steps = [
        ...(op === '/:' ? [{ ask: `Dividing by a fraction means multiplying by its reciprocal. What is the reciprocal of ${B.n}/${B.d}? (Type it as a fraction.)`, check: (raw) => { const r = readNum(raw); if (!r) return 'format'; return near(r.v, Q(B.d, B.n)) ? 'ok' : 'no'; }, hint: 'Flip the top and bottom.', why: 'Dividing by a number is the same as multiplying by its reciprocal.', show: `${B.d}/${B.n}`, after: `So the problem becomes ${A.n}/${A.d} × ${B.d}/${B.n}.` }] : []),
        { ask: `Multiply the numerators. What is ${A.n} × ${bb.n}?`, check: numCheck(Q(A.n * bb.n)), hint: 'Top times top.', why: 'To multiply fractions, multiply straight across.', show: `${A.n * bb.n}`, after: '' },
        { ask: `Multiply the denominators. What is ${A.d} × ${bb.d}?`, check: numCheck(Q(A.d * bb.d)), hint: 'Bottom times bottom.', why: 'Straight across on the bottom too.', show: `${A.d * bb.d}`, after: `That gives ${A.n * bb.n}/${A.d * bb.d}.` },
        final
      ];
    }
    return { title, sec: 'plus-fractions', intro: '', steps, done: `So the answer is <b>${esc(show(res, { frac: true, noDec: true }))}</b>${!isInt(res) ? `, about ${esc(sgn(rnd(val(res), 3)))}` : ''}.`, similar: () => { const d1 = ri(2, 9), d2 = ri(2, 9); return `${ri(1, d1 - 1 || 1)}/${d1} ${pickOne(['+', '-', '×'])} ${ri(1, d2 - 1 || 1)}/${d2}`; } };
  }

  // ---------- percent ----------
  function percent(t) {
    const N = '\\$?(-?\\d[\\d,]*\\.?\\d*)';
    let m;
    if ((m = t.match(new RegExp(`(?:percent(?:age)?\\s*)?(increase|decrease|change)\\s*(?:is it\\s*)?(?:from)?\\s*${N}\\s*(?:to)\\s*${N}`))) || (m = t.match(new RegExp(`from\\s*${N}\\s*to\\s*${N}.*(increase|decrease|change)`)))) {
      const [a, b] = (m[1] && /[a-z]/.test(m[1]) ? [m[2], m[3]] : [m[1], m[2]]).map((x) => fromStr(x.replace(/,/g, '')));
      if (isZero(a)) return null;
      const ch = sub(b, a), ratio = div(ch, a), pc = mul(ratio, Q(100)), word = val(ch) >= 0 ? 'increase' : 'decrease';
      return { title: `Percent change from ${plain(a)} to ${plain(b)}`, sec: '3.2', intro: 'Percent change = (new − original) ÷ original, written as a percent.', steps: [
        { ask: `Find the change. What is ${plain(b)} ${M} ${plain(a)}?`, check: numCheck(ch), hint: 'New value minus original value.', why: 'Percent change compares the amount of change to where you started.', show: `${plain(b)} ${M} ${plain(a)} = ${plain(ch)}`, after: '' },
        { ask: `Divide the change by the original. What is ${plain(ch)} ÷ ${plain(a)}? (A decimal is fine.)`, check: numCheck(ratio, { loose: 0.0006 }), hint: `Divide by the starting value, ${plain(a)}, not the new one.`, why: 'The original amount is the base, so it goes on the bottom.', show: `${plain(ch)} ÷ ${plain(a)} ${show(ratio).startsWith('≈') ? '' : '= '}${show(ratio)}`, after: '' },
        { ask: 'Write that decimal as a percent. What percent is it?', check: numCheck(pc, { loose: 0.06 }), hint: 'Move the decimal point two places to the right.', why: 'Percent means “per hundred,” so multiply by 100.', show: `${show(pc)}%`, after: '' }
      ], done: `So it is a <b>${esc(sgn(rnd(Math.abs(val(pc)), 2)))}% ${word}</b>.`, similar: () => `percent change from ${ri(20, 90)} to ${ri(20, 120)}` };
    }
    if ((m = t.match(new RegExp(`${N}\\s*is\\s*(\\d[\\d.]*)\\s*(?:%|percent)\\s*of\\s*(?:what|which|a number|how much|\\?|x)`)))) {
      const part = fromStr(m[1].replace(/,/g, '')), p = fromStr(m[2]), r = div(p, Q(100)), base = div(part, r);
      return { title: `${plain(part)} is ${plain(p)}% of what number?`, sec: '3.2', intro: 'Use part = rate × base. Here you know the part and the rate.', steps: [
        { ask: `Write ${plain(p)}% as a decimal. What is it?`, check: numCheck(r), hint: 'Divide by 100: move the decimal two places left.', why: 'You can only multiply or divide with the rate once it is a decimal or fraction.', show: `${plain(p)}% = ${plain(r)}`, after: '' },
        { ask: `Base = part ÷ rate. What is ${plain(part)} ÷ ${plain(r)}?`, check: numCheck(base, { loose: 0.006 }), hint: 'Dividing by a decimal less than 1 makes the number bigger.', why: 'Part = rate × base, so base = part ÷ rate.', show: `${plain(part)} ÷ ${plain(r)} = ${show(base)}`, after: '' }
      ], done: `So <b>${esc(plain(part))} is ${esc(plain(p))}% of ${esc(show(base))}</b>.`, similar: () => { const b = ri(4, 30) * 10, pp = pickOne([10, 20, 25, 40, 50, 75]); return `${(b * pp) / 100} is ${pp}% of what number`; } };
    }
    if ((m = t.match(new RegExp(`${N}\\s*is\\s*what\\s*(?:%|percent)\\s*of\\s*${N}`))) || (m = t.match(new RegExp(`what\\s*(?:%|percent)\\s*of\\s*${N}\\s*is\\s*${N}`)))) {
      let part = m[1], base = m[2]; if (/^what/.test(m[0])) [part, base] = [m[2], m[1]];
      part = fromStr(part.replace(/,/g, '')); base = fromStr(base.replace(/,/g, '')); if (isZero(base)) return null;
      const q = div(part, base), pc = mul(q, Q(100));
      return { title: `${plain(part)} is what percent of ${plain(base)}?`, sec: '3.2', intro: 'Use part = rate × base. Here you are looking for the rate.', steps: [
        { ask: `Rate = part ÷ base. What is ${plain(part)} ÷ ${plain(base)}? (A decimal is fine.)`, check: numCheck(q, { loose: 0.0006 }), hint: 'The number after “of” is the base. It goes on the bottom.', why: 'Part = rate × base, so rate = part ÷ base.', show: `${plain(part)} ÷ ${plain(base)} ${show(q).startsWith('≈') ? '' : '= '}${show(q)}`, after: '' },
        { ask: 'Write that decimal as a percent. What percent is it?', check: numCheck(pc, { loose: 0.06 }), hint: 'Move the decimal point two places to the right.', why: 'Percent means per hundred.', show: `${show(pc)}%`, after: '' }
      ], done: `So <b>${esc(plain(part))} is ${esc(sgn(rnd(val(pc), 2)))}% of ${esc(plain(base))}</b>.`, similar: () => { const b = ri(4, 20) * 5, pp = pickOne([20, 40, 60, 80]); return `${(b * pp) / 100} is what percent of ${b}`; } };
    }
    if ((m = t.match(new RegExp(`(\\d[\\d.]*)\\s*(?:%|percent)\\s*of\\s*${N}`)))) {
      const p = fromStr(m[1]), base = fromStr(m[2].replace(/,/g, '')), r = div(p, Q(100)), part = mul(r, base);
      return { title: `${plain(p)}% of ${plain(base)}`, sec: '3.2', intro: '“Of” means multiply. First turn the percent into a decimal.', steps: [
        { ask: `Write ${plain(p)}% as a decimal. What is it?`, check: numCheck(r), hint: 'Divide by 100: move the decimal point two places left.', why: 'Percent means per hundred, so 25% is 25 ÷ 100 = 0.25.', show: `${plain(p)}% = ${plain(r)}`, after: '' },
        { ask: `Multiply: what is ${plain(r)} × ${plain(base)}?`, check: numCheck(part), hint: `Part = rate × base.`, why: 'In percent problems, “of” means multiply.', show: `${plain(r)} × ${plain(base)} = ${show(part)}`, after: '' }
      ], done: `So <b>${esc(plain(p))}% of ${esc(plain(base))} is ${esc(show(part))}</b>.`, similar: () => `${pickOne([5, 15, 20, 25, 30, 40, 75])}% of ${ri(4, 40) * 10}` };
    }
    return null;
  }

  // ---------- unit conversions ----------
  const UNITS = {
    mm: ['len', 0.001, 'millimeters', 'm'], cm: ['len', 0.01, 'centimeters', 'm'], m: ['len', 1, 'meters', 'm'], km: ['len', 1000, 'kilometers', 'm'], dm: ['len', 0.1, 'decimeters', 'm'], dam: ['len', 10, 'dekameters', 'm'], hm: ['len', 100, 'hectometers', 'm'],
    in: ['len', 0.0254, 'inches', 'u'], ft: ['len', 0.3048, 'feet', 'u'], yd: ['len', 0.9144, 'yards', 'u'], mi: ['len', 1609.344, 'miles', 'u'],
    mg: ['mass', 0.001, 'milligrams', 'm'], cg: ['mass', 0.01, 'centigrams', 'm'], g: ['mass', 1, 'grams', 'm'], kg: ['mass', 1000, 'kilograms', 'm'],
    oz: ['mass', 28.349523125, 'ounces', 'u'], lb: ['mass', 453.59237, 'pounds', 'u'], ton: ['mass', 907184.74, 'tons', 'u'],
    ml: ['vol', 0.001, 'milliliters', 'm'], cl: ['vol', 0.01, 'centiliters', 'm'], dl: ['vol', 0.1, 'deciliters', 'm'], l: ['vol', 1, 'liters', 'm'], kl: ['vol', 1000, 'kiloliters', 'm'], hl: ['vol', 100, 'hectoliters', 'm'],
    floz: ['vol', 0.0295735295625, 'fluid ounces', 'u'], cup: ['vol', 0.2365882365, 'cups', 'u'], pt: ['vol', 0.473176473, 'pints', 'u'], qt: ['vol', 0.946352946, 'quarts', 'u'], gal: ['vol', 3.785411784, 'gallons', 'u'],
    s: ['time', 1, 'seconds', 't'], min: ['time', 60, 'minutes', 't'], h: ['time', 3600, 'hours', 't'], day: ['time', 86400, 'days', 't'], wk: ['time', 604800, 'weeks', 't'],
    deg: ['ang', 0, 'degrees', 'a'], rad: ['ang', 0, 'radians', 'a'], F: ['temp', 0, '°F', 'x'], C: ['temp', 0, '°C', 'x']
  };
  const ALIAS = { millimeter: 'mm', centimeter: 'cm', meter: 'm', metre: 'm', kilometer: 'km', decimeter: 'dm', dekameter: 'dam', hectometer: 'hm', inch: 'in', inche: 'in', '"': 'in', foot: 'ft', feet: 'ft', "'": 'ft', yard: 'yd', mile: 'mi',
    milligram: 'mg', centigram: 'cg', gram: 'g', kilogram: 'kg', kilo: 'kg', ounce: 'oz', pound: 'lb', lbs: 'lb', tons: 'ton',
    milliliter: 'ml', millilitre: 'ml', centiliter: 'cl', deciliter: 'dl', liter: 'l', litre: 'l', kiloliter: 'kl', hectoliter: 'hl', 'fl oz': 'floz', 'fluid ounce': 'floz', pint: 'pt', quart: 'qt', gallon: 'gal', cups: 'cup',
    sec: 's', second: 's', minute: 'min', mins: 'min', hr: 'h', hrs: 'h', hour: 'h', days: 'day', week: 'wk', weeks: 'wk',
    degree: 'deg', degrees: 'deg', '°': 'deg', radian: 'rad', radians: 'rad',
    fahrenheit: 'F', '°f': 'F', 'degrees f': 'F', 'degrees fahrenheit': 'F', 'f': 'F', celsius: 'C', centigrade: 'C', '°c': 'C', 'degrees c': 'C', 'degrees celsius': 'C', 'c': 'C' };
  function unitOf(w) {
    if (!w) return null; let s = w.trim().toLowerCase().replace(/\.$/, '').replace(/^square\s|^cubic\s/, '');
    if (ALIAS[s]) return ALIAS[s];
    if (UNITS[s] && s !== 'f' && s !== 'c') return s;
    const sing = s.replace(/(es|s)$/, ''); if (ALIAS[sing]) return ALIAS[sing]; if (UNITS[sing]) return sing;
    const sing2 = s.replace(/s$/, ''); if (ALIAS[sing2]) return ALIAS[sing2]; if (UNITS[sing2]) return sing2;
    return null;
  }
  const sig = (x, n = 6) => +(+x).toPrecision(n);
  function conversion(t) {
    const NUM = '(-?\\d[\\d,]*\\.?\\d*(?:\\s*\\/\\s*\\d+)?|\\d*\\s*π\\s*(?:\\/\\s*\\d+)?|π\\s*\\/\\s*\\d+|π)';
    const UNIT = "(°\\s*[fc]|degrees?\\s+(?:fahrenheit|celsius|f|c)\\b|fl\\.?\\s*oz|fluid ounces?|[a-z\"'°]+)";
    let m = t.match(new RegExp(`${NUM}\\s*${UNIT}\\s*(?:to|in|into|=|equals|is how many|in how many|as|->)\\s*(?:how many\\s+)?${UNIT}`));
    let nStr, from, to;
    if (m) { nStr = m[1]; from = unitOf(m[2]); to = unitOf(m[3]); }
    else if ((m = t.match(new RegExp(`how many\\s+${UNIT}\\s+(?:are\\s+)?(?:in|is|=|make)\\s+(?:an?\\s+)?${NUM}?\\s*${UNIT}`)))) { nStr = m[2] || '1'; to = unitOf(m[1]); from = unitOf(m[3]); }
    if (!from || !to || from === to) return null;
    const U1 = UNITS[from], U2 = UNITS[to]; if (!U1 || !U2 || U1[0] !== U2[0]) return null;
    let n; try { n = lin(parse(lex(nStr.replace(/,/g, '')))).b; } catch (e) { return null; }
    const N = plain(n);
    if (U1[0] === 'ang') {
      if (from === 'deg') {
        const res = mul(n, F(Math.PI / 180)), k = n.ex ? div(n, Q(180)) : null;
        const piStr = k ? (isZero(k) ? '0' : (k.n === 1 ? '' : k.n === -1 ? M : sgn(k.n)) + 'π' + (k.d === 1 ? '' : '/' + k.d)) : show(res);
        return { title: `Convert ${N}° to radians`, sec: '19.1', intro: '180° is the same as π radians.', steps: [
          { ask: `To go from degrees to radians, multiply by π/180. What is ${N} × π/180? You can answer with π (like π/2) or as a decimal.`, check: numCheck(res, { loose: 0.006 }), hint: `Simplify the fraction ${N}/180 first, then attach π.`, why: 'Since 180° = π radians, the fraction π/180 equals 1, so multiplying by it changes the units without changing the angle.', show: `${N}° × π/180 = ${piStr}${k ? ' ≈ ' + sgn(rnd(val(res), 4)) : ''}`, after: '' }
        ], done: `So <b>${esc(N)}° = ${esc(piStr)} radians</b>${k ? ` ≈ ${esc(sgn(rnd(val(res), 4)))}` : ''}.`, similar: () => `convert ${pickOne([30, 45, 60, 90, 120, 135, 150, 270, 360])} degrees to radians` };
      }
      const res = mul(n, F(180 / Math.PI));
      return { title: `Convert ${esc(nStr.trim())} radians to degrees`, sec: '19.1', intro: 'π radians is the same as 180°.', steps: [
        { ask: `To go from radians to degrees, multiply by 180/π. What is ${esc(nStr.trim())} × 180/π?`, check: numCheck(res, { loose: 0.06 }), hint: 'If the angle has π in it, the π cancels.', why: 'Since π radians = 180°, the fraction 180/π equals 1.', show: `${esc(nStr.trim())} × 180/π = ${show(res)}°`, after: '' }
      ], done: `So <b>${esc(nStr.trim())} radians = ${esc(show(res))}°</b>.`, similar: () => `convert ${pickOne(['π/6', 'π/4', 'π/3', '2π/3', '3π/2'])} radians to degrees` };
    }
    if (U1[0] === 'temp') {
      if (from === 'F') {
        const a = sub(n, Q(32)), c = div(a, fromStr('1.8'));
        return { title: `Convert ${N}°F to °C`, sec: '4.4', intro: 'C = (F − 32) ÷ 1.8', steps: [
          { ask: `Subtract 32 first. What is ${N} ${M} 32?`, check: numCheck(a), hint: 'Water freezes at 32°F, which is 0°C, so take away 32.', why: 'The two scales start at different zero points.', show: `${N} ${M} 32 = ${plain(a)}`, after: '' },
          { ask: `Now divide by 1.8. What is ${plain(a)} ÷ 1.8? Round to the nearest tenth.`, check: numCheck(c, { loose: 0.06 }), hint: 'A Fahrenheit degree is smaller than a Celsius degree, so the number shrinks.', why: 'Each Celsius degree is 1.8 Fahrenheit degrees.', show: `${plain(a)} ÷ 1.8 ${show(c, { dp: 1 }).startsWith('≈') ? '' : '= '}${show(c, { dp: 1 })}`, after: '' }
        ], done: `So <b>${esc(N)}°F ${esc(show(c, { dp: 1 }).startsWith('≈') ? '≈ ' + show(c, { dp: 1 }).slice(2) : '= ' + show(c, { dp: 1 }))}°C</b>.`, similar: () => `convert ${ri(0, 110)} F to C` };
      }
      const a = mul(n, fromStr('1.8')), f = add(a, Q(32));
      return { title: `Convert ${N}°C to °F`, sec: '4.4', intro: 'F = 1.8C + 32', steps: [
        { ask: `Multiply by 1.8 first. What is ${N} × 1.8?`, check: numCheck(a), hint: 'Each Celsius degree is 1.8 Fahrenheit degrees.', why: 'The Fahrenheit degree is smaller, so there are more of them.', show: `${N} × 1.8 = ${plain(a)}`, after: '' },
        { ask: `Now add 32. What is ${plain(a)} + 32?`, check: numCheck(f), hint: '0°C is 32°F.', why: 'The scales start at different zero points.', show: `${plain(a)} + 32 = ${plain(f)}`, after: '' }
      ], done: `So <b>${esc(N)}°C = ${esc(plain(f))}°F</b>.`, similar: () => `convert ${ri(-10, 40)} C to F` };
    }
    const fct = U1[1] / U2[1], same = U1[3] === U2[3], exact = sig(fct, same ? 10 : 4), big = fct >= 1;
    const disp = big ? sig(fct, same ? 10 : 4) : sig(1 / fct, same ? 10 : 4);
    const res = mul(n, F(fct)), approx = !same && !(from === 'in' && to === 'cm') && !(from === 'cm' && to === 'in');
    const rel = big ? `1 ${U1[2].replace(/s$/, '').replace(/fee$/, 'foot').replace(/inche$/, 'inch')} ${approx ? '≈' : '='} ${sgnNum(disp)} ${U2[2]}` : `1 ${U2[2].replace(/s$/, '').replace(/fee$/, 'foot').replace(/inche$/, 'inch')} ${approx ? '≈' : '='} ${sgnNum(disp)} ${U1[2]}`;
    const op = big ? `${N} × ${sgnNum(disp)}` : `${N} ÷ ${sgnNum(disp)}`;
    const metric = U1[3] === 'm' && U2[3] === 'm';
    void exact;
    return { title: `Convert ${N} ${U1[2]} to ${U2[2]}`, sec: metric ? '4.2' : same ? '4.1' : '4.4', intro: `Key fact: ${rel}.`, steps: [
      { ask: `Going from ${big ? 'bigger units to smaller units, you get more of them, so multiply' : 'smaller units to bigger units, you get fewer of them, so divide'}. What is ${op}?`, check: numCheck(res, { loose: approx ? Math.max(0.01, Math.abs(val(res)) * 0.004) : 0.006 }), hint: metric ? `Each step on the metric ladder is a factor of 10. ${big ? 'Move the decimal point right' : 'Move the decimal point left'} ${Math.round(Math.abs(Math.log10(fct)))} places.` : `Use the key fact: ${rel}.`, why: 'Multiplying by a conversion fraction that equals 1 changes the units without changing the amount.', show: `${op} ${show(res, { dp: 4 }).startsWith('≈') ? '' : '= '}${show(res, { dp: 4 })}`, after: '' }
    ], done: `So <b>${esc(N)} ${esc(U1[2])} ${approx ? '≈' : '='} ${esc(show(res, { dp: approx ? 2 : 6, approx: false }))} ${esc(U2[2])}</b>.`, similar: () => `convert ${ri(2, 40)} ${from} to ${to}` };
  }
  const sgnNum = (v) => sgn(v);

  // ---------- Pythagorean theorem ----------
  function pythag(t) {
    if (!/hypotenuse|pythag|right triangle|\blegs?\b|\bc\s*=\s*\?|find c\b/.test(t)) return null;
    const nums = (t.match(/\d+(\.\d+)?/g) || []).map(Number);
    let a, b, c;
    let m = t.match(/hypotenuse\s*(?:is|of|=|:|measures)?\s*(\d+(?:\.\d+)?)/) || t.match(/\bc\s*=\s*(\d+(?:\.\d+)?)/);
    if (m && /leg|\ba\s*=|\bb\s*=|side|find|missing|other/.test(t)) { c = +m[1]; const rest = nums.filter((x, i) => !(x === c && i === nums.indexOf(c))); a = rest[0]; if (a == null || a >= c) return null; }
    else if (nums.length >= 2) { [a, b] = nums; }
    else return null;
    if (c != null) {
      const c2 = c * c, a2 = a * a, d = c2 - a2, bb = root(fromStr(String(d)));
      return { title: `Find the missing leg (hypotenuse ${c}, leg ${a})`, sec: '18.2', intro: 'a² + b² = c², where c is the hypotenuse. Here you know c, so subtract.', steps: [
        { ask: `What is ${c}², the hypotenuse squared?`, check: numCheck(fromStr(String(c2))), hint: `${c} × ${c}`, why: 'The theorem is about the squares of the sides.', show: `${c}² = ${c2}`, after: '' },
        { ask: `What is ${a}²?`, check: numCheck(fromStr(String(a2))), hint: `${a} × ${a}`, why: 'Square the leg you know.', show: `${a}² = ${a2}`, after: '' },
        { ask: `The missing leg squared is c² ${M} a². What is ${c2} ${M} ${a2}?`, check: numCheck(fromStr(String(d))), hint: 'Subtract, because the hypotenuse is the longest side.', why: 'From a² + b² = c², we get b² = c² − a².', show: `${c2} ${M} ${a2} = ${d}`, after: '' },
        { ask: `Take the square root. What is √${d}? (Round to two decimals if it is not whole.)`, check: numCheck(bb, { loose: 0.006 }), hint: 'Which number times itself gives this?', why: 'Square root undoes squaring.', show: `√${d} ${show(bb, { dp: 2 }).startsWith('≈') ? '' : '= '}${show(bb, { dp: 2 })}`, after: '' }
      ], done: `So the missing leg is <b>${esc(show(bb, { dp: 2 }))}</b>.`, similar: () => { const [x, y, z] = pickOne([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]]); return `right triangle hypotenuse ${z} and leg ${pickOne([x, y])} find the other leg`; } };
    }
    const a2 = a * a, b2 = b * b, s = a2 + b2, cc = root(fromStr(String(s)));
    return { title: `Find the hypotenuse (legs ${a} and ${b})`, sec: '18.2', intro: 'a² + b² = c², where a and b are the legs.', steps: [
      { ask: `What is ${a}²?`, check: numCheck(fromStr(String(a2))), hint: `${a} × ${a}`, why: 'Square each leg.', show: `${a}² = ${a2}`, after: '' },
      { ask: `What is ${b}²?`, check: numCheck(fromStr(String(b2))), hint: `${b} × ${b}`, why: 'Square the other leg.', show: `${b}² = ${b2}`, after: '' },
      { ask: `Add them. What is ${a2} + ${b2}?`, check: numCheck(fromStr(String(s))), hint: 'This sum is c².', why: 'The squares of the legs add up to the square of the hypotenuse.', show: `${a2} + ${b2} = ${s}`, after: '' },
      { ask: `Take the square root. What is √${s}? (Round to two decimals if it is not whole.)`, check: numCheck(cc, { loose: 0.006 }), hint: 'Which number times itself gives this?', why: 'Square root undoes squaring.', show: `√${s} ${show(cc, { dp: 2 }).startsWith('≈') ? '' : '= '}${show(cc, { dp: 2 })}`, after: '' }
    ], done: `So the hypotenuse is <b>${esc(show(cc, { dp: 2 }))}</b>.`, similar: () => { const [x, y] = pickOne([[3, 4], [5, 12], [6, 8], [8, 15], [9, 12], [2, 5]]); return `right triangle with legs ${x} and ${y}, find the hypotenuse`; } };
  }

  // ---------- statistics ----------
  function stats(t) {
    const m = t.match(/\b(mean|average|median|mode|range)\b/); if (!m) return null;
    const list = (t.slice(m.index).match(/-?\d+(\.\d+)?/g) || []).map(Number);
    if (list.length < 3) return null;
    const kind = m[1] === 'average' ? 'mean' : m[1], L = list.join(', ');
    const sorted = list.slice().sort((a, b) => a - b);
    const sim = () => `${kind} of ${Array.from({ length: ri(5, 7) }, () => ri(1, 20)).join(', ')}`;
    if (kind === 'mean') {
      const sum = list.reduce((a, b) => a + b, 0), mean = fromStr(String(sum)), mv = div(mean, Q(list.length));
      return { title: `Find the mean of ${L}`, sec: '6.2', intro: 'Mean = sum of the values ÷ how many values.', steps: [
        { ask: 'Add all the values. What is the sum?', check: numCheck(mean), hint: 'Add them two at a time.', why: 'The mean shares the total equally among all the values.', show: `Sum = ${sgn(rnd(sum, 6))}`, after: '' },
        { ask: `There are ${list.length} values. What is ${sgn(rnd(sum, 6))} ÷ ${list.length}?`, check: numCheck(mv, { loose: 0.006 }), hint: 'Rounding to two decimals is fine.', why: 'Dividing by the count gives the equal share.', show: `${sgn(rnd(sum, 6))} ÷ ${list.length} ${show(mv, { dp: 2 }).startsWith('≈') ? '' : '= '}${show(mv, { dp: 2 })}`, after: '' }
      ], done: `So the mean is <b>${esc(show(mv, { dp: 2 }))}</b>.`, similar: sim };
    }
    const sortStep = { ask: 'First put the values in order from smallest to largest. Type the sorted list, separated by commas.', check: (raw) => { const got = (String(raw).replace(/[−–]/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number); if (got.length < 2) return 'format'; return got.length === sorted.length && got.every((x, i) => x === sorted[i]) ? 'ok' : 'no'; }, hint: `Start with the smallest number. There should be ${list.length} numbers.`, why: kind === 'median' ? 'The median is the middle of the ordered list.' : 'Sorting makes it easy to spot the smallest, largest and repeated values.', show: sorted.join(', '), after: '' };
    if (kind === 'median') {
      const n = sorted.length, med = n % 2 ? fromStr(String(sorted[(n - 1) / 2])) : div(fromStr(String(sorted[n / 2 - 1] + sorted[n / 2])), Q(2));
      return { title: `Find the median of ${L}`, sec: '6.2', intro: 'The median is the middle value of the ordered list.', steps: [sortStep,
        { ask: n % 2 ? `There are ${n} values, an odd number. What is the middle value?` : `There are ${n} values, an even number, so there are two middle values. What is their average?`, check: numCheck(med), hint: n % 2 ? `It is value number ${(n + 1) / 2} in the sorted list.` : `Add values ${n / 2} and ${n / 2 + 1}, then divide by 2.`, why: 'Half the values are below the median and half are above.', show: `Median = ${show(med)}`, after: '' }
      ], done: `So the median is <b>${esc(show(med))}</b>.`, similar: sim };
    }
    if (kind === 'range') {
      const r = fromStr(String(sorted[sorted.length - 1] - sorted[0]));
      return { title: `Find the range of ${L}`, sec: '6.3', intro: 'Range = largest − smallest.', steps: [
        { ask: 'What is the largest value?', check: numCheck(fromStr(String(sorted[sorted.length - 1]))), hint: 'Scan the whole list.', why: 'The range measures the full spread.', show: `${sorted[sorted.length - 1]}`, after: '' },
        { ask: 'What is the smallest value?', check: numCheck(fromStr(String(sorted[0]))), hint: 'Watch for negatives.', why: '', show: `${sorted[0]}`, after: '' },
        { ask: `What is ${sorted[sorted.length - 1]} ${M} ${sgn(sorted[0])}?`, check: numCheck(r), hint: 'Subtract the smallest from the largest.', why: 'The difference is the distance from one end of the data to the other.', show: `${show(r)}`, after: '' }
      ], done: `So the range is <b>${esc(show(r))}</b>.`, similar: sim };
    }
    const counts = {}; list.forEach((x) => (counts[x] = (counts[x] || 0) + 1)); const mx = Math.max(...Object.values(counts)); const modes = Object.keys(counts).filter((k) => counts[k] === mx).map(Number);
    return { title: `Find the mode of ${L}`, sec: '6.2', intro: 'The mode is the value that appears most often.', steps: [sortStep,
      { ask: mx === 1 ? 'Does any value repeat? Type yes or no.' : 'Which value appears most often?' + (modes.length > 1 ? ' (There is more than one. Type them all, separated by commas.)' : ''), check: (raw) => { const s = String(raw).toLowerCase(); if (mx === 1) return /\bno|none|nope\b/.test(s) ? 'ok' : /yes/.test(s) ? 'no' : 'format'; const got = (s.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (!got.length) return 'format'; return got.length === modes.length && modes.every((x) => got.includes(x)) ? 'ok' : 'no'; }, hint: 'In the sorted list, repeated values sit next to each other.', why: 'The mode is the most common value.', show: mx === 1 ? 'No value repeats.' : `Mode: ${modes.join(', ')}`, after: '' }
    ], done: mx === 1 ? 'So there is <b>no mode</b>: every value appears once.' : `So the mode is <b>${esc(modes.join(' and '))}</b> (appears ${mx} times).`, similar: sim };
  }


  // ---------- percent ⇄ decimal ⇄ fraction ----------
  function percentConvert(t) {
    let m;
    if ((m = t.match(/(-?\d+)\s*\/\s*(\d+)\s*(?:as|to|into|in)\s*(?:a\s*)?(?:percent|%)/))) {
      const f = Q(+m[1], +m[2]), dec = div(f, Q(1)), pc = mul(f, Q(100));
      return { title: `Write ${m[1]}/${m[2]} as a percent`, sec: '3.1', intro: 'Fraction → decimal → percent.', steps: [
        { ask: `Divide the top by the bottom. What is ${m[1]} ÷ ${m[2]}? (Round to four decimal places if it keeps going.)`, check: numCheck(dec, { loose: 0.00006 }), hint: 'A fraction bar means divide.', why: 'A fraction is a division waiting to happen.', show: `${m[1]} ÷ ${m[2]} ${show(dec, { dp: 4 }).startsWith('≈') ? '' : '= '}${show(dec, { dp: 4 })}`, after: '' },
        { ask: 'Now write that decimal as a percent.', check: numCheck(pc, { loose: 0.006 }), hint: 'Multiply by 100: move the decimal point two places right.', why: 'Percent means per hundred.', show: `${show(pc, { dp: 2 })}%`, after: '' }
      ], done: `So <b>${m[1]}/${m[2]} = ${esc(show(pc, { dp: 2, approx: false }))}%</b>.`, similar: () => `${ri(1, 7)}/8 as a percent` };
    }
    if ((m = t.match(/(-?\d*\.?\d+)\s*(?:%|percent)\s*(?:as|to|into|in)\s*(?:a\s*)?decimal/))) {
      const p = fromStr(m[1]), d = div(p, Q(100));
      return { title: `Write ${m[1]}% as a decimal`, sec: '3.1', intro: 'Percent means per hundred.', steps: [
        { ask: `Divide by 100: move the decimal point two places left. What is ${m[1]}% as a decimal?`, check: numCheck(d), hint: `${m[1]} ÷ 100`, why: `${m[1]}% means ${m[1]} out of 100.`, show: `${m[1]}% = ${plain(d)}`, after: '' }
      ], done: `So <b>${esc(m[1])}% = ${esc(plain(d))}</b>.`, similar: () => `${pickOne([7, 12.5, 45, 150, 0.5])}% as a decimal` };
    }
    if ((m = t.match(/(\d*\.?\d+)\s*(?:%|percent)\s*(?:as|to|into|in)\s*(?:a\s*)?fraction/))) {
      const p = fromStr(m[1]), f = div(p, Q(100));
      const lowest = (raw) => { const g = String(raw).replace(/\s/g, '').match(/^(-?\d+)\/(\d+)$/); if (!g) { const r = readNum(raw); if (!r) return 'format'; return near(r.v, f) ? (isInt(f) ? 'ok' : 'asfrac') : 'no'; } if (!near(+g[1] / +g[2], f)) return 'no'; return gcd(+g[1], +g[2]) === 1 ? 'ok' : 'notlow'; };
      return { title: `Write ${m[1]}% as a fraction`, sec: '3.1', intro: 'Put the percent over 100, then reduce.', steps: [
        { ask: `Write it over 100: ${m[1]}/100. Now reduce it to lowest terms. What fraction do you get?`, check: lowest, hint: 'Divide the top and bottom by their greatest common factor. If there is a decimal on top, first multiply top and bottom by 10.', why: 'Percent means per hundred, so p% = p/100.', show: show(f, { frac: true, noDec: true }), after: '' }
      ], done: `So <b>${esc(m[1])}% = ${esc(show(f, { frac: true, noDec: true }))}</b>.`, similar: () => `${pickOne([20, 25, 35, 40, 75, 80])}% as a fraction` };
    }
    if ((m = t.match(/(?:write|convert|change|express|turn)?\s*(-?\d*\.\d+|-?\d+)\s*(?:as|to|into|in)\s*(?:a\s*)?percent/))) {
      const d = fromStr(m[1].replace('-', '')), pc = mul(d, Q(100));
      return { title: `Write ${m[1]} as a percent`, sec: '3.1', intro: 'Decimal → percent: multiply by 100.', steps: [
        { ask: `Move the decimal point two places to the right. What is ${m[1]} as a percent?`, check: numCheck(pc), hint: `${m[1]} × 100`, why: 'Percent means per hundred, so multiply by 100.', show: `${plain(pc)}%`, after: '' }
      ], done: `So <b>${esc(m[1])} = ${esc(plain(pc))}%</b>.`, similar: () => `${pickOne(['0.45', '0.07', '1.25', '0.375', '0.9'])} as a percent` };
    }
    return null;
  }

  // ---------- rounding ----------
  const PLACES = { 'thousands': 3, 'thousand': 3, 'hundreds': 2, 'hundred': 2, 'tens': 1, 'ten': 1, 'ones': 0, 'one': 0, 'whole number': 0, 'whole': 0, 'unit': 0, 'tenth': -1, 'tenths': -1, 'hundredth': -2, 'hundredths': -2, 'thousandth': -3, 'thousandths': -3, 'ten-thousandth': -4 };
  function rounding(t) {
    const m = t.match(/round\s*(-?\d[\d,]*\.?\d*)\s*to\s*(?:the\s*)?(?:nearest\s*)?(ten-thousandth|thousandths?|hundredths?|tenths?|whole number|whole|ones?|tens?|hundreds?|thousands?|unit)/);
    if (!m) return null;
    const raw = m[1].replace(/,/g, ''), x = Math.abs(parseFloat(raw)), k = PLACES[m[2]];
    const digitAt = (v, p) => Math.floor(rnd(v / Math.pow(10, p), 8)) % 10;
    const d = digitAt(x, k), next = digitAt(x, k - 1), up = next >= 5;
    const r = rnd(Math.round(x / Math.pow(10, k) + 1e-9) * Math.pow(10, k), Math.max(0, -k)) * (raw.startsWith('-') ? -1 : 1);
    return { title: `Round ${raw} to the nearest ${m[2]}`, sec: 'plus-rounding', intro: 'Find the rounding place, then look one digit to the right.', steps: [
      { ask: `Which digit is in the ${m[2]} place?`, check: numCheck(Q(d)), hint: k < 0 ? 'Count places to the right of the decimal point: tenths, hundredths, thousandths.' : 'Count places to the left of the decimal point: ones, tens, hundreds.', why: 'That is the digit that might change.', show: `${d}`, after: '' },
      { ask: `Now look at the digit just to its right (${next}). Is it 5 or more? Type yes or no.`, check: wordCheck(up ? ['yes', 'yeah', 'yep', 'y'] : ['no', 'nope', 'n'], ['yes', 'yeah', 'yep', 'y', 'no', 'nope', 'n']), hint: '5, 6, 7, 8 and 9 round up. 0 to 4 round down.', why: 'The digit to the right decides whether you round up or keep the digit.', show: up ? 'Yes, so round up.' : 'No, so the digit stays.', after: up ? 'So the rounding digit goes up by 1.' : 'So the rounding digit stays the same.' },
      { ask: 'What is the rounded number?', check: numCheck(fromStr(String(Math.abs(r))).ex ? (r < 0 ? neg(fromStr(String(Math.abs(r)))) : fromStr(String(r))) : F(r)), hint: 'Everything after the rounding place becomes zero, or is dropped if it is after the decimal point.', why: 'Rounding keeps the number close to the original but simpler.', show: sgn(r), after: '' }
    ], done: `So <b>${esc(raw)} ≈ ${esc(sgn(r))}</b>.`, similar: () => `round ${ri(100, 9999)}.${ri(10, 999)} to the nearest ${pickOne(['tenth', 'hundredth', 'ten', 'whole number'])}` };
  }

  // ---------- precision and greatest possible error ----------
  function precision(t) {
    const m = t.match(/(greatest possible error|possible error|precision|gpe)\b.*?(\d*\.?\d+)\s*([a-z]*)/) || t.match(/(\d*\.?\d+)\s*([a-z]*)\s*.*?(greatest possible error|precision|gpe)/);
    if (!m) return null;
    const num = /\d/.test(m[2]) ? m[2] : m[1], unit = (/\d/.test(m[2]) ? m[3] : m[2]) || '';
    const dec = (num.split('.')[1] || '').length, prec = dec ? Q(1, Math.pow(10, dec)) : Q(1), gpe = div(prec, Q(2));
    return { title: `Precision and greatest possible error of ${num}${unit ? ' ' + unit : ''}`, sec: '4.5', intro: 'Precision is the place value of the last digit measured. The greatest possible error is half of that.', steps: [
      { ask: `What is the precision of ${num}? (The place value of its last digit, like 1, 0.1 or 0.01.)`, check: numCheck(prec), hint: dec ? `The last digit is in the ${['', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'][dec] || 'small'} place.` : 'There is no decimal part, so the last digit is in the ones place.', why: 'The precision tells you the smallest unit the measuring tool showed.', show: `${plain(prec)}${unit ? ' ' + unit : ''}`, after: '' },
      { ask: `The greatest possible error is half the precision. What is ${plain(prec)} ÷ 2?`, check: numCheck(gpe), hint: 'Half of 1 is 0.5, half of 0.1 is 0.05.', why: 'A reading is rounded to the nearest mark, so it can be off by at most half a mark.', show: `${plain(gpe)}${unit ? ' ' + unit : ''}`, after: '' }
    ], done: `So the precision is <b>${esc(plain(prec))}${unit ? ' ' + esc(unit) : ''}</b> and the greatest possible error is <b>${esc(plain(gpe))}${unit ? ' ' + esc(unit) : ''}</b>: the true value is between ${esc(sgn(rnd(parseFloat(num) - val(gpe), 6)))} and ${esc(sgn(rnd(parseFloat(num) + val(gpe), 6)))}.`, similar: () => `greatest possible error of ${pickOne(['3.6', '12.45', '250', '0.075', '8.0'])} cm` };
  }

  // ---------- standard deviation (sample) ----------
  function stddev(t) {
    const m = t.match(/(standard deviation|std\.? dev|variance)/); if (!m) return null;
    const list = (t.slice(m.index).match(/-?\d+(\.\d+)?/g) || []).map(Number); if (list.length < 2) return null;
    const n = list.length, mean = list.reduce((a, b) => a + b, 0) / n, ss = list.reduce((a, x) => a + (x - mean) * (x - mean), 0), v = ss / (n - 1), sd = Math.sqrt(v);
    const fm = (x) => sgn(rnd(x, 4));
    return { title: `Standard deviation of ${list.join(', ')}`, sec: '6.3', intro: 'Standard deviation measures the typical distance from the mean. (This uses the sample formula, dividing by n − 1.)', steps: [
      { ask: 'Find the mean first. What is it?', check: numCheck(F(mean), { loose: 0.006 }), hint: `Add the ${n} values and divide by ${n}.`, why: 'Deviations are measured from the mean.', show: `mean = ${fm(mean)}`, after: '' },
      { ask: `Subtract the mean from each value, square each difference, and add them up. What is the sum of the squared differences?`, check: numCheck(F(ss), { loose: Math.max(0.05, ss * 0.002) }), hint: `Start with the first value: (${list[0]} ${M} ${fm(mean)})² = ${fm((list[0] - mean) ** 2)}.`, why: 'Squaring makes every distance positive so they don’t cancel out.', show: `sum of squares = ${fm(ss)}`, after: '' },
      { ask: `Divide by n − 1 = ${n - 1}. What is ${fm(ss)} ÷ ${n - 1}? (This is the variance.)`, check: numCheck(F(v), { loose: Math.max(0.01, v * 0.002) }), hint: `There are ${n} values, so divide by ${n - 1}.`, why: 'Dividing by n − 1 corrects for using a sample.', show: `variance = ${fm(v)}`, after: '' },
      { ask: `Take the square root. What is √${fm(v)}? Round to two decimals.`, check: numCheck(F(sd), { loose: 0.011 }), hint: 'Use the square root key.', why: 'The square root brings the units back to the units of the data.', show: `standard deviation ≈ ${sgn(rnd(sd, 2))}`, after: '' }
    ], done: `So the standard deviation is about <b>${esc(sgn(rnd(sd, 2)))}</b>.`, similar: () => `standard deviation of ${Array.from({ length: 5 }, () => ri(2, 15)).join(', ')}` };
  }

  // ---------- geometry: area, perimeter, circle, volume, surface area ----------
  function geometry(t) {
    const nums = (t.match(/\d*\.?\d+/g) || []).map(Number), N = (i) => nums[i];
    const P = (x) => fromStr(String(x)), fx = (x) => sgn(rnd(x, 4));
    let m;
    if (/circle/.test(t) && /(area|circumference)/.test(t) && nums.length) {
      const isD = /diameter/.test(t), r = isD ? N(0) / 2 : N(0), area = /area/.test(t);
      if (area) return { title: `Area of a circle with ${isD ? 'diameter' : 'radius'} ${N(0)}`, sec: '17.2', intro: 'A = πr²', steps: [
        ...(isD ? [{ ask: `The radius is half the diameter. What is the radius?`, check: numCheck(P(r)), hint: `${N(0)} ÷ 2`, why: 'The formula uses the radius.', show: `r = ${fx(r)}`, after: '' }] : []),
        { ask: `Square the radius. What is ${fx(r)}²?`, check: numCheck(P(r * r)), hint: `${fx(r)} × ${fx(r)}`, why: 'Area grows with the square of the radius.', show: `${fx(r)}² = ${fx(r * r)}`, after: '' },
        { ask: `Multiply by π. What is ${fx(r * r)} × π? Round to two decimals.`, check: numCheck(F(Math.PI * r * r), { loose: 0.011 }), hint: 'Use π ≈ 3.14159.', why: 'π is the ratio that links a circle’s radius to its size.', show: `≈ ${sgn(rnd(Math.PI * r * r, 2))}`, after: '' }
      ], done: `So the area is about <b>${esc(sgn(rnd(Math.PI * r * r, 2)))} square units</b>.`, similar: () => `area of a circle with radius ${ri(2, 12)}` };
      return { title: `Circumference of a circle with ${isD ? 'diameter' : 'radius'} ${N(0)}`, sec: '17.2', intro: 'C = πd = 2πr', steps: [
        ...(!isD ? [{ ask: 'The diameter is twice the radius. What is the diameter?', check: numCheck(P(r * 2)), hint: `2 × ${N(0)}`, why: 'C = π × diameter.', show: `d = ${fx(r * 2)}`, after: '' }] : []),
        { ask: `Multiply the diameter by π. What is ${fx(r * 2)} × π? Round to two decimals.`, check: numCheck(F(Math.PI * r * 2), { loose: 0.011 }), hint: 'Use π ≈ 3.14159.', why: 'Every circle’s circumference is π times its diameter.', show: `≈ ${sgn(rnd(Math.PI * r * 2, 2))}`, after: '' }
      ], done: `So the circumference is about <b>${esc(sgn(rnd(Math.PI * r * 2, 2)))} units</b>.`, similar: () => `circumference of a circle with diameter ${ri(2, 20)}` };
    }
    if (/triangle/.test(t) && /area/.test(t) && nums.length >= 2) {
      const bm = t.match(/base\s*(?:of|=|is)?\s*(\d*\.?\d+)/), hm = t.match(/height\s*(?:of|=|is)?\s*(\d*\.?\d+)/);
      const b = bm ? +bm[1] : N(0), h = hm ? +hm[1] : N(1);
      return { title: `Area of a triangle with base ${b} and height ${h}`, sec: '17.2', intro: 'A = ½ × base × height', steps: [
        { ask: `Multiply base × height. What is ${b} × ${h}?`, check: numCheck(P(b * h)), hint: 'That is the area of the rectangle around the triangle.', why: 'A triangle is half of a rectangle with the same base and height.', show: `${b} × ${h} = ${fx(b * h)}`, after: '' },
        { ask: `Take half. What is ${fx(b * h)} ÷ 2?`, check: numCheck(P(b * h / 2)), hint: 'Divide by 2.', why: 'The triangle fills half of that rectangle.', show: `${fx(b * h / 2)}`, after: '' }
      ], done: `So the area is <b>${esc(fx(b * h / 2))} square units</b>.`, similar: () => `area of a triangle with base ${ri(4, 20)} and height ${ri(3, 15)}` };
    }
    if (/(volume|surface area)/.test(t) && /cylinder/.test(t) && nums.length >= 2) {
      const rm = t.match(/(radius|diameter)\s*(?:of|=|is)?\s*(\d*\.?\d+)/), hm = t.match(/height\s*(?:of|=|is)?\s*(\d*\.?\d+)/);
      let r = rm ? +rm[2] : N(0); if (rm && rm[1] === 'diameter') r /= 2; const h = hm ? +hm[1] : N(1), V = Math.PI * r * r * h;
      return { title: `Volume of a cylinder (r = ${fx(r)}, h = ${h})`, sec: '17.4', intro: 'V = πr²h: the area of the circular base times the height.', steps: [
        { ask: `Square the radius. What is ${fx(r)}²?`, check: numCheck(P(r * r)), hint: `${fx(r)} × ${fx(r)}`, why: 'The base is a circle with area πr².', show: `${fx(r * r)}`, after: '' },
        { ask: `Multiply by the height. What is ${fx(r * r)} × ${h}?`, check: numCheck(P(r * r * h)), hint: 'Stack the base up through the height.', why: 'Volume = base area × height.', show: `${fx(r * r * h)}`, after: '' },
        { ask: `Multiply by π. What is ${fx(r * r * h)} × π? Round to two decimals.`, check: numCheck(F(V), { loose: 0.011 }), hint: 'π ≈ 3.14159', why: 'The base is a circle, so π appears.', show: `≈ ${sgn(rnd(V, 2))}`, after: '' }
      ], done: `So the volume is about <b>${esc(sgn(rnd(V, 2)))} cubic units</b>.`, similar: () => `volume of a cylinder with radius ${ri(2, 8)} and height ${ri(3, 15)}` };
    }
    if (/(volume|surface area)/.test(t) && (/(box|rectangular|prism|cube|tank|container)/.test(t) || nums.length >= 3)) {
      const cube = /cube/.test(t) && nums.length === 1, [l, w, h] = cube ? [N(0), N(0), N(0)] : [N(0), N(1), N(2)];
      if (l == null || w == null || h == null) return null;
      if (/surface area/.test(t)) {
        const a = l * w, b = l * h, c = w * h, sa = 2 * (a + b + c);
        return { title: `Surface area of a ${l} × ${w} × ${h} box`, sec: '17.4', intro: 'A box has 3 pairs of matching faces. SA = 2(lw + lh + wh).', steps: [
          { ask: `Area of the top: what is ${l} × ${w}?`, check: numCheck(P(a)), hint: 'Length × width.', why: 'Top and bottom match.', show: `${fx(a)}`, after: '' },
          { ask: `Area of the front: what is ${l} × ${h}?`, check: numCheck(P(b)), hint: 'Length × height.', why: 'Front and back match.', show: `${fx(b)}`, after: '' },
          { ask: `Area of a side: what is ${w} × ${h}?`, check: numCheck(P(c)), hint: 'Width × height.', why: 'Left and right sides match.', show: `${fx(c)}`, after: '' },
          { ask: `Add the three and double it. What is 2 × (${fx(a)} + ${fx(b)} + ${fx(c)})?`, check: numCheck(P(sa)), hint: 'Each face has a matching partner.', why: 'There are two of each face.', show: `${fx(sa)}`, after: '' }
        ], done: `So the surface area is <b>${esc(fx(sa))} square units</b>.`, similar: () => `surface area of a box ${ri(2, 10)} by ${ri(2, 10)} by ${ri(2, 10)}` };
      }
      const lw = l * w, V = lw * h;
      return { title: `Volume of a ${l} × ${w} × ${h} box`, sec: '17.4', intro: 'V = length × width × height.', steps: [
        { ask: `Area of the base: what is ${l} × ${w}?`, check: numCheck(P(lw)), hint: 'Length × width.', why: 'That many unit cubes cover the bottom layer.', show: `${fx(lw)}`, after: '' },
        { ask: `Stack ${h} layers. What is ${fx(lw)} × ${h}?`, check: numCheck(P(V)), hint: 'Multiply by the height.', why: 'Each layer has the same number of cubes.', show: `${fx(V)}`, after: '' }
      ], done: `So the volume is <b>${esc(fx(V))} cubic units</b>.`, similar: () => `volume of a box ${ri(2, 12)} by ${ri(2, 12)} by ${ri(2, 12)}` };
    }
    if (/(area|perimeter)/.test(t) && /(rectangle|square|room|floor|yard|garden|field|by)/.test(t) && nums.length >= 1) {
      const sq = /square/.test(t) && nums.length === 1, l = N(0), w = sq ? N(0) : N(1); if (w == null) return null;
      if (/perimeter/.test(t)) return { title: `Perimeter of a ${l} by ${w} ${sq ? 'square' : 'rectangle'}`, sec: '17.2', intro: 'Perimeter is the distance around: P = 2l + 2w.', steps: [
        { ask: `Add one length and one width. What is ${l} + ${w}?`, check: numCheck(P(l + w)), hint: 'Go halfway around.', why: 'Opposite sides match, so half the trip is one length plus one width.', show: `${fx(l + w)}`, after: '' },
        { ask: `Double it. What is 2 × ${fx(l + w)}?`, check: numCheck(P(2 * (l + w))), hint: 'The other half of the trip is the same.', why: 'Two lengths and two widths.', show: `${fx(2 * (l + w))}`, after: '' }
      ], done: `So the perimeter is <b>${esc(fx(2 * (l + w)))} units</b>.`, similar: () => `perimeter of a rectangle ${ri(3, 20)} by ${ri(2, 15)}` };
      return { title: `Area of a ${l} by ${w} ${sq ? 'square' : 'rectangle'}`, sec: '17.2', intro: 'A = length × width', steps: [
        { ask: `Multiply. What is ${l} × ${w}?`, check: numCheck(P(l * w)), hint: 'Rows of squares times squares in each row.', why: 'Area counts the unit squares that cover the shape.', show: `${fx(l * w)}`, after: '' }
      ], done: `So the area is <b>${esc(fx(l * w))} square units</b>.`, similar: () => `area of a rectangle ${ri(3, 20)} by ${ri(2, 15)}` };
    }
    void m; return null;
  }

  // ---------- angles ----------
  function angles(t) {
    let m;
    if ((m = t.match(/(complement|supplement)\s*(?:of|for)?\s*(?:an?\s*)?(?:angle\s*(?:of)?\s*)?(\d*\.?\d+)/))) {
      const tot = m[1] === 'complement' ? 90 : 180, a = +m[2], r = tot - a;
      if (r <= 0) return null;
      return { title: `The ${m[1]} of ${a}°`, sec: '18.1', intro: `${m[1] === 'complement' ? 'Complementary angles add to 90°' : 'Supplementary angles add to 180°'}.`, steps: [
        { ask: `What is ${tot} ${M} ${a}?`, check: numCheck(fromStr(String(rnd(r, 6)))), hint: `Subtract from ${tot}.`, why: `The two angles together make ${tot === 90 ? 'a right angle' : 'a straight line'}.`, show: `${sgn(rnd(r, 6))}°`, after: '' }
      ], done: `So the ${m[1]} is <b>${esc(sgn(rnd(r, 6)))}°</b>.`, similar: () => `${pickOne(['complement', 'supplement'])} of ${ri(10, 80)} degrees` };
    }
    if (/triangle/.test(t) && /(angle|°|degree)/.test(t) && /(third|missing|other|remaining|find|unknown)/.test(t)) {
      const nums = (t.match(/\d*\.?\d+/g) || []).map(Number).filter((x) => x > 0 && x < 180);
      if (nums.length !== 2 || nums[0] + nums[1] >= 180) return null;
      const s = nums[0] + nums[1], r = 180 - s;
      return { title: `Third angle of a triangle with angles ${nums[0]}° and ${nums[1]}°`, sec: '18.1', intro: 'The angles of any triangle add to 180°.', steps: [
        { ask: `Add the two angles you know. What is ${nums[0]} + ${nums[1]}?`, check: numCheck(fromStr(String(s))), hint: 'Just add.', why: 'You need what is left over from 180°.', show: `${sgn(s)}°`, after: '' },
        { ask: `What is 180 ${M} ${sgn(s)}?`, check: numCheck(fromStr(String(r))), hint: 'Subtract from 180.', why: 'All three angles together make 180°.', show: `${sgn(r)}°`, after: '' }
      ], done: `So the third angle is <b>${esc(sgn(r))}°</b>.`, similar: () => { const a = ri(20, 80), b = ri(20, 80); return `triangle with angles ${a} and ${b} degrees, find the third angle`; } };
    }
    return null;
  }

  // ---------- right-triangle trigonometry ----------
  const FN = { sin: ['opposite', 'hypotenuse'], cos: ['adjacent', 'hypotenuse'], tan: ['opposite', 'adjacent'] };
  function rightTrig(t) {
    const side = (name) => { const m = t.match(new RegExp(`${name}(?:\\s*side)?\\s*(?:is|=|of|:|measures)?\\s*(\\d*\\.?\\d+)`)); return m ? +m[1] : null; };
    const known = { opposite: side('opposite'), adjacent: side('adjacent'), hypotenuse: side('hypotenuse') };
    const am = t.match(/angle\s*(?:[a-z]\s*)?(?:is|=|of|:|measures)?\s*(\d*\.?\d+)/) || t.match(/(\d*\.?\d+)\s*(?:°|degrees?)/);
    const want = (t.match(/(?:find|what is|solve for|length of)\s*(?:the\s*)?(opposite|adjacent|hypotenuse|angle)/) || [])[1];
    const ks = Object.keys(known).filter((k) => known[k] != null);
    if (am && want && want !== 'angle' && ks.length === 1 && ks[0] !== want) {
      const A = +am[1], k = ks[0], fn = Object.keys(FN).find((f) => FN[f].includes(k) && FN[f].includes(want));
      const ratio = Math[fn]((A * Math.PI) / 180), num = FN[fn][0] === want, ans = num ? known[k] * ratio : known[k] / ratio;
      return { title: `Find the ${want} (angle ${A}°, ${k} ${known[k]})`, sec: '19.2', intro: 'Pick the ratio that uses the side you know and the side you want: SOH-CAH-TOA.', steps: [
        { ask: `Which ratio connects the ${k} and the ${want}? Type sin, cos or tan.`, check: wordCheck([fn], ['sin', 'cos', 'tan', 'sine', 'cosine', 'tangent'].map((x) => x.slice(0, 3)).concat(['sine', 'cosine', 'tangent']).filter((x, i, a) => a.indexOf(x) === i).map((x) => x)), hint: 'SOH: sin = opposite/hypotenuse. CAH: cos = adjacent/hypotenuse. TOA: tan = opposite/adjacent.', why: 'Each ratio links exactly two sides to the angle.', show: `${fn} ${A}° = ${FN[fn][0]}/${FN[fn][1]}`, after: `${fn} ${A}° = ${FN[fn][0]}/${FN[fn][1]}.` },
        { ask: `What is ${fn} ${A}°? Use degree mode and round to four decimals.`, check: numCheck(F(ratio), { loose: 0.0006 }), hint: 'Make sure your calculator says DEG, not RAD.', why: 'This number is the ratio of the two sides for this angle.', show: `${fn} ${A}° ≈ ${sgn(rnd(ratio, 4))}`, after: '' },
        { ask: num ? `The ${want} is on top, so multiply: what is ${known[k]} × ${sgn(rnd(ratio, 4))}? Round to two decimals.` : `The ${want} is on the bottom, so divide: what is ${known[k]} ÷ ${sgn(rnd(ratio, 4))}? Round to two decimals.`, check: numCheck(F(ans), { loose: Math.max(0.011, ans * 0.002) }), hint: num ? `${want} = ${k} × ${fn} ${A}°` : `${want} = ${k} ÷ ${fn} ${A}°`, why: 'Solve the ratio equation for the side you want.', show: `≈ ${sgn(rnd(ans, 2))}`, after: '' }
      ].map((st, i) => (i === 0 ? Object.assign(st, { check: wordCheck([fn, { sin: 'sine', cos: 'cosine', tan: 'tangent' }[fn]], ['sin', 'cos', 'tan', 'sine', 'cosine', 'tangent']) }) : st)), done: `So the ${want} is about <b>${esc(sgn(rnd(ans, 2)))}</b>.`, similar: () => { const W = pickOne([['opposite', 'hypotenuse'], ['adjacent', 'hypotenuse'], ['opposite', 'adjacent'], ['hypotenuse', 'adjacent']]); return `angle ${ri(15, 75)} degrees, ${W[1]} ${ri(5, 30)}, find the ${W[0]}`; } };
    }
    if (want === 'angle' && ks.length === 2) {
      const fn = Object.keys(FN).find((f) => FN[f].every((x) => ks.includes(x))); if (!fn) return null;
      const r = known[FN[fn][0]] / known[FN[fn][1]]; if (r <= 0 || (fn !== 'tan' && r >= 1)) return null;
      const A = (Math['a' + fn](r) * 180) / Math.PI;
      return { title: `Find the angle (${ks.map((k) => k + ' ' + known[k]).join(', ')})`, sec: '19.2', intro: 'Use the ratio of the two known sides, then the inverse trig key.', steps: [
        { ask: `Which ratio uses the ${ks.join(' and the ')}? Type sin, cos or tan.`, check: wordCheck([fn, { sin: 'sine', cos: 'cosine', tan: 'tangent' }[fn]], ['sin', 'cos', 'tan', 'sine', 'cosine', 'tangent']), hint: 'SOH-CAH-TOA.', why: 'You know two sides, so pick the ratio made of exactly those two.', show: `${fn} = ${FN[fn][0]}/${FN[fn][1]}`, after: '' },
        { ask: `What is ${known[FN[fn][0]]} ÷ ${known[FN[fn][1]]}? Round to four decimals.`, check: numCheck(F(r), { loose: 0.0006 }), hint: `${FN[fn][0]} ÷ ${FN[fn][1]}`, why: 'This is the value of the ratio for the angle.', show: `≈ ${sgn(rnd(r, 4))}`, after: '' },
        { ask: `Use the inverse key, ${fn}⁻¹, in degree mode. What is the angle? Round to one decimal.`, check: numCheck(F(A), { loose: 0.06 }), hint: `On most calculators: 2nd, then ${fn}.`, why: 'The inverse function goes from a ratio back to an angle.', show: `≈ ${sgn(rnd(A, 1))}°`, after: '' }
      ], done: `So the angle is about <b>${esc(sgn(rnd(A, 1)))}°</b>.`, similar: () => `opposite ${ri(3, 12)} and adjacent ${ri(3, 12)}, find the angle` };
    }
    return null;
  }

  // ---------- systems of two linear equations ----------
  function linN(n) {
    switch (n.t) {
      case 'num': return { k: {}, c: n.v };
      case 'var': return { k: { [n.name]: Q(1) }, c: Q(0) };
      case 'par': return linN(n.x);
      case 'neg': { const x = linN(n.x); return { k: Object.fromEntries(Object.entries(x.k).map(([a, b]) => [a, neg(b)])), c: neg(x.c) }; }
      case 'fn': { const x = linN(n.x); if (Object.keys(x.k).length) throw new Error('nl'); return { k: {}, c: evalFn(n.f, x.c) }; }
      case 'op': {
        const L = linN(n.l), R = linN(n.r), keys = [...new Set([...Object.keys(L.k), ...Object.keys(R.k)])], g = (o, k) => o.k[k] || Q(0);
        if (n.op === '+' || n.op === '-') { const f = n.op === '+' ? add : sub; return { k: Object.fromEntries(keys.map((k) => [k, f(g(L, k), g(R, k))])), c: f(L.c, R.c) }; }
        const lv = Object.keys(L.k).some((k) => !isZero(L.k[k])), rv = Object.keys(R.k).some((k) => !isZero(R.k[k]));
        if (n.op === '*') { if (lv && rv) throw new Error('nl'); const [V, S] = lv ? [L, R.c] : [R, L.c]; return { k: Object.fromEntries(Object.entries(V.k).map(([a, b]) => [a, mul(b, S)])), c: mul(V.c, S) }; }
        if (n.op === '/') { if (rv) throw new Error('nl'); return { k: Object.fromEntries(Object.entries(L.k).map(([a, b]) => [a, div(b, R.c)])), c: div(L.c, R.c) }; }
        if (n.op === '^') { if (lv || rv) throw new Error('nl'); return { k: {}, c: pow(L.c, R.c) }; }
      }
    }
    throw new Error('bad');
  }
  function system(t) {
    const parts = t.replace(/[−–]/g, '-').split(/\s*(?:\band\b|;|\n|,(?=[^,]*=))\s*/).map((x) => x.replace(/^(solve|find|the system|system|equations?)[:\s]*/g, '').trim()).filter((x) => /=/.test(x));
    if (parts.length !== 2) return null;
    const eqs = [];
    for (const pz of parts) {
      const tk = lex(pz); if (!tk) return null; const i = tk.findIndex((x) => x.k === 'rel'); if (i < 0 || tk[i].v !== '=') return null;
      const L = linN(parse(tk.slice(0, i))), R = linN(parse(tk.slice(i + 1)));
      const keys = [...new Set([...Object.keys(L.k), ...Object.keys(R.k)])], co = {};
      keys.forEach((k) => (co[k] = sub(L.k[k] || Q(0), R.k[k] || Q(0))));
      eqs.push({ co, c: sub(R.c, L.c), raw: pz, ySolved: /^\s*[a-z]\s*=/.test(pz) && keys.length === 2 });
    }
    const vars = [...new Set(eqs.flatMap((e) => Object.keys(e.co).filter((k) => !isZero(e.co[k]))))].sort();
    if (vars.length !== 2) return null;
    const [X, Y] = vars.includes('x') && vars.includes('y') ? ['x', 'y'] : vars;
    const a = (e, v) => e.co[v] || Q(0);
    const [e1, e2] = eqs, det = sub(mul(a(e1, X), a(e2, Y)), mul(a(e1, Y), a(e2, X)));
    const std = (e) => `${linStr({ a: a(e, X), b: Q(0) }, X)} ${val(a(e, Y)) < 0 ? M : '+'} ${coef(val(a(e, Y)) < 0 ? neg(a(e, Y)) : a(e, Y), Y)} = ${plain(e.c)}`.replace(/^0 \+ /, '');
    if (isZero(det)) return { title: 'Solve the system', sec: '10.1', intro: '', steps: [], done: 'These lines are parallel or the same line, so there is no single solution.', noSteps: true };
    const xs = div(sub(mul(e1.c, a(e2, Y)), mul(a(e1, Y), e2.c)), det), ys = div(sub(mul(a(e1, X), e2.c), mul(e1.c, a(e2, X))), det);
    const title = `Let’s solve the system ${esc(e1.raw)} and ${esc(e2.raw)}`;
    const done = `So the solution is <b>(${esc(show(xs))}, ${esc(show(ys))})</b>. It works in both equations, so it is the point where the two lines cross.`;
    const sim = () => { const x = ri(-5, 6), y = ri(-5, 6), p = nz(-4, 4), q = nz(-4, 4), r = nz(-4, 4), s2 = nz(-4, 4); if (p * s2 - q * r === 0) return `x + y = ${x + y} and x - y = ${x - y}`; const fmtEq = (A, B, C) => `${A}x ${B < 0 ? '- ' + -B : '+ ' + B}y = ${C}`; return `${fmtEq(p, q, p * x + q * y)} and ${fmtEq(r, s2, r * x + s2 * y)}`; };
    // substitution when one equation is already solved for a variable
    const solved = eqs.findIndex((e) => e.ySolved);
    if (solved >= 0) {
      const S = eqs[solved], O = eqs[1 - solved], V = S.raw.trim()[0], W = V === X ? Y : X;
      // V = m W + b
      const m = div(neg(a(S, W)), a(S, V)), b = div(S.c, a(S, V));
      const cW = add(a(O, W), mul(a(O, V), m)), cC = mul(a(O, V), b), rhs = sub(O.c, cC), w = div(rhs, cW), vv = add(mul(m, w), b);
      if (isZero(cW)) return null;
      return { title, sec: '10.3', intro: `${V} is already by itself in one equation, so substitution is quickest. Replace ${V} in the other equation with ${linStr({ a: m, b }, W)}.`, steps: [
        { ask: `Substitute and combine like terms in ${esc(std(O))}. After combining, what number is in front of ${W}?`, check: numCheck(cW), hint: `${plain(a(O, W))} + ${plain(a(O, V))} × ${plain(m)}`, why: `Both equations describe the same ${V}, so you can swap one for the other. Now there is only one variable.`, show: `${plain(cW)}`, after: '' },
        { ask: `What is the constant on the left after substituting? (It is ${plain(a(O, V))} × ${plain(b)}.)`, check: numCheck(cC), hint: 'Multiply the coefficient by the constant you substituted.', why: 'Distributing gives the constant term.', show: `${plain(cC)}`, after: `Now: <b>${esc(linStr({ a: cW, b: cC }, W))} = ${esc(plain(O.c))}</b>.` },
        { ask: `Solve for ${W}. What is ${W}?`, check: numCheck(w), hint: `Subtract ${plain(cC)} from both sides, then divide by ${plain(cW)}.`, why: 'This is now a one-variable equation like in 7.2.', show: `${W} = ${show(w)}`, after: '' },
        { ask: `Plug ${W} = ${plain(w)} into ${esc(S.raw)}. What is ${V}?`, check: numCheck(vv), hint: `${plain(m)} × ${plain(w)} + ${plain(b)}`, why: 'Either equation gives the other variable once you know one.', show: `${V} = ${show(vv)}`, after: '' }
      ], done, similar: sim };
    }
    // elimination: make the Y coefficients opposites
    const l = (x) => (x.ex ? Math.abs(x.n) : Math.abs(x)), ay = a(e1, Y), by = a(e2, Y);
    const g = gcd(l(ay), l(by)), m1 = Q(Math.sign(val(ay)) * l(by) / g), m2 = Q(-Math.sign(val(by)) * l(ay) / g);
    const nx = add(mul(m1, a(e1, X)), mul(m2, a(e2, X))), nc = add(mul(m1, e1.c), mul(m2, e2.c));
    const need = !(isOne(m1) && isOne(m2));
    const steps = [];
    if (need) steps.push({ say: `Line them up: <b>${esc(std(e1))}</b> and <b>${esc(std(e2))}</b>.`, ask: `To eliminate ${Y}, make its coefficients opposites. Multiply the first equation by ${plain(m1)} and the second by ${plain(m2)}. What is the new ${Y}-coefficient in the first equation?`, check: numCheck(mul(m1, ay)), hint: `${plain(m1)} × ${plain(ay)}`, why: 'Opposite coefficients add to zero, so that variable disappears.', show: `${plain(mul(m1, ay))}`, after: `The second becomes ${plain(mul(m2, by))}${Y}. They are opposites.` });
    steps.push({ say: need ? '' : `Line them up: <b>${esc(std(e1))}</b> and <b>${esc(std(e2))}</b>. The ${Y}-terms are already opposites.`, ask: `Add the equations. What number is in front of ${X} after adding?`, check: numCheck(nx), hint: `${plain(mul(m1, a(e1, X)))} + ${plain(mul(m2, a(e2, X)))}`, why: `Adding equal things to equal things keeps it true, and ${Y} cancels.`, show: `${plain(nx)}`, after: '' });
    steps.push({ ask: 'What is the right side after adding?', check: numCheck(nc), hint: `${plain(mul(m1, e1.c))} + ${plain(mul(m2, e2.c))}`, why: 'Add the right sides too.', show: `${plain(nc)}`, after: `Now: <b>${esc(coef(nx, X))} = ${esc(plain(nc))}</b>.` });
    steps.push({ ask: `What is ${X}?`, check: numCheck(xs), hint: `${plain(nc)} ÷ ${plain(nx)}`, why: 'Divide to get the variable alone.', show: `${X} = ${show(xs)}`, after: '' });
    steps.push({ ask: `Plug ${X} = ${plain(xs)} into ${esc(std(e1))}. What is ${Y}?`, check: numCheck(ys), hint: `Replace ${X}, then solve for ${Y}.`, why: 'Once you know one variable, either equation gives the other.', show: `${Y} = ${show(ys)}`, after: '' });
    return { title, sec: '10.2', intro: 'We’ll use elimination: add the equations so one variable cancels.', steps, done, similar: sim };
  }

  // ---------- one example problem per section, for “walk me through one” ----------
  const SAMPLE = {
    '1.1': () => `${ri(10, 99)}.${ri(1, 9)} + ${ri(1, 9)}.${ri(10, 99)} × ${ri(2, 9)}`,
    '1.2': () => `${ri(2, 5)}^${ri(2, 4)} + √${pickOne([16, 25, 36, 49, 64, 81])}`,
    '1.3': () => `${ri(2, 9)} + ${ri(2, 6)} × (${ri(6, 12)} − ${ri(1, 5)})^2`,
    '5': () => `${M}${ri(2, 9)} + ${ri(2, 6)} × (${M}${ri(2, 5)})`,
    '7.1': () => { const a = ri(2, 6), b = ri(1, 9), x = ri(2, 6); return `${a} × ${x} − ${b} + ${x}^2`; },
    '7.2': () => { const a = nz(2, 9), x = ri(-6, 10), b = ri(1, 20); return `${a}x + ${b} = ${a * x + b}`; },
    '7.3': () => { const d = pickOne([2, 3, 4, 5]), x = d * ri(1, 6), b = ri(1, 9); return `x/${d} + ${b} = ${x / d + b}`; },
    '7.5': () => `2x - ${ri(1, 9)} < ${ri(5, 20)}`,
    '7.6': () => `-${ri(2, 5)}x + ${ri(1, 9)} >= ${ri(-10, 15)}`,
    '10.1': () => { const x = ri(-3, 4), m1 = nz(-3, 3), b1 = ri(-4, 4), m2 = nz(-3, 3) || 1; return `y = ${m1}x ${b1 < 0 ? '- ' + -b1 : '+ ' + b1} and y = ${m2 === m1 ? m2 + 1 : m2}x ${(m1 * x + b1 - (m2 === m1 ? m2 + 1 : m2) * x) < 0 ? '- ' + -(m1 * x + b1 - (m2 === m1 ? m2 + 1 : m2) * x) : '+ ' + (m1 * x + b1 - (m2 === m1 ? m2 + 1 : m2) * x)}`; },
    '10.2': () => { const x = ri(-4, 6), y = ri(-4, 6); return `2x + 3y = ${2 * x + 3 * y} and 5x - 3y = ${5 * x - 3 * y}`; },
    '10.3': () => { const x = ri(-4, 6), m = nz(-3, 3), b = ri(-5, 5), y = m * x + b; return `y = ${m}x ${b < 0 ? '- ' + -b : '+ ' + b} and 3x + y = ${3 * x + y}`; },
    '10.4': () => { const a = ri(2, 8) * 5, b = ri(2, 8) * 5; return `x + y = ${a + b} and 0.2x + 0.5y = ${rnd(0.2 * a + 0.5 * b, 2)}`; },
    '8.2': () => { const a = ri(2, 9), b = ri(a + 1, 15), k = ri(2, 6); return `${a}/${b} = x/${b * k}`; },
    '3.1': () => pickOne([`0.${ri(10, 99)} as a percent`, `${ri(1, 7)}/8 as a percent`, `${pickOne([12.5, 45, 7, 150])}% as a decimal`, `${pickOne([20, 25, 40, 75])}% as a fraction`]),
    '3.2': () => pickOne([`${pickOne([15, 20, 25, 40])}% of ${ri(4, 30) * 10}`, `${ri(2, 9) * 5} is what percent of ${ri(10, 20) * 10}`, `percent increase from ${ri(40, 80)} to ${ri(81, 120)}`]),
    '17.2': () => pickOne([`area of a rectangle ${ri(3, 20)} by ${ri(2, 15)}`, `perimeter of a rectangle ${ri(3, 20)} by ${ri(2, 15)}`, `area of a triangle with base ${ri(4, 20)} and height ${ri(3, 15)}`, `area of a circle with radius ${ri(2, 10)}`]),
    '17.4': () => pickOne([`volume of a box ${ri(2, 12)} by ${ri(2, 12)} by ${ri(2, 12)}`, `surface area of a box ${ri(2, 10)} by ${ri(2, 10)} by ${ri(2, 10)}`, `volume of a cylinder with radius ${ri(2, 8)} and height ${ri(3, 15)}`]),
    '18.1': () => pickOne([`triangle with angles ${ri(20, 80)} and ${ri(20, 80)} degrees, find the third angle`, `complement of ${ri(10, 80)} degrees`, `supplement of ${ri(20, 160)} degrees`]),
    '18.2': () => { const [x, y] = pickOne([[3, 4], [5, 12], [6, 8], [8, 15], [9, 12]]); return `right triangle with legs ${x} and ${y}, find the hypotenuse`; },
    '19.1': () => pickOne([`convert ${pickOne([30, 45, 60, 120, 135, 270])} degrees to radians`, `convert ${pickOne(['π/6', 'π/4', '2π/3'])} radians to degrees`]),
    '19.2': () => pickOne([`angle ${ri(20, 70)} degrees, hypotenuse ${ri(8, 30)}, find the opposite`, `angle ${ri(20, 70)} degrees, adjacent ${ri(5, 25)}, find the opposite`, `opposite ${ri(3, 12)} and adjacent ${ri(3, 12)}, find the angle`]),
    '4.1': () => `convert ${ri(2, 15)} ${pickOne(['ft to in', 'yd to ft', 'lb to oz', 'gal to qt'])}`,
    '4.2': () => `convert ${ri(2, 90)}.${ri(1, 9)} ${pickOne(['km to m', 'cm to mm', 'g to mg', 'mL to L', 'm to cm'])}`,
    '4.4': () => pickOne([`convert ${ri(2, 30)} in to cm`, `convert ${ri(2, 20)} kg to lb`, `convert ${ri(32, 100)} F to C`, `convert ${ri(5, 50)} mi to km`]),
    '4.5': () => `greatest possible error of ${pickOne(['3.6', '12.45', '250', '0.075', '8.0'])} cm`,
    '6.1': () => `${ri(5, 40)} is what percent of ${ri(50, 200)}`,
    '6.2': () => `${pickOne(['mean', 'median', 'mode'])} of ${Array.from({ length: ri(5, 7) }, () => ri(1, 20)).join(', ')}`,
    '6.3': () => pickOne([`range of ${Array.from({ length: 6 }, () => ri(1, 30)).join(', ')}`, `standard deviation of ${Array.from({ length: 5 }, () => ri(2, 15)).join(', ')}`]),
    'plus-fractions': () => `${ri(1, 4)}/${ri(5, 9)} ${pickOne(['+', '-', '×', '÷'])} ${ri(1, 4)}/${ri(5, 9)}`,
    'plus-rounding': () => `round ${ri(100, 9999)}.${ri(100, 999)} to the nearest ${pickOne(['tenth', 'hundredth', 'ten', 'hundred', 'whole number'])}`,
    'plus-integers': () => `${M}${ri(2, 12)} ${pickOne(['+', M, '×'])} (${M}${ri(2, 9)})`,
    'plus-order': () => `${ri(2, 9)} + ${ri(2, 9)} × ${ri(2, 9)} ${M} ${ri(1, 9)}`,
    'plus-percent': () => pickOne([`0.${ri(10, 99)} as a percent`, `${pickOne([5, 30, 62.5])}% as a decimal`])
  };
  function sample(id) { const g = SAMPLE[id]; if (!g) return null; for (let i = 0; i < 12; i++) { const txt = g(); const p = detect(txt); if (p && !p.fail && p.steps && p.steps.length) return { text: txt, plan: p }; } return null; }

  // ================= entry point =================
  function clean(raw) {
    let s = ' ' + String(raw).toLowerCase().replace(/[“”"]/g, '"').replace(/[’]/g, "'") + ' ';
    s = s.replace(/[?!]+/g, ' ').replace(/\s(please|pls|plz|thanks|thank you)\b/g, ' ');
    const lead = /^\s*(hi|hey|hello|ok|okay|so|um+|uh+|yo)?[,\s]*(can|could|would|will) you\s*(help( me)?\s*(with|to)?|show me how to|explain how to|tell me how to)?\s*|^\s*(i need help with|help me with|help with|help me|i need to|i have to|i don'?t (know|get) how to|how (do|would|can|should|to) (i|you|we)?\s*|show me how to|explain how to|what'?s|what is|whats|what are|find|solve for [a-z]:?|solve|simplify|evaluate|calculate|compute|work out|figure out|do|get|the|answer to|value of|result of|give me)\s+/;
    for (let i = 0; i < 6; i++) { const t = s.replace(lead, ' '); if (t === s) break; s = t; }
    s = s.replace(/\s(for [a-z]|and solve|solve it|step by step|steps?)\s*$/g, ' ').replace(/\s+/g, ' ').trim();
    return s;
  }
  function detect(raw) {
    const t0 = String(raw).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
    const s = clean(raw);
    if (/=/.test(s) && /\b(and|;)\b|;|\n/.test(s) || (s.match(/=/g) || []).length === 2) { try { const p = system(s); if (p) return p; } catch (e) { /* fall through */ } }
    for (const fn of [conversion, percentConvert, percent, rounding, precision, stddev, stats, geometry, angles, rightTrig, pythag]) { try { const p = fn(t0) || fn(s); if (p) return p; } catch (e) { /* try next */ } }
    try { const p = fractionOp(s); if (p) return p; } catch (e) { /* next */ }
    try { const p = proportion(s); if (p) return p; } catch (e) { /* next */ }
    // equation / inequality / arithmetic
    const tryParse = (str) => {
      const tk = lex(str); if (!tk || !tk.some((x) => x.k === 'n')) return null;
      const rels = tk.filter((x) => x.k === 'rel');
      if (rels.length > 1) return { fail: 'compound' };
      if (rels.length === 1) {
        const i = tk.findIndex((x) => x.k === 'rel');
        try { const L = parse(tk.slice(0, i)), R = parse(tk.slice(i + 1)); if (!hasVar(L) && !hasVar(R)) return null; return linear(str, L, rels[0].v, R); } catch (e) { return null; }
      }
      if (!tk.some((x) => ['+', '-', '*', '/', '^', 'f'].includes(x.k) || (x.k === 'n' && false))) return null;
      if (tk.some((x) => x.k === 'v')) return null;
      try { return arithmetic(str, parse(tk)); } catch (e) { return null; }
    };
    let p = tryParse(s);
    if (!p) { const m = s.match(/[-(\d√π.][\d\sa-z+\-*/^().=<>≤≥×÷√π%]*[\d)a-zπ%]/g); if (m) { const best = m.sort((a, b) => b.length - a.length)[0]; if (best && best !== s && /[+\-*/^=<>≤≥×÷√]/.test(best)) p = tryParse(best.replace(/\s+[a-z]{2,}.*$/, '')); } }
    if (p && p.fail) return { fail: p.fail };
    return p || null;
  }

  window.COACH = { detect, readNum, clean, sample, SAMPLE_IDS: Object.keys(SAMPLE), _t: { lex, parse, lin, Q, show, val } };
})();
