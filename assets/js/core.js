/* College Mathematics Practice Arcade - shared utilities.
   Everything runs in the browser. No network requests. */
(function (global) {
  'use strict';

  // ---------- random helpers ----------
  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const nz = (a, b) => { let v = 0; while (v === 0) v = ri(a, b); return v; };
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const round = (x, d = 4) => { const p = Math.pow(10, d); return Math.round((x + Number.EPSILON) * p) / p; };

  // ---------- display helpers (plain text math, no LaTeX) ----------
  const MINUS = '−';
  const fmt = (x, d = 4) => {
    if (typeof x === 'string') return x;
    const v = round(x, d);
    let s = String(Math.abs(v));
    if (/e/i.test(s)) s = Math.abs(v).toFixed(Math.max(d, 12)).replace(/\.?0+$/, '');
    return (v < 0 ? MINUS : '') + s;
  };
  const fmtFixed = (x, d) => { const v = round(x, d); return (v < 0 ? MINUS : '') + Math.abs(v).toFixed(d); };
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sup = (n) => String(n).split('').map((c) => SUP[c] || c).join('');
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? fmt(n) : (n < 0 ? MINUS : '') + Math.abs(n) + '/' + d; };
  const signed = (x) => (x < 0 ? '(' + fmt(x) + ')' : fmt(x));
  // term like "3x", "x", "-x"
  const coef = (a, v) => (a === 1 ? v : a === -1 ? MINUS + v : fmt(a) + v);
  // "+ 5" / "- 5" for continuing an expression
  const tail = (b) => (b < 0 ? ' ' + MINUS + ' ' + fmt(-b) : ' + ' + fmt(b));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- answer parsing ----------
  function parseNumber(raw) {
    if (raw == null) return NaN;
    let s = String(raw).trim().toLowerCase()
      .replace(/[−–—]/g, '-')
      .replace(/,/g, '')
      .replace(/\s+/g, ' ')
      .replace(/[$%°]/g, '')
      .replace(/\s*(in|ft|yd|mi|cm|mm|m|km|g|kg|mg|lb|oz|l|ml|qt|gal|sq|cubic|units?|degrees?|deg)\.?\b.*$/,'')
      .trim();
    if (s === '') return NaN;
    // mixed number "2 1/2"
    let m = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
    if (m) { const v = +m[2] + (+m[3] / +m[4]); return m[1] ? -v : v; }
    m = s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/);
    if (m) { const d = +m[2]; return d === 0 ? NaN : +m[1] / d; }
    if (/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return parseFloat(s);
    return NaN;
  }
  function parseFraction(raw) {
    const s = String(raw).trim().replace(/[−]/g, '-').replace(/\s+/g, '');
    const m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) return { n: +m[1], d: +m[2] };
    if (/^-?\d+$/.test(s)) return { n: +s, d: 1 };
    return null;
  }
  function parsePair(raw) {
    const s = String(raw).replace(/[−]/g, '-').replace(/[()\[\]\s]/g, '');
    const parts = s.split(/[,;]/);
    if (parts.length !== 2) return null;
    const x = parseNumber(parts[0]), y = parseNumber(parts[1]);
    return isNaN(x) || isNaN(y) ? null : [x, y];
  }
  // returns {ok, message}
  function check(q, raw) {
    if (q.type === 'choice') return { ok: raw === q.answer };
    if (q.type === 'pair') {
      const p = parsePair(raw);
      if (!p) return { ok: false, message: 'Enter an ordered pair like (2, ' + MINUS + '3).' };
      const tol = q.tol || 1e-6;
      return { ok: Math.abs(p[0] - q.answer[0]) <= tol && Math.abs(p[1] - q.answer[1]) <= tol };
    }
    if (q.type === 'fraction') {
      const f = parseFraction(raw);
      if (!f) {
        const v = parseNumber(raw);
        if (isNaN(v)) return { ok: false, message: 'Enter a fraction like 3/4.' };
        return { ok: false, message: 'Write your answer as a fraction, like 3/4.' };
      }
      const val = f.n / f.d, target = q.answer[0] / q.answer[1];
      if (Math.abs(val - target) > 1e-9) return { ok: false };
      if (q.simplest && gcd(f.n, f.d) !== 1) return { ok: false, message: 'Right value. Now reduce it to lowest terms.', partial: true };
      return { ok: true };
    }
    const v = parseNumber(raw);
    if (isNaN(v)) return { ok: false, message: 'Enter a number. Fractions like 3/4 and decimals like 0.75 both work.' };
    const tol = q.tol != null ? q.tol : Math.max(1e-12, Math.min(1e-6, Math.abs(q.answer) * 1e-6));
    return { ok: Math.abs(v - q.answer) <= tol + Math.abs(q.answer) * 1e-12 + 1e-15 };
  }

  // ---------- progress storage (works offline; fails quietly if blocked) ----------
  const KEY = 'cm-arcade-progress-v1';
  const store = {
    all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    get(id) { return this.all()[id] || { stars: [0, 0, 0], best: 0 }; },
    save(id, rec) { try { const a = this.all(); a[id] = rec; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* storage unavailable */ } },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
  };

  // ---------- SVG helpers ----------
  const C = { navy: '#0B3C6E', ink: '#16222F', grid: '#DCE5EF', tape: '#F2B705', green: '#1D7A4C', red: '#B3261E', steel: '#5B6B7C', paper: '#F6F8FA' };

  function numberLine(min, max, opts = {}) {
    const W = 560, H = 90, pad = 28, y = 50;
    const x = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz" role="img" aria-label="${esc(opts.label || 'Number line')}">`;
    s += `<line x1="${pad - 10}" y1="${y}" x2="${W - pad + 10}" y2="${y}" stroke="${C.ink}" stroke-width="2"/>`;
    for (let v = min; v <= max; v++) {
      const big = v % 5 === 0;
      s += `<line x1="${x(v)}" y1="${y - (big ? 9 : 6)}" x2="${x(v)}" y2="${y + (big ? 9 : 6)}" stroke="${C.ink}" stroke-width="${big ? 2 : 1}"/>`;
      if (big || (max - min) <= 12) s += `<text x="${x(v)}" y="${y + 27}" text-anchor="middle" class="viz-t">${fmt(v)}</text>`;
    }
    if (opts.arrow) {
      const [a, b] = opts.arrow;
      const dir = b >= a ? 1 : -1;
      s += `<path d="M${x(a)} ${y - 16} L${x(b) - dir * 6} ${y - 16}" stroke="${C.navy}" stroke-width="3" fill="none"/>`;
      s += `<path d="M${x(b)} ${y - 16} l${-dir * 9} -6 l0 12 z" fill="${C.navy}"/>`;
    }
    if (opts.point != null) s += `<circle cx="${x(opts.point)}" cy="${y}" r="7" fill="${C.tape}" stroke="${C.ink}" stroke-width="2"/>`;
    if (opts.ray) {
      // ray: {from, dir:+1/-1, closed:boolean} or segment {a,b,ca,cb}
      const r = opts.ray;
      const drawEnd = (v, closed) => `<circle cx="${x(v)}" cy="${y}" r="7" fill="${closed ? C.navy : '#fff'}" stroke="${C.navy}" stroke-width="3"/>`;
      const segs = r.segments || [r];
      segs.forEach((g) => {
        if (g.dir) {
          const end = g.dir > 0 ? W - pad + 10 : pad - 10;
          s += `<line x1="${x(g.from)}" y1="${y}" x2="${end}" y2="${y}" stroke="${C.navy}" stroke-width="6"/>`;
          s += `<path d="M${end + g.dir * 2} ${y} l${-g.dir * 12} -8 l0 16 z" fill="${C.navy}"/>`;
          s += drawEnd(g.from, g.closed);
        } else {
          s += `<line x1="${x(g.a)}" y1="${y}" x2="${x(g.b)}" y2="${y}" stroke="${C.navy}" stroke-width="6"/>`;
          s += drawEnd(g.a, g.ca) + drawEnd(g.b, g.cb);
        }
      });
    }
    return s + '</svg>';
  }

  function grid(lines, opts = {}) {
    // lines: [{m,b,color}] or {vertical:x}; window -6..6
    const N = 6, S = 300, u = S / (2 * N);
    const X = (v) => S / 2 + v * u, Y = (v) => S / 2 - v * u;
    let s = `<svg viewBox="0 0 ${S} ${S}" class="viz viz-sq" role="img" aria-label="${esc(opts.label || 'Coordinate grid')}">`;
    for (let i = -N; i <= N; i++) {
      s += `<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${S}" stroke="${C.grid}" stroke-width="1"/>`;
      s += `<line x1="0" y1="${Y(i)}" x2="${S}" y2="${Y(i)}" stroke="${C.grid}" stroke-width="1"/>`;
    }
    s += `<line x1="0" y1="${Y(0)}" x2="${S}" y2="${Y(0)}" stroke="${C.ink}" stroke-width="1.5"/>`;
    s += `<line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${S}" stroke="${C.ink}" stroke-width="1.5"/>`;
    for (let i = -N + 1; i < N; i++) if (i !== 0 && i % 2 === 0) {
      s += `<text x="${X(i)}" y="${Y(0) + 14}" text-anchor="middle" class="viz-s">${fmt(i)}</text>`;
      s += `<text x="${X(0) - 6}" y="${Y(i) + 4}" text-anchor="end" class="viz-s">${fmt(i)}</text>`;
    }
    const colors = [C.navy, '#B35C00', C.green];
    lines.forEach((L, k) => {
      const col = L.color || colors[k % colors.length];
      if (L.vertical != null) s += `<line x1="${X(L.vertical)}" y1="0" x2="${X(L.vertical)}" y2="${S}" stroke="${col}" stroke-width="3"/>`;
      else {
        const x1 = -N, x2 = N;
        s += `<line x1="${X(x1)}" y1="${Y(L.m * x1 + L.b)}" x2="${X(x2)}" y2="${Y(L.m * x2 + L.b)}" stroke="${col}" stroke-width="3" ${k ? 'stroke-dasharray="8 5"' : ''}/>`;
      }
    });
    if (opts.dot) s += `<circle cx="${X(opts.dot[0])}" cy="${Y(opts.dot[1])}" r="6" fill="${C.tape}" stroke="${C.ink}" stroke-width="2"/>`;
    return s + '</svg>';
  }

  function barChart(labels, values, opts = {}) {
    const W = 520, H = 240, L = 44, B = 200, top = 16;
    const max = Math.max(...values), step = opts.step || (max > 50 ? 20 : max > 20 ? 10 : 5);
    const ymax = Math.ceil(max / step) * step;
    const bw = (W - L - 20) / labels.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz" role="img" aria-label="${esc(opts.label || 'Bar graph')}">`;
    for (let v = 0; v <= ymax; v += step) {
      const yy = B - (v / ymax) * (B - top);
      s += `<line x1="${L}" y1="${yy}" x2="${W - 10}" y2="${yy}" stroke="${C.grid}"/>`;
      s += `<text x="${L - 6}" y="${yy + 4}" text-anchor="end" class="viz-s">${v}</text>`;
    }
    labels.forEach((lab, i) => {
      const h = (values[i] / ymax) * (B - top);
      const x = L + i * bw + bw * 0.18;
      s += `<rect x="${x}" y="${B - h}" width="${bw * 0.64}" height="${h}" fill="${i % 2 ? '#3D6A99' : C.navy}"/>`;
      s += `<text x="${x + bw * 0.32}" y="${B + 18}" text-anchor="middle" class="viz-s">${esc(lab)}</text>`;
    });
    s += `<line x1="${L}" y1="${B}" x2="${W - 10}" y2="${B}" stroke="${C.ink}" stroke-width="1.5"/>`;
    if (opts.title) s += `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" class="viz-s">${esc(opts.title)}</text>`;
    return s + '</svg>';
  }

  function polygon(points, labels = [], opts = {}) {
    // points in a 0..100 x 0..60 box; labels [{x,y,t}]
    let s = `<svg viewBox="-12 -12 124 86" class="viz" role="img" aria-label="${esc(opts.label || 'Figure')}">`;
    s += `<polygon points="${points.map((p) => p.join(',')).join(' ')}" fill="#E8EEF5" stroke="${C.navy}" stroke-width="1.4" stroke-linejoin="round"/>`;
    (opts.extra || []).forEach((e) => { s += e; });
    labels.forEach((l) => { s += `<text x="${l.x}" y="${l.y}" text-anchor="middle" class="viz-f">${esc(l.t)}</text>`; });
    return s + '</svg>';
  }

  function rightTriangle(lab) {
    // lab: {a: vertical leg, b: horizontal leg, c: hypotenuse, angle: label at bottom-left angle}
    const extra = [`<polyline points="92,60 92,52 100,52" fill="none" stroke="${C.ink}" stroke-width="0.8"/>`];
    if (lab.angle) extra.push(`<path d="M14 60 A 12 12 0 0 0 12.4 53.3" fill="none" stroke="${C.ink}" stroke-width="0.8"/>`);
    const L = [];
    if (lab.c) L.push({ x: 44, y: 22, t: lab.c });
    if (lab.a) L.push({ x: 108, y: 34, t: lab.a });
    if (lab.b) L.push({ x: 51, y: 70, t: lab.b });
    if (lab.angle) L.push({ x: 22, y: 56, t: lab.angle });
    return polygon([[2, 60], [100, 60], [100, 8]], L, { extra, label: 'Right triangle' });
  }

  function balance(left, right) {
    const s = `<svg viewBox="0 0 400 140" class="viz" role="img" aria-label="Balance scale: ${esc(left)} equals ${esc(right)}">
      <path d="M200 30 L200 120 M150 128 L250 128" stroke="${C.ink}" stroke-width="4" fill="none"/>
      <line x1="60" y1="40" x2="340" y2="40" stroke="${C.navy}" stroke-width="5"/>
      <path d="M190 30 l10 -12 l10 12 z" fill="${C.navy}"/>
      <path d="M60 40 L30 88 M60 40 L90 88 M340 40 L310 88 M340 40 L370 88" stroke="${C.steel}" stroke-width="1.5"/>
      <rect x="18" y="88" width="84" height="8" fill="${C.navy}"/><rect x="298" y="88" width="84" height="8" fill="${C.navy}"/>
      <text x="60" y="78" text-anchor="middle" class="viz-b">${esc(left)}</text>
      <text x="340" y="78" text-anchor="middle" class="viz-b">${esc(right)}</text></svg>`;
    return s;
  }

  // ---------- section registry ----------
  const sections = [];
  const add = (sec) => sections.push(sec);
  // multiple-choice helper: returns {choices, answer}
  const mc = (correct, distractors) => {
    const uniq = [String(correct)];
    distractors.map(String).forEach((d) => { if (!uniq.includes(d)) uniq.push(d); });
    return { type: 'choice', choices: shuffle(uniq.slice(0, 4)), answer: String(correct) };
  };

  global.CM = { sections, add, mc, ri, pick, nz, shuffle, gcd, lcm, round, fmt, fmtFixed, sup, frac, signed, coef, tail, esc, MINUS,
    parseNumber, parseFraction, parsePair, check, store, C, viz: { numberLine, grid, barChart, polygon, rightTriangle, balance } };
})(window);
