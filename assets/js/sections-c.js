/* Sections: Chapter 4, Chapter 6, and College Mathematics+ fundamentals */
(function () {
  'use strict';
  const { add, mc, ri, pick, nz, fmt, fmtFixed, sup, frac, signed, gcd, lcm, round, MINUS: M, viz } = CM;
  const TM = 'https://openoregon.pressbooks.pub/techmath2e/';
  const OS = (book, page) => `https://openstax.org/books/${book}/pages/${page}`;

  // ---------------- 4.1 ----------------
  const US = [['ft', 'in', 12], ['yd', 'ft', 3], ['yd', 'in', 36], ['mi', 'ft', 5280], ['lb', 'oz', 16], ['ton', 'lb', 2000], ['gal', 'qt', 4], ['qt', 'pt', 2], ['gal', 'pt', 8], ['hr', 'min', 60]];
  add({
    id: '4.1', ch: 4, chapter: 'Measurement', title: 'The U.S. customary system of measurement',
    game: 'Unit Converter', blurb: 'Feet, inches, pounds and gallons on the clock.',
    learn: {
      big: 'Convert units by multiplying by a unit ratio: a fraction equal to 1, like 12 in/1 ft. Set it up so the unit you are leaving cancels. Going to a smaller unit gives a bigger number; going to a larger unit gives a smaller number.',
      steps: ['Write the measurement with its unit.', 'Multiply by a unit ratio with the old unit on the bottom and the new unit on top.', 'Cancel the units and calculate.', 'Check: smaller unit means bigger number.'],
      example: { prompt: '7.5 ft to inches', lines: ['7.5 ft × (12 in / 1 ft)', 'ft cancels: 7.5 × 12 = 90 in'] },
      mistakes: ['Dividing when you should multiply. Check the direction with common sense.', 'Treating square units like regular ones: 1 sq ft = 144 sq in, not 12.'],
      terms: [['Unit ratio', 'A fraction equal to 1 that compares two units, like 3 ft/1 yd.'], ['Dimensional analysis', 'Converting by multiplying by unit ratios so units cancel.']],
      read: [{ t: 'Technical Mathematics 2e, Module 13: US Measurement System', u: TM }, { t: 'OpenStax Prealgebra 2e, 7.5 Systems of Measurement', u: OS('prealgebra-2e', '7-5-systems-of-measurement') }],
      keywords: 'US customary units convert feet inches yards miles pounds ounces gallons quarts unit ratio dimensional analysis'
    },
    gen(level) {
      if (level === 1) { const [big, small, f] = pick(US), n = ri(2, 12), down = Math.random() < 0.5; return down ? { prompt: `${n} ${big} = ___ ${small}`, type: 'num', answer: n * f, unit: small, hint: `1 ${big} = ${f} ${small}. Multiply.`, why: `${n} × ${f} = ${n * f} ${small}` } : { prompt: `${n * f} ${small} = ___ ${big}`, type: 'num', answer: n, unit: big, hint: `1 ${big} = ${f} ${small}. Divide.`, why: `${n * f} ÷ ${f} = ${n} ${big}` }; }
      if (level === 2) { const ft = ri(3, 9), inch = ri(1, 11); return Math.random() < 0.5 ? { prompt: `${ft} ft ${inch} in = ___ in`, type: 'num', answer: ft * 12 + inch, unit: 'in', hint: 'Convert the feet to inches, then add the extra inches.', why: `${ft} × 12 + ${inch} = ${ft * 12 + inch} in` } : { prompt: `${ft * 12 + inch} in = ___ ft (as a decimal, nearest hundredth)`, type: 'num', answer: round((ft * 12 + inch) / 12, 2), tol: 0.01, unit: 'ft', hint: 'Divide by 12.', why: `${ft * 12 + inch} ÷ 12 ≈ ${fmtFixed((ft * 12 + inch) / 12, 2)} ft` }; }
      const n = ri(2, 15), yd = Math.random() < 0.5;
      return yd ? { prompt: `${n} sq yd = ___ sq ft`, type: 'num', answer: n * 9, unit: 'sq ft', hint: '1 sq yd = 3 ft × 3 ft = 9 sq ft.', why: `${n} × 9 = ${n * 9} sq ft` } : { prompt: `${n} sq ft = ___ sq in`, type: 'num', answer: n * 144, unit: 'sq in', hint: '1 sq ft = 12 in × 12 in = 144 sq in.', why: `${n} × 144 = ${n * 144} sq in` };
    }
  });

  // ---------------- 4.2 ----------------
  const PRE = [['k', 1000], ['h', 100], ['da', 10], ['', 1], ['d', 0.1], ['c', 0.01], ['m', 0.001]];
  add({
    id: '4.2', ch: 4, chapter: 'Measurement', title: 'Introduction to the metric system',
    game: 'Metric Ladder', blurb: 'Climb the prefix ladder and move the decimal point.',
    learn: {
      big: 'Metric units are built on powers of 10, so converting is just moving the decimal point. The prefixes, from largest to smallest: kilo (k, 1000), hecto (h, 100), deka (da, 10), base unit (meter, gram, liter), deci (d, 0.1), centi (c, 0.01), milli (m, 0.001). Each step down the ladder moves the decimal one place right.',
      steps: ['Find the starting prefix and the ending prefix on the ladder.', 'Count the steps between them.', 'Going down to a smaller unit: move the decimal right that many places. Going up: move it left.'],
      example: { prompt: '3.25 km to m', lines: ['km to m is 3 steps down the ladder.', 'Move the decimal 3 places right: 3250 m'] },
      mistakes: ['Moving the decimal the wrong way.', 'Forgetting deka and deci when counting steps.'],
      terms: [['Kilo-', '1000 of the base unit.'], ['Centi-', '1/100 of the base unit.'], ['Milli-', '1/1000 of the base unit.']],
      read: [{ t: 'Technical Mathematics 2e, Module 14: Metric System', u: TM }, { t: 'OpenStax Contemporary Mathematics, 9.1 The Metric System', u: OS('contemporary-mathematics', '9-1-the-metric-system') }],
      keywords: 'metric system prefix kilo hecto deka deci centi milli meter gram liter convert decimal ladder'
    },
    gen(level) {
      const base = pick(['m', 'g', 'L']);
      const pairs = level === 1 ? [[3, 5], [3, 6], [5, 6], [0, 3]] : level === 2 ? [[0, 6], [0, 5], [3, 4], [4, 6], [1, 3]] : [[1, 4], [2, 5], [0, 4], [6, 1], [4, 0]];
      let [i, j] = pick(pairs); if (Math.random() < 0.5) [i, j] = [j, i];
      const n = pick([ri(1, 99) / 10, ri(1, 999) / 100, ri(1, 50)]);
      const ans = round(n * PRE[i][1] / PRE[j][1], 8);
      const steps = Math.abs(i - j), down = j > i;
      return { prompt: `${fmt(n)} ${PRE[i][0]}${base} = ___ ${PRE[j][0]}${base}`, type: 'num', answer: ans, unit: PRE[j][0] + base, hint: `That is ${steps} step${steps > 1 ? 's' : ''} ${down ? 'down' : 'up'} the ladder. Move the decimal ${steps} place${steps > 1 ? 's' : ''} ${down ? 'right' : 'left'}.`, why: `Move the decimal ${steps} places ${down ? 'right' : 'left'}: ${fmt(ans, 8)} ${PRE[j][0]}${base}` };
    }
  });

  // ---------------- 4.4 ----------------
  const MU = [['in', 'cm', 2.54], ['ft', 'm', 0.305], ['mi', 'km', 1.61], ['kg', 'lb', 2.2], ['L', 'qt', 1.06], ['gal', 'L', 3.79], ['oz', 'g', 28.35]];
  add({
    id: '4.4', ch: 4, chapter: 'Measurement', title: 'Metric and U.S. customary comparisons',
    game: 'Border Crossing', blurb: 'Convert between metric and U.S. units with real factors.',
    learn: {
      big: 'Converting between systems uses the same unit-ratio method with a conversion factor, such as 1 in = 2.54 cm or 1 kg ≈ 2.2 lb. Most factors are approximate, so round sensibly. Temperature is different: it uses formulas, F = 1.8C + 32 and C = (F ' + M + ' 32)/1.8.',
      steps: ['Find the conversion factor that links the two units.', 'Write it as a unit ratio with the old unit on the bottom.', 'Multiply and cancel units.', 'Round to a reasonable number of places.'],
      example: { prompt: '15 in to cm', lines: ['15 in × (2.54 cm / 1 in)', '15 × 2.54 = 38.1 cm'] },
      mistakes: ['Multiplying when the factor should be divided. Check: centimeters are smaller than inches, so the number should grow.', 'Using the length factor for area or volume.'],
      terms: [['Conversion factor', 'The number that relates two units, like 2.54 cm per inch.']],
      read: [{ t: 'Technical Mathematics 2e, Module 15: US-Metric Conversions', u: TM }, { t: 'OpenStax Elementary Algebra 2e, 1.10 Systems of Measurement', u: OS('elementary-algebra-2e', '1-10-systems-of-measurement') }],
      keywords: 'metric US customary convert comparison inches centimeters miles kilometers kilograms pounds liters quarts temperature Fahrenheit Celsius conversion factor'
    },
    gen(level) {
      if (level === 3 && Math.random() < 0.6) { const toF = Math.random() < 0.5; if (toF) { const c = ri(-10, 40); const f = round(1.8 * c + 32, 1); return { prompt: `${fmt(c)}°C = ___ °F (F = 1.8C + 32)`, type: 'num', answer: f, tol: 0.05, unit: '°F', hint: 'Multiply by 1.8, then add 32.', why: `1.8(${fmt(c)}) + 32 = ${fmt(f)}°F` }; } const f = ri(0, 100); const c = round((f - 32) / 1.8, 1); return { prompt: `${f}°F = ___ °C, to the nearest tenth (C = (F ${M} 32) ÷ 1.8)`, type: 'num', answer: c, tol: 0.15, unit: '°C', hint: 'Subtract 32 first, then divide by 1.8.', why: `(${f} ${M} 32) ÷ 1.8 ≈ ${fmtFixed(c, 1)}°C` }; }
      const [a, b, f] = pick(MU), n = level === 1 ? ri(2, 20) : ri(11, 250) / 10, fwd = level === 1 || Math.random() < 0.5;
      const ans = round(fwd ? n * f : n / f, 2);
      return fwd ? { prompt: `${fmt(n)} ${a} = ___ ${b}, to the nearest hundredth (1 ${a} ≈ ${f} ${b})`, type: 'num', answer: ans, tol: 0.011, unit: b, hint: `Multiply by ${f}.`, why: `${fmt(n)} × ${f} ≈ ${fmtFixed(ans, 2)} ${b}` } : { prompt: `${fmt(n)} ${b} = ___ ${a}, to the nearest hundredth (1 ${a} ≈ ${f} ${b})`, type: 'num', answer: ans, tol: 0.011, unit: a, hint: `Divide by ${f}.`, why: `${fmt(n)} ÷ ${f} ≈ ${fmtFixed(ans, 2)} ${a}` };
    }
  });

  // ---------------- 4.5 ----------------
  const sigCount = (s) => { const t = s.replace('-', ''); if (t.includes('.')) { return t.replace('.', '').replace(/^0+/, '').length; } return t.replace(/^0+/, '').replace(/0+$/, '').length; };
  add({
    id: '4.5', ch: 4, chapter: 'Measurement', title: 'Accuracy, precision, and error',
    game: 'Precision Lab', blurb: 'Read measurements like an inspector.',
    learn: {
      big: 'Every measurement is approximate. Precision is the smallest unit used, the place of the last digit: 4.25 in is precise to 0.01 in. Accuracy is the number of significant digits. The greatest possible error (GPE) is half the precision: for 4.25 in, GPE = 0.005 in, so the true length is between 4.245 and 4.255 in.',
      steps: ['Precision: find the place value of the last digit written.', 'GPE: take half of that precision.', 'Significant digits: count nonzero digits, zeros between them, and trailing zeros after a decimal point. Leading zeros never count. Trailing zeros in a whole number without a decimal point do not count unless marked.'],
      example: { prompt: '0.0450 cm', lines: ['Precision: last digit is in the ten-thousandths place, 0.0001 cm.', 'GPE: 0.0001 ÷ 2 = 0.00005 cm.', 'Significant digits: 4, 5 and the trailing 0 count. Leading zeros do not. 3 significant digits.'] },
      mistakes: ['Thinking the GPE equals the precision. It is half.', 'Counting leading zeros as significant.'],
      terms: [['Precision', 'The smallest unit of a measurement: the place of its last digit.'], ['Accuracy', 'The number of significant digits.'], ['Greatest possible error', 'Half the precision.'], ['Significant digits', 'Digits that carry real measurement information.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 5, 6 and 12: Accuracy, Precision and Error', u: TM }],
      keywords: 'accuracy precision greatest possible error GPE significant digits figures measurement tolerance relative error approximate'
    },
    gen(level) {
      const vals = ['3.45', '12.8', '0.062', '7.005', '150.2', '0.30', '2.175', '48', '6.0', '0.0045', '305', '1.250', '20.04'];
      const v = pick(vals); const dec = v.includes('.') ? v.split('.')[1].length : 0; const prec = Math.pow(10, -dec);
      const unit = pick(['in', 'cm', 'mm', 'ft']);
      if (level === 1) { const right = fmt(prec, 6); return { prompt: `What is the precision of ${v} ${unit}?`, ...mc(`${right} ${unit}`, [`${fmt(prec * 10, 6)} ${unit}`, `${fmt(prec / 10, 6)} ${unit}`, `${fmt(prec / 2, 6)} ${unit}`]), hint: 'Precision is the place value of the last digit.', why: `The last digit of ${v} is in the ${fmt(prec, 6)} place.` }; }
      if (level === 2) { const g = round(prec / 2, 8); return { prompt: `What is the greatest possible error of ${v} ${unit}?`, type: 'num', answer: g, unit, hint: 'GPE is half the precision.', why: `Precision ${fmt(prec, 6)}; half of it is ${fmt(g, 8)} ${unit}` }; }
      const n = sigCount(v);
      return { prompt: `How many significant digits are in ${v}?`, type: 'num', answer: n, hint: 'Leading zeros never count. Trailing zeros count only after a decimal point.', why: `${v} has ${n} significant digit${n === 1 ? '' : 's'}.` };
    }
  });

  // ---------------- 6.1 ----------------
  add({
    id: '6.1', ch: 6, chapter: 'Statistics', title: 'Reading circle, bar, and line graphs',
    game: 'Graph Reader', blurb: 'Pull the numbers out of a graph fast.',
    learn: {
      big: 'Graphs turn data into pictures. Read the title and the axis labels first so you know what is measured and in what units. On a bar graph, read the height of each bar against the scale. On a circle graph, each slice is a percent of the whole. On a line graph, look for trends over time.',
      steps: ['Read the title, labels and units.', 'Find the scale: how much each gridline is worth.', 'Read values where the bars or points line up with the scale.', 'Answer comparison questions by subtracting or adding the values.'],
      example: { prompt: 'Bars show Mon 30, Tue 45, Wed 20 parts made. How many more on Tue than Wed?', lines: ['Tue = 45, Wed = 20', '45 ' + M + ' 20 = 25 more parts'] },
      mistakes: ['Skipping the scale and assuming each gridline is 1.', 'Reading a circle graph percent as a count.'],
      terms: [['Bar graph', 'Compares categories with bar heights.'], ['Circle graph', 'Shows parts of a whole as slices; slices add to 100%.'], ['Line graph', 'Shows change over time.']],
      read: [{ t: 'OpenStax Contemporary Mathematics, 8.2 Visualizing Data', u: OS('contemporary-mathematics', '8-2-visualizing-data') }, { t: 'Lippman, Math in Society: Describing Data', u: 'https://www.opentextbookstore.com/mathinsociety/' }],
      keywords: 'graph bar graph circle graph pie chart line graph read scale data visualize trend'
    },
    gen(level) {
      const cats = pick([['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Weld', 'HVAC', 'Elec', 'Auto', 'Carp'], ['Jan', 'Feb', 'Mar', 'Apr', 'May']]);
      const step = pick([5, 10]); const vals = cats.map(() => ri(1, 9) * step);
      const chart = viz.barChart(cats, vals, { step, label: 'Bar graph', title: pick(['Parts produced', 'Students enrolled', 'Service calls']) });
      if (level === 1) { const i = ri(0, 4); return { prompt: `What value does the bar for ${cats[i]} show?`, viz: chart, type: 'num', answer: vals[i], hint: `Each gridline is worth ${step}.`, why: `${cats[i]} reaches ${vals[i]}.` }; }
      if (level === 2) { let i = ri(0, 4), j = ri(0, 4); if (i === j) j = (i + 1) % 5; const d = Math.abs(vals[i] - vals[j]); return { prompt: `What is the difference between ${cats[i]} and ${cats[j]}?`, viz: chart, type: 'num', answer: d, hint: 'Read both values, then subtract the smaller from the larger.', why: `${vals[i]} and ${vals[j]} differ by ${d}.` }; }
      if (Math.random() < 0.5) { const tot = vals.reduce((a, b) => a + b, 0); return { prompt: 'What is the total of all five bars?', viz: chart, type: 'num', answer: tot, hint: 'Read every bar and add.', why: `${vals.join(' + ')} = ${tot}` }; }
      const tot = vals.reduce((a, b) => a + b, 0), i = ri(0, 4), p = round(vals[i] / tot * 100, 1);
      return { prompt: `If this data were a circle graph, what percent would the ${cats[i]} slice be? Nearest tenth.`, viz: chart, type: 'num', answer: p, tol: 0.15, unit: '%', hint: 'Divide the bar by the total, then multiply by 100.', why: `${vals[i]} ÷ ${tot} × 100 ≈ ${fmtFixed(p, 1)}%` };
    }
  });

  // ---------------- 6.2 ----------------
  const median = (arr) => { const s = arr.slice().sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  add({
    id: '6.2', ch: 6, chapter: 'Statistics', title: 'Measures of central tendency',
    game: 'Center Hunt', blurb: 'Find the mean, median and mode of real data sets.',
    learn: {
      big: 'A measure of center describes a typical value. The mean is the average: add the values and divide by how many there are. The median is the middle value once the data is in order; with an even count, average the two middle values. The mode is the value that occurs most often.',
      steps: ['Mean: add all values, divide by the count.', 'Median: sort the data first, then find the middle.', 'Mode: count which value appears most. A set can have no mode or more than one.'],
      example: { prompt: '4, 9, 2, 9, 6', lines: ['Mean: (4 + 9 + 2 + 9 + 6) ÷ 5 = 30 ÷ 5 = 6', 'Median: sorted 2, 4, 6, 9, 9 → 6', 'Mode: 9'] },
      mistakes: ['Finding the median without sorting first.', 'Forgetting to average the two middle values when the count is even.'],
      terms: [['Mean', 'The arithmetic average.'], ['Median', 'The middle value of sorted data.'], ['Mode', 'The most frequent value.'], ['Outlier', 'A value far from the rest that pulls the mean.']],
      read: [{ t: 'Technical Mathematics 2e, Module 28: Mean, Median, Mode', u: TM }, { t: 'OpenStax Contemporary Mathematics, 8.3 Mean, Median and Mode', u: OS('contemporary-mathematics', '8-3-mean-median-and-mode') }],
      keywords: 'mean median mode average central tendency middle most frequent outlier data set'
    },
    gen(level) {
      if (level === 1) { const n = 5, m = ri(4, 20); let arr = Array.from({ length: n - 1 }, () => ri(m - 6 < 1 ? 1 : m - 6, m + 6)); const last = m * n - arr.reduce((a, b) => a + b, 0); if (last < 0) return this.gen(1); arr.push(last); arr = CM.shuffle(arr); return { prompt: `Find the mean: ${arr.join(', ')}`, type: 'num', answer: m, hint: 'Add them all, then divide by how many there are.', why: `${arr.reduce((a, b) => a + b, 0)} ÷ ${n} = ${m}` }; }
      if (level === 2) { const n = pick([5, 6, 7, 8]), arr = Array.from({ length: n }, () => ri(1, 40)), md = median(arr); return { prompt: `Find the median: ${arr.join(', ')}`, type: 'num', answer: md, hint: n % 2 ? 'Sort, then take the middle value.' : 'Sort, then average the two middle values.', why: `Sorted: ${arr.slice().sort((a, b) => a - b).join(', ')}; median ${fmt(md)}` }; }
      const mode = ri(2, 20), arr = CM.shuffle([mode, mode, mode, ...Array.from({ length: 5 }, (_, k) => mode + k + 1), ri(1, mode - 1 || 1)]);
      return { prompt: `Find the mode: ${arr.join(', ')}`, type: 'num', answer: mode, hint: 'Which value appears most often?', why: `${mode} appears 3 times.` };
    }
  });

  // ---------------- 6.3 ----------------
  add({
    id: '6.3', ch: 6, chapter: 'Statistics', title: 'Measures of dispersion',
    game: 'Spread Scanner', blurb: 'Measure how spread out the data is.',
    learn: {
      big: 'Dispersion measures how spread out data is. The range is highest minus lowest. The standard deviation measures the typical distance from the mean; a larger standard deviation means more spread. For a normal (bell-shaped) distribution, about 68% of data falls within 1 standard deviation of the mean, 95% within 2, and 99.7% within 3.',
      steps: ['Range: largest value ' + M + ' smallest value.', 'Sample standard deviation: find the mean, subtract it from each value, square those differences, add them, divide by n ' + M + ' 1, then take the square root.', 'Empirical rule: count standard deviations from the mean and use 68, 95, 99.7.'],
      example: { prompt: 'Data 2, 4, 6 (sample)', lines: ['Mean = 4. Differences: ' + M + '2, 0, 2. Squares: 4, 0, 4. Sum = 8.', 'Divide by n ' + M + ' 1 = 2: 8 ÷ 2 = 4', 'Standard deviation = √4 = 2'] },
      mistakes: ['Dividing by n instead of n ' + M + ' 1 for a sample.', 'Forgetting the square root at the end.'],
      terms: [['Range', 'Highest minus lowest value.'], ['Standard deviation', 'Typical distance of the data from the mean.'], ['Normal distribution', 'A symmetric, bell-shaped distribution.'], ['Quartiles', 'Values that split sorted data into four equal parts.']],
      read: [{ t: 'Technical Mathematics 2e, Module 30: Standard Deviation', u: TM }, { t: 'OpenStax Contemporary Mathematics, 8.4 Range and Standard Deviation', u: OS('contemporary-mathematics', '8-4-range-and-standard-deviation') }, { t: 'OpenStax Contemporary Mathematics, 8.6 The Normal Distribution', u: OS('contemporary-mathematics', '8-6-the-normal-distribution') }],
      keywords: 'dispersion spread range standard deviation variance normal distribution bell curve empirical rule 68 95 99.7 quartiles frequency distribution'
    },
    gen(level) {
      if (level === 1) { const arr = Array.from({ length: 7 }, () => ri(10, 99)); const r = Math.max(...arr) - Math.min(...arr); return { prompt: `Find the range: ${arr.join(', ')}`, type: 'num', answer: r, hint: 'Highest minus lowest.', why: `${Math.max(...arr)} ${M} ${Math.min(...arr)} = ${r}` }; }
      if (level === 2) {
        const m = ri(5, 20), d = pick([[1, 2, 3], [2, 2, 4], [1, 3, 4], [2, 3, 5], [1, 1, 2]]);
        const arr = CM.shuffle([m - d[0], m + d[0], m - d[1], m + d[1], m]);
        const ss = arr.reduce((s, v) => s + (v - m) ** 2, 0), sd = round(Math.sqrt(ss / (arr.length - 1)), 1);
        return { prompt: `Find the sample standard deviation (divide by n ${M} 1), to the nearest tenth: ${arr.join(', ')}`, type: 'num', answer: sd, tol: 0.15, hint: `The mean is ${m}. Square each distance from ${m}, add, divide by ${arr.length - 1}, take the square root.`, why: `Sum of squares ${ss}; ${ss} ÷ ${arr.length - 1} = ${fmt(ss / (arr.length - 1))}; √ = ${fmtFixed(sd, 1)}` };
      }
      const mean = ri(5, 20) * 5, sd = pick([2, 3, 4, 5, 10]), k = pick([1, 2, 3]), pct = { 1: 68, 2: 95, 3: 99.7 }[k];
      return { prompt: `Scores are normally distributed with mean ${mean} and standard deviation ${sd}. About what percent fall between ${mean - k * sd} and ${mean + k * sd}?`, type: 'num', answer: pct, tol: 0.05, unit: '%', hint: `How many standard deviations from the mean is ${mean + k * sd}?`, why: `That is within ${k} standard deviation${k > 1 ? 's' : ''}, about ${pct}%.` };
    }
  });

  // ================= College Mathematics+ fundamentals =================
  add({
    id: 'plus-fractions', ch: 0, plus: true, chapter: 'College Mathematics+ Fundamentals', title: 'Fractions',
    game: 'Fraction Forge', blurb: 'Simplify, add and multiply fractions.',
    learn: {
      big: 'A fraction is part of a whole. To simplify, divide the top and bottom by their greatest common factor. To add or subtract, rewrite with a common denominator first. To multiply, multiply tops and bottoms. To divide, multiply by the reciprocal of the second fraction.',
      steps: ['Simplify: divide numerator and denominator by the same number.', 'Add or subtract: find the LCD, rewrite both fractions, then add the numerators.', 'Multiply: top × top over bottom × bottom, then simplify.', 'Divide: keep, change, flip, then multiply.'],
      example: { prompt: '2/3 + 1/4', lines: ['LCD = 12', '2/3 = 8/12 and 1/4 = 3/12', '8/12 + 3/12 = 11/12'] },
      mistakes: ['Adding the denominators: 1/2 + 1/3 is not 2/5.', 'Forgetting to simplify the final answer.'],
      terms: [['Numerator', 'The top number.'], ['Denominator', 'The bottom number.'], ['Reciprocal', 'The flipped fraction: the reciprocal of 3/4 is 4/3.']],
      read: [{ t: 'Technical Mathematics 2e, Module 4: Fractions', u: TM }, { t: 'OpenStax Prealgebra 2e, Chapter 4: Fractions', u: OS('prealgebra-2e', '4-1-visualize-fractions') }],
      keywords: 'fractions simplify reduce lowest terms add subtract multiply divide common denominator reciprocal mixed number'
    },
    gen(level) {
      if (level === 1) { const d = ri(2, 12), n = ri(1, d - 1), k = ri(2, 6), g = gcd(n, d); return { prompt: `Simplify ${n * k}/${d * k}.`, type: 'fraction', answer: [n / g, d / g], simplest: true, hint: 'Divide top and bottom by their greatest common factor.', why: `${n * k}/${d * k} = ${frac(n, d)}` }; }
      if (level === 2) { const b = ri(2, 9), d = ri(2, 9), a = ri(1, b - 1), c = ri(1, d - 1), plus = Math.random() < 0.6; const num = plus ? a * d + c * b : a * d - c * b, den = b * d, g = gcd(num, den); return { prompt: `${a}/${b} ${plus ? '+' : M} ${c}/${d}`, type: 'fraction', answer: [num / g, den / g], simplest: true, hint: 'Find a common denominator before adding or subtracting.', why: `${a * d}/${den} ${plus ? '+' : M} ${c * b}/${den} = ${frac(num, den)}` }; }
      const a = ri(1, 9), b = ri(2, 9), c = ri(1, 9), d = ri(2, 9), div = Math.random() < 0.5; const num = div ? a * d : a * c, den = div ? b * c : b * d, g = gcd(num, den);
      return { prompt: `${a}/${b} ${div ? '÷' : '×'} ${c}/${d}`, type: 'fraction', answer: [num / g, den / g], simplest: true, hint: div ? 'Keep, change, flip: multiply by the reciprocal.' : 'Multiply tops and bottoms, then simplify.', why: `${div ? `${a}/${b} × ${d}/${c}` : ''} = ${frac(num, den)}` };
    }
  });
  add({
    id: 'plus-rounding', ch: 0, plus: true, chapter: 'College Mathematics+ Fundamentals', title: 'Place value and estimation',
    game: 'Estimate It', blurb: 'Round and estimate before you calculate.',
    learn: {
      big: 'Estimating first tells you whether a calculator answer is reasonable. Round each number to one or two leading digits, then compute. To round, look at the digit just right of the place you are rounding to: 5 or more rounds up, 4 or less stays.',
      steps: ['Find the place you are rounding to.', 'Look one digit to the right.', 'Round up if it is 5 or more; otherwise keep the digit.', 'For estimates, round each number, then compute.'],
      example: { prompt: 'Estimate 48.7 × 21.2', lines: ['Round: 50 × 20', 'Estimate: 1000. The exact answer, 1032.44, is close.'] },
      mistakes: ['Rounding digit by digit from the right. Only the one digit right of the place matters.'],
      terms: [['Estimate', 'A quick approximate answer.'], ['Place value', 'The value of a digit from its position.']],
      read: [{ t: 'OpenStax Prealgebra 2e, 1.1 Introduction to Whole Numbers', u: OS('prealgebra-2e', '1-1-introduction-to-whole-numbers') }],
      keywords: 'rounding place value estimate estimation reasonable answer nearest ten hundred'
    },
    gen(level) {
      if (level === 1) { const n = ri(1000, 99999), p = pick([10, 100, 1000]); return { prompt: `Round ${n.toLocaleString('en-US')} to the nearest ${p}.`, type: 'num', answer: Math.round(n / p) * p, hint: 'Look at the digit just right of that place.', why: `${n} rounds to ${Math.round(n / p) * p}` }; }
      const a = ri(11, 99), b = ri(11, 99), ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10, est = ra * rb;
      return { prompt: `Estimate ${a + ri(1, 9) / 10} × ${b} by rounding each number to the nearest ten.`, type: 'num', answer: est, hint: 'Round both numbers first, then multiply.', why: `${ra} × ${rb} = ${est}` };
    }
  });
  // Mixed arcades reuse existing section generators.
  const reuse = (id, src, game, blurb, title) => add({ id, ch: 0, plus: true, chapter: 'College Mathematics+ Fundamentals', title, game, blurb, reuse: src, get learn() { return CM.sections.find((s) => s.id === src).learn; }, gen(level) { return CM.sections.find((s) => s.id === src).gen(level); } });
  reuse('plus-integers', '5', 'Integer Rush', 'Signed-number facts until they are automatic.', 'Signed numbers');
  reuse('plus-order', '1.3', 'Order of Operations Sprint', 'Order of operations at speed.', 'Order of operations');
  reuse('plus-percent', '3.1', 'Percent Quick-Draw', 'Fractions, decimals and percents on sight.', 'Percent equivalents');
  add({
    id: 'plus-mix', ch: 0, plus: true, chapter: 'College Mathematics+ Fundamentals', title: 'Mixed review',
    game: 'Fundamentals Gauntlet', blurb: 'A mix of everything: fractions, integers, percents and order of operations.',
    get learn() { return CM.sections.find((s) => s.id === 'plus-fractions').learn; },
    gen(level) { const ids = ['plus-fractions', '5', '1.3', '3.1', '3.2', '1.1', 'plus-rounding']; const target = pick(ids); const s = CM.sections.find((x) => x.id === target); const q = s.gen(level); q.tag = s.title; return q; }
  });
})();
