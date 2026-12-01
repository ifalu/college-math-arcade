/* Explore activities: Chapters 10, 8, 3, 17, 18, 19 */
(function () {
  'use strict';
  const { fmt, fmtFixed, sup, round, gcd, MINUS: M, viz, C } = CM;
  const EX = (window.EX = window.EX || {});
  const svgOpen = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Barlow, sans-serif" font-size="${o.size || 18}" font-weight="${o.w || 600}" fill="${o.fill || C.ink}">${s}</text>`;
  const lineEq = (m, b) => `y = ${m === 0 ? '' : (m === 1 ? '' : m === -1 ? M : fmt(m)) + 'x'}${m === 0 ? fmt(b) : b ? (b < 0 ? ' ' + M + ' ' + fmt(-b) : ' + ' + fmt(b)) : ''}`;
  const D = Math.PI / 180;

  // ---------- 10.1 two lines ----------
  EX['10.1'] = {
    title: 'Where two lines meet',
    intro: 'Each slider changes one line. The yellow dot marks where they cross, if they do.',
    params: [{ k: 'm1', label: 'Line 1 slope', min: -3, max: 3, step: 0.5, value: 1 }, { k: 'b1', label: 'Line 1 y-intercept', min: -5, max: 5, value: 1 }, { k: 'm2', label: 'Line 2 slope (dashed)', min: -3, max: 3, step: 0.5, value: -1 }, { k: 'b2', label: 'Line 2 y-intercept', min: -5, max: 5, value: 5 }],
    sol(p) { if (p.m1 === p.m2) return null; const x = (p.b2 - p.b1) / (p.m1 - p.m2); return [round(x, 3), round(p.m1 * x + p.b1, 3)]; },
    draw(p) { const s = EX['10.1'].sol(p); return viz.grid([{ m: p.m1, b: p.b1 }, { m: p.m2, b: p.b2 }], { dot: s && Math.abs(s[0]) <= 6 && Math.abs(s[1]) <= 6 ? s : null }); },
    read(p) { const s = EX['10.1'].sol(p); return `Line 1: <span class="eq">${lineEq(p.m1, p.b1)}</span><br>Line 2: <span class="eq">${lineEq(p.m2, p.b2)}</span><br>${s ? `They cross at <span class="eq">(${fmt(s[0])}, ${fmt(s[1])})</span>: one solution.` : p.b1 === p.b2 ? 'Same line: infinitely many solutions.' : 'Parallel: no solution.'}`; },
    steps: [
      { t: 'Set y = x + 1 and y = ' + M + 'x + 5. Where do they cross? Enter (x, y).', set: { m1: 1, b1: 1, m2: -1, b2: 5 }, ask: { type: 'pair', ans: [2, 3] } },
      { t: 'Check: does (2, 3) make both equations true? Choose one.', ask: { type: 'choice', ans: 'Yes, 3 = 2 + 1 and 3 = ' + M + '2 + 5', choices: ['Only the first equation', 'Yes, 3 = 2 + 1 and 3 = ' + M + '2 + 5', 'Only the second equation'] } },
      { t: 'Make the lines parallel so there is no solution.', when: (p) => p.m1 === p.m2 && p.b1 !== p.b2, note: 'Same slope, different intercepts: they never meet.' },
      { t: 'Now make them the same line.', when: (p) => p.m1 === p.m2 && p.b1 === p.b2, note: 'Every point on the line is a solution.' }
    ],
    takeaway: 'The solution of a system is the point on both lines. Different slopes give exactly one solution; same slope with different intercepts gives none; identical lines give infinitely many.'
  };

  // ---------- 10.2 elimination multipliers ----------
  EX['10.2'] = {
    title: 'Scale and add',
    intro: 'The system is 2x + 3y = 12 and x ' + M + ' 2y = ' + M + '1. Choose multipliers for each equation, then add them. Your goal is to make one variable disappear.',
    params: [{ k: 'k1', label: 'Multiply equation 1 by', min: -4, max: 4, value: 1 }, { k: 'k2', label: 'Multiply equation 2 by', min: -4, max: 4, value: 1 }],
    draw(p) {
      const e1 = [2 * p.k1, 3 * p.k1, 12 * p.k1], e2 = [p.k2, -2 * p.k2, -1 * p.k2], sm = [e1[0] + e2[0], e1[1] + e2[1], e1[2] + e2[2]];
      const f = (e) => `${fmt(e[0])}x ${e[1] < 0 ? M : '+'} ${fmt(Math.abs(e[1]))}y = ${fmt(e[2])}`;
      let s = svgOpen(520, 190, 'Scaled equations');
      s += T(40, 50, f(e1), { a: 'start', size: 24 }) + T(40, 95, f(e2), { a: 'start', size: 24 }) + T(20, 95, '+', { a: 'start', size: 24, fill: C.steel });
      s += `<line x1="30" y1="112" x2="420" y2="112" stroke="${C.ink}" stroke-width="2"/>`;
      s += T(40, 152, f(sm), { a: 'start', size: 26, w: 700, fill: C.navy });
      if (sm[0] === 0 || sm[1] === 0) s += `<rect x="30" y="122" width="440" height="44" fill="none" stroke="${C.tape}" stroke-width="3" rx="6"/>`;
      return s + '</svg>';
    },
    read(p) { const sx = 2 * p.k1 + p.k2, sy = 3 * p.k1 - 2 * p.k2; return sy === 0 && sx !== 0 ? `y is eliminated. <span class="eq">${fmt(sx)}x = ${fmt(12 * p.k1 - p.k2)}</span>, so x = ${fmt((12 * p.k1 - p.k2) / sx)}` : sx === 0 && sy !== 0 ? `x is eliminated. <span class="eq">${fmt(sy)}y = ${fmt(12 * p.k1 - p.k2)}</span>, so y = ${fmt((12 * p.k1 - p.k2) / sy)}` : 'Both variables are still there. Keep adjusting.'; },
    steps: [
      { t: 'Choose multipliers that eliminate y. Hint: make the y coefficients 6 and ' + M + '6.', when: (p) => 3 * p.k1 - 2 * p.k2 === 0 && p.k1 !== 0, note: 'Multiplying by 2 and 3 makes 6y and ' + M + '6y.' },
      { t: 'What is x?', ask: { ans: 3 } },
      { t: 'Substitute x = 3 into x ' + M + ' 2y = ' + M + '1. What is y?', ask: { ans: 2 } },
      { t: 'Now find multipliers that eliminate x instead.', when: (p) => 2 * p.k1 + p.k2 === 0 && p.k1 !== 0, note: 'For example 1 and ' + M + '2 gives 7y = 14.' }
    ],
    takeaway: 'Multiply one or both equations so a variable has opposite coefficients, then add. The variable cancels and you can solve for the other one.'
  };

  // ---------- 10.3 substitution table ----------
  EX['10.3'] = {
    title: 'Substitute and test',
    intro: 'The system is y = 2x ' + M + ' 1 and 3x + y = 9. Pick an x. The first equation gives y; then test whether the second equation is true.',
    params: [{ k: 'x', label: 'Try x =', min: -3, max: 5, value: 0 }],
    draw(p) {
      let s = svgOpen(520, 220, 'Substitution table');
      s += T(80, 30, 'x', { size: 16, fill: C.steel }) + T(220, 30, 'y = 2x ' + M + ' 1', { size: 16, fill: C.steel }) + T(400, 30, '3x + y', { size: 16, fill: C.steel });
      for (let x = -3; x <= 5; x++) { const y = 2 * x - 1, v = 3 * x + y, r = 50 + (x + 3) * 19, on = x === p.x; if (on) s += `<rect x="20" y="${r - 14}" width="480" height="19" fill="${v === 9 ? '#E5F3EB' : '#FFF7D6'}"/>`; s += T(80, r, fmt(x), { size: 14, w: on ? 700 : 500 }) + T(220, r, fmt(y), { size: 14, w: on ? 700 : 500 }) + T(400, r, fmt(v) + (v === 9 ? '  = 9' : ''), { size: 14, w: on ? 700 : 500, fill: v === 9 ? C.green : C.ink }); }
      return s + '</svg>';
    },
    read(p) { const y = 2 * p.x - 1, v = 3 * p.x + y; return `With x = ${fmt(p.x)}: y = ${fmt(y)}. Then 3x + y = ${fmt(v)}. ${v === 9 ? '<span class="eq">That equals 9. Both equations work.</span>' : 'Not 9 yet.'}`; },
    steps: [
      { t: 'Move x until 3x + y equals 9.', when: (p) => p.x === 2 },
      { t: 'What is y at that point?', ask: { ans: 3 } },
      { t: 'Substitution does this without guessing. Replacing y in 3x + y = 9 gives which equation?', ask: { type: 'choice', ans: '3x + (2x ' + M + ' 1) = 9', choices: ['3x + (2x ' + M + ' 1) = 9', '3(2x ' + M + ' 1) + y = 9', '2x ' + M + ' 1 = 9'] } },
      { t: 'Solve 5x ' + M + ' 1 = 9. What is x?', ask: { ans: 2 } }
    ],
    takeaway: 'Substitution replaces one variable with an equal expression, leaving one equation with one unknown. Solve it, then substitute back for the other variable.'
  };

  // ---------- 10.4 mixture bars ----------
  EX['10.4'] = {
    title: 'Mix two solutions',
    intro: 'You need 10 liters of a 40% solution, made from a 20% solution and a 60% solution. Slide to choose how much of the 60% solution to use.',
    params: [{ k: 'x', label: 'Liters of 60%', min: 0, max: 10, step: 0.5, value: 2 }],
    draw(p) {
      const a = 10 - p.x, pure = 0.2 * a + 0.6 * p.x, conc = pure / 10 * 100;
      let s = svgOpen(520, 200, 'Mixture bars');
      const bar = (x, w, pct, lab) => `<rect x="${x}" y="30" width="${w}" height="110" fill="#E8EEF5" stroke="${C.navy}"/><rect x="${x}" y="${30 + 110 * (1 - pct / 100)}" width="${w}" height="${110 * pct / 100}" fill="${C.navy}" opacity=".85"/>` + T(x + w / 2, 162, lab, { size: 14 });
      s += bar(20, Math.max(4, a * 14), 20, `${fmt(a)} L of 20%`) + T(175, 90, '+', { size: 28 }) + bar(200, Math.max(4, p.x * 14), 60, `${fmt(p.x)} L of 60%`) + T(355, 90, '=', { size: 28 }) + bar(380, 120, conc, `10 L at ${fmtFixed(conc, 1)}%`);
      return s + '</svg>';
    },
    read(p) { const a = 10 - p.x, pure = round(0.2 * a + 0.6 * p.x, 2); return `Pure substance: 0.20(${fmt(a)}) + 0.60(${fmt(p.x)}) = <span class="eq">${fmt(pure)} L</span><br>Needed for 40%: 0.40(10) = 4 L`; },
    steps: [
      { t: 'Slide until the mixture is exactly 40%.', when: (p) => p.x === 5 },
      { t: 'How many liters of the 20% solution are in the mix?', ask: { ans: 5 } },
      { t: 'Which pair of equations models this problem? Let a = liters of 20% and b = liters of 60%.', ask: { type: 'choice', ans: 'a + b = 10 and 0.20a + 0.60b = 4', choices: ['a + b = 10 and 0.20a + 0.60b = 4', 'a + b = 40 and 20a + 60b = 10', '0.20a = 0.60b and a + b = 4'] } }
    ],
    takeaway: 'Mixture problems use two equations: one for the total amount, and one for the amount of pure substance (percent as a decimal times the amount).'
  };

  // ---------- 8.2 double number line ----------
  EX['8.2'] = {
    title: 'Scale a ratio',
    intro: 'Paint covers 750 square feet per 3 gallons. The double number line keeps the ratio the same as you slide.',
    params: [{ k: 'g', label: 'Gallons', min: 0, max: 12, step: 0.5, value: 3 }],
    draw(p) {
      let s = svgOpen(540, 150, 'Double number line');
      const x = (v) => 30 + v * 40;
      s += `<line x1="30" y1="50" x2="510" y2="50" stroke="${C.ink}" stroke-width="2"/><line x1="30" y1="110" x2="510" y2="110" stroke="${C.ink}" stroke-width="2"/>`;
      for (let v = 0; v <= 12; v += 3) s += `<line x1="${x(v)}" y1="42" x2="${x(v)}" y2="118" stroke="${C.grid}"/>` + T(x(v), 32, v, { size: 13, fill: C.steel }) + T(x(v), 136, v * 250, { size: 13, fill: C.steel });
      s += `<line x1="${x(p.g)}" y1="40" x2="${x(p.g)}" y2="120" stroke="${C.tape}" stroke-width="5"/>` + `<circle cx="${x(p.g)}" cy="50" r="7" fill="${C.navy}"/><circle cx="${x(p.g)}" cy="110" r="7" fill="${C.navy}"/>`;
      s += T(10, 55, 'gal', { a: 'start', size: 12, fill: C.steel }) + T(10, 115, 'sq ft', { a: 'start', size: 12, fill: C.steel });
      return s + '</svg>';
    },
    read(p) { return `<span class="eq">3/750 = ${fmt(p.g)}/${fmt(p.g * 250)}</span><br>Cross products: 3 × ${fmt(p.g * 250)} = ${fmt(3 * p.g * 250)} and 750 × ${fmt(p.g)} = ${fmt(750 * p.g)}`; },
    steps: [
      { t: 'Slide to 1250 square feet. How many gallons is that?', when: (p) => p.g === 5, note: '5 gallons covers 1250 sq ft.' },
      { t: 'Look at the cross products in the readout. What do you notice?', ask: { type: 'choice', ans: 'They are always equal', choices: ['They are always equal', 'One is always double the other', 'They change randomly'] } },
      { t: 'Use cross products: 3/750 = x/2000. What is x? (Round to the nearest tenth.)', ask: { ans: 8, tol: 0.05 } }
    ],
    takeaway: 'Equal ratios form a proportion, and their cross products are always equal. Cross-multiplying turns a proportion into an equation you can solve.'
  };

  // ---------- 3.1 hundred grid ----------
  EX['3.1'] = {
    title: 'Percent on a hundred grid',
    intro: 'Each small square is 1% of the whole. Shade the grid and watch the same amount written three ways.',
    params: [{ k: 'p', label: 'Percent shaded', min: 0, max: 100, step: 0.5, value: 25 }],
    draw(p) {
      let s = svgOpen(260, 260, 'Hundred grid');
      for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, f = Math.min(1, Math.max(0, p.p - i)); s += `<rect x="${10 + c * 24}" y="${10 + r * 24}" width="22" height="22" fill="#FFFFFF" stroke="${C.grid}"/>`; if (f > 0) s += `<rect x="${10 + c * 24}" y="${10 + r * 24}" width="${22 * f}" height="22" fill="${C.navy}"/>`; }
      return s + '</svg>';
    },
    read(p) { const n = Math.round(p.p * 10), d = 1000, g = gcd(n, d); return `<span class="eq">${fmt(p.p)}% = ${fmt(p.p / 100, 4)} = ${n / g}/${d / g}</span>`; },
    steps: [
      { t: 'Shade 25%. Which fraction is that?', set: { p: 25 }, ask: { type: 'choice', ans: '1/4', choices: ['1/4', '1/25', '2/5'] } },
      { t: 'Shade 37.5%. What is it as a decimal?', set: { p: 37.5 }, ask: { ans: 0.375 } },
      { t: 'Shade the amount equal to 3/5.', when: (p) => p.p === 60, note: '3/5 = 60/100 = 60%.' },
      { t: 'Write 0.8 as a percent.', ask: { ans: 80 } }
    ],
    takeaway: 'Percent means per hundred. Decimal to percent: move the decimal point two places right. Fraction to percent: divide, then convert.'
  };

  // ---------- 3.2 part rate base ----------
  EX['3.2'] = {
    title: 'Part = rate × base',
    intro: 'The full bar is the base. The shaded part is the rate times the base. Change either one and watch the part.',
    params: [{ k: 'b', label: 'Base (the whole)', min: 20, max: 400, step: 10, value: 80 }, { k: 'r', label: 'Rate (%)', min: 0, max: 100, step: 5, value: 15 }],
    draw(p) {
      const part = p.r / 100 * p.b; let s = svgOpen(520, 140, 'Percent bar');
      s += `<rect x="20" y="40" width="480" height="50" fill="#E8EEF5" stroke="${C.navy}" stroke-width="2"/><rect x="20" y="40" width="${480 * p.r / 100}" height="50" fill="${C.navy}"/>`;
      s += T(20 + 240 * p.r / 100, 30, `part = ${fmt(part)}`, { size: 15, fill: C.navy }) + T(260, 118, `base = ${p.b} (100%)`, { size: 15, fill: C.steel });
      return s + '</svg>';
    },
    read(p) { return `<span class="eq">${fmt(p.r / 100)} × ${p.b} = ${fmt(p.r / 100 * p.b)}</span>`; },
    steps: [
      { t: 'Set the base to 80 and the rate to 15%. What is the part?', set: { b: 80, r: 15 }, ask: { ans: 12 } },
      { t: 'Set the base to 120. Find the rate that makes the part 30.', when: (p) => p.b === 120 && p.r === 25, note: '30 ÷ 120 = 0.25 = 25%.' },
      { t: 'A $120 jacket is 25% off. What is the sale price?', ask: { ans: 90 } }
    ],
    takeaway: 'Every basic percent problem is part = rate × base. Divide the part by the base to find the rate; divide the part by the rate to find the base.'
  };

  // ---------- 17.2 area on a grid ----------
  EX['17.2'] = {
    title: 'Area on a grid',
    intro: 'Choose a shape and set its base and height. Count the square units and compare with the formula.',
    toggles: [{ k: 'sh', label: 'Shape', value: 'rect', options: [['rect', 'Rectangle'], ['par', 'Parallelogram'], ['tri', 'Triangle'], ['trap', 'Trapezoid']] }],
    params: [{ k: 'b', label: 'Base', min: 2, max: 12, value: 6 }, { k: 'h', label: 'Height', min: 1, max: 8, value: 4 }, { k: 't', label: 'Top base', min: 1, max: 12, value: 3, show: (p) => p.sh === 'trap' }],
    area(p) { return { rect: p.b * p.h, par: p.b * p.h, tri: p.b * p.h / 2, trap: p.h * (p.b + Math.min(p.t, p.b)) / 2 }[p.sh]; },
    draw(p) {
      const u = 30, ox = 30, oy = 280; let s = svgOpen(480, 300, 'Shape on a grid');
      for (let i = 0; i <= 14; i++) s += `<line x1="${ox + i * u}" y1="20" x2="${ox + i * u}" y2="${oy}" stroke="${C.grid}"/>`;
      for (let j = 0; j <= 8; j++) s += `<line x1="${ox}" y1="${oy - j * u}" x2="${ox + 14 * u}" y2="${oy - j * u}" stroke="${C.grid}"/>`;
      const B = p.b * u, H = p.h * u, sl = 2 * u, t = Math.min(p.t, p.b) * u;
      const pts = { rect: [[0, 0], [B, 0], [B, H], [0, H]], par: [[0, 0], [B, 0], [B + sl, H], [sl, H]], tri: [[0, 0], [B, 0], [B / 2, H]], trap: [[0, 0], [B, 0], [(B + t) / 2, H], [(B - t) / 2, H]] }[p.sh];
      s += `<polygon points="${pts.map(([x, y]) => `${ox + x},${oy - y}`).join(' ')}" fill="${C.navy}" fill-opacity=".35" stroke="${C.navy}" stroke-width="3"/>`;
      if (p.sh !== 'rect') { const hx = ox + (p.sh === 'tri' ? B / 2 : p.sh === 'trap' ? (B - t) / 2 : sl); s += `<line x1="${hx}" y1="${oy}" x2="${hx}" y2="${oy - H}" stroke="#B35C00" stroke-width="2" stroke-dasharray="6 4"/>`; }
      return s + '</svg>';
    },
    read(p) { const a = EX['17.2'].area(p); const f = { rect: `A = bh = ${p.b} × ${p.h}`, par: `A = bh = ${p.b} × ${p.h}`, tri: `A = bh/2 = ${p.b} × ${p.h} ÷ 2`, trap: `A = h(b₁ + b₂)/2 = ${p.h}(${p.b} + ${Math.min(p.t, p.b)}) ÷ 2` }[p.sh]; return `<span class="eq">${f} = ${fmt(a)} square units</span>`; },
    steps: [
      { t: 'Make a 6 by 4 rectangle. How many square units does it cover?', set: { sh: 'rect', b: 6, h: 4 }, ask: { ans: 24 } },
      { t: 'Switch to Parallelogram with the same base and height. Is the area bigger, smaller or the same?', set: { sh: 'par' }, ask: { type: 'choice', ans: 'The same', choices: ['Bigger', 'Smaller', 'The same'] } },
      { t: 'Switch to Triangle. What is its area now?', set: { sh: 'tri' }, ask: { ans: 12 } },
      { t: 'The dashed orange line is the height. Why not use the slanted side?', ask: { type: 'choice', ans: 'Height must be perpendicular to the base', choices: ['The slanted side is too long', 'Height must be perpendicular to the base', 'Either one works'] } }
    ],
    takeaway: 'A parallelogram rearranges into a rectangle, so its area is base times height. A triangle is half of a parallelogram. Always use the perpendicular height.'
  };

  // ---------- 17.4 unit cubes ----------
  EX['17.4'] = {
    title: 'Fill the box',
    intro: 'Volume counts unit cubes. Set the length, width and height of the box.',
    params: [{ k: 'l', label: 'Length', min: 1, max: 6, value: 3 }, { k: 'w', label: 'Width', min: 1, max: 4, value: 2 }, { k: 'h', label: 'Height', min: 1, max: 5, value: 1 }],
    draw(p) {
      const u = 26, dx = 13, dy = 9; let s = svgOpen(400, 280, 'Box of unit cubes');
      const cube = (i, j, k) => { const x = 40 + i * u + j * dx, y = 240 - k * u - j * dy; return `<path d="M${x} ${y} h${u} v${-u} h${-u} z" fill="#C9D8E8" stroke="${C.navy}"/><path d="M${x} ${y - u} l${dx} ${-dy} h${u} l${-dx} ${dy} z" fill="#E8EEF5" stroke="${C.navy}"/><path d="M${x + u} ${y} l${dx} ${-dy} v${-u} l${-dx} ${dy} z" fill="#9FB4CB" stroke="${C.navy}"/>`; };
      for (let j = p.w - 1; j >= 0; j--) for (let k = 0; k < p.h; k++) for (let i = 0; i < p.l; i++) s += cube(i, j, k);
      return s + '</svg>';
    },
    read(p) { return `<span class="eq">V = lwh = ${p.l} × ${p.w} × ${p.h} = ${p.l * p.w * p.h} cubic units</span><br>Surface area = 2(lw + lh + wh) = ${2 * (p.l * p.w + p.l * p.h + p.w * p.h)} square units`; },
    steps: [
      { t: 'Build a 3 by 2 by 1 box. How many cubes are in one layer?', set: { l: 3, w: 2, h: 1 }, ask: { ans: 6 } },
      { t: 'Raise the height to 4. How many cubes now?', when: (p) => p.l === 3 && p.w === 2 && p.h === 4, note: '4 layers of 6 = 24 cubes.' },
      { t: 'So volume = (area of the base) × height. A cylinder works the same way. What is the base area of a cylinder with radius r?', ask: { type: 'choice', ans: 'πr²', choices: ['2πr', 'πr²', 'πd'] } },
      { t: 'Surface area counts the outside faces. For the 3 by 2 by 4 box, what is it?', ask: { ans: 52 } }
    ],
    takeaway: 'Volume is the base area times the height, counted in cubic units. Surface area is the total area of all the faces, in square units.'
  };

  // ---------- 18.1 angles ----------
  EX['18.1'] = {
    title: 'Angle relationships',
    intro: 'Use the toggle to switch between angle pairs and triangles. Move the sliders and watch which totals never change.',
    toggles: [{ k: 'm', label: 'View', value: 'sup', options: [['sup', 'Supplementary'], ['comp', 'Complementary'], ['tri', 'Triangle']] }],
    params: [{ k: 'a', label: 'Angle A', min: 5, max: 175, value: 65 }, { k: 'b2', label: 'Angle B', min: 5, max: 170, value: 60, show: (p) => p.m === 'tri' }],
    draw(p) {
      let s = svgOpen(480, 260, 'Angle diagram');
      if (p.m === 'tri') {
        const A = Math.min(p.a, 170), B = Math.min(p.b2, 175 - A), Cc = 180 - A - B;
        const base = 360, ax = 60, ay = 220, bx = ax + base, by = ay;
        const t = Math.sin(B * D) / Math.sin((A + B) * D) * base; const cx = ax + t * Math.cos(A * D), cy = ay - t * Math.sin(A * D);
        const sc = cy < 20 ? (ay - 20) / (ay - cy) : 1;
        const X = (x) => ax + (x - ax) * sc, Y = (y) => ay + (y - ay) * sc;
        s += `<polygon points="${ax},${ay} ${X(bx)},${Y(by)} ${X(cx)},${Y(cy)}" fill="#E8EEF5" stroke="${C.navy}" stroke-width="3"/>`;
        s += T(ax + 30, ay - 10, A + '°', { size: 16 }) + T(X(bx) - 32, ay - 10, B + '°', { size: 16 }) + T(X(cx), Y(cy) + 28, Cc + '°', { size: 16, fill: C.navy });
        return s + '</svg>';
      }
      const tot = p.m === 'sup' ? 180 : 90, A = Math.min(p.a, tot - 5), ox = 240, oy = 200, r = 170;
      if (p.m === 'sup') s += `<line x1="${ox - r}" y1="${oy}" x2="${ox + r}" y2="${oy}" stroke="${C.ink}" stroke-width="3"/>`;
      else s += `<line x1="${ox}" y1="${oy}" x2="${ox + r}" y2="${oy}" stroke="${C.ink}" stroke-width="3"/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - r}" stroke="${C.ink}" stroke-width="3"/><path d="M${ox + 14} ${oy} v-14 h-14" fill="none" stroke="${C.ink}"/>`;
      s += `<line x1="${ox}" y1="${oy}" x2="${ox + r * Math.cos(A * D)}" y2="${oy - r * Math.sin(A * D)}" stroke="${C.navy}" stroke-width="4"/>`;
      s += T(ox + 70 * Math.cos(A / 2 * D), oy - 70 * Math.sin(A / 2 * D), A + '°', { size: 18, fill: C.navy }) + T(ox + 70 * Math.cos((A + tot) / 2 * D), oy - 70 * Math.sin((A + tot) / 2 * D), (tot - A) + '°', { size: 18, fill: '#B35C00' });
      return s + '</svg>';
    },
    read(p) { if (p.m === 'tri') { const A = Math.min(p.a, 170), B = Math.min(p.b2, 175 - A); return `<span class="eq">${A}° + ${B}° + ${180 - A - B}° = 180°</span>`; } const tot = p.m === 'sup' ? 180 : 90, A = Math.min(p.a, tot - 5); return `<span class="eq">${A}° + ${tot - A}° = ${tot}°</span> (${p.m === 'sup' ? 'supplementary' : 'complementary'})`; },
    steps: [
      { t: 'In Supplementary view, set angle A to 65°. What is the other angle?', set: { m: 'sup', a: 65 }, ask: { ans: 115 } },
      { t: 'Switch to Complementary and set A to 35°. What is its complement?', set: { m: 'comp', a: 35 }, ask: { ans: 55 } },
      { t: 'Switch to Triangle. Set A = 50° and B = 60°. What is the third angle?', set: { m: 'tri', a: 50, b2: 60 }, ask: { ans: 70 } },
      { t: 'Make an isosceles triangle with two 70° base angles.', when: (p) => p.m === 'tri' && p.a === 70 && p.b2 === 70, note: 'The top angle is 40°.' }
    ],
    takeaway: 'Supplementary angles total 180°, complementary angles total 90°, and the three angles of any triangle total 180°. Those totals let you find a missing angle.'
  };

  // ---------- 18.2 Pythagorean squares ----------
  EX['18.2'] = {
    title: 'Squares on the sides',
    intro: 'Each side of the right triangle has a square built on it. Compare the areas of the squares.',
    params: [{ k: 'a', label: 'Leg a', min: 1, max: 9, value: 3 }, { k: 'b', label: 'Leg b', min: 1, max: 9, value: 4 }],
    draw(p) {
      const u = 18, ox = 230, oy = 330, A = p.a * u, B = p.b * u;
      let s = svgOpen(580, 500, 'Right triangle with squares on its sides');
      s += `<rect x="${ox}" y="${oy}" width="${B}" height="${B}" fill="#F2B705" fill-opacity=".35" stroke="#7A5A00"/>`;
      s += `<rect x="${ox - A}" y="${oy - A}" width="${A}" height="${A}" fill="#1D7A4C" fill-opacity=".25" stroke="${C.green}"/>`;
      s += `<polygon points="${ox + B},${oy} ${ox},${oy - A} ${ox + A},${oy - A - B} ${ox + B + A},${oy - B}" fill="${C.navy}" fill-opacity=".18" stroke="${C.navy}"/>`;
      s += `<polygon points="${ox},${oy} ${ox + B},${oy} ${ox},${oy - A}" fill="#FFFFFF" stroke="${C.ink}" stroke-width="3"/>`;
      s += T(ox + B / 2, oy + B / 2 + 6, `b\u00b2 = ${p.b * p.b}`, { size: 14 }) + T(ox - A / 2, oy - A / 2 + 6, `a\u00b2 = ${p.a * p.a}`, { size: 14 }) + T(ox + (A + B) / 2, oy - (A + B) / 2 + 6, `c\u00b2 = ${p.a * p.a + p.b * p.b}`, { size: 14, fill: C.navy });
      return s + '</svg>';
    },
    read(p) { const c2 = p.a * p.a + p.b * p.b, c = Math.sqrt(c2); return `<span class="eq">${p.a}² + ${p.b}² = ${c2}</span>, so c = √${c2} ${Number.isInteger(c) ? '= ' + c : '≈ ' + fmtFixed(c, 2)}`; },
    steps: [
      { t: 'Set the legs to 3 and 4. The two smaller squares have areas 9 and 16. What is the area of the big square?', set: { a: 3, b: 4 }, ask: { ans: 25 } },
      { t: 'So how long is the hypotenuse?', ask: { ans: 5 } },
      { t: 'Find another pair of legs that gives a whole-number hypotenuse.', when: (p) => Number.isInteger(Math.sqrt(p.a * p.a + p.b * p.b)) && !((p.a === 3 && p.b === 4) || (p.a === 4 && p.b === 3)), note: (p) => `${p.a}, ${p.b}, ${Math.sqrt(p.a * p.a + p.b * p.b)} works.` },
      { t: 'An ADA ramp rises 2 ft with a 1:12 slope, so the run is 24 ft. How long is the ramp, to the nearest tenth?', ask: { ans: 24.1, tol: 0.05 } }
    ],
    takeaway: 'In a right triangle, the square on the hypotenuse has the same area as the two leg squares combined: a² + b² = c².'
  };

  // ---------- 19.1 ratios ----------
  EX['19.1'] = {
    title: 'Trig ratios as the angle changes',
    intro: 'The hypotenuse stays 10 units long. Change the angle and watch the opposite and adjacent sides, and the three ratios.',
    params: [{ k: 't', label: 'Angle θ (degrees)', min: 5, max: 85, value: 30 }],
    draw(p) {
      const H = 300, o = H * Math.sin(p.t * D), a = H * Math.cos(p.t * D), ox = 40, oy = 300;
      let s = svgOpen(440, 330, 'Right triangle with angle theta');
      s += `<polygon points="${ox},${oy} ${ox + a},${oy} ${ox + a},${oy - o}" fill="#E8EEF5" stroke="${C.navy}" stroke-width="3"/>`;
      s += `<path d="M${ox + a - 14} ${oy} v-14 h14" fill="none" stroke="${C.ink}"/>`;
      s += T(ox + a / 2, oy + 22, 'adjacent ' + fmtFixed(10 * Math.cos(p.t * D), 2), { size: 14 }) + T(ox + a + 8, oy - o / 2, 'opposite ' + fmtFixed(10 * Math.sin(p.t * D), 2), { a: 'start', size: 14 }) + T(ox + a / 2 - 30, oy - o / 2 - 10, 'hypotenuse 10', { size: 14, fill: C.navy });
      s += T(ox + 46, oy - 10, 'θ', { size: 18 });
      return s + '</svg>';
    },
    read(p) { const s = Math.sin(p.t * D), c = Math.cos(p.t * D); return `sin ${p.t}° = <span class="eq">${fmtFixed(s, 3)}</span> &nbsp; cos ${p.t}° = <span class="eq">${fmtFixed(c, 3)}</span> &nbsp; tan ${p.t}° = <span class="eq">${fmtFixed(s / c, 3)}</span><br>${p.t}° = ${fmtFixed(p.t * D, 3)} radians`; },
    steps: [
      { t: 'Set θ = 30°. What is sin 30°?', set: { t: 30 }, ask: { ans: 0.5, tol: 0.001 } },
      { t: 'Set θ = 60°. What is cos 60°?', set: { t: 60 }, ask: { ans: 0.5, tol: 0.001 } },
      { t: 'Find the angle where tan θ = 1.', when: (p) => p.t === 45, note: 'At 45° the opposite and adjacent sides are equal.' },
      { t: 'cot θ is the reciprocal of tan θ. At 45°, what is cot θ?', ask: { ans: 1 } },
      { t: '180° equals π radians. What is 90° in radians?', ask: { type: 'choice', ans: 'π/2', choices: ['π/4', 'π/2', '2π'] } }
    ],
    takeaway: 'Sine, cosine and tangent depend only on the angle, not the size of the triangle. Cosecant, secant and cotangent are their reciprocals.'
  };

  // ---------- 19.2 ladder ----------
  EX['19.2'] = {
    title: 'Ladder against a wall',
    intro: 'Set the ladder length and the angle it makes with the ground. Sine gives the height; cosine gives the distance from the wall.',
    params: [{ k: 'L', label: 'Ladder length (ft)', min: 6, max: 30, value: 20 }, { k: 't', label: 'Angle with ground', min: 10, max: 85, value: 70 }],
    draw(p) {
      const sc = 9, h = p.L * Math.sin(p.t * D) * sc, d = p.L * Math.cos(p.t * D) * sc, wx = 380, gy = 300;
      let s = svgOpen(440, 320, 'Ladder against a wall');
      s += `<rect x="${wx}" y="20" width="24" height="${gy - 20}" fill="#C9D5E2"/><line x1="10" y1="${gy}" x2="430" y2="${gy}" stroke="${C.ink}" stroke-width="3"/>`;
      s += `<line x1="${wx - d}" y1="${gy}" x2="${wx}" y2="${gy - h}" stroke="#B35C00" stroke-width="6" stroke-linecap="round"/>`;
      s += `<line x1="${wx - d}" y1="${gy + 12}" x2="${wx}" y2="${gy + 12}" stroke="${C.steel}"/>` + T(wx - d / 2, gy + 16 + 12, `${fmtFixed(p.L * Math.cos(p.t * D), 1)} ft`, { size: 14 });
      s += T(wx - 8, gy - h / 2, `${fmtFixed(p.L * Math.sin(p.t * D), 1)} ft`, { a: 'end', size: 14, fill: C.navy }) + T(wx - d + 34, gy - 8, p.t + '°', { size: 15 });
      return s + '</svg>';
    },
    read(p) { return `Height = ${p.L} sin ${p.t}° = <span class="eq">${fmtFixed(p.L * Math.sin(p.t * D), 1)} ft</span><br>Base = ${p.L} cos ${p.t}° = <span class="eq">${fmtFixed(p.L * Math.cos(p.t * D), 1)} ft</span>`; },
    steps: [
      { t: 'Set a 20 ft ladder at 70°. How high does it reach, to the nearest tenth?', set: { L: 20, t: 70 }, ask: { ans: 18.8, tol: 0.05 } },
      { t: 'Find the angle where a 20 ft ladder reaches exactly 10 ft high.', when: (p) => p.L === 20 && p.t === 30, note: 'sin 30° = 0.5, so 20 × 0.5 = 10 ft.' },
      { t: 'To find an angle from two sides, which do you use?', ask: { type: 'choice', ans: 'An inverse trig function, like sin⁻¹', choices: ['An inverse trig function, like sin⁻¹', 'The Pythagorean theorem only', 'Divide the two angles'] } }
    ],
    takeaway: 'Pick the ratio that links what you know to what you need: sine for opposite and hypotenuse, cosine for adjacent and hypotenuse, tangent for opposite and adjacent. Use inverse functions to find angles.'
  };
})();
