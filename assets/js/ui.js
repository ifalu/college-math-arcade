/* Shared page chrome, icons and navigation helpers */
(function () {
  'use strict';
  const ORDER = ['1.1', '1.2', '1.3', '5', '7.1', '7.2', '7.3', '7.5', '7.6', '10.1', '10.2', '10.3', '10.4', '8.2', '3.1', '3.2', '17.2', '17.4', '18.1', '18.2', '19.1', '19.2', '4.1', '4.2', '4.4', '4.5', '6.1', '6.2', '6.3'];
  const PLUS = ['plus-fractions', 'plus-integers', 'plus-order', 'plus-percent', 'plus-rounding', 'plus-mix'];
  const CHAPTERS = [
    { n: 1, t: 'Whole numbers and decimals', ids: ['1.1', '1.2', '1.3'] },
    { n: 5, t: 'Signed numbers', ids: ['5'] },
    { n: 7, t: 'Introduction to algebra', ids: ['7.1', '7.2', '7.3', '7.5', '7.6'] },
    { n: 10, t: 'Systems of linear equations', ids: ['10.1', '10.2', '10.3', '10.4'] },
    { n: '8 & 3', t: 'Proportion and percent', ids: ['8.2', '3.1', '3.2'] },
    { n: 17, t: 'Polygons, volume and surface area', ids: ['17.2', '17.4'] },
    { n: 18, t: 'Triangles', ids: ['18.1', '18.2'] },
    { n: 19, t: 'Right triangle trigonometry', ids: ['19.1', '19.2'] },
    { n: 4, t: 'Measurement', ids: ['4.1', '4.2', '4.4', '4.5'] },
    { n: 6, t: 'Statistics', ids: ['6.1', '6.2', '6.3'] }
  ];
  const ICON = {
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 5l12 7-12 7z" stroke-linejoin="round"/></svg>',
    explore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h16M6 16l4-6 4 3 4-7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="6" r="2"/></svg>',
    tutor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z" stroke-linejoin="round"/><path d="M12 6v14"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="#B35C00" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z"/></svg>',
    star: (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#F2B705' : '#FFFFFF'}" stroke="#16222F" stroke-width="1.4" stroke-linejoin="round"/></svg>`
  };
  const stars = (n, of = 3) => `<span class="stars" aria-label="${n} of ${of} stars">${Array.from({ length: of }, (_, i) => ICON.star(i < n)).join('')}</span>`;
  const param = (k) => new URLSearchParams(location.search).get(k);
  const sec = (id) => CM.sections.find((s) => s.id === id);
  const label = (s) => (s.plus ? s.title : (s.id === '5' ? 'Chapter 5' : 'Section ' + s.id));
  function header(current) {
    const link = (href, text, key) => `<a href="${href}"${current === key ? ' aria-current="page"' : ''}>${text}</a>`;
    return `<a class="sr" href="#main">Skip to content</a><div class="bar"><div class="wrap"><a class="brand" href="index.html">College Mathematics Practice</a><nav aria-label="Main">${link('index.html', 'All sections', 'hub')}${link('index.html#plus', 'College Mathematics+', 'plus')}${link('tutor.html', 'Textbook Tutor', 'tutor')}</nav></div></div>`;
  }
  function footer() {
    return `<footer class="site"><div class="wrap"><p>Optional practice for College Mathematics. Everything runs in your browser. Nothing you type is sent anywhere, and progress is saved only on this device.</p><p>Built to accompany open textbooks: Technical Mathematics 2e (Morgan Chase, CC BY-NC-SA 4.0) and OpenStax (CC BY-NC-SA 4.0). Fonts: Barlow (SIL Open Font License).</p></div></footer>`;
  }
  // ruler ticks for the tape-measure element
  function tapeTicks(n = 120) {
    let s = '<svg class="ticks" viewBox="0 0 1200 56" preserveAspectRatio="none" aria-hidden="true">';
    for (let i = 0; i <= n; i++) { const x = (i / n) * 1200, h = i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 10; s += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#16222F" stroke-width="${i % 10 === 0 ? 2 : 1}"/>`; if (i % 10 === 0 && i > 0 && i < n) s += `<text x="${x + 3}" y="44" font-size="14" font-family="Barlow Condensed, sans-serif" font-weight="700" fill="#16222F">${i / 10}</text>`; }
    return s + '</svg>';
  }
  window.UI = { ORDER, PLUS, CHAPTERS, ICON, stars, param, sec, label, header, footer, tapeTicks };
})();
