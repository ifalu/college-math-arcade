/* Explore activities: Chapters 1, 5, 7 */
(function () {
  'use strict';
  const { fmt, sup, round, lcm, MINUS: M, viz, C } = CM;
  const EX = (window.EX = window.EX || {});
  const svgOpen = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Barlow, sans-serif" font-size="${o.size || 18}" font-weight="${o.w || 600}" fill="${o.fill || C.ink}">${s}</text>`;

  // ---------- 1.1 place value columns ----------
  EX['1.1'] = {
    title: 'Line up the decimal points',
    intro: 'The place-value chart shows each number digit by digit. Watch how the decimal points stay in one column, and how multiplying changes the number of decimal places.',
    params: [{ k: 'a', label: 'First number', min: 0.1, max: 9.99, step: 0.01, value: 2.35 }, { k: 'b', label: 'Second number', min: 0.1, max: 9.99, step: 0.01, value: 1.2 }],
    toggles: [{ k: 'op', label: 'Operation', value: '+', options: [['+', 'Add'], ['x', 'Multiply']] }],
    draw(p) {
      const cols = ['ones', 'tenths', 'hundredths', 'thousandths', 'ten-thousandths'], W = 520, x0 = 150, cw = 72;
      const res = p.op === '+' ? round(p.a + p.b, 2) : round(p.a * p.b, 4);
      const digits = (n) => { const s = n.toFixed(4).split('.'); return [s[0], ...s[1].split('')]; };
      let s = svgOpen(W, 210, 'Place value chart');
      cols.forEach((c, i) => { s += `<rect x="${x0 + i * cw}" y="8" width="${cw}" height="190" fill="${i % 2 ? '#F6F8FA' : '#FFFFFF'}" stroke="${C.grid}"/>` + T(x0 + i * cw + cw / 2, 28, c, { size: 11, w: 500, fill: C.steel }); });
      const row = (n, y, lab, col) => { const d = digits(n); let r = T(x0 - 14, y, lab, { a: 'end', size: 15, w: 500, fill: C.steel }); d.forEach((v, i) => { if (i > 0 && +d.slice(i).join('') === 0 && i > 2) return; r += T(x0 + i * cw + cw / 2, y, v, { size: 26, fill: col || C.ink }); }); return r; };
      s += row(p.a, 70, 'first');
      s += row(p.b, 110, p.op === '+' ? '+ second' : '× second');
      s += `<line x1="${x0}" y1="126" x2="${x0 + 5 * cw}" y2="126" stroke="${C.ink}" stroke-width="2"/>`;
      s += row(res, 166, 'result', C.navy);
      s += `<line x1="${x0 + cw}" y1="40" x2="${x0 + cw}" y2="196" stroke="${C.tape}" stroke-width="4"/>` + T(x0 + cw, 206, 'decimal point', { size: 11, fill: '#7A5A00' });
      return s + '</svg>';
    },
    read(p) { const dp = (n) => (String(round(n, 2)).split('.')[1] || '').length; return p.op === '+' ? `<span class="eq">${fmt(p.a)} + ${fmt(p.b)} = ${fmt(round(p.a + p.b, 2))}</span>` : `<span class="eq">${fmt(p.a)} × ${fmt(p.b)} = ${fmt(round(p.a * p.b, 4))}</span><br>Decimal places: ${dp(p.a)} + ${dp(p.b)} = ${dp(p.a) + dp(p.b)}`; },
    steps: [
      { t: 'Set the numbers to 2.35 and 1.2 and choose Add. Notice the decimal points sit in the same column.', set: { a: 2.35, b: 1.2, op: '+' }, when: (p) => p.a === 2.35 && p.b === 1.2 && p.op === '+' },
      { t: 'What is 2.35 + 1.2?', ask: { ans: 3.55, hint: 'Add tenths to tenths: 1.2 is the same as 1.20.' } },
      { t: 'Switch to Multiply. How many decimal places will 2.35 × 1.2 have?', ask: { ans: 3, hint: 'Count decimal places in both factors: 2 + 1.' } },
      { t: 'Now type the product. The trailing zero can be dropped.', ask: { ans: 2.82, hint: '235 × 12 = 2820, then place 3 decimal places.' } },
      { t: 'Try your own pair. Predict the number of decimal places before you look.', note: 'Adding lines up decimal points; multiplying counts decimal places.' }
    ],
    takeaway: 'Adding and subtracting work column by column, so decimal points must line up. Multiplying ignores the decimal points until the end, then counts the decimal places in both factors.'
  };

  // ---------- 1.2 powers ----------
  EX['1.2'] = {
    title: 'Exponents and powers of 10',
    intro: 'Exponents are repeated multiplication. Powers of 10 just move the decimal point. Use the toggle to switch between the two views.',
    toggles: [{ k: 'mode', label: 'View', value: 'pow', options: [['pow', 'Repeated multiplication'], ['ten', 'Powers of 10']] }],
    params: [{ k: 'b', label: 'Base', min: 1, max: 10, value: 2, show: (p) => p.mode === 'pow' }, { k: 'e', label: 'Exponent', min: 0, max: 6, value: 3, show: (p) => p.mode === 'pow' }, { k: 'n', label: 'Power of 10', min: -4, max: 4, value: 0, show: (p) => p.mode === 'ten' }],
    draw(p) {
      if (p.mode === 'pow') {
        let s = svgOpen(520, 160, 'Repeated multiplication');
        const k = p.e; if (k === 0) return s + T(260, 80, `Any nonzero base to the 0 power is 1`, { size: 18 }) + '</svg>';
        for (let i = 0; i < k; i++) { const x = 30 + i * 80; s += `<rect x="${x}" y="40" width="56" height="56" rx="6" fill="#E8EEF5" stroke="${C.navy}" stroke-width="2"/>` + T(x + 28, 76, p.b, { size: 26 }); if (i < k - 1) s += T(x + 68, 76, '×', { size: 22, fill: C.steel }); }
        return s + T(260, 140, `${p.b}${sup(k)} = ${Array(k).fill(p.b).join(' × ')} = ${Math.pow(p.b, k)}`, { size: 18, fill: C.navy }) + '</svg>';
      }
      const v = round(4.72 * Math.pow(10, p.n), 6);
      let s = svgOpen(520, 150, 'Decimal point moving');
      s += T(260, 40, `4.72 × 10${sup(p.n)}`, { size: 22, fill: C.steel });
      s += T(260, 95, fmt(v, 6), { size: 40, w: 700, fill: C.navy });
      if (p.n !== 0) s += T(260, 135, `decimal point moved ${Math.abs(p.n)} place${Math.abs(p.n) > 1 ? 's' : ''} ${p.n > 0 ? 'right' : 'left'}`, { size: 15, fill: C.steel });
      return s + '</svg>';
    },
    read(p) { return p.mode === 'pow' ? `<span class="eq">${p.b}${sup(p.e)} = ${Math.pow(p.b, p.e)}</span>` : `<span class="eq">4.72 × 10${sup(p.n)} = ${fmt(round(4.72 * Math.pow(10, p.n), 6), 6)}</span>`; },
    steps: [
      { t: 'Set base 2 and exponent 5. What is 2' + sup(5) + '?', set: { mode: 'pow', b: 2, e: 5 }, ask: { ans: 32, hint: 'Count the 2s in the diagram and multiply.' } },
      { t: 'Set the exponent to 0. What happens? Type the value of 7' + sup(0) + '.', ask: { ans: 1, hint: 'Any nonzero number to the 0 power is 1.' } },
      { t: 'Switch to Powers of 10 and set the power to 3. What is 4.72 × 10' + sup(3) + '?', set: { mode: 'ten', n: 3 }, ask: { ans: 4720 } },
      { t: 'Now set the power to ' + M + '2. What is 4.72 × 10' + sup(-2) + '?', ask: { ans: 0.0472, hint: 'A negative power moves the decimal point left.' } }
    ],
    takeaway: 'An exponent counts repeated factors, and any nonzero base to the 0 power is 1. Multiplying by 10 to a power moves the decimal point right for positive powers and left for negative powers.'
  };

  // ---------- 1.3 order of operations stepper ----------
  const OO = [
    ['6 + 4 × 3' + sup(2), ['6 + 4 × 9', '6 + 36', '42'], ['exponent', 'multiply', 'add']],
    ['(8 ' + M + ' 2) × 5 + 12 ÷ 4', ['6 × 5 + 12 ÷ 4', '30 + 12 ÷ 4', '30 + 3', '33'], ['parentheses', 'multiply (left first)', 'divide', 'add']],
    ['20 ÷ 4 × 5 ' + M + ' 3', ['5 × 5 ' + M + ' 3', '25 ' + M + ' 3', '22'], ['divide (it comes first, left to right)', 'multiply', 'subtract']]
  ];
  EX['1.3'] = {
    title: 'One operation at a time',
    intro: 'Pick an expression and step through it. Each step shows which operation goes next and why.',
    toggles: [{ k: 'x', label: 'Expression', value: 0, options: OO.map((o, i) => [i, o[0]]), onChange: (p) => (p.s = 0) }],
    params: [{ k: 's', label: 'Steps taken', min: 0, max: 4, value: 0 }],
    init(p) { p.s = 0; },
    draw(p) {
      const e = OO[p.x], k = Math.min(p.s, e[1].length);
      let s = svgOpen(520, 60 + 46 * (e[1].length + 1), 'Order of operations steps');
      s += T(20, 40, e[0], { a: 'start', size: 26, w: 700 });
      for (let i = 0; i < k; i++) s += T(20, 86 + i * 46, '= ' + e[1][i], { a: 'start', size: 24, fill: i === k - 1 ? C.navy : C.ink }) + T(500, 86 + i * 46, e[2][i], { a: 'end', size: 14, w: 500, fill: C.steel });
      return s + '</svg>';
    },
    read(p) { const e = OO[p.x]; return p.s < e[1].length ? `Next: <span class="eq">${e[2][p.s]}</span>` : `<span class="eq">Done: ${e[1][e[1].length - 1]}</span>`; },
    steps: [
      { t: 'With the first expression selected, what do you do first?', set: { x: 0, s: 0 }, ask: { type: 'choice', ans: 'Exponent', choices: ['Add 6 + 4', 'Multiply 4 × 3', 'Exponent'] } },
      { t: 'Move the slider to the end. What is the final value?', ask: { ans: 42 } },
      { t: 'Choose the third expression. Division and multiplication share a step. Which goes first here?', set: { x: 2, s: 0 }, ask: { type: 'choice', ans: 'Divide 20 ÷ 4', choices: ['Multiply 4 × 5', 'Divide 20 ÷ 4', 'Subtract 5 ' + M + ' 3'] } },
      { t: 'Step through it. What is the value?', ask: { ans: 22 } }
    ],
    takeaway: 'Grouping symbols, then exponents, then multiplication and division from left to right, then addition and subtraction from left to right.'
  };

  // ---------- 5 signed numbers ----------
  EX['5'] = {
    title: 'Moving on the number line',
    intro: 'Start at the first number and move by the second. Adding moves in the direction of the sign. Subtracting moves the opposite way.',
    params: [{ k: 'a', label: 'Start at', min: -10, max: 10, value: 3 }, { k: 'b', label: 'Second number', min: -10, max: 10, value: -5 }],
    toggles: [{ k: 'op', label: 'Operation', value: '+', options: [['+', 'Add'], ['-', 'Subtract']] }],
    draw(p) { const end = p.op === '+' ? p.a + p.b : p.a - p.b; const lo = Math.min(-10, end), hi = Math.max(10, end); return viz.numberLine(lo, hi, { arrow: [p.a, end], point: end, label: 'Number line with a move' }); },
    read(p) { const end = p.op === '+' ? p.a + p.b : p.a - p.b; return `<span class="eq">${fmt(p.a)} ${p.op === '+' ? '+' : M} ${p.b < 0 ? '(' + fmt(p.b) + ')' : fmt(p.b)} = ${fmt(end)}</span>${p.op === '-' ? `<br>Same as ${fmt(p.a)} + ${-p.b < 0 ? '(' + fmt(-p.b) + ')' : fmt(-p.b)}` : ''}`; },
    steps: [
      { t: 'Start at 3 and add ' + M + '5. Which way does the arrow go?', set: { a: 3, b: -5, op: '+' }, ask: { type: 'choice', ans: 'Left', choices: ['Left', 'Right'] } },
      { t: 'Where do you land?', ask: { ans: -2 } },
      { t: 'Switch to Subtract and set the second number to ' + M + '4. What is 3 ' + M + ' (' + M + '4)?', set: { a: 3, b: -4, op: '-' }, ask: { ans: 7, hint: 'Subtracting a negative moves right, like adding.' } },
      { t: 'Use the controls to show ' + M + '4 + (' + M + '3).', when: (p) => p.a === -4 && p.b === -3 && p.op === '+', note: 'Two negatives added stay negative: ' + M + '7.' }
    ],
    takeaway: 'Adding a positive moves right and adding a negative moves left. Subtracting is adding the opposite, so subtracting a negative moves right.'
  };

  // ---------- 7.1 function machine ----------
  EX['7.1'] = {
    title: 'The expression machine',
    intro: 'An expression like 3x + 2 is a machine: put a number in for x, and it does the same steps every time.',
    params: [{ k: 'x', label: 'Input x', min: -6, max: 6, value: 2 }, { k: 'a', label: 'Multiply by', min: 1, max: 6, value: 3 }, { k: 'b', label: 'Then add', min: -6, max: 6, value: 2 }],
    draw(p) {
      const y = p.a * p.x + p.b;
      let s = svgOpen(520, 150, 'Expression machine');
      const box = (x, lab, val) => `<rect x="${x}" y="40" width="110" height="60" rx="8" fill="#E8EEF5" stroke="${C.navy}" stroke-width="2"/>` + T(x + 55, 64, lab, { size: 14, w: 500, fill: C.steel }) + T(x + 55, 90, val, { size: 22 });
      s += box(10, 'input x', fmt(p.x)) + T(140, 76, '→', { size: 24 }) + box(160, `× ${p.a}`, fmt(p.a * p.x)) + T(290, 76, '→', { size: 24 }) + box(310, `${p.b < 0 ? M + ' ' + -p.b : '+ ' + p.b}`, fmt(y));
      s += T(470, 76, '= ' + fmt(y), { size: 26, w: 700, fill: C.navy });
      return s + T(260, 135, `${p.a === 1 ? '' : p.a}x ${p.b < 0 ? M + ' ' + -p.b : '+ ' + p.b}`, { size: 18, fill: C.steel }) + '</svg>';
    },
    read(p) { return `<span class="eq">${p.a}(${fmt(p.x)}) ${p.b < 0 ? M + ' ' + -p.b : '+ ' + p.b} = ${fmt(p.a * p.x + p.b)}</span>`; },
    steps: [
      { t: 'Set the machine to 3x + 2 with x = 2. What comes out?', set: { a: 3, b: 2, x: 2 }, ask: { ans: 8 } },
      { t: 'Put in x = ' + M + '4. What comes out?', ask: { ans: -10, hint: '3 × (' + M + '4) = ' + M + '12, then add 2.' } },
      { t: 'Find the input that makes 3x + 2 come out to 17. Move the x slider until it does.', when: (p) => p.a === 3 && p.b === 2 && p.x === 5, note: 'x = 5. You just solved 3x + 2 = 17.' },
      { t: 'Which expression means "5 less than twice a number"?', ask: { type: 'choice', ans: '2n ' + M + ' 5', choices: ['5 ' + M + ' 2n', '2n ' + M + ' 5', '2(n ' + M + ' 5)'] } }
    ],
    takeaway: 'Evaluating means substituting a value and following the order of operations. Running the machine backward, finding the input for a given output, is solving an equation.'
  };

  // ---------- 7.2 balance ----------
  EX['7.2'] = {
    title: 'Keep the scale balanced',
    intro: 'The equation 3x + 5 = 20 is a balanced scale. Use the buttons. Each one does the same thing to both sides, so the scale stays level.',
    init(p) { p.a = 3; p.b = 5; p.c = 20; },
    reset(p) { p.a = 3; p.b = 5; p.c = 20; },
    actions: [
      { label: 'Subtract 5 from both sides', do: (p) => { if (p.b === 5) { p.b = 0; p.c -= 5; } } },
      { label: 'Divide both sides by 3', do: (p) => { if (p.b === 0 && p.a === 3) { p.a = 1; p.c /= 3; } } },
      { label: 'Reset', do: (p) => { p.a = 3; p.b = 5; p.c = 20; } }
    ],
    draw(p) { const left = `${p.a === 1 ? '' : p.a}x${p.b ? ' + ' + p.b : ''}`; return viz.balance(left, fmt(p.c)); },
    read(p) { return `<span class="eq">${p.a === 1 ? '' : p.a}x${p.b ? ' + ' + p.b : ''} = ${fmt(p.c)}</span>${p.a === 1 && !p.b ? '<br>x is alone. Check: 3(5) + 5 = 20.' : ''}`; },
    steps: [
      { t: 'What should you undo first: the + 5 or the × 3?', ask: { type: 'choice', ans: 'The + 5', choices: ['The + 5', 'The × 3'] } },
      { t: 'Press "Subtract 5 from both sides."', when: (p) => p.b === 0 },
      { t: 'Now press "Divide both sides by 3."', when: (p) => p.a === 1 },
      { t: 'What is x?', ask: { ans: 5 } },
      { t: 'If you divided only the left side by 3, would the scale stay level?', ask: { type: 'choice', ans: 'No', choices: ['Yes', 'No'] } }
    ],
    takeaway: 'Undo operations in reverse order, doing the same thing to both sides each time. Then check by putting your answer back into the original equation.'
  };

  // ---------- 7.3 LCD strips ----------
  EX['7.3'] = {
    title: 'Find the LCD, clear the fractions',
    intro: 'Each strip lists multiples of a denominator. The first number on both strips is the least common denominator.',
    params: [{ k: 'd1', label: 'First denominator', min: 2, max: 12, value: 4 }, { k: 'd2', label: 'Second denominator', min: 2, max: 12, value: 6 }],
    draw(p) {
      const L = lcm(p.d1, p.d2); let s = svgOpen(540, 150, 'Multiples strips');
      [p.d1, p.d2].forEach((d, r) => { s += T(10, 50 + r * 60, d, { a: 'start', size: 18, fill: C.steel }); for (let k = 1; k <= 10; k++) { const v = d * k, x = 40 + (k - 1) * 49, hit = v === L; s += `<rect x="${x}" y="${28 + r * 60}" width="44" height="36" rx="4" fill="${hit ? C.tape : '#E8EEF5'}" stroke="${hit ? C.ink : C.grid}" stroke-width="${hit ? 2 : 1}"/>` + T(x + 22, 53 + r * 60, v, { size: 16 }); } });
      return s + '</svg>';
    },
    read(p) { const L = lcm(p.d1, p.d2); return `LCD of 1/${p.d1} and 1/${p.d2}: <span class="eq">${L}</span>${L > p.d1 * 10 || L > p.d2 * 10 ? ' (beyond the strips shown)' : ''}`; },
    steps: [
      { t: 'Set the denominators to 4 and 6. What is the LCD?', set: { d1: 4, d2: 6 }, ask: { ans: 12 } },
      { t: 'To solve x/4 + 1/6 = 5/12, multiply every term by 12. What does x/4 become?', ask: { type: 'choice', ans: '3x', choices: ['3x', '12x', 'x/48'] } },
      { t: 'The equation becomes 3x + 2 = 5. What is x?', ask: { ans: 1 } },
      { t: 'Find two denominators whose LCD is just their product. Try numbers with no common factor.', when: (p) => lcm(p.d1, p.d2) === p.d1 * p.d2 && p.d1 !== p.d2 && p.d1 > 1, note: 'When denominators share no factor, the LCD is their product.' }
    ],
    takeaway: 'Multiplying every term by the LCD turns a fraction equation into an ordinary one. Decimals work the same way with 10, 100 or 1000.'
  };

  // ---------- 7.5 interval builder ----------
  EX['7.5'] = {
    title: 'Build an interval',
    intro: 'Choose a direction and endpoint style. The number line, inequality and interval notation all update together.',
    toggles: [{ k: 'dir', label: 'Shape', value: 'right', options: [['right', 'x is greater'], ['left', 'x is less'], ['between', 'x is between']] }, { k: 'ca', label: 'First endpoint', value: 'open', options: [['open', 'Open (not included)'], ['closed', 'Closed (included)']] }, { k: 'cb', label: 'Second endpoint', value: 'open', options: [['open', 'Open'], ['closed', 'Closed']] }],
    params: [{ k: 'a', label: 'First endpoint', min: -6, max: 6, value: 2 }, { k: 'b', label: 'Second endpoint', min: -6, max: 6, value: 5, show: (p) => p.dir === 'between' }],
    draw(p) {
      const ca = p.ca === 'closed', cb = p.cb === 'closed';
      if (p.dir === 'between') { const [lo, hi] = p.a <= p.b ? [p.a, p.b] : [p.b, p.a]; return viz.numberLine(-8, 8, { ray: { segments: [{ a: lo, b: hi, ca, cb }] } }); }
      return viz.numberLine(-8, 8, { ray: { from: p.a, dir: p.dir === 'right' ? 1 : -1, closed: ca } });
    },
    read(p) {
      const ca = p.ca === 'closed', cb = p.cb === 'closed';
      if (p.dir === 'between') { const [lo, hi] = p.a <= p.b ? [p.a, p.b] : [p.b, p.a]; return `<span class="eq">${fmt(lo)} ${ca ? '≤' : '<'} x ${cb ? '≤' : '<'} ${fmt(hi)}</span><br>Interval: <span class="eq">${ca ? '[' : '('}${fmt(lo)}, ${fmt(hi)}${cb ? ']' : ')'}</span>`; }
      const r = p.dir === 'right';
      return `<span class="eq">x ${r ? (ca ? '≥' : '>') : (ca ? '≤' : '<')} ${fmt(p.a)}</span><br>Interval: <span class="eq">${r ? `${ca ? '[' : '('}${fmt(p.a)}, ∞)` : `(${M}∞, ${fmt(p.a)}${ca ? ']' : ')'}`}</span>`;
    },
    steps: [
      { t: 'Build x ≥ 2: greater, closed, endpoint 2.', when: (p) => p.dir === 'right' && p.ca === 'closed' && p.a === 2, note: 'Closed dot and a bracket: [2, ∞).' },
      { t: 'Build x < ' + M + '1.', when: (p) => p.dir === 'left' && p.ca === 'open' && p.a === -1, note: 'Open dot and a parenthesis: (' + M + '∞, ' + M + '1).' },
      { t: 'Build ' + M + '3 < x ≤ 4.', when: (p) => p.dir === 'between' && Math.min(p.a, p.b) === -3 && Math.max(p.a, p.b) === 4 && ((p.a <= p.b ? p.ca : p.cb) === 'open') && ((p.a <= p.b ? p.cb : p.ca) === 'closed') },
      { t: 'Why does infinity always get a parenthesis?', ask: { type: 'choice', ans: 'Infinity is not a number you can reach or include', choices: ['It is a rule with no reason', 'Infinity is not a number you can reach or include', 'Brackets are only for negative numbers'] } }
    ],
    takeaway: 'Included endpoints get a closed dot and a bracket; excluded endpoints get an open dot and a parenthesis. Infinity is never included.'
  };

  // ---------- 7.6 inequality flip ----------
  EX['7.6'] = {
    title: 'Why the sign flips',
    intro: 'Start with a true statement, 2 < 6. Multiply both sides by a number and see whether the same sign is still true.',
    params: [{ k: 'k', label: 'Multiply both sides by', min: -5, max: 5, value: 3 }],
    draw(p) { const a = 2 * p.k, b = 6 * p.k, lo = Math.min(-30, a, b), hi = Math.max(30, a, b); let s = viz.numberLine(-30, 30, { label: 'Number line' }); const x = (v) => 28 + ((v + 30) / 60) * (560 - 56); s = s.replace('</svg>', `<circle cx="${x(a)}" cy="50" r="8" fill="${C.navy}"/><text x="${x(a)}" y="26" text-anchor="middle" font-family="Barlow" font-weight="700" font-size="14">2k = ${fmt(a)}</text><circle cx="${x(b)}" cy="50" r="8" fill="#B35C00"/><text x="${x(b)}" y="86" text-anchor="middle" font-family="Barlow" font-weight="700" font-size="14">6k = ${fmt(b)}</text></svg>`); return s; },
    read(p) { const a = 2 * p.k, b = 6 * p.k; const rel = a < b ? '<' : a > b ? '>' : '='; return `2 < 6, multiplied by ${fmt(p.k)}: <span class="eq">${fmt(a)} ${rel} ${fmt(b)}</span>${p.k < 0 ? '<br>The order reversed, so the sign must flip.' : ''}`; },
    steps: [
      { t: 'Multiply by 3. Is 6 < 18 still true?', set: { k: 3 }, ask: { type: 'choice', ans: 'Yes', choices: ['Yes', 'No'] } },
      { t: 'Multiply by ' + M + '2. Which sign makes the result true: ' + M + '4 ? ' + M + '12', set: { k: -2 }, ask: { type: 'choice', ans: '>', choices: ['<', '>'] } },
      { t: 'Solve ' + M + '3x > 15. Dividing by ' + M + '3 gives x ? ' + M + '5. Which sign?', ask: { type: 'choice', ans: '<', choices: ['<', '>'] } },
      { t: 'Does subtracting 10 from both sides of 2 < 6 flip the sign?', ask: { type: 'choice', ans: 'No', choices: ['Yes', 'No'] } }
    ],
    takeaway: 'Multiplying or dividing by a negative reverses the order of numbers on the number line, so the inequality sign must flip. Adding or subtracting never flips it.'
  };
})();
