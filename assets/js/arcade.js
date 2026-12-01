/* Arcade modes built on each section's question generator.
   Meteor Defense: answer before the question lands. Target Gallery: hit the right answer as it slides by. */
(function () {
  'use strict';
  const { esc, check, fmt, shuffle, round } = CM;
  const sfx = (n) => window.SND && SND.play(n);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mult = (c) => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);
  const num = (n) => Math.round(n).toLocaleString('en-US');

  // ---------- answers as text, and believable wrong answers ----------
  function show(q, v) {
    if (q.type === 'pair') return `(${fmt(v[0])}, ${fmt(v[1])})`;
    if (q.type === 'fraction') return v[1] === 1 ? fmt(v[0]) : `${v[0] < 0 ? CM.MINUS : ''}${Math.abs(v[0])}/${v[1]}`;
    if (q.type === 'choice') return String(v);
    const u = q.unit || '';
    const s = q.tol && q.tol >= 0.009 && q.tol < 1 ? CM.fmtFixed(v, q.tol < 0.05 ? 2 : 1) : fmt(v, 8);
    return u === '$' ? '$' + s : /^(%|°)/.test(u) ? s + u : u ? `${s} ${u}` : s;
  }
  function options(q, n = 4) {
    const right = show(q, q.answer);
    if (q.type === 'choice') { const o = shuffle(q.choices.slice()).slice(0, n); if (!o.includes(right)) o[0] = right; return { right, opts: shuffle(o) }; }
    const seen = new Set([right]), out = [right];
    const push = (v) => { const s = show(q, v); if (!seen.has(s) && s.indexOf('NaN') < 0 && s.indexOf('Infinity') < 0) { seen.add(s); out.push(s); } };
    let cands = [];
    if (q.type === 'pair') { const [x, y] = q.answer; cands = [[y, x], [-x, y], [x, -y], [x + 1, y], [x, y - 1], [x - 1, y + 1], [-y, -x]]; }
    else if (q.type === 'fraction') { const [a, b] = q.answer; cands = [[b, a], [a + 1, b], [a, b + 1], [Math.max(1, a - 1), b], [a + b, b], [a, b * 2]].filter((f) => f[1] > 0 && Math.abs(f[0] / f[1] - a / b) > 1e-9); }
    else {
      const a = q.answer, tolOn = q.tol && q.tol >= 0.009;
      const mag = a === 0 ? 1 : Math.pow(10, Math.floor(Math.log10(Math.abs(a))));
      const step = tolOn ? Math.max(q.tol * 6, Math.abs(a) * 0.08, 0.1) : Number.isInteger(a) ? Math.max(1, Math.round(mag / 10)) : mag;
      const r = (v) => (tolOn ? round(v, q.tol < 0.05 ? 2 : 1) : round(v, 8));
      cands = [a * 10, a / 10, -a, a + step, a - step, a * 2, a / 2, a + 2 * step, a - 3 * step].map(r).filter((v) => Math.abs(v - a) > (q.tol || 0) * 1.5 + 1e-9 && (a < 0 || v >= 0 || Math.random() < 0.3));
    }
    for (const c of shuffle(cands)) { if (out.length >= n) break; push(c); }
    let k = 2; while (out.length < n && k < 40) { if (q.type === 'num') push(round(q.answer + k * (k % 2 ? 1 : -1) * (Number.isInteger(q.answer) ? 1 : Math.pow(10, Math.floor(Math.log10(Math.abs(q.answer) || 1)))), 8)); else if (q.type === 'fraction') push([q.answer[0] + k, q.answer[1] + 1]); else push([q.answer[0] + k, q.answer[1] - k]); k++; }
    return { right, opts: shuffle(out) };
  }
  const isBad = (q, raw) => (q.type === 'num' ? isNaN(CM.parseNumber(raw)) : q.type === 'pair' ? !CM.parsePair(raw) : q.type === 'fraction' ? !CM.parseFraction(raw) : false);
  function newQ(S, lv, last) { let q, g = 0; do { q = S.gen(lv); g++; } while (q.prompt === last && g < 10); return q; }
  function floatPts(host, x, y, text, cls = '') {
    const el = document.createElement('div'); el.className = 'pts ' + cls; el.textContent = text; el.style.left = x + 'px'; el.style.top = y + 'px';
    host.appendChild(el); setTimeout(() => el.remove(), 900);
  }
  const HEART = (on) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="${on ? '#F2B705' : 'none'}" stroke="${on ? '#F2B705' : '#7D93AB'}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

  // ======================= METEOR DEFENSE =======================
  function meteor(S, host, done) {
    const st = { score: 0, combo: 0, best: 0, shields: 3, wave: 1, cleared: 0, correct: 0, wrong: 0, y: 0, dur: 12, q: null, last: '', over: false, paused: false, hold: false, t0: 0, x: 0 };
    host.innerHTML = `<div class="arc met">
      <div class="hud"><div><small>Score</small><b id="m-score">0</b></div><div><small>Wave</small><b id="m-wave">1</b></div><div><small>Combo</small><b id="m-combo">x1</b></div><div><small>Shields</small><b id="m-sh" class="sh"></b></div>
        <div class="hud-acts"><button class="btn small" id="m-pause" type="button">Pause</button><button class="btn small quiet" id="m-quit" type="button">End game</button></div></div>
      <div class="sky" id="sky">
        <svg class="laser" id="laser" aria-hidden="true"><line id="beam" x1="0" y1="0" x2="0" y2="0"/></svg>
        <div class="meteor" id="met" role="group" aria-label="Incoming question"><div class="fuse" aria-hidden="true"><i id="fuse"></i></div><div class="mq" id="mq"></div></div>
        <svg class="city" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62h40V40h30v22h28V30h44v32h22V50h36v12h30V22h50v40h26V44h34v18h40V34h36v28h22V48h44v14h32V26h48v36h24V40h34v22h30V54h40v8h28V36h42v26h32V46h36v16h40V30h30v32h38v28z" fill="#0A2A4D"/><path d="M0 62h1000" stroke="#F2B705" stroke-width="2" stroke-dasharray="10 8"/></svg>
        <div class="turret" aria-hidden="true"></div>
        <div class="banner" id="ban" role="status"></div>
      </div>
      <div class="met-in" id="min"></div>
      <p class="arc-help">Answer the falling question before it reaches the city. Wrong answers make it fall faster. Every 5 hits starts a new wave.</p></div>`;
    const $ = (s) => host.querySelector(s);
    const sky = $('#sky'), met = $('#met');
    const hud = () => { $('#m-score').textContent = num(st.score); $('#m-wave').textContent = st.wave; $('#m-combo').textContent = 'x' + mult(st.combo); $('#m-sh').innerHTML = [0, 1, 2].map((i) => HEART(i < st.shields)).join(''); };
    function banner(text, ms = 1300) { const b = $('#ban'); b.innerHTML = text; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), ms); }
    const lvl = () => (st.wave <= 2 ? 1 : st.wave <= 4 ? 2 : 3);
    function spawn() {
      st.q = newQ(S, lvl(), st.last); st.last = st.q.prompt; st.y = 0; st.hold = false;
      const q = st.q, len = q.prompt.length;
      st.dur = Math.max(6 + len / 18 + (q.viz ? 4 : 0), (11 + len / 9 + (q.viz ? 7 : 0)) * Math.pow(0.9, st.wave - 1));
      met.className = 'meteor'; met.querySelector('#mq').innerHTML = `<div class="p">${esc(q.prompt)}</div>${q.viz ? `<div class="v">${q.viz}</div>` : ''}`;
      const w = sky.clientWidth, mw = Math.min(380, w - 24);
      met.style.width = mw + 'px'; st.x = 12 + Math.random() * Math.max(0, w - mw - 24); met.style.left = st.x + 'px';
      const box = $('#min');
      if (q.type === 'choice') {
        box.innerHTML = `<div class="choices" role="group" aria-label="Answer choices">${q.choices.map((c, i) => `<button type="button" data-c="${esc(c)}"><kbd>${i + 1}</kbd> ${esc(c)}</button>`).join('')}</div><div class="met-msg" id="mmsg" role="status"></div>`;
        box.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => fire(b.dataset.c, b)));
      } else {
        const prev = box.querySelector('#mans');
        if (!prev) { box.innerHTML = `<form class="answer" id="mf" autocomplete="off"><label class="sr" for="mans">Your answer</label><input id="mans" inputmode="${q.type === 'num' ? 'decimal' : 'text'}"><span class="unit" id="munit"></span><button class="btn go" type="submit">Fire</button></form><div class="met-msg" id="mmsg" role="status"></div>`; box.querySelector('#mf').onsubmit = (e) => { e.preventDefault(); fire(box.querySelector('#mans').value); }; }
        const inp = box.querySelector('#mans'); inp.value = ''; inp.placeholder = q.type === 'pair' ? '(x, y)' : q.type === 'fraction' ? 'a/b' : 'Type your answer'; inp.setAttribute('inputmode', q.type === 'num' ? 'decimal' : 'text');
        box.querySelector('#munit').textContent = q.unit || ''; box.querySelector('#mmsg').textContent = ''; inp.focus({ preventScroll: true });
      }
      place();
    }
    function place() {
      const H = sky.clientHeight - 70, mh = met.offsetHeight, top = reduce ? 14 : 8 + st.y * Math.max(0, H - mh - 8);
      met.style.transform = `translateY(${top}px)`;
      $('#fuse').style.width = Math.max(0, (1 - st.y) * 100) + '%';
      met.classList.toggle('danger', st.y > 0.72);
    }
    function msg(t) { const m = $('#mmsg'); if (m) m.textContent = t; }
    function fire(raw, btn) {
      if (st.over || st.hold || st.paused) return;
      const q = st.q;
      if (q.type !== 'choice' && isBad(q, raw)) { msg(check(q, raw).message || 'Type a number.'); return; }
      const r = check(q, raw);
      if (r.partial) { msg(r.message); return; }
      if (r.ok) {
        st.hold = true; st.correct++; st.cleared++; st.combo++; st.best = Math.max(st.best, st.combo);
        const pts = (100 + Math.round(100 * (1 - st.y))) * mult(st.combo); st.score += pts;
        beam(); sfx('laser'); setTimeout(() => sfx('boom'), 90);
        if ([3, 6, 10].includes(st.combo)) { sfx('streak'); banner(`Combo x${mult(st.combo)}`, 900); }
        met.classList.add('boom'); floatPts(sky, st.x + met.offsetWidth / 2, parseFloat(met.style.transform.slice(11)) + 20, '+' + num(pts));
        hud();
        setTimeout(() => {
          if (st.over) return;
          if (st.cleared % 5 === 0) { st.wave++; const bonus = 250 * (st.wave - 1); st.score += bonus; hud(); sfx('level'); banner(`Wave ${st.wave}<small>Bonus +${num(bonus)}. Questions get harder and faster.</small>`, 1800); setTimeout(() => !st.over && spawn(), 1500); }
          else spawn();
        }, 380);
        return;
      }
      st.wrong++; st.combo = 0; st.y = Math.min(0.97, st.y + 0.14); sfx('wrong'); hud(); place();
      if (btn) { btn.disabled = true; btn.classList.add('wrong'); }
      msg(q.hint ? 'Not that one. Hint: ' + q.hint : 'Not that one. Try again.');
      const inp = $('#mans'); if (inp) inp.select();
    }
    function beam() {
      const sr = sky.getBoundingClientRect(), mr = met.getBoundingClientRect(), b = $('#beam');
      b.setAttribute('x1', sr.width / 2); b.setAttribute('y1', sr.height - 40); b.setAttribute('x2', mr.left - sr.left + mr.width / 2); b.setAttribute('y2', mr.top - sr.top + mr.height / 2);
      $('#laser').classList.remove('on'); void $('#laser').offsetWidth; $('#laser').classList.add('on');
    }
    function impact() {
      st.hold = true; st.shields--; st.combo = 0; hud(); sfx('hit');
      sky.classList.remove('shake'); void sky.offsetWidth; sky.classList.add('shake'); met.classList.add('landed');
      banner(`Impact<small>The answer was ${esc(show(st.q, st.q.answer))}. ${esc(st.q.why || '')}</small>`, 2600);
      setTimeout(() => { if (st.shields <= 0) end(); else if (!st.over) spawn(); }, 2700);
    }
    let lastT = 0, raf = 0;
    function loop(t) {
      if (st.over) return;
      const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 0; lastT = t;
      if (!st.paused && !st.hold) { st.y += dt / st.dur; place(); if (st.y >= 1) impact(); }
      raf = requestAnimationFrame(loop);
    }
    function pause(p) { st.paused = p; $('#m-pause').textContent = p ? 'Resume' : 'Pause'; sky.classList.toggle('paused', p); if (p) banner('Paused', 100000); else { $('#ban').classList.remove('on'); const i = $('#mans'); if (i) i.focus(); } }
    function end() {
      if (st.over) return; st.over = true; cancelAnimationFrame(raf); sfx('over'); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', keys);
      done({ mode: 'meteor', score: st.score, correct: st.correct, wrong: st.wrong, best: st.best, line: `Wave ${st.wave} reached. ${st.correct} hits, best combo ${st.best}.` });
    }
    const vis = () => { if (document.hidden && !st.over) pause(true); };
    const keys = (e) => { if (st.q && st.q.type === 'choice' && /^[1-4]$/.test(e.key)) { const b = host.querySelectorAll('[data-c]')[+e.key - 1]; if (b && !b.disabled) b.click(); } };
    document.addEventListener('visibilitychange', vis); document.addEventListener('keydown', keys);
    $('#m-pause').onclick = () => pause(!st.paused);
    $('#m-quit').onclick = end;
    hud(); banner('Wave 1<small>Get ready</small>', 1300);
    setTimeout(() => { spawn(); raf = requestAnimationFrame(loop); }, 1100);
    return { stop: () => { st.over = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', keys); } };
  }

  // ======================= TARGET GALLERY =======================
  function gallery(S, host, done) {
    const st = { score: 0, combo: 0, best: 0, correct: 0, wrong: 0, time: 75, q: null, last: '', over: false, qT: 0, targets: [], lock: false, recent: '' };
    host.innerHTML = `<div class="arc gal">
      <div class="hud"><div><small>Score</small><b id="g-score">0</b></div><div><small>Time</small><b id="g-time">75</b></div><div><small>Combo</small><b id="g-combo">x1</b></div><div><small>Hits</small><b id="g-hits">0</b></div>
        <div class="hud-acts"><button class="btn small quiet" id="g-quit" type="button">End game</button></div></div>
      <div class="gq" id="gq" aria-live="polite"></div>
      <div class="range" id="range"></div>
      <p class="gal-last" id="glast" aria-live="polite"></p>
      <p class="arc-help">Click or tap the target with the right answer, or press 1 to 4. Each hit adds 2 seconds. Each miss costs 50 points.</p></div>`;
    const $ = (s) => host.querySelector(s), range = $('#range');
    const hud = () => { $('#g-score').textContent = num(st.score); $('#g-combo').textContent = 'x' + mult(st.combo); $('#g-hits').textContent = st.correct; const t = $('#g-time'); t.textContent = Math.ceil(st.time); t.classList.toggle('low', st.time <= 10); };
    const lvl = () => (st.correct < 6 ? 1 : st.correct < 14 ? 2 : 3);
    function load() {
      st.q = newQ(S, lvl(), st.last); st.last = st.q.prompt; st.qT = performance.now(); st.lock = false;
      $('#gq').innerHTML = `<div class="p">${esc(st.q.prompt)}</div>${st.q.viz ? `<div class="v">${st.q.viz}</div>` : ''}`;
      const { right, opts } = options(st.q, 4);
      range.innerHTML = opts.map((o, i) => `<div class="lane"><button type="button" class="target" data-o="${esc(o)}" data-k="${i + 1}"><span class="ring" aria-hidden="true"></span><kbd>${i + 1}</kbd><span class="t">${esc(o)}</span></button></div>`).join('');
      const W = range.clientWidth, speed = 70 + st.correct * 4;
      st.targets = [...range.querySelectorAll('.target')].map((el, i) => {
        const w = el.offsetWidth, dir = i % 2 ? -1 : 1;
        return { el, w, x: reduce ? 16 + (i % 2) * Math.max(0, W / 2 - 16) : Math.random() * Math.max(1, W - w), v: reduce ? 0 : dir * (speed * (0.7 + Math.random() * 0.7)), right: el.dataset.o === right, dead: false };
      });
      st.targets.forEach((t) => (t.el.onclick = () => shoot(t)));
      st.targets.forEach((t) => (t.el.style.transform = `translateX(${t.x}px)`));
    }
    function shoot(t) {
      if (st.over || st.lock || t.dead) return;
      const rr = range.getBoundingClientRect(), tr = t.el.getBoundingClientRect(), px = tr.left - rr.left + tr.width / 2, py = tr.top - rr.top;
      if (t.right) {
        st.lock = true; st.correct++; st.combo++; st.best = Math.max(st.best, st.combo); st.time += 2;
        const quick = Math.max(0, 1 - (performance.now() - st.qT) / 8000), pts = (100 + Math.round(60 * quick)) * mult(st.combo);
        st.score += pts; t.el.classList.add('hit'); sfx('laser'); setTimeout(() => sfx('boom'), 60);
        if ([3, 6, 10].includes(st.combo)) sfx('streak');
        floatPts(range, px, py, '+' + num(pts) + (mult(st.combo) > 1 ? `  x${mult(st.combo)}` : ''));
        $('#glast').innerHTML = `<b>Last:</b> ${esc(st.q.prompt)} <b>${esc(t.el.dataset.o)}</b>`;
        hud(); setTimeout(() => !st.over && load(), 420);
      } else {
        st.wrong++; st.combo = 0; st.score = Math.max(0, st.score - 50); t.dead = true; t.el.classList.add('miss'); t.el.disabled = true; sfx('wrong');
        floatPts(range, px, py, '−50', 'neg'); hud();
      }
    }
    let lastT = 0, raf = 0, lastTick = 99;
    function loop(ts) {
      if (st.over) return;
      const dt = lastT ? Math.min(0.1, (ts - lastT) / 1000) : 0; lastT = ts;
      st.time -= dt; const W = range.clientWidth;
      st.targets.forEach((t) => { if (t.dead || t.el.classList.contains('hit')) return; t.x += t.v * dt; if (t.x > W) t.x = -t.w; if (t.x < -t.w) t.x = W; t.el.style.transform = `translateX(${t.x}px)`; });
      const s = Math.ceil(st.time); if (s <= 5 && s !== lastTick && s > 0) { sfx('tick'); lastTick = s; }
      hud();
      if (st.time <= 0) return end();
      raf = requestAnimationFrame(loop);
    }
    function end() {
      if (st.over) return; st.over = true; cancelAnimationFrame(raf); sfx('over'); document.removeEventListener('keydown', keys);
      done({ mode: 'gallery', score: st.score, correct: st.correct, wrong: st.wrong, best: st.best, line: `${st.correct} hits, ${st.wrong} misses, best combo ${st.best}.` });
    }
    const keys = (e) => { if (/^[1-4]$/.test(e.key) && !/input|textarea/i.test(document.activeElement.tagName)) { const t = st.targets[+e.key - 1]; if (t) shoot(t); } };
    document.addEventListener('keydown', keys);
    $('#g-quit').onclick = () => { st.time = 0; end(); };
    load(); hud(); raf = requestAnimationFrame(loop);
    return { stop: () => { st.over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', keys); } };
  }

  window.ARC = { meteor, gallery, options, show };
})();
