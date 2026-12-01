/* Explore activities: Chapters 4 and 6 */
(function () {
  'use strict';
  const { fmt, fmtFixed, round, MINUS: M, viz, C } = CM;
  const EX = (window.EX = window.EX || {});
  const svgOpen = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Barlow, sans-serif" font-size="${o.size || 18}" font-weight="${o.w || 600}" fill="${o.fill || C.ink}">${s}</text>`;

  // ---------- 4.1 unit ratio bars ----------
  const U41 = { 'ft-in': ['ft', 'in', 12], 'yd-ft': ['yd', 'ft', 3], 'gal-qt': ['gal', 'qt', 4], 'lb-oz': ['lb', 'oz', 16] };
  EX['4.1'] = {
    title: 'Big units, small units',
    intro: 'Each long bar is one big unit, split into small units. Converting multiplies or divides by how many small units fit in one big unit.',
    toggles: [{ k: 'u', label: 'Units', value: 'ft-in', options: Object.keys(U41).map((k) => [k, `${U41[k][0]} and ${U41[k][1]}`]) }],
    params: [{ k: 'n', label: 'Big units', min: 1, max: 6, step: 0.5, value: 3 }],
    draw(p) {
      const [big, small, f] = U41[p.u]; let s = svgOpen(540, 150, 'Unit bars');
      const w = 480 / 6;
      for (let i = 0; i < Math.ceil(p.n); i++) { const frac = Math.min(1, p.n - i), x = 30 + i * w; s += `<rect x="${x}" y="30" width="${w * frac}" height="34" fill="${C.navy}" stroke="#FFFFFF"/>`; for (let j = 0; j < f * frac; j++) s += `<rect x="${x + j * w / f}" y="72" width="${w / f}" height="24" fill="${C.tape}" stroke="${C.ink}" stroke-width=".6"/>`; }
      s += T(30, 22, `1 ${big} = ${f} ${small}`, { a: 'start', size: 14, fill: C.steel });
      return s + T(270, 130, `${fmt(p.n)} ${big} = ${fmt(p.n * f)} ${small}`, { size: 20, fill: C.navy }) + '</svg>';
    },
    read(p) { const [big, small, f] = U41[p.u]; return `<span class="eq">${fmt(p.n)} ${big} × (${f} ${small} / 1 ${big}) = ${fmt(p.n * f)} ${small}</span>`; },
    steps: [
      { t: 'Choose feet and inches. Set 3 ft. How many inches?', set: { u: 'ft-in', n: 3 }, ask: { ans: 36 } },
      { t: 'Converting to a smaller unit makes the number...', ask: { type: 'choice', ans: 'Bigger', choices: ['Bigger', 'Smaller', 'Stay the same'] } },
      { t: 'Choose pounds and ounces. Show 40 oz.', when: (p) => p.u === 'lb-oz' && p.n === 2.5, note: '40 oz ÷ 16 = 2.5 lb.' },
      { t: 'A square foot is 12 in by 12 in. How many square inches is it?', ask: { ans: 144 } }
    ],
    takeaway: 'Multiply by a unit ratio like 12 in/1 ft so the old unit cancels. For area, the factor is squared: 1 sq ft = 144 sq in.'
  };

  // ---------- 4.2 metric ladder ----------
  const PRE = ['kilo (k)', 'hecto (h)', 'deka (da)', 'base unit', 'deci (d)', 'centi (c)', 'milli (m)'];
  EX['4.2'] = {
    title: 'The metric ladder',
    intro: 'Start on one rung and move to another. Each rung down moves the decimal point one place right; each rung up moves it left.',
    params: [{ k: 'from', label: 'Start rung', min: 0, max: 6, value: 0, fmt: (v) => PRE[v].split(' ')[0] }, { k: 'to', label: 'End rung', min: 0, max: 6, value: 3, fmt: (v) => PRE[v].split(' ')[0] }],
    draw(p) {
      let s = svgOpen(520, 300, 'Metric prefix ladder');
      PRE.forEach((pr, i) => { const y = 24 + i * 38, on = i === p.from || i === p.to; s += `<rect x="${60 + i * 20}" y="${y}" width="200" height="30" rx="4" fill="${i === p.to ? C.tape : i === p.from ? C.navy : '#E8EEF5'}" stroke="${C.navy}"/>` + T(160 + i * 20, y + 21, pr, { size: 15, fill: i === p.from && i !== p.to ? '#FFFFFF' : C.ink, w: on ? 700 : 500 }); });
      const v = round(3.25 * Math.pow(10, p.to - p.from), 6);
      s += T(420, 120, '3.25 ' + (['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'][p.from]), { size: 20 }) + T(420, 150, '=', { size: 20, fill: C.steel }) + T(420, 185, fmt(v, 6) + ' ' + ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'][p.to], { size: 22, w: 700, fill: C.navy });
      return s + '</svg>';
    },
    read(p) { const d = p.to - p.from; return d === 0 ? 'Same unit, no change.' : `${Math.abs(d)} rung${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'down' : 'up'}: move the decimal <span class="eq">${Math.abs(d)} place${Math.abs(d) > 1 ? 's' : ''} ${d > 0 ? 'right' : 'left'}</span>`; },
    steps: [
      { t: 'Start at kilo and end at the base unit. 3.25 km is how many meters?', set: { from: 0, to: 3 }, ask: { ans: 3250 } },
      { t: 'Move the end rung to centi. How many places does the decimal move from km to cm?', set: { from: 0, to: 5 }, ask: { ans: 5 } },
      { t: 'Set it up to convert milligrams up to grams.', when: (p) => p.from === 6 && p.to === 3, note: 'Three rungs up: move the decimal three places left.' },
      { t: 'What is 450 mg in grams?', ask: { ans: 0.45 } }
    ],
    takeaway: 'Metric units differ by powers of 10, so converting means counting rungs on the prefix ladder and moving the decimal point that many places.'
  };

  // ---------- 4.4 dual ruler and thermometer ----------
  EX['4.4'] = {
    title: 'Two scales, one measurement',
    intro: 'The same length or temperature, read on two different scales.',
    toggles: [{ k: 'm', label: 'View', value: 'len', options: [['len', 'Inches and centimeters'], ['temp', 'Fahrenheit and Celsius']] }],
    params: [{ k: 'in', label: 'Length (in)', min: 0, max: 12, step: 0.5, value: 4, show: (p) => p.m === 'len' }, { k: 'c', label: 'Temperature (°C)', min: -20, max: 40, value: 20, show: (p) => p.m === 'temp' }],
    draw(p) {
      let s = svgOpen(540, 170, p.m === 'len' ? 'Dual ruler' : 'Dual thermometer');
      if (p.m === 'len') {
        const px = 40; s += `<rect x="20" y="30" width="${12 * px + 10}" height="110" fill="#FFF7D6" stroke="${C.ink}"/>`;
        for (let i = 0; i <= 12; i++) s += `<line x1="${25 + i * px}" y1="30" x2="${25 + i * px}" y2="52" stroke="${C.ink}" stroke-width="2"/>` + T(25 + i * px, 68, i, { size: 12 });
        for (let c = 0; c <= 30; c++) { const x = 25 + c / 2.54 * px; s += `<line x1="${x}" y1="140" x2="${x}" y2="${c % 5 ? 128 : 118}" stroke="${C.ink}"/>`; if (c % 5 === 0) s += T(x, 112, c, { size: 11, fill: C.steel }); }
        s += `<line x1="${25 + p.in * px}" y1="24" x2="${25 + p.in * px}" y2="146" stroke="${C.red}" stroke-width="3"/>`;
        return s + T(530, 60, 'in', { a: 'end', size: 12 }) + T(530, 136, 'cm', { a: 'end', size: 12 }) + '</svg>';
      }
      const y = (c) => 150 - (c + 20) * 2.1; s += `<rect x="240" y="18" width="28" height="134" rx="14" fill="#FFFFFF" stroke="${C.ink}"/><rect x="246" y="${y(p.c)}" width="16" height="${150 - y(p.c)}" fill="${C.red}"/>`;
      for (let c = -20; c <= 40; c += 10) s += T(230, y(c) + 4, c + '°C', { a: 'end', size: 12 }) + T(278, y(c) + 4, fmt(round(1.8 * c + 32, 1)) + '°F', { a: 'start', size: 12 });
      return s + '</svg>';
    },
    read(p) { return p.m === 'len' ? `<span class="eq">${fmt(p.in)} in × 2.54 = ${fmt(round(p.in * 2.54, 2))} cm</span>` : `<span class="eq">F = 1.8(${fmt(p.c)}) + 32 = ${fmt(round(1.8 * p.c + 32, 1))}°F</span>`; },
    steps: [
      { t: 'Set the length to 10 in. How many centimeters?', set: { m: 'len', in: 10 }, ask: { ans: 25.4 } },
      { t: 'Find the length that is closest to 30 cm.', when: (p) => p.m === 'len' && p.in === 12, note: '12 in is 30.48 cm.' },
      { t: 'Switch to temperature. Set 20°C. What is it in Fahrenheit?', set: { m: 'temp', c: 20 }, ask: { ans: 68 } },
      { t: 'Find the temperature where both scales read the same number. (Hint: it is negative and off the bottom of the slider. Type it.)', ask: { ans: -40 } }
    ],
    takeaway: 'Length, weight and volume convert by multiplying or dividing by a factor such as 2.54 cm per inch. Temperature uses a formula because the two scales start at different zeros.'
  };

  // ---------- 4.5 precision zoom ----------
  const TRUE = 4.2371;
  EX['4.5'] = {
    title: 'How precise is your ruler?',
    intro: 'A part is really 4.2371 cm long. Change the ruler’s smallest unit and see what measurement you can actually record.',
    toggles: [{ k: 'u', label: 'Smallest marking on the ruler', value: 0.1, options: [[1, '1 cm'], [0.1, '0.1 cm (mm)'], [0.01, '0.01 cm']] }],
    meas(p) { return round(Math.round(TRUE / p.u) * p.u, 2); },
    draw(p) {
      const lo = 3.9, hi = 4.6, W = 520, x = (v) => 20 + (v - lo) / (hi - lo) * (W - 40);
      let s = svgOpen(W, 150, 'Ruler and part');
      s += `<rect x="${x(lo)}" y="34" width="${x(TRUE) - x(lo)}" height="26" fill="${C.navy}" opacity=".85"/>`;
      s += `<rect x="${x(lo)}" y="70" width="${W - 40}" height="50" fill="#FFF7D6" stroke="${C.ink}"/>`;
      const step = p.u; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) { const big = Math.abs(v - Math.round(v)) < 1e-9; const mid = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6; s += `<line x1="${x(v)}" y1="70" x2="${x(v)}" y2="${70 + (big ? 30 : mid ? 20 : 10)}" stroke="${C.ink}" stroke-width="${big ? 2 : 1}"/>`; if (big || (step <= 0.1 && mid && step === 0.1)) s += T(x(v), 114, fmt(round(v, 2)), { size: 11 }); }
      const m = EX['4.5'].meas(p); s += `<line x1="${x(m)}" y1="28" x2="${x(m)}" y2="124" stroke="${C.red}" stroke-width="2"/>` + T(x(m), 22, 'read: ' + fmtFixed(m, Math.max(0, -Math.log10(p.u))) + ' cm', { size: 13, fill: C.red });
      return s + '</svg>';
    },
    read(p) { const m = EX['4.5'].meas(p), d = Math.max(0, Math.round(-Math.log10(p.u))), g = p.u / 2; return `Recorded: <span class="eq">${fmtFixed(m, d)} cm</span><br>Precision: ${fmt(p.u)} cm. Greatest possible error: <span class="eq">${fmt(g)} cm</span><br>True length is between ${fmtFixed(m - g, d + 1)} and ${fmtFixed(m + g, d + 1)} cm.`; },
    steps: [
      { t: 'With a 1 cm ruler, what length do you record?', set: { u: 1 }, ask: { ans: 4 } },
      { t: 'Switch to the 0.1 cm ruler. What is the greatest possible error?', set: { u: 0.1 }, ask: { ans: 0.05, hint: 'Half of the smallest marking.' } },
      { t: 'Switch to the 0.01 cm ruler. What do you record now?', set: { u: 0.01 }, ask: { ans: 4.24 } },
      { t: 'How many significant digits does 4.24 have?', ask: { ans: 3 } },
      { t: 'Which ruler gives the most precise measurement?', ask: { type: 'choice', ans: '0.01 cm', choices: ['1 cm', '0.1 cm', '0.01 cm'] } }
    ],
    takeaway: 'Precision is set by the smallest marking you can read. The greatest possible error is half that unit, so every measurement is really a range.'
  };

  // ---------- 6.1 bar and circle graph ----------
  const CATS = ['Weld', 'HVAC', 'Elec', 'Auto'];
  EX['6.1'] = {
    title: 'One data set, two graphs',
    intro: 'Change the counts. The bar graph shows the amounts; the circle graph shows each count as a percent of the total.',
    params: CATS.map((c, i) => ({ k: 'v' + i, label: c + ' students', min: 0, max: 40, value: [20, 10, 6, 4][i] })),
    draw(p) {
      const v = CATS.map((_, i) => p['v' + i]), tot = v.reduce((a, b) => a + b, 0) || 1;
      let s = viz.barChart(CATS, v.map((x) => Math.max(x, 0.0001)), { step: 10, label: 'Bar graph', title: 'Students by program' });
      s = s.replace('viewBox="0 0 520 240"', 'viewBox="0 0 820 240"').replace('</svg>', '');
      let a0 = -Math.PI / 2; const cx = 680, cy = 115, r = 95, cols = [C.navy, '#B35C00', C.green, '#6B4C9A'];
      v.forEach((x, i) => { const a1 = a0 + x / tot * 2 * Math.PI; if (x > 0) { if (x === tot) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cols[i]}"/>`; else s += `<path d="M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z" fill="${cols[i]}" stroke="#FFFFFF" stroke-width="2"/>`; const am = (a0 + a1) / 2; if (x / tot > 0.06) s += T(cx + r * 0.62 * Math.cos(am), cy + r * 0.62 * Math.sin(am) + 5, Math.round(x / tot * 100) + '%', { size: 13, fill: '#FFFFFF' }); } a0 = a1; });
      return s + '</svg>';
    },
    read(p) { const v = CATS.map((_, i) => p['v' + i]), tot = v.reduce((a, b) => a + b, 0); return `Total: <span class="eq">${tot}</span><br>${CATS.map((c, i) => `${c}: ${v[i]} (${tot ? fmtFixed(v[i] / tot * 100, 1) : 0}%)`).join(' &nbsp; ')}`; },
    steps: [
      { t: 'With the starting data, what percent of students are in Weld?', ask: { ans: 50 } },
      { t: 'Make HVAC exactly one quarter of the total.', when: (p) => { const t = p.v0 + p.v1 + p.v2 + p.v3; return t > 0 && p.v1 * 4 === t; }, note: 'Its slice is 25%, a quarter of the circle.' },
      { t: 'Which graph makes it easier to compare exact counts?', ask: { type: 'choice', ans: 'The bar graph', choices: ['The bar graph', 'The circle graph'] } }
    ],
    takeaway: 'Bar graphs compare amounts; circle graphs show parts of a whole, with every slice a percent of the total. Always read the scale and labels first.'
  };

  // ---------- 6.2 dot plot center ----------
  const vals = (p) => [p.d0, p.d1, p.d2, p.d3, p.d4];
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[2]; };
  const dotplot = (p, extra) => {
    const a = vals(p), W = 540, x = (v) => 30 + v * 24, counts = {};
    let s = svgOpen(W, 170, 'Dot plot');
    s += `<line x1="20" y1="120" x2="${W - 20}" y2="120" stroke="${C.ink}" stroke-width="2"/>`;
    for (let v = 0; v <= 20; v++) s += `<line x1="${x(v)}" y1="116" x2="${x(v)}" y2="124" stroke="${C.ink}"/>` + (v % 2 === 0 ? T(x(v), 142, v, { size: 12 }) : '');
    a.forEach((v) => { counts[v] = (counts[v] || 0) + 1; s += `<circle cx="${x(v)}" cy="${120 - counts[v] * 18}" r="8" fill="${C.navy}"/>`; });
    return s + (extra ? extra(x, a) : '') + '</svg>';
  };
  const dataParams = [4, 6, 7, 9, 14].map((v, i) => ({ k: 'd' + i, label: 'Value ' + (i + 1), min: 0, max: 20, value: v }));
  EX['6.2'] = {
    title: 'Where is the center?',
    intro: 'Five data values sit on the dot plot. The triangle marks the mean and the orange line marks the median. Drag a value far away and watch which one moves.',
    params: dataParams,
    draw(p) { return dotplot(p, (x, a) => { const m = a.reduce((s, v) => s + v, 0) / 5, md = med(a); return `<path d="M${x(m)} 126 l-9 16 h18 z" fill="${C.tape}" stroke="${C.ink}"/><line x1="${x(md)}" y1="10" x2="${x(md)}" y2="118" stroke="#B35C00" stroke-width="3" stroke-dasharray="6 4"/>` + T(x(md), 24, 'median', { size: 12, fill: '#B35C00' }) + T(x(m), 166, 'mean', { size: 12, fill: '#7A5A00' }); }); },
    read(p) { const a = vals(p), m = a.reduce((s, v) => s + v, 0) / 5; return `Sorted: ${a.slice().sort((x, y) => x - y).join(', ')}<br>Mean = <span class="eq">${fmt(round(m, 2))}</span> &nbsp; Median = <span class="eq">${med(a)}</span>`; },
    steps: [
      { t: 'With the starting data, what is the mean?', ask: { ans: (p) => vals(p).reduce((s, v) => s + v, 0) / 5, tol: 0.01 } },
      { t: 'Drag Value 5 all the way to 20. Which measure moved?', when: (p) => p.d4 === 20 },
      { t: 'Which measure is pulled by an outlier?', ask: { type: 'choice', ans: 'The mean', choices: ['The mean', 'The median', 'Neither'] } },
      { t: 'Make two values equal so the data has a mode.', when: (p) => new Set(vals(p)).size < 5, note: 'The mode is the value that appears most often.' }
    ],
    takeaway: 'The mean balances the data and is pulled toward outliers. The median is the middle value and resists outliers. The mode is the most frequent value.'
  };

  // ---------- 6.3 spread ----------
  EX['6.3'] = {
    title: 'How spread out is it?',
    intro: 'Orange bars show each value’s distance from the mean. The standard deviation summarizes those distances.',
    params: dataParams.map((d) => ({ ...d })),
    draw(p) { return dotplot(p, (x, a) => { const m = a.reduce((s, v) => s + v, 0) / 5; let s = `<line x1="${x(m)}" y1="6" x2="${x(m)}" y2="122" stroke="${C.tape}" stroke-width="3"/>` + T(x(m), 160, 'mean', { size: 12, fill: '#7A5A00' }); a.forEach((v, i) => { s += `<line x1="${x(m)}" y1="${12 + i * 8}" x2="${x(v)}" y2="${12 + i * 8}" stroke="#B35C00" stroke-width="4" opacity=".7"/>`; }); return s; }); },
    read(p) { const a = vals(p), m = a.reduce((s, v) => s + v, 0) / 5, ss = a.reduce((s, v) => s + (v - m) ** 2, 0), sd = Math.sqrt(ss / 4); return `Range = ${Math.max(...a)} ${M} ${Math.min(...a)} = <span class="eq">${Math.max(...a) - Math.min(...a)}</span><br>Sample standard deviation = √(${fmt(round(ss, 2))} ÷ 4) = <span class="eq">${fmtFixed(sd, 2)}</span>`; },
    steps: [
      { t: 'What is the range of the starting data?', ask: { ans: (p) => Math.max(...vals(p)) - Math.min(...vals(p)) } },
      { t: 'Make the standard deviation 0.', when: (p) => new Set(vals(p)).size === 1, note: 'All values equal: no spread at all.' },
      { t: 'Now spread the data so the standard deviation is greater than 7.', when: (p) => { const a = vals(p), m = a.reduce((s, v) => s + v, 0) / 5; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / 4) > 7; } },
      { t: 'In a normal distribution, about what percent of data falls within 1 standard deviation of the mean?', ask: { type: 'choice', ans: '68%', choices: ['50%', '68%', '95%'] } }
    ],
    takeaway: 'Range uses only the two extremes. Standard deviation uses every value’s distance from the mean, so it is a fuller measure of spread. In a normal distribution, 68%, 95% and 99.7% of data fall within 1, 2 and 3 standard deviations.'
  };
})();
