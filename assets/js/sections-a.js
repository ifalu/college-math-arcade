/* Sections: Chapter 1, Chapter 5, Chapter 7 */
(function () {
  'use strict';
  const { add, mc, ri, pick, nz, fmt, sup, frac, signed, coef, tail, gcd, lcm, round, MINUS: M, viz } = CM;
  const TM = 'https://openoregon.pressbooks.pub/techmath2e/';
  const OS = (book, page) => `https://openstax.org/books/${book}/pages/${page}`;

  // ---------------- 1.1 ----------------
  add({
    id: '1.1', ch: 1, chapter: 'Whole Numbers and Decimals', title: 'Basic operations with whole numbers and decimals',
    game: 'Decimal Dash', blurb: 'Line up the decimal points and race the clock.',
    learn: {
      big: 'Decimals are place value. When you add or subtract, line up the decimal points so tenths add to tenths. When you multiply, multiply as if there were no decimals, then count the decimal places in both factors to place the point.',
      steps: ['Add or subtract: write the numbers so the decimal points line up. Fill empty places with zeros.', 'Multiply: ignore the decimals, multiply, then give the answer as many decimal places as the two factors have together.', 'Divide by a whole number: divide normally and bring the decimal point straight up into the answer.'],
      example: { prompt: '2.35 × 1.2', lines: ['235 × 12 = 2820', '2.35 has 2 decimal places and 1.2 has 1, so the answer needs 3.', 'Answer: 2.820, which is 2.82'] },
      mistakes: ['Lining up the last digits instead of the decimal points when adding.', 'Forgetting to count decimal places in both factors when multiplying.'],
      terms: [['Place value', 'The value of a digit based on its position: ones, tenths, hundredths, and so on.'], ['Rounding', 'Look at the digit to the right of the place you want. If it is 5 or more, round up.']],
      read: [{ t: 'Technical Mathematics 2e, Module 3: Decimals', u: TM }, { t: 'OpenStax Prealgebra 2e, 5.2 Decimal Operations', u: OS('prealgebra-2e', '5-2-decimal-operations') }],
      keywords: 'decimal add subtract multiply divide whole number place value round rounding tenths hundredths line up decimal point'
    },
    gen(level) {
      if (level === 1) {
        const a = ri(12, 99) / 10, b = ri(12, 99) / 10, plus = Math.random() < 0.5;
        const [x, y] = plus ? [a, b] : [Math.max(a, b), Math.min(a, b)];
        const ans = round(plus ? x + y : x - y, 2);
        return { prompt: `${fmt(x)} ${plus ? '+' : M} ${fmt(y)}`, type: 'num', answer: ans, hint: 'Line up the decimal points first.', why: `${fmt(x)} ${plus ? '+' : M} ${fmt(y)} = ${fmt(ans)}` };
      }
      if (level === 2) {
        if (Math.random() < 0.5) {
          const a = ri(11, 49) / 10, b = ri(2, 9) / 10, ans = round(a * b, 3);
          return { prompt: `${fmt(a)} × ${fmt(b)}`, type: 'num', answer: ans, hint: 'Multiply without decimals, then count decimal places in both numbers.', why: `${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}, then place 2 decimal places: ${fmt(ans)}` };
        }
        const q = ri(11, 99) / 10, d = ri(2, 9), dividend = round(q * d, 2);
        return { prompt: `${fmt(dividend)} ÷ ${d}`, type: 'num', answer: q, hint: 'Divide normally and bring the decimal point straight up.', why: `${fmt(dividend)} ÷ ${d} = ${fmt(q)}` };
      }
      const n = ri(10000, 99999) / 10000 * ri(1, 30), place = pick([['tenth', 1], ['hundredth', 2], ['whole number', 0]]);
      const ans = round(n, place[1]);
      return { prompt: `Round ${n.toFixed(4)} to the nearest ${place[0]}.`, type: 'num', answer: ans, hint: 'Look one digit to the right of the place you are rounding to.', why: `${n.toFixed(4)} rounds to ${ans.toFixed(place[1])}` };
    }
  });

  // ---------------- 1.2 ----------------
  add({
    id: '1.2', ch: 1, chapter: 'Whole Numbers and Decimals', title: 'Exponents, roots, and powers of 10',
    game: 'Power Tower', blurb: 'Stack exponents and slide decimal points by powers of 10.',
    learn: {
      big: 'An exponent tells how many times to multiply the base by itself: 2' + sup(4) + ' = 2 × 2 × 2 × 2 = 16. A square root undoes squaring: √49 = 7 because 7' + sup(2) + ' = 49. Multiplying by 10' + sup('n') + ' moves the decimal point n places right; dividing moves it left.',
      steps: ['Write out the repeated multiplication if you are unsure: 3' + sup(3) + ' = 3 × 3 × 3.', 'For a square root, ask which number times itself gives the value.', 'Powers of 10: the exponent equals the number of places the decimal point moves.'],
      example: { prompt: '4.72 × 10' + sup(3), lines: ['Multiplying by 10' + sup(3) + ' moves the decimal point 3 places right.', '4.72 → 47.2 → 472 → 4720', 'Answer: 4720'] },
      mistakes: ['Multiplying the base by the exponent: 3' + sup(2) + ' is 9, not 6.', 'Moving the decimal the wrong way when dividing by a power of 10.'],
      terms: [['Base', 'The number being multiplied.'], ['Exponent', 'How many times the base is used as a factor.'], ['Scientific notation', 'A number written as (a number from 1 to 10) × 10 to a power, like 4.5 × 10' + sup(-4) + '.']],
      read: [{ t: 'Technical Mathematics 2e, Module 11: Scientific Notation', u: TM }, { t: 'OpenStax Prealgebra 2e, 5.7 Square Roots', u: OS('prealgebra-2e', '5-7-simplify-and-use-square-roots') }],
      keywords: 'exponent power base square root powers of ten scientific notation squared cubed'
    },
    gen(level) {
      if (level === 1) {
        if (Math.random() < 0.5) { const b = ri(2, 9), e = b > 5 ? 2 : ri(2, 3); const ans = Math.pow(b, e); return { prompt: `${b}${sup(e)}`, type: 'num', answer: ans, hint: `Multiply ${b} by itself ${e} times.`, why: `${Array(e).fill(b).join(' × ')} = ${ans}` }; }
        const r = ri(2, 15); return { prompt: `√${r * r}`, type: 'num', answer: r, hint: 'Which number times itself gives this?', why: `${r} × ${r} = ${r * r}, so √${r * r} = ${r}` };
      }
      if (level === 2) {
        const n = ri(101, 999) / 100, e = ri(1, 4), mult = Math.random() < 0.5;
        const ans = round(mult ? n * Math.pow(10, e) : n / Math.pow(10, e), 8);
        return { prompt: `${fmt(n)} ${mult ? '×' : '÷'} 10${sup(e)}`, type: 'num', answer: ans, hint: `Move the decimal point ${e} place${e > 1 ? 's' : ''} ${mult ? 'right' : 'left'}.`, why: `Move the decimal ${e} places ${mult ? 'right' : 'left'}: ${fmt(ans, 8)}` };
      }
      const a = ri(11, 99) / 10, e = ri(2, 5), neg = Math.random() < 0.5;
      const val = neg ? (a / Math.pow(10, e)).toFixed(e + 1) : String(round(a * Math.pow(10, e), 2));
      const ex = neg ? -e : e;
      const right = `${fmt(a)} × 10${sup(ex)}`;
      return { prompt: `Write ${val} in scientific notation.`, ...mc(right, [`${fmt(a)} × 10${sup(-ex)}`, `${fmt(a * 10)} × 10${sup(ex - 1)}`, `${fmt(a)} × 10${sup(ex + (neg ? -1 : 1))}`]), hint: 'The first number must be at least 1 and less than 10. Count how far the decimal moves.', why: `${val} = ${right}` };
    }
  });

  // ---------------- 1.3 ----------------
  add({
    id: '1.3', ch: 1, chapter: 'Whole Numbers and Decimals', title: 'Order of operations and problem solving',
    game: 'Order of Operations Showdown', blurb: 'Parentheses first. Then the rest, in the right order.',
    learn: {
      big: 'When an expression has several operations, work in this order: parentheses and other grouping, then exponents, then multiplication and division from left to right, then addition and subtraction from left to right.',
      steps: ['Work inside parentheses or above and below a fraction bar first.', 'Evaluate exponents.', 'Multiply and divide, left to right.', 'Add and subtract, left to right.'],
      example: { prompt: '6 + 4 × 3' + sup(2), lines: ['Exponent first: 3' + sup(2) + ' = 9, so 6 + 4 × 9', 'Multiply: 4 × 9 = 36, so 6 + 36', 'Add: 42'] },
      mistakes: ['Working strictly left to right: 6 + 4 × 3 is 18, not 30.', 'Thinking multiplication always comes before division. They share a step and go left to right.'],
      terms: [['Grouping symbols', 'Parentheses, brackets and fraction bars.'], ['Formula', 'A rule written with variables, like P = 2L + 2W for the perimeter of a rectangle.']],
      read: [{ t: 'Technical Mathematics 2e, Modules 1 and 7: Order of Operations and Formulas', u: TM }, { t: 'OpenStax Contemporary Mathematics, 3.3 Order of Operations', u: OS('contemporary-mathematics', '3-3-order-of-operations') }],
      keywords: 'order of operations PEMDAS parentheses exponents multiply divide add subtract formula evaluate problem solving'
    },
    gen(level) {
      if (level === 1) {
        const a = ri(2, 12), b = ri(2, 9), c = ri(2, 9);
        if (Math.random() < 0.5) return { prompt: `${a} + ${b} × ${c}`, type: 'num', answer: a + b * c, hint: 'Multiply before you add.', why: `${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}` };
        return { prompt: `(${a} + ${b}) × ${c}`, type: 'num', answer: (a + b) * c, hint: 'Parentheses first.', why: `${a} + ${b} = ${a + b}, then × ${c} = ${(a + b) * c}` };
      }
      if (level === 2) {
        const b = ri(2, 6), e = 2, d = ri(2, 9), q = ri(2, 9), a = ri(5, 30);
        const ans = a + Math.pow(b, e) - d * q / q * 1 - 0;
        const div = d * q;
        const val = a + b * b - div / q;
        return { prompt: `${a} + ${b}${sup(2)} ${M} ${div} ÷ ${q}`, type: 'num', answer: val, hint: 'Exponent, then divide, then add and subtract left to right.', why: `${b}${sup(2)} = ${b * b}; ${div} ÷ ${q} = ${d}; ${a} + ${b * b} ${M} ${d} = ${val}` };
      }
      const f = pick(['P', 'A', 'I']);
      if (f === 'P') { const L = ri(5, 30), W = ri(3, 20); return { prompt: `Use P = 2L + 2W to find the perimeter of a rectangle with L = ${L} ft and W = ${W} ft.`, type: 'num', answer: 2 * L + 2 * W, unit: 'ft', hint: 'Multiply first, then add.', why: `2(${L}) + 2(${W}) = ${2 * L} + ${2 * W} = ${2 * L + 2 * W} ft` }; }
      if (f === 'A') { const b = ri(2, 20) * 2, h = ri(3, 15); return { prompt: `Use A = (b × h) ÷ 2 to find the area of a triangle with b = ${b} in and h = ${h} in.`, type: 'num', answer: b * h / 2, unit: 'sq in', hint: 'Multiply inside the parentheses, then divide by 2.', why: `(${b} × ${h}) ÷ 2 = ${b * h} ÷ 2 = ${b * h / 2} sq in` }; }
      const P = ri(2, 20) * 100, R = ri(2, 8), T = ri(1, 5); const I = P * R / 100 * T;
      return { prompt: `Use I = PRT to find the simple interest on $${P} at ${R}% (R = ${R / 100}) for ${T} years.`, type: 'num', answer: I, tol: 0.01, unit: '$', hint: 'Write the percent as a decimal, then multiply all three.', why: `${P} × ${R / 100} × ${T} = $${fmt(I)}` };
    }
  });

  // ---------------- Chapter 5 ----------------
  add({
    id: '5', ch: 5, chapter: 'Signed Numbers', title: 'Signed numbers',
    game: 'Number Line Elevator', blurb: 'Ride up for positives and down for negatives.',
    learn: {
      big: 'Signed numbers sit on a number line: positives to the right of zero, negatives to the left. Adding a positive moves right; adding a negative moves left. Subtracting is adding the opposite. When you multiply or divide, matching signs give a positive and different signs give a negative.',
      steps: ['Add with the same signs: add the sizes and keep the sign.', 'Add with different signs: subtract the sizes and keep the sign of the larger one.', 'Subtract by adding the opposite: 3 ' + M + ' (' + M + '5) = 3 + 5.', 'Multiply or divide: same signs give a positive, different signs give a negative.'],
      example: { prompt: M + '7 + 4', lines: ['Different signs: 7 ' + M + ' 4 = 3', 'The larger size, 7, is negative, so the answer is negative.', 'Answer: ' + M + '3'] },
      mistakes: ['Thinking two negatives always make a positive. That rule is for multiplying and dividing, not adding: ' + M + '3 + (' + M + '4) = ' + M + '7.', 'Forgetting to change both the operation and the sign when subtracting a negative.'],
      terms: [['Absolute value', 'The distance from zero, always positive or zero: |' + M + '6| = 6.'], ['Opposite', 'The number the same distance from zero on the other side: the opposite of 4 is ' + M + '4.'], ['Rational number', 'Any number that can be written as a fraction of integers.']],
      read: [{ t: 'Technical Mathematics 2e, Module 2: Negative Numbers', u: TM }, { t: 'OpenStax Contemporary Mathematics, 3.2 The Integers', u: OS('contemporary-mathematics', '3-2-the-integers') }],
      keywords: 'signed numbers negative positive integers number line absolute value opposite add subtract multiply divide rational numbers chapter 5'
    },
    gen(level) {
      if (level === 1) {
        const a = nz(-9, 9), b = nz(-9, 9), plus = Math.random() < 0.5;
        const ans = plus ? a + b : a - b;
        const moveTo = ans;
        return { prompt: `${fmt(a)} ${plus ? '+' : M} ${signed(b)}`, viz: Math.abs(moveTo) <= 10 ? viz.numberLine(-10, 10, { arrow: [a, moveTo], label: 'Number line showing the move' }) : '', vizAfter: true, type: 'num', answer: ans, hint: plus ? 'Positive: move right. Negative: move left.' : 'Subtracting is adding the opposite.', why: plus ? `${fmt(a)} + ${signed(b)} = ${fmt(ans)}` : `${fmt(a)} ${M} ${signed(b)} = ${fmt(a)} + ${signed(-b)} = ${fmt(ans)}` };
      }
      if (level === 2) {
        const a = nz(-12, 12), b = nz(-9, 9);
        if (Math.random() < 0.5) return { prompt: `${signed(a)} × ${signed(b)}`, type: 'num', answer: a * b, hint: 'Same signs: positive. Different signs: negative.', why: `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}; signs ${(a < 0) === (b < 0) ? 'match, so positive' : 'differ, so negative'}: ${fmt(a * b)}` };
        const p = a * b; return { prompt: `${signed(p)} ÷ ${signed(b)}`, type: 'num', answer: a, hint: 'Same signs: positive. Different signs: negative.', why: `${Math.abs(p)} ÷ ${Math.abs(b)} = ${Math.abs(a)}; result ${fmt(a)}` };
      }
      const a = nz(-9, 9), b = nz(-5, 5), c = nz(-6, 6);
      const ans = a - b * c;
      return { prompt: `${fmt(a)} ${M} ${signed(b)} × ${signed(c)}`, type: 'num', answer: ans, hint: 'Multiply first, then subtract by adding the opposite.', why: `${signed(b)} × ${signed(c)} = ${fmt(b * c)}; ${fmt(a)} ${M} ${signed(b * c)} = ${fmt(ans)}` };
    }
  });

  // ---------------- 7.1 ----------------
  add({
    id: '7.1', ch: 7, chapter: 'Introduction to Algebra', title: 'Variable notation',
    game: 'Variable Vault', blurb: 'Swap numbers into expressions and translate words into algebra.',
    learn: {
      big: 'A variable is a letter that stands for a number. To evaluate an expression, substitute the value for the variable, then follow the order of operations. Translating words into algebra means turning phrases like "5 less than twice a number" into expressions like 2n ' + M + ' 5.',
      steps: ['Replace each variable with its value, in parentheses.', 'Follow the order of operations.', 'For word phrases, find the operation words: sum, difference, product, quotient, less than, more than.'],
      example: { prompt: 'Evaluate 3x + 2 when x = ' + M + '4', lines: ['3(' + M + '4) + 2', M + '12 + 2', 'Answer: ' + M + '10'] },
      mistakes: ['Reading "5 less than a number" as 5 ' + M + ' n. It means n ' + M + ' 5.', 'Dropping the parentheses when substituting a negative: ' + M + '3' + sup(2) + ' is not the same as (' + M + '3)' + sup(2) + '.'],
      terms: [['Variable', 'A letter that represents a number.'], ['Expression', 'Numbers, variables and operations without an equals sign.'], ['Coefficient', 'The number multiplying a variable, like 3 in 3x.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 1.2 Use the Language of Algebra', u: OS('elementary-algebra-2e', '1-2-use-the-language-of-algebra') }, { t: 'OpenStax Contemporary Mathematics, 5.1 Algebraic Expressions', u: OS('contemporary-mathematics', '5-1-algebraic-expressions') }],
      keywords: 'variable notation expression evaluate substitute coefficient translate words phrases algebra'
    },
    gen(level) {
      if (level === 1) { const a = ri(2, 9), b = nz(-10, 10), x = nz(-6, 6); return { prompt: `Evaluate ${coef(a, 'x')}${tail(b)} when x = ${fmt(x)}.`, type: 'num', answer: a * x + b, hint: 'Substitute in parentheses, then multiply before adding.', why: `${a}(${fmt(x)})${tail(b)} = ${fmt(a * x)}${tail(b)} = ${fmt(a * x + b)}` }; }
      if (level === 2) { const a = nz(-4, 4), b = ri(2, 5), x = nz(-5, 5); const ans = x * x + a * b; return { prompt: `Evaluate x${sup(2)} + ab when x = ${fmt(x)}, a = ${fmt(a)}, b = ${b}.`, type: 'num', answer: ans, hint: 'Square the value in parentheses: (' + M + '3)' + sup(2) + ' = 9.', why: `(${fmt(x)})${sup(2)} + (${fmt(a)})(${b}) = ${x * x} + ${fmt(a * b)} = ${fmt(ans)}` }; }
      const k = ri(2, 6), c = ri(2, 9);
      const opts = pick([
        [`${c} less than ${k} times a number`, `${k}n ${M} ${c}`, [`${c} ${M} ${k}n`, `${k}(n ${M} ${c})`, `${k}n + ${c}`]],
        [`${k} times the sum of a number and ${c}`, `${k}(n + ${c})`, [`${k}n + ${c}`, `${k} + n + ${c}`, `${k}n × ${c}`]],
        [`the quotient of a number and ${k}, increased by ${c}`, `n/${k} + ${c}`, [`${k}/n + ${c}`, `n/(${k} + ${c})`, `${c}n/${k}`]],
        [`${c} more than the product of ${k} and a number`, `${k}n + ${c}`, [`${c}n + ${k}`, `${k}(n + ${c})`, `${k} + ${c}n`]]
      ]);
      return { prompt: `Which expression means "${opts[0]}"?`, ...mc(opts[1], opts[2]), hint: '"Less than" and "more than" reverse the order you read them.', why: `"${opts[0]}" is ${opts[1]}` };
    }
  });

  // ---------------- 7.2 ----------------
  add({
    id: '7.2', ch: 7, chapter: 'Introduction to Algebra', title: 'Solve linear equations',
    game: 'Balance Builder', blurb: 'Keep both sides level until x stands alone.',
    learn: {
      big: 'An equation is a balance: both sides are equal. To solve, undo operations in reverse order and always do the same thing to both sides, until the variable is alone. Check by substituting your answer back in.',
      steps: ['Simplify each side: distribute and combine like terms.', 'Move variable terms to one side and numbers to the other by adding or subtracting.', 'Divide both sides by the coefficient of the variable.', 'Check your answer in the original equation.'],
      example: { prompt: '3x + 5 = 20', lines: ['Subtract 5 from both sides: 3x = 15', 'Divide both sides by 3: x = 5', 'Check: 3(5) + 5 = 20'] },
      mistakes: ['Doing an operation to only one side.', 'Dividing only part of a side: in 3x + 6 = 12, dividing by 3 must apply to every term.'],
      terms: [['Equation', 'A statement that two expressions are equal.'], ['Solution', 'The value that makes the equation true.'], ['Inverse operation', 'The operation that undoes another: subtraction undoes addition.']],
      read: [{ t: 'OpenStax Contemporary Mathematics, 5.2 Linear Equations in One Variable', u: OS('contemporary-mathematics', '5-2-linear-equations-in-one-variable-with-applications') }, { t: 'OpenStax Elementary Algebra 2e, Chapter 2', u: OS('elementary-algebra-2e', '2-1-solve-equations-using-the-subtraction-and-addition-properties-of-equality') }],
      keywords: 'solve linear equation balance isolate variable both sides inverse operation check solution one step two step'
    },
    gen(level) {
      const x = nz(-9, 9);
      if (level === 1) {
        if (Math.random() < 0.5) { const a = nz(-12, 12); const c = x + a; return { prompt: `x${tail(a)} = ${fmt(c)}`, viz: viz.balance(`x${tail(a)}`, fmt(c)), type: 'num', answer: x, hint: `Undo ${a < 0 ? 'subtracting' : 'adding'} ${Math.abs(a)} on both sides.`, why: `x = ${fmt(c)} ${a < 0 ? '+' : M} ${Math.abs(a)} = ${fmt(x)}` }; }
        const a = nz(-9, 9); if (a === 1) return this.gen(1); return { prompt: `${coef(a, 'x')} = ${fmt(a * x)}`, viz: viz.balance(coef(a, 'x'), fmt(a * x)), type: 'num', answer: x, hint: `Divide both sides by ${fmt(a)}.`, why: `x = ${fmt(a * x)} ÷ ${signed(a)} = ${fmt(x)}` };
      }
      if (level === 2) { const a = nz(-8, 8) || 2, b = nz(-15, 15), c = a * x + b; const aa = a === 1 || a === -1 ? a * 2 : a; const cc = aa * x + b; return { prompt: `${coef(aa, 'x')}${tail(b)} = ${fmt(cc)}`, viz: viz.balance(`${coef(aa, 'x')}${tail(b)}`, fmt(cc)), type: 'num', answer: x, hint: 'Undo the addition or subtraction first, then divide.', why: `${coef(aa, 'x')} = ${fmt(cc - b)}, so x = ${fmt(cc - b)} ÷ ${signed(aa)} = ${fmt(x)}` }; }
      if (Math.random() < 0.5) { const a = ri(2, 6), b = nz(-6, 6), c = a * (x + b); return { prompt: `${a}(x${tail(b)}) = ${fmt(c)}`, type: 'num', answer: x, hint: 'Distribute or divide both sides by the number outside the parentheses.', why: `x${tail(b)} = ${fmt(c / a)}, so x = ${fmt(x)}` }; }
      const a = ri(3, 9), c = ri(1, a - 1), b = nz(-10, 10), d = (a - c) * x + b;
      return { prompt: `${a}x${tail(b)} = ${c === 1 ? '' : c}x${tail(d)}`, type: 'num', answer: x, hint: 'Get the x terms on one side first.', why: `${a - c}x = ${fmt(d - b)}, so x = ${fmt(x)}` };
    }
  });

  // ---------------- 7.3 ----------------
  add({
    id: '7.3', ch: 7, chapter: 'Introduction to Algebra', title: 'Solving equations with fractions and decimals',
    game: 'Clear the Fractions', blurb: 'Multiply by the LCD and watch the fractions disappear.',
    learn: {
      big: 'Fractions and decimals make equations messy. Multiply every term on both sides by the least common denominator (LCD) to clear fractions, or by 10, 100 and so on to clear decimals. Then solve the simpler equation as usual.',
      steps: ['Find the LCD of all the fractions, or count the most decimal places.', 'Multiply every term on both sides by it.', 'Solve the equation that is left.', 'Check in the original equation.'],
      example: { prompt: 'x/3 + 2 = 6', lines: ['The LCD is 3. Multiply every term by 3: x + 6 = 18', 'Subtract 6: x = 12', 'Check: 12/3 + 2 = 6'] },
      mistakes: ['Multiplying only the fraction term by the LCD and not every term.', 'Using a common denominator that is not the least one, which still works but makes bigger numbers.'],
      terms: [['LCD', 'Least common denominator: the smallest number every denominator divides into.'], ['Clearing fractions', 'Multiplying both sides by the LCD so no fractions remain.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 2.5 Solve Equations with Fractions or Decimals', u: OS('elementary-algebra-2e', '2-5-solve-equations-with-fractions-or-decimals') }],
      keywords: 'equations with fractions decimals LCD least common denominator clear fractions multiply both sides rate work'
    },
    gen(level) {
      if (level === 1) { const a = pick([2, 3, 4, 5, 6, 8]), b = pick([3, 4, 6, 9, 10, 12]); if (a === b) return this.gen(1); const L = lcm(a, b); return { prompt: `What is the LCD of 1/${a} and 1/${b}?`, type: 'num', answer: L, hint: 'List multiples of the larger denominator until the smaller one divides it.', why: `The smallest number both ${a} and ${b} divide into is ${L}.` }; }
      if (level === 2) { const a = pick([2, 3, 4, 5]), x = a * nz(-8, 8), b = nz(-9, 9), c = x / a + b; return { prompt: `x/${a}${tail(b)} = ${fmt(c)}`, type: 'num', answer: x, hint: `Multiply every term by ${a}.`, why: `x${tail(a * b)} = ${fmt(a * c)}, so x = ${fmt(x)}` }; }
      const a = ri(2, 9) / 10, x = nz(-9, 15), b = ri(1, 40) / 10, c = round(a * x + b, 2);
      return { prompt: `${fmt(a)}x + ${fmt(b)} = ${fmt(c)}`, type: 'num', answer: x, hint: 'Multiply every term by 10 to clear the decimals.', why: `${fmt(a * 10)}x + ${fmt(b * 10)} = ${fmt(c * 10)}, so ${fmt(a * 10)}x = ${fmt(round(c * 10 - b * 10, 2))} and x = ${fmt(x)}` };
    }
  });

  // ---------------- 7.5 ----------------
  const interval = (a, ca, b, cb) => `${a === '-inf' ? '(' + M + '∞' : (ca ? '[' : '(') + fmt(a)}, ${b === 'inf' ? '∞)' : fmt(b) + (cb ? ']' : ')')}`;
  add({
    id: '7.5', ch: 7, chapter: 'Introduction to Algebra', title: 'Inequalities and sets',
    game: 'Interval Match', blurb: 'Read the graph and write it in interval notation.',
    learn: {
      big: 'An inequality describes a set of numbers, not just one. Interval notation writes that set with its endpoints: a square bracket [ ] means the endpoint is included (≤ or ≥, a closed dot), and a parenthesis ( ) means it is not (< or >, an open dot). Infinity always gets a parenthesis.',
      steps: ['Find the endpoints on the graph or in the inequality.', 'Closed dot or ≤, ≥: use a bracket. Open dot or <, >: use a parenthesis.', 'Write the smaller number first. Use ∞ or ' + M + '∞ for a ray with no end.'],
      example: { prompt: M + '2 ≤ x < 5', lines: [M + '2 is included: bracket. 5 is not included: parenthesis.', 'Answer: [' + M + '2, 5)'] },
      mistakes: ['Putting a bracket next to infinity.', 'Writing the larger number first.'],
      terms: [['Interval notation', 'A way to write a set of numbers using its endpoints.'], ['Union (∪)', 'Combines two sets: numbers in either one.'], ['Intersection (∩)', 'Numbers in both sets.']],
      read: [{ t: 'OpenStax Elementary Algebra 2e, 2.7 Solve Linear Inequalities', u: OS('elementary-algebra-2e', '2-7-solve-linear-inequalities') }, { t: 'OpenStax Contemporary Mathematics, 1.1 Basic Set Concepts', u: OS('contemporary-mathematics', '1-1-basic-set-concepts') }],
      keywords: 'inequality interval notation set bracket parenthesis open closed circle number line union intersection infinity'
    },
    gen(level) {
      if (level === 1) {
        const a = nz(-6, 6), right = Math.random() < 0.5, closed = Math.random() < 0.5;
        const ans = right ? interval(a, closed, 'inf') : interval('-inf', false, a, closed);
        const sym = right ? (closed ? '≥' : '>') : (closed ? '≤' : '<');
        return { prompt: `Write the graph in interval notation. (It shows x ${sym} ${fmt(a)}.)`, viz: viz.numberLine(-8, 8, { ray: { from: a, dir: right ? 1 : -1, closed }, label: `Graph of x ${sym} ${fmt(a)}` }), ...mc(ans, [right ? interval(a, !closed, 'inf') : interval('-inf', false, a, !closed), right ? interval('-inf', false, a, closed) : interval(a, closed, 'inf'), right ? `${closed ? '[' : '('}${fmt(a)}, ∞]` : `[${M}∞, ${fmt(a)}${closed ? ']' : ')'}`]), hint: 'Closed dot means bracket. Infinity always gets a parenthesis.', why: `x ${sym} ${fmt(a)} is ${ans}` };
      }
      if (level === 2) {
        const a = ri(-6, 1), b = ri(a + 2, 7), ca = Math.random() < 0.5, cb = Math.random() < 0.5;
        const ans = interval(a, ca, b, cb);
        return { prompt: `Write ${fmt(a)} ${ca ? '≤' : '<'} x ${cb ? '≤' : '<'} ${fmt(b)} in interval notation.`, viz: viz.numberLine(-8, 8, { ray: { segments: [{ a, b, ca, cb }] } }), ...mc(ans, [interval(a, !ca, b, cb), interval(a, ca, b, !cb), interval(a, !ca, b, !cb)]), hint: '≤ means included: bracket.', why: ans };
      }
      const a = ri(-6, -1), b = ri(a + 2, 6), ca = Math.random() < 0.5, cb = Math.random() < 0.5;
      const ans = `${interval('-inf', false, a, ca)} ∪ ${interval(b, cb, 'inf')}`;
      return { prompt: `Write "x ${ca ? '≤' : '<'} ${fmt(a)} or x ${cb ? '≥' : '>'} ${fmt(b)}" in interval notation.`, viz: viz.numberLine(-8, 8, { ray: { segments: [{ from: a, dir: -1, closed: ca }, { from: b, dir: 1, closed: cb }] } }), ...mc(ans, [`${interval('-inf', false, a, ca)} ∩ ${interval(b, cb, 'inf')}`, interval(a, ca, b, cb), `${interval('-inf', false, a, !ca)} ∪ ${interval(b, !cb, 'inf')}`]), hint: '"Or" means union (∪): numbers in either piece.', why: ans };
    }
  });

  // ---------------- 7.6 ----------------
  add({
    id: '7.6', ch: 7, chapter: 'Introduction to Algebra', title: 'Solving linear inequalities',
    game: 'Inequality Flip', blurb: 'Solve like an equation. Flip the sign when it matters.',
    learn: {
      big: 'Solve an inequality the same way you solve an equation, with one extra rule: when you multiply or divide both sides by a negative number, reverse the inequality sign.',
      steps: ['Simplify both sides.', 'Add or subtract to get the variable term alone.', 'Divide by the coefficient. If it is negative, flip the sign.', 'Write the answer as an inequality or in interval notation.'],
      example: { prompt: M + '3x + 4 > 19', lines: ['Subtract 4: ' + M + '3x > 15', 'Divide by ' + M + '3 and flip: x < ' + M + '5', 'Interval: (' + M + '∞, ' + M + '5)'] },
      mistakes: ['Forgetting to flip when dividing by a negative.', 'Flipping when subtracting a negative number. Only multiplying or dividing by a negative flips the sign.'],
      terms: [['Solution set', 'All values that make the inequality true.'], ['Reverse the inequality', 'Change < to >, or ≤ to ≥.']],
      read: [{ t: 'OpenStax Contemporary Mathematics, 5.3 Linear Inequalities in One Variable', u: OS('contemporary-mathematics', '5-3-linear-inequalities-in-one-variable-with-applications') }, { t: 'OpenStax Elementary Algebra 2e, 2.7 Solve Linear Inequalities', u: OS('elementary-algebra-2e', '2-7-solve-linear-inequalities') }],
      keywords: 'solve linear inequality flip reverse sign negative divide multiply solution set greater less than'
    },
    gen(level) {
      const ops = ['<', '>', '≤', '≥'], flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
      const op = pick(ops), x = nz(-8, 8);
      if (level === 1) { const a = nz(-9, 9), c = x + a; const ans = `x ${op} ${fmt(x)}`; return { prompt: `Solve: x${tail(a)} ${op} ${fmt(c)}`, ...mc(ans, [`x ${flip[op]} ${fmt(x)}`, `x ${op} ${fmt(c + a)}`, `x ${flip[op]} ${fmt(c + a)}`]), hint: 'Adding or subtracting never flips the sign.', why: ans }; }
      const a = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5]), b = level === 3 ? nz(-12, 12) : 0, c = a * x + b;
      const ans = `x ${a < 0 ? flip[op] : op} ${fmt(x)}`;
      return { prompt: `Solve: ${coef(a, 'x')}${b ? tail(b) : ''} ${op} ${fmt(c)}`, ...mc(ans, [`x ${a < 0 ? op : flip[op]} ${fmt(x)}`, `x ${op} ${fmt(-x)}`, `x ${flip[op]} ${fmt(-x)}`]), hint: a < 0 ? 'You divide by a negative here. Flip the sign.' : 'Dividing by a positive keeps the sign.', why: `${b ? `${coef(a, 'x')} ${op} ${fmt(c - b)}; ` : ''}divide by ${fmt(a)}${a < 0 ? ' and flip' : ''}: ${ans}` };
    }
  });
})();
