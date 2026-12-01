/* Arcade hub */
(function () {
  'use strict';
  const { esc, store } = CM;
  const { ICON, stars, CHAPTERS, PLUS, ORDER } = UI;
  document.getElementById('hdr').innerHTML = UI.header('hub');
  document.getElementById('ftr').innerHTML = UI.footer();
  const all = store.all();
  const earned = ORDER.reduce((n, id) => n + ((all[id] && all[id].stars) || []).reduce((a, b) => a + (b || 0), 0), 0);
  const possible = ORDER.length * 3;
  const row = (id) => {
    const s = UI.sec(id), rec = all[id] || { stars: [0, 0, 0] }, st = rec.stars.reduce((a, b) => a + (b || 0), 0);
    const num = s.plus ? '' : (s.id === '5' ? 'Ch 5' : s.id);
    return `<div class="row"><div class="sec">${num}</div>
      <div class="what"><strong>${esc(s.title)}</strong><span>${esc(s.game)}: ${esc(s.blurb)}${st ? stars(Math.round(st / 3)) : ''}${SC.best(id) ? `<em class="best">Best score ${SC.num(SC.best(id))}</em>` : ''}</span></div>
      <div class="acts">${s.plus ? '' : `<a class="btn" href="explore.html?s=${encodeURIComponent(id)}">${ICON.explore}Explore</a>`}<a class="btn go" href="game.html?s=${encodeURIComponent(id)}">${ICON.play}Play</a></div></div>`;
  };
  document.getElementById('main').innerHTML = `<div class="wrap">
    <section class="hero">
      <h1>Practice every section, your way</h1>
      <p>Each section has a guided activity to explore the idea and a game to practice it. Both are optional and ungraded. Start anywhere.</p>
      <div class="tape" role="img" aria-label="Progress: ${earned} of ${possible} stars earned"><div class="fill" id="fill"></div>${UI.tapeTicks()}<div class="label">${earned} of ${possible} stars</div></div>
      <div class="legend"><span>${ICON.explore.replace('<svg', '<svg width="16" height="16"')} Explore: interactive, step-by-step</span><span>${ICON.play.replace('<svg', '<svg width="16" height="16"')} Play: tutorial, three levels, and two arcade games with high scores</span><span><a href="tutor.html">${ICON.tutor.replace('<svg', '<svg width="16" height="16"')} Textbook Tutor</a>: ask about any section</span></div>
    </section>
    ${CHAPTERS.map((c) => `<section class="chapter" aria-labelledby="ch-${String(c.n).replace(/\W/g, '')}"><header><span class="num">${typeof c.n === 'number' ? 'Chapter ' + c.n : 'Chapters ' + c.n}</span><h2 id="ch-${String(c.n).replace(/\W/g, '')}">${esc(c.t)}</h2></header>${c.ids.map(row).join('')}</section>`).join('')}
    <section class="chapter" id="plus" aria-labelledby="ch-plus"><header><span class="num">College Mathematics+</span><h2 id="ch-plus">Fundamentals arcade</h2></header>
      <p style="color:var(--steel);margin:0 0 6px">Quick drills on the skills every section builds on.</p>${PLUS.map(row).join('')}</section>
    <p><button class="btn quiet" id="reset">Clear my saved stars and scores on this device</button></p>
  </div>`;
  requestAnimationFrame(() => { document.getElementById('fill').style.width = (earned / possible * 100) + '%'; });
  const rb = document.getElementById('reset'); let armed = false;
  rb.onclick = () => { if (!armed) { armed = true; rb.textContent = 'Click again to clear all saved stars and scores'; return; } store.reset(); SC.reset(); location.reload(); };
})();
