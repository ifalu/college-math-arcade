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
  const numCheck = (exp, opt = {}) => (raw) => {
    const r = readNum(raw); if (!r) return 'format';
    if (near(r.v, exp, opt.loose)) return 'ok';
    if (r.pct && near(r.v / 100, exp, opt.loose)) return 'ok';
    if (opt.alsoPct && near(r.v * 100, exp, opt.loose)) return 'ok';
    return 'no';
  };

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
    for (const fn of [conversion, percent, pythag, stats]) { try { const p = fn(t0) || fn(s); if (p) return p; } catch (e) { /* try next */ } }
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

  window.COACH = { detect, readNum, clean, _t: { lex, parse, lin, Q, show } };
})();
