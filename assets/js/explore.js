/* Guided Explore activities: interactive diagram + step-by-step prompts */
(function () {
  'use strict';
  const { esc, fmt, check } = CM;
  const { ICON } = UI;
  window.EX = window.EX || {};
  const id = UI.param('s') || '1.1';
  const S = UI.sec(id), X = window.EX[id];
  const root = document.getElementById('main');
  if (!S || !X) { root.innerHTML = '<div class="wrap"><p class="panel">That activity was not found. <a href="index.html">Back to all sections</a>.</p></div>'; return; }
  document.title = `Explore: ${S.title} | College Mathematics Practice`;

  const p = {};
  (X.params || []).forEach((c) => (p[c.k] = c.value));
  (X.toggles || []).forEach((t) => (p[t.k] = t.value));
  if (X.init) X.init(p);
  let cur = 0;
  const done = [];

  root.innerHTML = `<div class="wrap">
    <p class="crumb"><a href="index.html">All sections</a> / ${esc(UI.label(S))}</p>
    <div class="page-head"><div><h1>Explore: ${esc(X.title || S.title)}</h1><p class="sub">${esc(UI.label(S))}. Move the controls and follow the steps.</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn go" href="game.html?s=${encodeURIComponent(S.id)}">${ICON.play}Play ${esc(S.game)}</a><a class="btn" href="tutor.html?s=${encodeURIComponent(S.id)}">${ICON.tutor}Ask the tutor</a></div></div>
    <div class="ex-grid">
      <section class="canvas" aria-label="Interactive diagram">
        <div id="fig"></div>
        ${X.toggles ? `<div class="controls">${X.toggles.map((t) => `<div><span style="font-weight:600;display:block;margin-bottom:6px">${esc(t.label)}</span><div class="toggles" role="group" aria-label="${esc(t.label)}">${t.options.map(([v, l]) => `<button type="button" data-t="${t.k}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`).join('')}</div>` : ''}
        ${X.params ? `<div class="controls">${X.params.map((c) => `<div class="ctl" data-k="${c.k}"><label for="r-${c.k}">${esc(c.label)}</label><input type="range" id="r-${c.k}" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output for="r-${c.k}" id="o-${c.k}"></output></div>`).join('')}</div>` : ''}
        ${X.actions ? `<div class="toggles" style="margin-top:14px">${X.actions.map((a, i) => `<button type="button" data-a="${i}">${esc(a.label)}</button>`).join('')}</div>` : ''}
        <div class="readout" id="read" aria-live="polite"></div>
      </section>
      <section class="panel">
        <p>${esc(X.intro)}</p>
        <ol class="steps-list" id="steps"></ol>
        <div class="takeaway" id="take"><h3 style="font-size:1.25rem;margin-top:0">What you found</h3><p>${esc(X.takeaway)}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn go" href="game.html?s=${encodeURIComponent(S.id)}">${ICON.play}Now play ${esc(S.game)}</a><button class="btn" id="restart">Start the steps over</button></div></div>
      </section>
    </div></div>`;

  const fig = document.getElementById('fig'), read = document.getElementById('read');
  function syncControls() {
    (X.params || []).forEach((c) => {
      const r = document.getElementById('r-' + c.k);
      const hide = c.show && !c.show(p);
      r.closest('.ctl').style.display = hide ? 'none' : '';
      if (+r.value !== +p[c.k]) r.value = p[c.k];
      document.getElementById('o-' + c.k).textContent = c.fmt ? c.fmt(p[c.k], p) : fmt(+p[c.k]);
    });
    root.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-pressed', String(String(p[b.dataset.t]) === b.dataset.v)));
  }
  function render() {
    syncControls();
    fig.innerHTML = X.draw(p);
    read.innerHTML = X.read ? X.read(p) : '';
    autoCheck();
  }
  (X.params || []).forEach((c) => {
    const r = document.getElementById('r-' + c.k);
    r.addEventListener('input', () => { p[c.k] = +r.value; render(); });
  });
  root.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { const t = X.toggles.find((x) => x.k === b.dataset.t); const v = t.options.find((o) => String(o[0]) === b.dataset.v)[0]; p[b.dataset.t] = v; if (t.onChange) t.onChange(p); render(); }));
  root.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { X.actions[+b.dataset.a].do(p); render(); }));

  // ---------- steps ----------
  const list = document.getElementById('steps');
  function drawSteps() {
    list.innerHTML = X.steps.map((s, i) => {
      const state = done[i] ? 'done' : i === cur ? 'cur' : i > cur ? 'locked' : '';
      let body = `<div>${esc(typeof s.t === 'function' ? s.t(p) : s.t)}</div>`;
      if (i === cur && !done[i]) {
        if (s.set) body += `<div class="q"><button class="btn" data-set="${i}" type="button">Set it up for me</button></div>`;
        if (s.ask) {
          const a = s.ask;
          if (a.type === 'choice') body += `<div class="q" role="group">${a.choices.map((c) => `<button class="btn" type="button" data-ch="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
          else body += `<form class="q" data-f="${i}" autocomplete="off"><label class="sr" for="sa-${i}">Answer</label><input id="sa-${i}" inputmode="${a.type === 'pair' ? 'text' : 'decimal'}" placeholder="${a.type === 'pair' ? '(x, y)' : ''}"><button class="btn primary" type="submit">Check</button></form>`;
          body += `<div class="msg" id="m-${i}" role="status"></div>`;
        } else if (s.when) body += `<div class="msg" id="m-${i}" role="status">Use the controls. This step checks itself.</div>`;
        else body += `<div class="q"><button class="btn primary" type="button" data-ok="${i}">Got it</button></div>`;
      }
      if (done[i] && s.note) body += `<div class="msg ok">${esc(typeof s.note === 'function' ? s.note(p) : s.note)}</div>`;
      return `<li class="${state}">${body}</li>`;
    }).join('');
    const sb = list.querySelector('[data-set]'); if (sb) sb.onclick = () => { Object.assign(p, X.steps[cur].set); if (X.onSet) X.onSet(p); render(); };
    const ok = list.querySelector('[data-ok]'); if (ok) ok.onclick = complete;
    const f = list.querySelector('[data-f]'); if (f) f.onsubmit = (e) => { e.preventDefault(); answer(f.querySelector('input').value); };
    list.querySelectorAll('[data-ch]').forEach((b) => (b.onclick = () => answer(b.dataset.ch)));
    document.getElementById('take').classList.toggle('show', cur >= X.steps.length);
  }
  function answer(raw) {
    const s = X.steps[cur], a = s.ask;
    const target = typeof a.ans === 'function' ? a.ans(p) : a.ans;
    const q = { type: a.type || 'num', answer: target, tol: a.tol, choices: a.choices };
    const r = check(q, raw);
    const m = document.getElementById('m-' + cur);
    if (r.ok) { complete(); return; }
    m.className = 'msg no';
    m.textContent = r.message || (a.hint ? 'Not quite. ' + a.hint : 'Not quite. Look at the diagram and try again.');
  }
  function complete() { done[cur] = true; cur++; drawSteps(); const n = list.querySelector('li.cur input, li.cur button'); if (n) n.focus({ preventScroll: false }); }
  function autoCheck() { const s = X.steps[cur]; if (s && s.when && !done[cur] && s.when(p)) complete(); }
  document.getElementById('restart').onclick = () => { done.length = 0; cur = 0; if (X.reset) X.reset(p); drawSteps(); render(); };
  drawSteps();
  render();
})();
