/* Sections: Chapter 10, 8, 3, 17, 18, 19 */
(function () {
  'use strict';
  const { add, mc, ri, pick, nz, fmt, fmtFixed, sup, frac, signed, coef, tail, gcd, round, MINUS: M, viz } = CM;
  const TM = 'https://openoregon.pressbooks.pub/techmath2e/';
  const OS = (book, page) => `https://openstax.org/books/${book}/pages/${page}`;
  const eq = (a, b, c) => `${coef(a, 'x')}${b < 0 ? ' ' + M + ' ' + (b === -1 ? '' : fmt(-b)) + 'y' : ' + ' + (b === 1 ? '' : fmt(b)) + 'y'} = ${fmt(c)}`;
  const line = (m, b) => `y = ${m === 0 ? fmt(b) : coef(m, 'x') + (b ? tail(b) : '')}`;
  const pairStr = (x, y) => `(${fmt(x)}, ${fmt(y)})`;

  // ---------------- 10.1 ----------------
  add({
    id: '10.1', ch: 10, chapter: 'Systems of Linear Equations', title: 'Solving systems of linear equations and inequalities graphically',
    game: 'Crosspoint', blurb: 'Find where two lines cross on the grid.',
    learn: {
      big: 'A system of two linear equations is two lines. Their solution is the point where the lines cross, because that point makes both equations true. Parallel lines never cross (no solution). The same line twice gives infinitely many solutions.',
      steps: ['Graph each line, for example from slope-intercept form y = mx + b: start at b on the y-axis and use the slope m as rise over run.', 'Find the point where the lines intersect.', 'Write it as an ordered pair (x, y) and check it in both equations.'],
      example: { prompt: 'y = x + 1 and y = ' + M + 'x + 5', lines: ['Line 1 starts at (0, 1) and rises 1 for every 1 right.', 'Line 2 starts at (0, 5) and falls 1 for every 1 right.', 'They cross at (2, 3). Check: 3 = 2 + 1 and 3 = ' + M + '2 + 5.'] },
      mistakes: ['Writing the point as (y, x).', 'Reading the slope as run over rise.'],
      terms: [['System of equations', 'Two or more equations that share variables.'], ['Slope', 'Rise over run: how steep the line is.'], ['Inconsistent system', 'Parallel lines: no solution.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 5.1 Solve Systems by Graphing', u: OS('elementary-algebra-2e', '5-1-solve-systems-of-equations-by-graphing') }, { t: 'OpenStax Elementary Algebra 2e, 4.5 Slope-Intercept Form', u: OS('elementary-algebra-2e', '4-5-use-the-slope-intercept-form-of-an-equation-of-a-line') }],
      keywords: 'system graph graphing intersection lines cross slope intercept ordered pair parallel no solution infinitely many inequalities graphically'
    },
    gen(level) {
      if (level === 3) {
        const m = pick([-2, -1, 1, 2]), b1 = ri(-3, 3), kind = pick(['one', 'none', 'many']);
        const b2 = kind === 'none' ? b1 + pick([-3, 3]) : b1, m2 = kind === 'one' ? -m : m;
        const ans = { one: 'Exactly one solution', none: 'No solution (parallel lines)', many: 'Infinitely many solutions (same line)' }[kind];
        const second = kind === 'many' ? `${2 * -m}x + 2y = ${2 * b1}` : line(m2, b2);
        return { prompt: `How many solutions does this system have? ${line(m, b1)} and ${second}`, ...mc(ans, ['Exactly one solution', 'No solution (parallel lines)', 'Infinitely many solutions (same line)']), hint: 'Compare slopes first, then y-intercepts.', why: kind === 'many' ? 'The second equation simplifies to the same line.' : kind === 'none' ? 'Same slope, different intercepts: parallel.' : 'Different slopes: they cross once.' };
      }
      const x = ri(-4, 4), y = ri(-4, 4);
      const m1 = pick(level === 1 ? [1, -1, 0] : [2, -2, 1, -1]); let m2 = pick([1, -1, 2, -2, 0]); if (m2 === m1) m2 = m1 === 1 ? -1 : 1;
      const b1 = y - m1 * x, b2 = y - m2 * x;
      if (Math.abs(b1) > 6 || Math.abs(b2) > 6) return this.gen(level);
      return { prompt: `Where do the lines ${line(m1, b1)} and ${line(m2, b2)} cross? Enter (x, y).`, viz: viz.grid([{ m: m1, b: b1 }, { m: m2, b: b2 }], { label: `Graph of ${line(m1, b1)} and ${line(m2, b2)}` }), type: 'pair', answer: [x, y], hint: 'Find the grid point where the solid and dashed lines meet. Check it in both equations.', why: `They cross at ${pairStr(x, y)}: ${fmt(y)} = ${fmt(m1)}(${fmt(x)})${tail(b1)} and ${fmt(y)} = ${fmt(m2)}(${fmt(x)})${tail(b2)}.` };
    }
  });

  // ---------------- 10.2 ----------------
  add({
    id: '10.2', ch: 10, chapter: 'Systems of Linear Equations', title: 'Solving systems using the elimination (addition) method',
    game: 'Elimination Station', blurb: 'Line up opposites and add them out of existence.',
    learn: {
      big: 'Elimination adds the two equations so one variable cancels. If no variable has opposite coefficients yet, multiply one or both equations by a number that makes them opposites.',
      steps: ['Write both equations in the form ax + by = c, lined up.', 'Multiply one or both equations so one variable has opposite coefficients.', 'Add the equations and solve for the remaining variable.', 'Substitute back to find the other variable. Check both.'],
      example: { prompt: 'x + 2y = 7 and 3x ' + M + ' 2y = 5', lines: ['The y terms are already opposites. Add: 4x = 12, so x = 3.', 'Substitute: 3 + 2y = 7, so y = 2.', 'Solution: (3, 2)'] },
      mistakes: ['Multiplying only one side of an equation.', 'Stopping after finding one variable.'],
      terms: [['Elimination', 'Adding equations to remove a variable.'], ['Opposite coefficients', 'Numbers like 2 and ' + M + '2 that add to zero.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 5.3 Solve Systems by Elimination', u: OS('elementary-algebra-2e', '5-3-solve-systems-of-equations-by-elimination') }],
      keywords: 'elimination addition method system equations opposite coefficients multiply add cancel variable'
    },
    gen(level) {
      const x = nz(-6, 6), y = nz(-6, 6);
      let a1, b1, a2, b2;
      if (level === 1) { a1 = ri(1, 4); b1 = ri(1, 4); a2 = ri(1, 4); b2 = -b1; if (a1 + a2 === 0) a2++; }
      else if (level === 2) { a1 = ri(1, 4); b1 = ri(1, 3); const k = ri(2, 3); a2 = ri(1, 5); b2 = -b1 * k; }
      else { a1 = ri(2, 5); b1 = ri(2, 5); a2 = ri(2, 5); b2 = -ri(2, 5); if (a1 * b2 - a2 * b1 === 0) return this.gen(3); }
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      if (a1 * b2 - a2 * b1 === 0) return this.gen(level);
      return { prompt: `Solve the system: ${eq(a1, b1, c1)} and ${eq(a2, b2, c2)}. Enter (x, y).`, type: 'pair', answer: [x, y], hint: level === 1 ? 'The y terms are opposites. Add the equations.' : 'Multiply so the y terms become opposites, then add.', why: `Solution ${pairStr(x, y)}. Check: ${a1}(${fmt(x)}) + ${b1}(${fmt(y)}) = ${fmt(c1)}.` };
    }
  });

  // ---------------- 10.3 ----------------
  add({
    id: '10.3', ch: 10, chapter: 'Systems of Linear Equations', title: 'Solving systems using the substitution method',
    game: 'Substitution Swap', blurb: 'Swap an expression in for a variable and solve.',
    learn: {
      big: 'Substitution works best when one equation already says y = ... or x = .... Replace that variable in the other equation with the expression, solve the one-variable equation, then substitute back.',
      steps: ['Solve one equation for one variable, if it is not already.', 'Substitute that expression into the other equation, in parentheses.', 'Solve for the remaining variable.', 'Substitute back to find the other variable. Check both equations.'],
      example: { prompt: 'y = 2x ' + M + ' 1 and 3x + y = 9', lines: ['Substitute: 3x + (2x ' + M + ' 1) = 9', '5x ' + M + ' 1 = 9, so x = 2', 'y = 2(2) ' + M + ' 1 = 3. Solution: (2, 3)'] },
      mistakes: ['Forgetting parentheses around the substituted expression.', 'Substituting back into the same equation you started from, which only checks one equation.'],
      terms: [['Substitution', 'Replacing a variable with an equal expression.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 5.2 Solve Systems by Substitution', u: OS('elementary-algebra-2e', '5-2-solving-systems-of-equations-by-substitution') }],
      keywords: 'substitution method system equations solve for variable replace expression'
    },
    gen(level) {
      const x = nz(-6, 6), y = nz(-6, 6), m = nz(-4, 4), b = y - m * x;
      const a = level === 1 ? 1 : ri(2, 5), c = nz(-4, 4), d = a * x + c * y;
      if (a + c * m === 0) return this.gen(level);
      return { prompt: `Solve the system: ${line(m, b)} and ${eq(a, c, d)}. Enter (x, y).`, type: 'pair', answer: [x, y], hint: 'Replace y in the second equation with the expression from the first.', why: `${a === 1 ? '' : a}x + ${signed(c)}(${coef(m, 'x')}${tail(b)}) = ${fmt(d)} gives x = ${fmt(x)}, then y = ${fmt(y)}. Solution ${pairStr(x, y)}.` };
    }
  });

  // ---------------- 10.4 ----------------
  add({
    id: '10.4', ch: 10, chapter: 'Systems of Linear Equations', title: 'Problem solving using systems of linear equations',
    game: 'Mixture Lab', blurb: 'Turn a word problem into two equations and solve.',
    learn: {
      big: 'Many applied problems have two unknowns and two facts about them. One equation usually counts things (how many, how much), and the other tracks value (cost, money, amount of pure substance). Solve the system with elimination or substitution.',
      steps: ['Name the two unknowns with variables, for example a = adult tickets, c = child tickets.', 'Write one equation for the total quantity.', 'Write one equation for the total value: price × quantity, or percent × amount.', 'Solve the system and answer the question in words.'],
      example: { prompt: '200 tickets sold, adults $8 and children $5, total $1360.', lines: ['a + c = 200 and 8a + 5c = 1360', 'Multiply the first by 5: 5a + 5c = 1000. Subtract: 3a = 360, so a = 120.', 'c = 80. 120 adult and 80 child tickets.'] },
      mistakes: ['Writing percents as whole numbers in a mixture equation. 30% is 0.30.', 'Answering with only one of the two unknowns.'],
      terms: [['Value equation', 'Price times quantity, added up to a total.'], ['Mixture equation', 'Percent strength times amount, added up to the amount of pure substance.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 5.4 Solve Applications with Systems', u: OS('elementary-algebra-2e', '5-4-solve-applications-with-systems-of-equations') }],
      keywords: 'word problem application system tickets mixture value interest solution concentration percent two unknowns'
    },
    gen(level) {
      if (level === 1) {
        const n = ri(10, 40) * 10, p = ri(7, 15), q = ri(3, p - 2), a = ri(2, n / 10 - 1) * 10, R = p * a + q * (n - a);
        const ans = `a + c = ${n} and ${p}a + ${q}c = ${R}`;
        return { prompt: `${n} tickets were sold. Adult tickets cost $${p} and child tickets cost $${q}. Ticket sales totaled $${R}. Which system models this?`, ...mc(ans, [`a + c = ${R} and ${p}a + ${q}c = ${n}`, `${p}a + ${q}c = ${n} and a ${M} c = ${R}`, `a + c = ${n} and ${q}a + ${p}c = ${R}`]), hint: 'One equation counts tickets. The other adds up money.', why: ans };
      }
      if (level === 2) {
        const n = ri(10, 40) * 10, p = ri(7, 15), q = ri(3, p - 2), a = ri(2, n / 10 - 1) * 10, R = p * a + q * (n - a);
        return { prompt: `${n} tickets were sold. Adult tickets cost $${p} and child tickets cost $${q}. Sales totaled $${R}. How many adult tickets were sold?`, type: 'num', answer: a, hint: `Use a + c = ${n} and ${p}a + ${q}c = ${R}.`, why: `Multiply the first by ${q}: ${q}a + ${q}c = ${q * n}. Subtract: ${p - q}a = ${R - q * n}, so a = ${a}.` };
      }
      const lo = pick([10, 20, 30]), hi = pick([50, 60, 70, 80]), V = ri(2, 10) * 10, x = ri(1, V / 10 - 1) * 10;
      const target = round((lo * (V - x) + hi * x) / V, 4);
      if (target !== Math.round(target)) return this.gen(3);
      return { prompt: `A technician mixes a ${lo}% solution with a ${hi}% solution to make ${V} liters of a ${target}% solution. How many liters of the ${hi}% solution are needed?`, type: 'num', answer: x, hint: `Let x = liters of ${hi}%. Then ${(lo / 100).toFixed(2)}(${V} ${M} x) + ${(hi / 100).toFixed(2)}x = ${(target / 100).toFixed(2)}(${V}).`, why: `${(lo / 100).toFixed(2)}(${V} ${M} x) + ${(hi / 100).toFixed(2)}x = ${fmt(target * V / 100)} gives x = ${x} liters.` };
    }
  });

  // ---------------- 8.2 ----------------
  add({
    id: '8.2', ch: 8, chapter: 'Ratio and Proportion', title: 'Proportion',
    game: 'Proportion Pro', blurb: 'Cross-multiply your way to the missing value.',
    learn: {
      big: 'A proportion says two ratios are equal, like a/b = c/d. To find a missing value, cross-multiply (a × d = b × c) and solve. Keep the units in the same positions on both sides.',
      steps: ['Set up the ratios with matching units in matching positions.', 'Cross-multiply.', 'Divide to solve for the unknown.', 'Check that the answer makes sense.'],
      example: { prompt: '3 gallons cover 750 sq ft. How many gallons for 1250 sq ft?', lines: ['3/750 = x/1250', '750x = 3 × 1250 = 3750', 'x = 5 gallons'] },
      mistakes: ['Flipping one ratio so the units no longer match.', 'Adding instead of multiplying when scaling.'],
      terms: [['Ratio', 'A comparison of two quantities, like 3 to 4 or 3/4.'], ['Proportion', 'An equation stating two ratios are equal.'], ['Cross products', 'In a/b = c/d, the products a × d and b × c.']],
      read: [{ t: 'Technical Mathematics 2e, Module 10: Ratios, Rates, Proportions', u: TM }, { t: 'OpenStax Prealgebra 2e, 6.5 Solve Proportions', u: OS('prealgebra-2e', '6-5-solve-proportions-and-their-applications') }],
      keywords: 'proportion ratio rate cross multiply cross products scale missing value unit rate'
    },
    gen(level) {
      const k = ri(2, 9), a = ri(2, 9), b = ri(a + 1, 15);
      if (level === 1) return { prompt: `${a}/${b} = x/${b * k}`, type: 'num', answer: a * k, hint: 'Cross-multiply, or see what the denominator was multiplied by.', why: `${b} × ${k} = ${b * k}, so x = ${a} × ${k} = ${a * k}` };
      if (level === 2) return { prompt: `${a * k}/x = ${a}/${b}`, type: 'num', answer: b * k, hint: 'Cross-multiply: ' + a + 'x = ' + a * k + ' × ' + b + '.', why: `${a}x = ${a * k * b}, so x = ${b * k}` };
      const s = pick([['cups of flour', 'cookies', 3, 24], ['gallons of paint', 'square feet', 2, 700], ['pounds of nails', 'feet of fence', 5, 120], ['inches on the map', 'miles', 2, 45]]);
      const mult = pick([1.5, 2, 2.5, 3, 4]), want = round(s[3] * mult, 2), ans = round(s[2] * mult, 2);
      return { prompt: `It takes ${s[2]} ${s[0]} for ${s[3]} ${s[1]}. How many ${s[0]} for ${fmt(want)} ${s[1]}?`, type: 'num', answer: ans, tol: 0.01, hint: `Set up ${s[2]}/${s[3]} = x/${fmt(want)}.`, why: `${s[3]}x = ${s[2]} × ${fmt(want)}, so x = ${fmt(ans)}` };
    }
  });

  // ---------------- 3.1 ----------------
  add({
    id: '3.1', ch: 3, chapter: 'Percent', title: 'Percent and number equivalents',
    game: 'Percent Converter', blurb: 'Switch fluently between fractions, decimals and percents.',
    learn: {
      big: 'Percent means "per hundred." To change a decimal to a percent, multiply by 100 (move the decimal two places right). To change a percent to a decimal, divide by 100. To change a fraction to a percent, divide the top by the bottom, then multiply by 100.',
      steps: ['Decimal to percent: move the decimal point 2 places right and add %.', 'Percent to decimal: move it 2 places left and drop %.', 'Fraction to percent: divide numerator by denominator, then convert the decimal.'],
      example: { prompt: '3/8 as a percent', lines: ['3 ÷ 8 = 0.375', 'Move the decimal 2 places right: 37.5%'] },
      mistakes: ['Writing 0.5% for one half. One half is 50%.', 'Moving the decimal point the wrong direction.'],
      terms: [['Percent', 'A ratio out of 100.'], ['Equivalent', 'Different forms with the same value: 1/4 = 0.25 = 25%.']],
      read: [{ t: 'Technical Mathematics 2e, Module 9: Percents Part 1', u: TM }, { t: 'OpenStax Contemporary Mathematics, 6.1 Understanding Percent', u: OS('contemporary-mathematics', '6-1-understanding-percent') }],
      keywords: 'percent decimal fraction convert equivalent per hundred change'
    },
    gen(level) {
      if (level === 1) { const d = ri(1, 999) / 1000; return { prompt: `Write ${fmt(d)} as a percent.`, type: 'num', answer: round(d * 100, 2), unit: '%', hint: 'Move the decimal point 2 places right.', why: `${fmt(d)} × 100 = ${fmt(d * 100)}%` }; }
      if (level === 2) { const den = pick([2, 4, 5, 8, 10, 20, 25, 40]), num = ri(1, den - 1); return { prompt: `Write ${num}/${den} as a percent.`, type: 'num', answer: round(num / den * 100, 3), unit: '%', hint: 'Divide top by bottom, then multiply by 100.', why: `${num} ÷ ${den} = ${fmt(num / den)} = ${fmt(num / den * 100)}%` }; }
      if (Math.random() < 0.5) { const p = pick([0.5, 0.25, 2.5, 12.5, 125, 0.8, 7.25]); return { prompt: `Write ${fmt(p)}% as a decimal.`, type: 'num', answer: round(p / 100, 6), hint: 'Move the decimal point 2 places left.', why: `${fmt(p)} ÷ 100 = ${fmt(p / 100, 6)}` }; }
      const den = pick([4, 5, 8, 20, 25]), num = ri(1, den - 1), g = gcd(num, den), p = round(num / den * 100, 2);
      return { prompt: `Write ${fmt(p)}% as a fraction in lowest terms.`, type: 'fraction', answer: [num / g, den / g], simplest: true, hint: `Write ${fmt(p)}/100 and reduce.`, why: `${fmt(p)}% = ${fmt(p)}/100 = ${num / g}/${den / g}` };
    }
  });

  // ---------------- 3.2 ----------------
  add({
    id: '3.2', ch: 3, chapter: 'Percent', title: 'Percentage problems',
    game: 'Percent Shop', blurb: 'Discounts, tips and markups at full speed.',
    learn: {
      big: 'Most percent problems fit one equation: part = rate × base. The base is the whole you are taking a percent of, the rate is the percent written as a decimal, and the part is the piece. Know two of them and solve for the third.',
      steps: ['Identify the base (the whole), the rate (the percent) and the part.', 'Write the rate as a decimal.', 'Use part = rate × base, and divide when the part or base is unknown.', 'For percent change: (new ' + M + ' old) ÷ old × 100.'],
      example: { prompt: 'What percent of 80 is 12?', lines: ['12 = rate × 80', 'rate = 12 ÷ 80 = 0.15', 'Answer: 15%'] },
      mistakes: ['Dividing by the part instead of the base.', 'Using the new value as the base for percent change. Always use the original.'],
      terms: [['Base', 'The whole amount.'], ['Rate', 'The percent.'], ['Part', 'The amount that is a percent of the base.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 12 and 27: Percents', u: TM }, { t: 'OpenStax Prealgebra 2e, 6.2 Solve General Applications of Percent', u: OS('prealgebra-2e', '6-2-solve-general-applications-of-percent') }],
      keywords: 'percentage problems part rate base discount sale tax tip markup percent change increase decrease'
    },
    gen(level) {
      if (level === 1) { const p = pick([5, 10, 15, 20, 25, 30, 40, 75]), b = ri(2, 40) * 10; return { prompt: `What is ${p}% of ${b}?`, type: 'num', answer: round(p / 100 * b, 2), hint: `Multiply ${(p / 100).toFixed(2)} × ${b}.`, why: `${(p / 100).toFixed(2)} × ${b} = ${fmt(p / 100 * b)}` }; }
      if (level === 2) {
        if (Math.random() < 0.5) { const p = pick([10, 15, 20, 25, 40, 60]), b = ri(2, 30) * 10, part = p / 100 * b; return { prompt: `${fmt(part)} is what percent of ${b}?`, type: 'num', answer: p, unit: '%', hint: 'Divide the part by the base.', why: `${fmt(part)} ÷ ${b} = ${fmt(p / 100)} = ${p}%` }; }
        const p = pick([10, 20, 25, 40, 50]), b = ri(2, 30) * 10, part = p / 100 * b; return { prompt: `${fmt(part)} is ${p}% of what number?`, type: 'num', answer: b, hint: 'Divide the part by the rate as a decimal.', why: `${fmt(part)} ÷ ${(p / 100).toFixed(2)} = ${b}` };
      }
      if (Math.random() < 0.5) { const price = ri(4, 60) * 5, p = pick([10, 15, 20, 25, 30, 40]), sale = round(price * (1 - p / 100), 2); return { prompt: `A $${price} tool is ${p}% off. What is the sale price?`, type: 'num', answer: sale, tol: 0.01, unit: '$', hint: `Find ${p}% of ${price}, then subtract. Or multiply by ${(1 - p / 100).toFixed(2)}.`, why: `${price} × ${(1 - p / 100).toFixed(2)} = $${fmtFixed(sale, 2)}` }; }
      const old = ri(4, 40) * 5, p = pick([10, 20, 25, 40, 50]), up = Math.random() < 0.5, nw = old * (1 + (up ? 1 : -1) * p / 100);
      return { prompt: `A price changed from $${old} to $${fmt(nw)}. What is the percent ${up ? 'increase' : 'decrease'}?`, type: 'num', answer: p, unit: '%', hint: 'Divide the change by the original price.', why: `Change = ${fmt(Math.abs(nw - old))}; ${fmt(Math.abs(nw - old))} ÷ ${old} = ${fmt(p / 100)} = ${p}%` };
    }
  });

  // ---------------- 17.2 ----------------
  add({
    id: '17.2', ch: 17, chapter: 'Geometry', title: 'Polygons',
    game: 'Floor Plan', blurb: 'Measure perimeters and areas of real shapes.',
    learn: {
      big: 'Perimeter is the distance around a shape: add the side lengths. Area is the surface inside, in square units. Rectangle: A = lw. Parallelogram: A = bh. Triangle: A = bh/2. Trapezoid: A = h(b₁ + b₂)/2. The height is always measured at a right angle to the base.',
      steps: ['Decide whether you need perimeter (around) or area (inside).', 'Pick the formula for the shape.', 'Use the perpendicular height, not a slanted side.', 'Label the answer in units (perimeter) or square units (area).'],
      example: { prompt: 'Trapezoid with bases 10 ft and 6 ft, height 4 ft', lines: ['A = h(b₁ + b₂)/2', 'A = 4(10 + 6)/2 = 4(16)/2', 'A = 32 sq ft'] },
      mistakes: ['Using a slanted side as the height.', 'Forgetting to divide by 2 for triangles and trapezoids.'],
      terms: [['Perimeter', 'Distance around a figure.'], ['Area', 'Space inside a figure, in square units.'], ['Polygon', 'A closed figure made of straight sides.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 19, 20 and 23: Area', u: TM }, { t: 'OpenStax Contemporary Mathematics, 10.6 Area', u: OS('contemporary-mathematics', '10-6-area') }],
      keywords: 'polygon perimeter area rectangle square triangle parallelogram trapezoid composite figure base height'
    },
    gen(level) {
      const V = viz.polygon;
      if (level === 1) {
        const l = ri(4, 30), w = ri(3, l), peri = Math.random() < 0.5;
        return { prompt: `Find the ${peri ? 'perimeter' : 'area'} of the rectangle.`, viz: V([[5, 10], [95, 10], [95, 55], [5, 55]], [{ x: 50, y: 6, t: `${l} ft` }, { x: 106, y: 35, t: `${w} ft` }]), type: 'num', answer: peri ? 2 * l + 2 * w : l * w, unit: peri ? 'ft' : 'sq ft', hint: peri ? 'Add all four sides.' : 'Multiply length by width.', why: peri ? `2(${l}) + 2(${w}) = ${2 * l + 2 * w} ft` : `${l} × ${w} = ${l * w} sq ft` };
      }
      if (level === 2) {
        const kind = pick(['tri', 'par', 'trap']), h = ri(3, 14), b = ri(4, 20) * (kind === 'tri' ? 2 : 1), b2 = ri(2, b);
        const hl = `<line x1="30" y1="10" x2="30" y2="55" stroke="#B35C00" stroke-width="0.8" stroke-dasharray="2 2"/>`;
        if (kind === 'tri') return { prompt: 'Find the area of the triangle.', viz: V([[5, 55], [95, 55], [30, 10]], [{ x: 50, y: 66, t: `${b} in` }, { x: 36, y: 38, t: `${h} in` }], { extra: [hl] }), type: 'num', answer: b * h / 2, unit: 'sq in', hint: 'Area = base × height ÷ 2.', why: `${b} × ${h} ÷ 2 = ${b * h / 2} sq in` };
        if (kind === 'par') return { prompt: 'Find the area of the parallelogram.', viz: V([[5, 55], [75, 55], [95, 10], [25, 10]], [{ x: 40, y: 66, t: `${b} in` }, { x: 37, y: 38, t: `${h} in` }], { extra: [hl] }), type: 'num', answer: b * h, unit: 'sq in', hint: 'Area = base × perpendicular height.', why: `${b} × ${h} = ${b * h} sq in` };
        return { prompt: 'Find the area of the trapezoid.', viz: V([[5, 55], [95, 55], [75, 10], [30, 10]], [{ x: 50, y: 66, t: `${b} in` }, { x: 52, y: 6, t: `${b2} in` }, { x: 36, y: 38, t: `${h} in` }], { extra: [hl] }), type: 'num', answer: h * (b + b2) / 2, unit: 'sq in', hint: 'Add the two bases, multiply by the height, divide by 2.', why: `${h}(${b} + ${b2}) ÷ 2 = ${fmt(h * (b + b2) / 2)} sq in` };
      }
      const w = ri(10, 30), hr = ri(6, 15), ht = ri(3, 10) * 2;
      const area = w * hr + w * ht / 2;
      return { prompt: 'This wall has a rectangular part and a triangular gable. Find the total area.', viz: V([[10, 60], [90, 60], [90, 30], [50, 4], [10, 30]], [{ x: 50, y: 70, t: `${w} ft` }, { x: 101, y: 47, t: `${hr} ft` }, { x: 58, y: 22, t: `${ht} ft` }], { extra: ['<line x1="10" y1="30" x2="90" y2="30" stroke="#5B6B7C" stroke-width="0.6" stroke-dasharray="2 2"/><line x1="50" y1="4" x2="50" y2="30" stroke="#B35C00" stroke-width="0.8" stroke-dasharray="2 2"/>'] }), type: 'num', answer: area, unit: 'sq ft', hint: 'Find the rectangle and triangle areas separately, then add.', why: `${w} × ${hr} + ${w} × ${ht} ÷ 2 = ${w * hr} + ${w * ht / 2} = ${area} sq ft` };
    }
  });

  // ---------------- 17.4 ----------------
  add({
    id: '17.4', ch: 17, chapter: 'Geometry', title: 'Volume and surface area',
    game: 'Tank Fill', blurb: 'Size up boxes, cylinders and tanks.',
    learn: {
      big: 'Volume is how much a solid holds, in cubic units. For prisms and cylinders, volume = area of the base × height: a box is V = lwh and a cylinder is V = πr²h. Surface area is the total area of every face, in square units.',
      steps: ['Identify the solid and its base shape.', 'Volume: find the base area, then multiply by the height.', 'Surface area: add the areas of all faces. For a cylinder, SA = 2πr² + 2πrh.', 'Use the radius, which is half the diameter.'],
      example: { prompt: 'Cylinder: radius 3 ft, height 10 ft', lines: ['V = πr²h = π(3)²(10)', 'V = 90π ≈ 282.7 cu ft'] },
      mistakes: ['Using the diameter in place of the radius.', 'Giving volume in square units instead of cubic units.'],
      terms: [['Volume', 'Space inside a solid, in cubic units.'], ['Surface area', 'Total area of all outside faces.'], ['Radius', 'Half the diameter.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 22, 24 and 26: Surface Area and Volume', u: TM }, { t: 'OpenStax Contemporary Mathematics, 10.7 Volume and Surface Area', u: OS('contemporary-mathematics', '10-7-volume-and-surface-area') }],
      keywords: 'volume surface area cylinder prism box rectangular solid cube cubic units radius diameter tank'
    },
    gen(level) {
      const l = ri(2, 15), w = ri(2, 12), h = ri(2, 10);
      const box = `<svg viewBox="0 0 220 140" class="viz" role="img" aria-label="Rectangular box"><path d="M30 50 L130 50 L130 120 L30 120 Z" fill="#E8EEF5" stroke="#0B3C6E" stroke-width="2"/><path d="M30 50 L70 20 L170 20 L130 50 M130 50 L170 20 L170 90 L130 120" fill="#DCE5EF" stroke="#0B3C6E" stroke-width="2"/></svg>`;
      if (level === 1) return { prompt: `A box is ${l} ft long, ${w} ft wide and ${h} ft high. Find its volume.`, viz: box, type: 'num', answer: l * w * h, unit: 'cu ft', hint: 'V = length × width × height.', why: `${l} × ${w} × ${h} = ${l * w * h} cu ft` };
      const r = ri(1, 8), H = ri(2, 15);
      if (level === 2) { const d = Math.random() < 0.5; const V = round(Math.PI * r * r * H, 1); return { prompt: `A cylindrical tank has a ${d ? 'diameter' : 'radius'} of ${d ? 2 * r : r} ft and a height of ${H} ft. Find its volume to the nearest tenth.`, type: 'num', answer: V, tol: 0.15, unit: 'cu ft', hint: d ? 'Halve the diameter first. V = πr²h.' : 'V = πr²h.', why: `π(${r})²(${H}) = ${r * r * H}π ≈ ${fmtFixed(V, 1)} cu ft` }; }
      if (Math.random() < 0.5) { const SA = 2 * (l * w + l * h + w * h); return { prompt: `Find the surface area of a box ${l} ft by ${w} ft by ${h} ft.`, viz: box, type: 'num', answer: SA, unit: 'sq ft', hint: 'Three pairs of faces: 2(lw + lh + wh).', why: `2(${l * w} + ${l * h} + ${w * h}) = ${SA} sq ft` }; }
      const SA = round(2 * Math.PI * r * r + 2 * Math.PI * r * H, 1);
      return { prompt: `Find the surface area of a closed cylinder with radius ${r} in and height ${H} in, to the nearest tenth.`, type: 'num', answer: SA, tol: 0.15, unit: 'sq in', hint: 'Two circles plus the side: 2πr² + 2πrh.', why: `2π(${r})² + 2π(${r})(${H}) ≈ ${fmtFixed(SA, 1)} sq in` };
    }
  });

  // ---------------- 18.1 ----------------
  add({
    id: '18.1', ch: 18, chapter: 'Triangles', title: 'Special triangle relationships',
    game: 'Angle Detective', blurb: 'Use angle facts to find what is missing.',
    learn: {
      big: 'Angle facts solve most triangle puzzles. Complementary angles add to 90°. Supplementary angles add to 180°. Vertical angles are equal. The angles of any triangle add to 180°, and an isosceles triangle has two equal base angles. Similar triangles have equal angles and proportional sides.',
      steps: ['Mark what you know on a sketch.', 'Choose the fact that connects the known angles to the unknown one.', 'Write an equation and solve.'],
      example: { prompt: 'A triangle has angles 47° and 68°. Find the third.', lines: ['Angles add to 180°: 47 + 68 + x = 180', 'x = 180 ' + M + ' 115 = 65°'] },
      mistakes: ['Mixing up complementary (90°) and supplementary (180°).', 'Assuming two angles are equal without a reason.'],
      terms: [['Complementary', 'Two angles that add to 90°.'], ['Supplementary', 'Two angles that add to 180°.'], ['Vertical angles', 'Opposite angles formed by two crossing lines; they are equal.'], ['Congruent', 'Same size and shape.'], ['Similar', 'Same shape; sides in proportion.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 17 and 18: Angles and Triangles', u: TM }, { t: 'OpenStax Contemporary Mathematics, 10.3 Triangles', u: OS('contemporary-mathematics', '10-3-triangles') }],
      keywords: 'angle complementary supplementary vertical triangle sum 180 isosceles equilateral congruent similar exterior angle'
    },
    gen(level) {
      if (level === 1) { const comp = Math.random() < 0.5, a = ri(10, comp ? 80 : 170); return { prompt: `Find the ${comp ? 'complement' : 'supplement'} of a ${a}° angle.`, type: 'num', answer: (comp ? 90 : 180) - a, unit: '°', hint: comp ? 'Complementary angles add to 90°.' : 'Supplementary angles add to 180°.', why: `${comp ? 90 : 180} ${M} ${a} = ${(comp ? 90 : 180) - a}°` }; }
      if (level === 2) { const a = ri(25, 85), b = ri(25, 150 - a), c = 180 - a - b; return { prompt: 'Find the missing angle x.', viz: viz.polygon([[5, 60], [100, 60], [40, 6]], [{ x: 16, y: 56, t: `${a}°` }, { x: 86, y: 56, t: `${b}°` }, { x: 41, y: 18, t: 'x' }]), type: 'num', answer: c, unit: '°', hint: 'The angles of a triangle add to 180°.', why: `180 ${M} ${a} ${M} ${b} = ${c}°` }; }
      if (Math.random() < 0.5) { const top = ri(20, 140) & ~1; const base = (180 - top) / 2; return { prompt: `An isosceles triangle has a top (vertex) angle of ${top}°. Find one base angle.`, type: 'num', answer: base, unit: '°', hint: 'The two base angles are equal and all three add to 180°.', why: `(180 ${M} ${top}) ÷ 2 = ${base}°` }; }
      const a = ri(30, 80), b = ri(30, 80);
      return { prompt: `Two interior angles of a triangle are ${a}° and ${b}°. Find the exterior angle at the third vertex.`, type: 'num', answer: a + b, unit: '°', hint: 'An exterior angle equals the sum of the two remote interior angles.', why: `${a} + ${b} = ${a + b}°` };
    }
  });

  // ---------------- 18.2 ----------------
  const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15]];
  add({
    id: '18.2', ch: 18, chapter: 'Triangles', title: 'Pythagorean theorem',
    game: 'Ramp Builder', blurb: 'Build ramps and braces that meet the code.',
    learn: {
      big: 'In a right triangle, the legs a and b meet at the right angle and the hypotenuse c is across from it. The Pythagorean theorem says a² + b² = c². Special right triangles have shortcuts: in a 45-45-90 triangle the hypotenuse is leg × √2; in a 30-60-90 triangle the hypotenuse is twice the short leg and the long leg is short leg × √3.',
      steps: ['Identify the hypotenuse: the longest side, across from the right angle.', 'Finding the hypotenuse: c = √(a² + b²).', 'Finding a leg: a = √(c² ' + M + ' b²).', 'Round only at the end.'],
      example: { prompt: 'An ADA ramp rises 30 in with a 1:12 slope. How long is the ramp surface?', lines: ['Run = 12 × 30 = 360 in', 'c = √(30² + 360²) = √130,500', 'c ≈ 361.2 in, about 30.1 ft'] },
      mistakes: ['Adding the legs instead of their squares.', 'Using a² + b² = c² when the unknown is a leg. Subtract instead: a² = c² ' + M + ' b².'],
      terms: [['Hypotenuse', 'The side across from the right angle; the longest side.'], ['Legs', 'The two sides that form the right angle.']],
      read: [{ t: 'Technical Mathematics 2e, Module 18: Triangles', u: TM }, { t: 'OpenStax Contemporary Mathematics, 10.8 Right Triangle Trigonometry', u: OS('contemporary-mathematics', '10-8-right-triangle-trigonometry') }],
      keywords: 'pythagorean theorem right triangle hypotenuse leg square root special right triangles 45 45 90 30 60 90 ramp ADA'
    },
    gen(level) {
      if (level === 1) { const [a, b, c] = pick(triples), k = pick([1, 1, 2, 3]); return { prompt: 'Find the hypotenuse.', viz: viz.rightTriangle({ a: `${a * k} ft`, b: `${b * k} ft`, c: 'c' }), type: 'num', answer: c * k, unit: 'ft', hint: 'c = √(a² + b²)', why: `√(${a * k}² + ${b * k}²) = √${(a * k) ** 2 + (b * k) ** 2} = ${c * k} ft` }; }
      if (level === 2) { const [a, b, c] = pick(triples), k = pick([1, 2]); return { prompt: 'Find the missing leg.', viz: viz.rightTriangle({ a: 'a', b: `${b * k} in`, c: `${c * k} in` }), type: 'num', answer: a * k, unit: 'in', hint: 'a = √(c² ' + M + ' b²)', why: `√(${c * k}² ${M} ${b * k}²) = √${(c * k) ** 2 - (b * k) ** 2} = ${a * k} in` }; }
      const t = pick(['ramp', '45', '30']);
      if (t === 'ramp') { const r = ri(6, 30), run = 12 * r, L = round(Math.sqrt(r * r + run * run), 1); return { prompt: `An ADA ramp must have at least 12 in of run for every 1 in of rise. A ramp rises ${r} in. How long is the ramp surface, to the nearest tenth of an inch?`, type: 'num', answer: L, tol: 0.15, unit: 'in', hint: `Run = 12 × ${r} = ${run}. Then use the Pythagorean theorem.`, why: `√(${r}² + ${run}²) ≈ ${fmtFixed(L, 1)} in` }; }
      if (t === '45') { const a = ri(2, 20); const c = round(a * Math.SQRT2, 1); return { prompt: `A 45-45-90 triangle has legs of ${a} cm. Find the hypotenuse to the nearest tenth.`, type: 'num', answer: c, tol: 0.15, unit: 'cm', hint: 'Hypotenuse = leg × √2.', why: `${a}√2 ≈ ${fmtFixed(c, 1)} cm` }; }
      const s = ri(2, 20), long = round(s * Math.sqrt(3), 1), ask = Math.random() < 0.5;
      return { prompt: `A 30-60-90 triangle has a short leg of ${s} m. Find the ${ask ? 'hypotenuse' : 'long leg, to the nearest tenth'}.`, type: 'num', answer: ask ? 2 * s : long, tol: ask ? 1e-6 : 0.15, unit: 'm', hint: ask ? 'Hypotenuse = 2 × short leg.' : 'Long leg = short leg × √3.', why: ask ? `2 × ${s} = ${2 * s} m` : `${s}√3 ≈ ${fmtFixed(long, 1)} m` };
    }
  });

  // ---------------- 19.1 ----------------
  add({
    id: '19.1', ch: 19, chapter: 'Trigonometry', title: 'Trigonometric functions',
    game: 'Trig Tower', blurb: 'Match each ratio to the right sides of the triangle.',
    learn: {
      big: 'For an acute angle in a right triangle: sine = opposite/hypotenuse, cosine = adjacent/hypotenuse, tangent = opposite/adjacent (SOH-CAH-TOA). The reciprocal functions flip these: cosecant = hypotenuse/opposite, secant = hypotenuse/adjacent, cotangent = adjacent/opposite. Angles can be measured in degrees or radians, where 180° = π radians.',
      steps: ['Locate the angle. The opposite side is across from it; the adjacent side touches it (not the hypotenuse).', 'Pick the ratio: SOH-CAH-TOA.', 'For csc, sec and cot, flip sin, cos and tan.', 'Degrees to radians: multiply by π/180. Radians to degrees: multiply by 180/π.'],
      example: { prompt: 'Right triangle with sides 3, 4, 5; angle A is across from 3', lines: ['sin A = 3/5, cos A = 4/5, tan A = 3/4', 'csc A = 5/3, sec A = 5/4, cot A = 4/3'] },
      mistakes: ['Labeling sides from the wrong angle. Opposite and adjacent depend on which angle you use.', 'Leaving the calculator in radian mode when the angle is in degrees.'],
      terms: [['Opposite side', 'Across from the angle.'], ['Adjacent side', 'Next to the angle, not the hypotenuse.'], ['Radian', 'An angle measure; π radians = 180°.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 31 and 34: Trigonometry and Radians', u: TM }, { t: 'OpenStax Algebra and Trigonometry 2e, 7.2 Right Triangle Trigonometry', u: OS('algebra-and-trigonometry-2e', '7-2-right-triangle-trigonometry') }, { t: 'OpenStax Algebra and Trigonometry 2e, 7.1 Angles', u: OS('algebra-and-trigonometry-2e', '7-1-angles') }],
      keywords: 'trigonometric functions sine cosine tangent cosecant secant cotangent SOH CAH TOA ratio opposite adjacent hypotenuse radian degree unit circle'
    },
    gen(level) {
      const [o, a, h] = pick(triples);
      const fns = { sin: [o, h], cos: [a, h], tan: [o, a], csc: [h, o], sec: [h, a], cot: [a, o] };
      if (level === 1 || level === 3) {
        const f = level === 1 ? pick(['sin', 'cos', 'tan']) : pick(['csc', 'sec', 'cot']);
        const [n, d] = fns[f];
        const right = frac(n, d), wrong = Object.keys(fns).filter((k) => k !== f).map((k) => frac(fns[k][0], fns[k][1]));
        return { prompt: `In the triangle, find ${f} A. (A is the angle at the bottom left.)`, viz: viz.rightTriangle({ a: String(o), b: String(a), c: String(h), angle: 'A' }), ...mc(right, CM.shuffle(wrong)), hint: level === 1 ? 'SOH-CAH-TOA. The side opposite A is the vertical leg.' : `${f} is the reciprocal of ${{ csc: 'sin', sec: 'cos', cot: 'tan' }[f]}.`, why: `${f} A = ${right}` };
      }
      if (Math.random() < 0.5) { const [deg, rad] = pick([[30, 'π/6'], [45, 'π/4'], [60, 'π/3'], [90, 'π/2'], [120, '2π/3'], [135, '3π/4'], [150, '5π/6'], [180, 'π'], [270, '3π/2']]); return { prompt: `Convert ${deg}° to radians.`, ...mc(rad, ['π/6', 'π/4', 'π/3', 'π/2', '2π/3', '3π/4'].filter((x) => x !== rad).slice(0, 5)), hint: 'Multiply by π/180 and simplify.', why: `${deg} × π/180 = ${rad}` }; }
      const r = pick([0.5, 1, 1.5, 2, 2.5, 3]); const d = round(r * 180 / Math.PI, 1);
      return { prompt: `Convert ${r} radians to degrees, to the nearest tenth.`, type: 'num', answer: d, tol: 0.15, unit: '°', hint: 'Multiply by 180/π.', why: `${r} × 180/π ≈ ${fmtFixed(d, 1)}°` };
    }
  });

  // ---------------- 19.2 ----------------
  const D = Math.PI / 180;
  add({
    id: '19.2', ch: 19, chapter: 'Trigonometry', title: 'Solving right triangles using sine, cosine, and tangent',
    game: 'Crane Operator', blurb: 'Find heights, reaches and angles on the job site.',
    learn: {
      big: 'To solve a right triangle, use one known side and one known acute angle (or two sides) with sine, cosine or tangent. Write the ratio, plug in what you know, and solve. To find an angle from two sides, use the inverse function: θ = tan⁻¹(opposite/adjacent).',
      steps: ['Label the sides relative to the angle: opposite, adjacent, hypotenuse.', 'Choose the ratio that uses the known side and the unknown side.', 'Solve: multiply, or divide if the unknown is in the denominator.', 'For an angle, use sin⁻¹, cos⁻¹ or tan⁻¹. Calculator in degree mode.'],
      example: { prompt: 'A ladder 20 ft long makes a 70° angle with the ground. How high does it reach?', lines: ['sin 70° = height/20', 'height = 20 sin 70°', 'height ≈ 18.8 ft'] },
      mistakes: ['Choosing a ratio that does not include the unknown side.', 'Rounding too early, which throws off the final answer.'],
      terms: [['Angle of elevation', 'Angle measured up from horizontal.'], ['Inverse trig function', 'Finds an angle from a ratio, like tan⁻¹.']],
      read: [{ t: 'Technical Mathematics 2e, Module 31: Right Triangle Trigonometry', u: TM }, { t: 'Math for Trades, Volume 3: Trigonometry', u: 'https://opentextbc.ca/mathfortrades3/' }],
      keywords: 'solve right triangle sine cosine tangent inverse angle of elevation ladder height distance missing side angle'
    },
    gen(level) {
      const ang = ri(15, 75);
      if (level === 1) { const L = ri(10, 60), h = round(L * Math.sin(ang * D), 1); return { prompt: `A ${L} ft crane boom makes a ${ang}° angle with the ground. How high does its tip reach (vertical leg), to the nearest tenth?`, viz: viz.rightTriangle({ a: 'h', c: `${L} ft`, angle: `${ang}°` }), type: 'num', answer: h, tol: 0.15, unit: 'ft', hint: 'sin = opposite/hypotenuse, so h = hypotenuse × sin.', why: `${L} sin ${ang}° ≈ ${fmtFixed(h, 1)} ft` }; }
      if (level === 2) { const adj = ri(10, 80), h = round(adj * Math.tan(ang * D), 1); return { prompt: `From ${adj} ft away, the angle of elevation to the top of a tower is ${ang}°. How tall is the tower, to the nearest tenth?`, viz: viz.rightTriangle({ a: 'h', b: `${adj} ft`, angle: `${ang}°` }), type: 'num', answer: h, tol: 0.15, unit: 'ft', hint: 'tan = opposite/adjacent, so h = adjacent × tan.', why: `${adj} tan ${ang}° ≈ ${fmtFixed(h, 1)} ft` }; }
      const o = ri(3, 30), a = ri(3, 30), th = round(Math.atan(o / a) / D, 1);
      return { prompt: `A roof rises ${o} in over a run of ${a} in. Find the roof angle, to the nearest tenth of a degree.`, viz: viz.rightTriangle({ a: `${o} in`, b: `${a} in`, angle: 'θ' }), type: 'num', answer: th, tol: 0.15, unit: '°', hint: 'θ = tan⁻¹(opposite/adjacent).', why: `tan⁻¹(${o}/${a}) ≈ ${fmtFixed(th, 1)}°` };
    }
  });
})();
