/* Game player: tutorial, three levels, results */
(function () {
  'use strict';
  const { esc, check, store, fmt } = CM;
  const { ICON, stars } = UI;
  const LEVELS = [
    { n: 1, name: 'Warm-up', count: 6, desc: '6 questions, hints on' },
    { n: 2, name: 'Build', count: 8, desc: '8 questions' },
    { n: 3, name: 'Challenge', count: null, time: 90, desc: '90-second sprint' }
  ];
  const ARCADE = [
    { key: 'meteor', name: 'Meteor Defense', desc: 'Answer before the question hits the city. Three shields, endless waves.' },
    { key: 'gallery', name: 'Target Gallery', desc: 'Hit the right answer as targets slide past. Beat the clock.' }
  ];
  const sfx = (n) => window.SND && SND.play(n);
  const mult = (c) => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);
  let arc = null; // running arcade game
  const id = UI.param('s') || '1.1';
  const S = UI.sec(id);
  const root = document.getElementById('main');
  if (!S) { root.innerHTML = '<div class="wrap"><p class="panel">That section was not found. <a href="index.html">Back to all sections</a>.</p></div>'; return; }
  document.title = `${S.game} | ${UI.label(S)} | College Mathematics Practice`;

  let st = null; // level state
  let timerId = null;

  function shell(inner, side) {
    root.innerHTML = `<div class="wrap">
      <p class="crumb"><a href="index.html">All sections</a> / ${esc(UI.label(S))}</p>
      <div class="page-head"><div><h1>${esc(S.game)}</h1><p class="sub">${esc(UI.label(S))}: ${esc(S.title)}</p></div>
      <div class="acts" style="display:flex;gap:8px;flex-wrap:wrap">${S.reuse || S.plus ? '' : `<a class="btn" href="explore.html?s=${encodeURIComponent(S.id)}">${ICON.explore}Explore the concept</a>`}<a class="btn" href="tutor.html?s=${encodeURIComponent(S.reuse || S.id)}">${ICON.tutor}Ask the tutor</a></div></div>
      <div class="game-grid"><section class="panel stage" aria-live="polite">${inner}</section><aside class="panel side">${side || sideInfo()}</aside></div></div>`;
  }
  function sideInfo() {
    const rec = store.get(S.id);
    return `<h3>Your progress</h3>${LEVELS.map((L, i) => `<div class="stat"><span>Level ${L.n}: ${L.name}</span>${stars(rec.stars[i] || 0)}</div>`).join('')}
      <p style="margin-top:14px">Practice is optional and is not graded. Stars and scores are saved on this device only.</p>
      <h3 style="margin-top:18px">Best scores</h3>${['meteor', 'gallery', 'L3'].map((m) => { const l = SC.list(S.id, m)[0]; return `<div class="stat"><span>${SC.MODES[m]}</span><b>${l ? SC.num(l.s) + ' <small>' + esc(l.n) + '</small>' : '<small>none yet</small>'}</b></div>`; }).join('')}
      <h3 style="margin-top:18px">Read more</h3><ul class="list">${S.learn.read.map((r) => `<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a></li>`).join('')}</ul>`;
  }

  // ---------------- tutorial ----------------
  function tutorial() {
    const L = S.learn;
    const pages = [
      `<h2>The idea</h2><p style="font-size:1.15rem">${esc(L.big)}</p>`,
      `<h2>How to do it</h2><ol class="list">${L.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`,
      `<h2>Watch one worked example</h2><div class="tut-ex"><div class="p">${esc(L.example.prompt)}</div><ol id="exlines">${L.example.lines.map((l) => `<li class="hidden">${esc(l)}</li>`).join('')}</ol></div><button class="btn" id="reveal">${ICON.next}Show next step</button>`,
      `<h2>Watch out for</h2><ul class="list">${L.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ul><p>Ready? Level 1 gives you hints if you get stuck.</p>`
    ];
    let p = 0;
    const draw = () => {
      shell(`<span class="tag">Quick tutorial, about 1 minute</span>
        <div class="dots" aria-hidden="true">${pages.map((_, i) => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</div>
        ${pages[p]}
        <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">
          ${p > 0 ? `<button class="btn" id="prev">${ICON.back}Back</button>` : ''}
          ${p < pages.length - 1 ? `<button class="btn primary" id="nextp">Next${ICON.next}</button>` : `<button class="btn go" id="start">${ICON.play}Start level 1</button>`}
          <button class="btn quiet" id="skip">Skip tutorial</button>
        </div>`);
      const q = (s) => document.getElementById(s);
      if (q('prev')) q('prev').onclick = () => { p--; draw(); };
      if (q('nextp')) q('nextp').onclick = () => { p++; draw(); };
      if (q('start')) q('start').onclick = () => start(1);
      q('skip').onclick = () => levelPicker();
      if (q('reveal')) q('reveal').onclick = () => { const h = document.querySelector('#exlines li.hidden'); if (h) h.classList.remove('hidden'); if (!document.querySelector('#exlines li.hidden')) { q('reveal').disabled = true; q('reveal').textContent = 'All steps shown'; } };
      const h2 = root.querySelector('h2'); if (h2) { h2.tabIndex = -1; h2.focus({ preventScroll: true }); }
    };
    draw();
  }

  function levelPicker() {
    const rec = store.get(S.id);
    stopArc();
    shell(`<h2>Practice levels</h2><p>Each level gets harder. Play any level, in any order.</p>
      <div style="display:grid;gap:12px;max-width:560px">${LEVELS.map((L, i) => `<button class="btn ${i === 0 ? 'go' : ''}" data-lv="${L.n}" style="justify-content:space-between;min-height:60px"><span><b style="font-family:var(--f-head);font-size:1.25rem">Level ${L.n}: ${L.name}</b><br><small style="font-weight:500">${L.desc}</small></span>${stars(rec.stars[i] || 0)}</button>`).join('')}</div>
      <h2 style="margin-top:28px">Arcade</h2><p>Same math, played for points. Build combos to multiply your score and beat your best.</p>
      <div class="arc-pick">${ARCADE.map((A) => { const b = SC.list(S.id, A.key)[0]; return `<button class="arc-card k-${A.key}" data-arc="${A.key}"><span class="art" aria-hidden="true">${(A.key === 'meteor' ? METEOR_ART : GALLERY_ART).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')}</span><b>${A.name}</b><small>${A.desc}</small><span class="hi">${b ? 'High score ' + SC.num(b.s) + ' by ' + esc(b.n) : 'No high score yet'}</span></button>`; }).join('')}</div>
      <p style="margin-top:18px"><button class="btn quiet" id="tut">Replay the tutorial</button></p>`);
    root.querySelectorAll('[data-lv]').forEach((b) => (b.onclick = () => start(+b.dataset.lv)));
    root.querySelectorAll('[data-arc]').forEach((b) => (b.onclick = () => runArcade(b.dataset.arc)));
    document.getElementById('tut').onclick = tutorial;
  }

  // ---------------- levels ----------------
  function start(n) {
    clearInterval(timerId);
    const L = LEVELS[n - 1];
    stopArc();
    st = { L, n, i: 0, results: [], correct: 0, streak: 0, best: 0, tries: 0, last: '', q: null, timeLeft: L.time || 0, done: false, score: 0, qT: 0 };
    if (window.SND) SND.mood(L.time ? 'arcade' : null);
    if (L.time) timerId = setInterval(() => { st.timeLeft--; const t = document.getElementById('timer'); if (t) { t.textContent = st.timeLeft + 's'; t.classList.toggle('low', st.timeLeft <= 10); } if (st.timeLeft <= 5 && st.timeLeft > 0) sfx('tick'); if (st.timeLeft <= 0) { clearInterval(timerId); finish(); } }, 1000);
    nextQ();
  }
  function newQ() {
    let q, guard = 0;
    do { q = S.gen(st.n); guard++; } while (q.prompt === st.last && guard < 10);
    st.last = q.prompt; return q;
  }
  function meter() {
    const total = st.L.count || Math.max(10, st.results.length + 1);
    return `<div class="qmeter" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${st.results[i] === true ? 'ok' : st.results[i] === false ? 'no' : i === st.results.length ? 'now' : ''}"></i>`).join('')}</div>`;
  }
  function sideLive() {
    return `<h3>Level ${st.n}: ${st.L.name}</h3>
      ${st.L.time ? `<div class="stat"><span>Time left</span><b id="timer" class="timer">${st.timeLeft}s</b></div>` : `<div class="stat"><span>Question</span><b>${Math.min(st.results.length + 1, st.L.count)} / ${st.L.count}</b></div>`}
      <div class="stat"><span>Score</span><b id="lscore" class="score">${SC.num(st.score)}</b></div>
      <div class="stat"><span>Multiplier</span><b>x${mult(st.streak)}</b></div>
      <div class="stat"><span>Correct</span><b>${st.correct}</b></div>
      <div class="stat"><span>Streak</span><b class="streak">${st.streak >= 3 ? ICON.flame : ''}${st.streak}</b></div>
      <p style="margin-top:14px"><button class="btn quiet" id="quit">Stop and choose another level</button></p>`;
  }
  function nextQ() {
    if (st.done) return;
    if (st.L.count && st.results.length >= st.L.count) return finish();
    st.q = newQ(); st.tries = 0; st.qT = performance.now();
    const q = st.q;
    const input = q.type === 'choice'
      ? `<div class="choices" role="group" aria-label="Answer choices">${q.choices.map((c) => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`
      : `<form class="answer" id="af" autocomplete="off"><label class="sr" for="ans">Your answer</label><input id="ans" inputmode="${q.type === 'num' ? 'decimal' : 'text'}" placeholder="${q.type === 'pair' ? '(x, y)' : q.type === 'fraction' ? 'a/b' : ''}" aria-describedby="fb"><span class="unit">${esc(q.unit || '')}</span><button class="btn primary" type="submit">Check</button></form>`;
    shell(`${meter()}${q.tag ? `<span class="tag">${esc(q.tag)}</span>` : ''}<div class="prompt">${esc(q.prompt)}</div>${q.viz || ''}${input}<div id="fb" class="feedback" role="status"></div><div id="nx" style="margin-top:14px"></div>`, sideLive());
    document.getElementById('quit').onclick = () => { clearInterval(timerId); st.done = true; if (window.SND) SND.mood(null); levelPicker(); };
    if (q.type === 'choice') root.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => submit(b.dataset.c, b)));
    else { const f = document.getElementById('af'); f.onsubmit = (e) => { e.preventDefault(); submit(document.getElementById('ans').value); }; document.getElementById('ans').focus(); }
  }
  function feedback(kind, title, text) {
    const fb = document.getElementById('fb'); fb.className = `feedback show ${kind}`; fb.innerHTML = `<b>${esc(title)}</b>${esc(text || '')}`;
  }
  function submit(raw, btn) {
    if (st.done) return;
    const q = st.q, r = check(q, raw);
    if (r.partial) { feedback('hint', 'Almost', r.message); return; }
    const badFormat = q.type === 'num' ? isNaN(CM.parseNumber(raw)) : q.type === 'pair' ? !CM.parsePair(raw) : q.type === 'fraction' ? !CM.parseFraction(raw) : false;
    if (badFormat) { feedback('hint', 'Check your format', r.message || 'Enter your answer in the box.'); return; }
    st.tries++;
    if (r.ok) {
      const first = st.tries === 1;
      st.results.push(first); if (first) { st.correct++; st.streak++; st.best = Math.max(st.best, st.streak); } else st.streak = 0;
      if (btn) btn.classList.add('right');
      const quick = Math.max(0, 1 - (performance.now() - st.qT) / 20000);
      const pts = first ? (100 + Math.round(50 * quick)) * mult(st.streak) : 40; st.score += pts;
      const ls = document.getElementById('lscore'); if (ls) ls.textContent = SC.num(st.score);
      sfx('correct'); if (first && [3, 6, 10].includes(st.streak)) sfx('streak');
      feedback('ok', (first ? pick(['Correct.', 'Nice work.', 'That is it.', 'Exactly right.']) : 'Correct on the second try.') + `  +${pts}${first && mult(st.streak) > 1 ? ' (x' + mult(st.streak) + ')' : ''}`, q.why ? ' ' + q.why : '');
      lockAndNext(st.L.time ? 700 : 0);
      return;
    }
    if (btn) btn.classList.add('wrong');
    sfx('wrong');
    const canRetry = q.type !== 'choice' && st.tries < 2 && st.n < 3;
    if (canRetry) { feedback('hint', 'Not yet. Try once more.', q.hint || ''); const a = document.getElementById('ans'); if (a) { a.select(); } return; }
    st.results.push(false); st.streak = 0;
    if (q.type === 'choice') root.querySelectorAll('[data-c]').forEach((b) => { if (b.dataset.c === q.answer) b.classList.add('right'); });
    feedback('no', 'Here is how it works.', ' ' + (q.why || ''));
    lockAndNext(st.L.time ? 1400 : 0);
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function lockAndNext(auto) {
    root.querySelectorAll('.choices button, #af input, #af button').forEach((el) => (el.disabled = true));
    if (auto) { setTimeout(nextQ, auto); return; }
    const nx = document.getElementById('nx');
    const last = st.L.count && st.results.length >= st.L.count;
    nx.innerHTML = `<button class="btn go" id="nextq">${last ? 'See results' : 'Next question'}${ICON.next}</button>`;
    const b = document.getElementById('nextq'); b.onclick = nextQ; b.focus();
  }
  function finish() {
    if (st.done) return; st.done = true; clearInterval(timerId);
    const n = st.results.length, acc = n ? st.correct / n : 0;
    let s = 0;
    if (st.L.time) s = st.correct >= 10 ? 3 : st.correct >= 6 ? 2 : st.correct >= 3 ? 1 : 0;
    else s = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0;
    const rec = store.get(S.id); rec.stars[st.n - 1] = Math.max(rec.stars[st.n - 1] || 0, s); rec.best = Math.max(rec.best || 0, st.best); store.save(S.id, rec);
    if (window.SND) SND.mood(null);
    sfx(s >= 2 ? 'fanfare' : 'level');
    const msg = s === 3 ? 'Excellent. You have this level down.' : s === 2 ? 'Solid. One more round could make it automatic.' : s === 1 ? 'Getting there. Review the idea, then try again.' : 'This one needs another look. Start with the Explore activity.';
    shell(`<div class="result"><span class="tag">Level ${st.n}: ${st.L.name} complete</span>
      <div class="big">${st.correct}${st.L.time ? '' : ' / ' + n}</div><p>${st.L.time ? 'correct in 90 seconds' : 'correct on the first try'}. Best streak: ${st.best}.</p>
      ${stars(s)}<p style="margin-top:12px">${msg}</p>
      <div class="scorebox"><div><small>Score</small><b>${SC.num(st.score)}</b></div><div id="hsarea"></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
        ${st.n < 3 ? `<button class="btn go" id="nxl">${ICON.play}Play level ${st.n + 1}</button>` : ''}
        <button class="btn primary" id="again">Replay level ${st.n}</button>
        ${S.plus ? '' : `<a class="btn" href="explore.html?s=${encodeURIComponent(S.id)}">${ICON.explore}Explore the concept</a>`}
        <a class="btn quiet" href="index.html">All sections</a></div></div>`);
    if (document.getElementById('nxl')) document.getElementById('nxl').onclick = () => start(st.n + 1);
    document.getElementById('again').onclick = () => start(st.n);
    highScore('L' + st.n, st.score);
  }

  // ---------------- high scores ----------------
  function highScore(mode, score) {
    const area = document.getElementById('hsarea'); if (!area) return;
    const table = (hi) => `<h3>${esc(SC.MODES[mode])}: top 5 on this device</h3>${SC.table(S.id, mode, hi)}`;
    if (!SC.qualifies(S.id, mode, score)) { area.innerHTML = table(-1); return; }
    area.innerHTML = `<form class="ini" id="ini" autocomplete="off"><b>New high score</b><label for="inits">Your initials (up to 3 letters)</label>
      <div style="display:flex;gap:8px"><input id="inits" maxlength="3" value="${esc(SC.initials.get())}" spellcheck="false" autocapitalize="characters"><button class="btn go" type="submit">Save score</button></div>
      <small>Initials stay on this device. Do not use your full name.</small></form>`;
    const inp = document.getElementById('inits'); inp.focus(); inp.select();
    inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    document.getElementById('ini').onsubmit = (e) => { e.preventDefault(); const v = inp.value || 'YOU'; SC.initials.set(v); const rank = SC.add(S.id, mode, v, score); sfx('pop'); area.innerHTML = table(rank); const sd = root.querySelector('aside.side'); if (sd) sd.innerHTML = sideInfo(); };
  }

  // ---------------- arcade ----------------
  const METEOR_ART = '<svg viewBox="0 0 120 70"><rect width="120" height="70" fill="#0B3C6E"/><g fill="#7D93AB"><circle cx="14" cy="10" r="1"/><circle cx="60" cy="6" r="1"/><circle cx="104" cy="14" r="1"/><circle cx="36" cy="24" r="1"/></g><path d="M40 10l26 20" stroke="#F2B705" stroke-width="3" stroke-linecap="round" opacity=".5"/><rect x="58" y="22" width="26" height="16" rx="3" fill="#FFFFFF" stroke="#F2B705" stroke-width="2"/><path d="M0 70V56h10v-8h12v8h10v-12h14v12h10v-6h12v6h10v-14h14v14h12v-8h16v22z" fill="#0A2A4D"/><path d="M60 62L71 38" stroke="#F2B705" stroke-width="2"/></svg>';
  const GALLERY_ART = '<svg viewBox="0 0 120 70"><rect width="120" height="70" fill="#F6F8FA"/><path d="M0 24h120M0 48h120" stroke="#DCE5EF" stroke-width="2"/><g stroke="#16222F" stroke-width="2"><rect x="10" y="6" width="34" height="14" rx="7" fill="#FFFFFF"/><rect x="62" y="30" width="34" height="14" rx="7" fill="#F2B705"/><rect x="30" y="52" width="34" height="14" rx="7" fill="#FFFFFF"/></g><g stroke="#B3261E" stroke-width="2" fill="none"><circle cx="79" cy="37" r="12"/><path d="M79 21v8M79 45v8M63 37h8M87 37h8"/></g></svg>';
  function stopArc() { if (arc) { arc.stop(); arc = null; } }
  function runArcade(key) {
    clearInterval(timerId); if (st) st.done = true; stopArc();
    const A = ARCADE.find((x) => x.key === key);
    if (window.SND) SND.mood('arcade');
    shell(`<div id="arcade-host"></div>`, `<h3>${esc(A.name)}</h3><p>${esc(A.desc)}</p><h3 style="margin-top:16px">Top 5 on this device</h3><div id="side-hs">${SC.table(S.id, key)}</div>
      <h3 style="margin-top:16px">Scoring</h3><ul class="list"><li>Every hit: 100 points plus a speed bonus.</li><li>3 in a row doubles points, 6 triples, 10 quadruples.</li><li>${key === 'meteor' ? 'Each wave cleared earns a bonus.' : 'Each hit adds 2 seconds. Each miss costs 50 points.'}</li></ul>`);
    arc = ARC[key](S, document.getElementById('arcade-host'), (r) => { arc = null; arcadeOver(A, r); });
  }
  function arcadeOver(A, r) {
    if (window.SND) SND.mood(null);
    const rec = store.get(S.id); rec.arcade = rec.arcade || {}; rec.arcade[A.key] = Math.max(rec.arcade[A.key] || 0, r.score); store.save(S.id, rec);
    const acc = r.correct + r.wrong ? Math.round((100 * r.correct) / (r.correct + r.wrong)) : 0;
    shell(`<div class="result"><span class="tag">${esc(A.name)}: game over</span>
      <div class="big">${SC.num(r.score)}</div><p>points. ${esc(r.line)} Accuracy ${acc}%.</p>
      <div class="scorebox"><div id="hsarea"></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
        <button class="btn go" id="again">${ICON.play}Play again</button>
        <button class="btn primary" id="other">Try ${esc(ARCADE.find((x) => x.key !== A.key).name)}</button>
        <button class="btn" id="levels">Practice levels</button>
        ${S.plus ? '' : `<a class="btn" href="explore.html?s=${encodeURIComponent(S.id)}">${ICON.explore}Explore the concept</a>`}</div></div>`);
    document.getElementById('again').onclick = () => runArcade(A.key);
    document.getElementById('other').onclick = () => runArcade(ARCADE.find((x) => x.key !== A.key).key);
    document.getElementById('levels').onclick = levelPicker;
    highScore(A.key, r.score);
  }

  if (UI.param('mode') && ARCADE.find((x) => x.key === UI.param('mode'))) runArcade(UI.param('mode'));
  else if (UI.param('level')) start(Math.min(3, Math.max(1, +UI.param('level'))));
  else if (store.get(S.id).stars.some((x) => x > 0)) levelPicker();
  else tutorial();
})();
