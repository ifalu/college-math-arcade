/* Textbook Tutor: offline, in-browser concept explainer.
   It searches the course knowledge base (section notes, key terms, extra explanations and,
   if present, indexed textbook passages). It explains concepts; it does not solve a student's
   specific problem. Nothing is sent over the network: the page's Content-Security-Policy
   blocks all outgoing connections. */
(function () {
  'use strict';
  const { esc, check, pick } = CM;
  const { ICON } = UI;
  const root = document.getElementById('main');
  const COURSE = UI.ORDER;

  // ---------- build the index ----------
  const STOP = new Set('a an the of to in on and or for is are be do does did i me my you your it its this that what how why when which with can could would should please help understand dont don t not about explain tell show give find get some any am was were will from by as at into than then so if just need want know mean means section chapter'.split(' '));
  const stem = (w) => w.replace(/(ing|ies|es|ed|s)$/, (m) => (m === 'ies' ? 'y' : '')).replace(/e$/, '');
  const tok = (s) => String(s).toLowerCase().replace(/[^a-z0-9.π ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w) && !/^\d+(\.\d+)?$/.test(w)).map(stem);
  const docs = [];
  CM.sections.filter((s) => !s.reuse && s.id !== 'plus-mix').forEach((s) => {
    const L = s.learn;
    docs.push({ kind: 'sec', sec: s.id, title: s.title, text: [s.title, s.title, s.title, L.keywords, L.keywords, L.big, L.steps.join(' '), L.mistakes.join(' '), L.terms.map((t) => t.join(' ')).join(' ')].join(' ') });
    L.terms.forEach(([term, def]) => docs.push({ kind: 'term', sec: s.id, title: term, term, def, text: `${term} ${term} ${term} ${def}` }));
  });
  (window.KB_EXTRA || []).forEach((e) => docs.push({ kind: 'extra', sec: e.sec, title: e.q, a: e.a, text: `${e.q} ${e.q} ${e.a}` }));
  (window.KB_TEXT || []).forEach((t) => docs.push({ kind: 'text', sec: t.sec, title: t.title, body: t.text, url: t.url, text: `${t.title} ${t.text}` }));
  docs.forEach((d) => { d.toks = tok(d.text); d.tf = {}; d.toks.forEach((w) => (d.tf[w] = (d.tf[w] || 0) + 1)); });
  const N = docs.length, avg = docs.reduce((a, d) => a + d.toks.length, 0) / N, df = {};
  docs.forEach((d) => Object.keys(d.tf).forEach((w) => (df[w] = (df[w] || 0) + 1)));
  function search(q) {
    const qt = tok(q); if (!qt.length) return [];
    return docs.map((d) => {
      let s = 0;
      qt.forEach((w) => { const f = d.tf[w]; if (!f) return; const idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5)); s += idf * (f * 2.2) / (f + 1.2 * (1 - 0.75 + 0.75 * d.toks.length / avg)); });
      if (d.kind === 'term' && qt.length <= 4 && tok(d.term).every((w) => qt.includes(w))) s *= 1.8;
      if (d.kind === 'extra') s *= 1.35;
      return { d, s };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
  }

  // ---------- intent helpers ----------
  const sectionFrom = (q) => {
    const m = q.toLowerCase().match(/(?:section|sec\.?|chapter|ch\.?)?\s*(\d{1,2})(?:\.(\d))?\b/);
    if (!m) return null;
    if (/\d\s*[+\-*/=x×÷^]\s*\d/.test(q)) return null; // looks like arithmetic, not a section
    const id = m[2] ? `${m[1]}.${m[2]}` : m[1];
    const isCh = /chapter|ch\b|ch\./i.test(q) || !m[2];
    return { id, ch: +m[1], isCh, explicit: /section|sec|chapter|ch\b|ch\./i.test(q) || !!m[2] };
  };
  const looksLikeProblem = (q) => /=/.test(q) && /\d/.test(q) || /\b(solve|evaluate|simplify|calculate|compute|what is|find)\b[^?]*\d[^?]*[+\-*/^x×÷=]/i.test(q) || /^\s*[\d(.\-][\d\s+\-*/^().x×÷=%]{4,}\s*\??\s*$/i.test(q);
  const symbolHints = (q) => {
    const s = q.toLowerCase(), h = [];
    if (/angle of (elevation|depression)|ladder|ramp|crane/.test(s)) h.push('19.2');
    if (/\b(sin|cos|tan)\b|sine|cosine|tangent/.test(s)) h.push('19.1');
    if (/hypotenuse|pythag/.test(s)) h.push('18.2');
    if (/%|percent/.test(s)) h.push('3.2');
    if (/[<>≤≥]/.test(s)) h.push('7.6');
    if (/\by\s*=/.test(s) && /x/.test(s) && /,|and/.test(s)) h.push('10.3');
    if (/x/.test(s) && /=/.test(s)) h.push('7.2');
    if (/\//.test(s) && /=/.test(s)) h.push('8.2');
    if (/\//.test(s) && !/=/.test(s)) h.push('plus-fractions');
    if (/\^|²|³|sqrt|√/.test(s)) h.push('1.2');
    if (/mean|median|mode|average/.test(s)) h.push('6.2');
    if (/[+\-*/]/.test(s) && /-\s*\d|\(-/.test(s)) h.push('5');
    return h;
  };

  // ---------- rendering ----------
  const log = () => document.getElementById('log');
  let pending = null; // quick-check question awaiting an answer
  function bot(html, chips) {
    const el = document.createElement('div'); el.className = 'msg-b'; el.innerHTML = html + (chips && chips.length ? `<div class="chips">${chips.map((c, i) => `<button type="button" data-i="${i}">${esc(c.label)}</button>`).join('')}</div>` : '');
    if (chips) el.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => chips[+b.dataset.i].run()));
    log().appendChild(el); el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function user(text) { const el = document.createElement('div'); el.className = 'msg-u'; el.textContent = text; log().appendChild(el); }
  const secName = (s) => (s.plus ? s.title : s.id === '5' ? 'Chapter 5: Signed numbers' : `Section ${s.id}: ${s.title}`);
  function chipsFor(s) {
    const c = [
      { label: 'Show another example', run: () => example(s) },
      { label: 'Give me a quick check', run: () => quick(s) },
      { label: 'Common mistakes', run: () => mistakes(s) },
      { label: 'Key terms', run: () => terms(s) }
    ];
    return c;
  }
  const links = (s) => `<p style="margin-top:10px">${s.plus ? '' : `<a class="btn" href="explore.html?s=${encodeURIComponent(s.id)}">${ICON.explore}Explore it</a> `}<a class="btn go" href="game.html?s=${encodeURIComponent(s.id)}">${ICON.play}Practice with ${esc(s.game)}</a></p>`;
  const readList = (s) => `<h4>Read more in the textbook</h4><ul>${s.learn.read.map((r) => `<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a></li>`).join('')}</ul>`;
  function overview(s, lead) {
    const L = s.learn;
    const passages = (window.KB_TEXT || []).filter((t) => t.sec === s.id).slice(0, 1);
    bot(`${lead ? `<p>${esc(lead)}</p>` : ''}<h4>${esc(secName(s))}</h4><p>${esc(L.big)}</p>
      <h4>How to do it</h4><ol>${L.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <h4>Example</h4><p><b>${esc(L.example.prompt)}</b></p><ol>${L.example.lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      ${passages.map((t) => `<h4>From the textbook</h4><p>${esc(t.text.slice(0, 600))}${t.text.length > 600 ? '…' : ''}</p>`).join('')}
      ${readList(s)}${links(s)}`, chipsFor(s));
  }
  function example(s) {
    const q = s.gen(pick([1, 2]));
    bot(`<h4>Another example</h4><p><b>${esc(q.prompt)}</b></p>${q.viz || ''}<p>${esc(q.hint || '')}</p><p>${esc(q.why || '')}</p>`, chipsFor(s));
  }
  function quick(s) {
    const q = s.gen(pick([1, 2]));
    pending = { s, q, tries: 0 };
    bot(`<h4>Quick check</h4><p><b>${esc(q.prompt)}</b></p>${q.viz || ''}${q.type === 'choice' ? `<p>Type one of: ${q.choices.map(esc).join(' | ')}</p>` : '<p>Type your answer below.</p>'}`);
    document.getElementById('q').placeholder = 'Type your answer to the quick check';
  }
  function mistakes(s) { bot(`<h4>Common mistakes: ${esc(secName(s))}</h4><ul>${s.learn.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, chipsFor(s)); }
  function terms(s) { bot(`<h4>Key terms: ${esc(secName(s))}</h4><ul>${s.learn.terms.map(([t, d]) => `<li><b>${esc(t)}:</b> ${esc(d)}</li>`).join('')}</ul>`, chipsFor(s)); }
  function sectionMenu(lead) {
    bot(`<p>${esc(lead)}</p>`, COURSE.map((id) => { const s = UI.sec(id); return { label: s.id === '5' ? 'Ch 5' : s.id, run: () => overview(s) }; }));
  }

  // ---------- main reply ----------
  function reply(q) {
    const text = q.trim(); if (!text) return;
    if (pending) {
      const { s, q: qq } = pending; pending.tries++;
      const raw = qq.type === 'choice' ? (qq.choices.find((c) => c.toLowerCase().replace(/\s/g, '') === text.toLowerCase().replace(/\s/g, '')) || text) : text;
      const r = check(qq, raw);
      document.getElementById('q').placeholder = 'Ask about a topic or a section, like "I don’t understand 4.5"';
      if (r.ok) { pending = null; bot(`<p><b>Correct.</b> ${esc(qq.why || '')}</p>`, chipsFor(s)); return; }
      if (pending.tries < 2 && !r.message) { bot(`<p>Not quite. Hint: ${esc(qq.hint || 'Look back at the steps.')}</p><p>Try once more.</p>`); document.getElementById('q').placeholder = 'Type your answer to the quick check'; return; }
      if (r.message && pending.tries < 2) { pending.tries--; bot(`<p>${esc(r.message)}</p>`); document.getElementById('q').placeholder = 'Type your answer to the quick check'; return; }
      pending = null; bot(`<p>Here is how it works: ${esc(qq.why || '')}</p>`, chipsFor(s)); return;
    }
    const lower = text.toLowerCase();
    if (/^(hi|hello|hey|help|menu|start)\b/.test(lower)) return sectionMenu('Hi. Tell me a section number, like "4.5", or a topic, like "percent increase" or "what is a radian." I explain ideas from the textbook. Pick a section to start:');

    const sm = sectionFrom(text);
    if (sm && sm.explicit) {
      const exact = UI.sec(sm.id === '5.0' ? '5' : sm.id);
      if (exact && COURSE.includes(exact.id)) return overview(exact);
      const inCh = COURSE.filter((id) => id.split('.')[0] === String(sm.ch));
      if (sm.ch === 5) return overview(UI.sec('5'));
      if (inCh.length && sm.isCh && !String(sm.id).includes('.')) return bot(`<p>Chapter ${sm.ch} in this course covers:</p>`, inCh.map((id) => ({ label: `${id} ${UI.sec(id).title}`, run: () => overview(UI.sec(id)) })));
      if (inCh.length) return bot(`<p>Section ${esc(sm.id)} is not one of the sections assigned in this course. Chapter ${sm.ch} here covers ${inCh.join(', ')}. Did you mean one of these?</p>`, inCh.map((id) => ({ label: `${id} ${UI.sec(id).title}`, run: () => overview(UI.sec(id)) })));
      return sectionMenu(`I don't have notes for ${sm.isCh && !String(sm.id).includes('.') ? 'Chapter ' + sm.ch : 'section ' + sm.id}. These are the sections in this course:`);
    }

    const problem = looksLikeProblem(text);
    const results = search(text);
    let best = results[0];
    if (problem) {
      const hint = symbolHints(text)[0];
      const s = UI.sec(hint || (best && best.d.sec) || '7.2');
      return overview(s, 'I won’t work out your specific problem, but I can explain the idea behind it so you can solve it yourself. Here is the concept it uses:');
    }
    if (!best || best.s < 1.2) {
      const hint = symbolHints(text)[0];
      if (hint) return overview(UI.sec(hint), 'Here is the closest topic I found:');
      return sectionMenu('I couldn’t match that to the course textbook. Try a section number, like 7.5, or a topic, like "interval notation." Or pick a section:');
    }
    const d = best.d, s = UI.sec(d.sec);
    const also = [];
    results.slice(1).forEach((r) => { if (r.d.sec !== d.sec && !also.find((x) => x.sec === r.d.sec) && r.s > best.s * 0.55 && also.length < 2) also.push(r.d); });
    const alsoChips = also.map((x) => ({ label: `Also: ${UI.sec(x.sec).title}`, run: () => overview(UI.sec(x.sec)) }));
    if (d.kind === 'term') return bot(`<h4>${esc(d.term)}</h4><p>${esc(d.def)}</p><p>This comes up in ${esc(secName(s))}.</p><p>${esc(s.learn.big)}</p>${readList(s)}${links(s)}`, [...chipsFor(s), ...alsoChips]);
    if (d.kind === 'extra') return bot(`<p>${esc(d.a)}</p><p style="color:var(--steel)">From ${esc(secName(s))}.</p>${readList(s)}${links(s)}`, [{ label: 'Show the whole section', run: () => overview(s) }, ...chipsFor(s), ...alsoChips]);
    if (d.kind === 'text') return bot(`<h4>${esc(d.title)}</h4><p>${esc(d.body.slice(0, 700))}${d.body.length > 700 ? '…' : ''}</p><p><a href="${esc(d.url)}" target="_blank" rel="noopener">Read the full section</a></p>`, [{ label: 'Show the section summary', run: () => overview(s) }, ...chipsFor(s)]);
    return overview(s);
  }

  // ---------- page ----------
  const pre = UI.param('s');
  root.innerHTML = `<div class="wrap"><p class="crumb"><a href="index.html">All sections</a> / Textbook Tutor</p>
    <div class="page-head"><div><h1>Textbook Tutor</h1><p class="sub">Ask about any section or topic. I explain the ideas from your open textbooks.</p></div></div>
    <div class="tutor"><aside class="panel">
      <div class="notice"><b>Private by design</b>This tutor runs entirely in your browser. Nothing you type is stored or sent anywhere. It explains concepts; it will not solve your homework for you.</div>
      <label for="pick" style="font-weight:600;display:block;margin-bottom:6px">Jump to a section</label>
      <select id="pick"><option value="">Choose a section</option>${[...COURSE, ...UI.PLUS.filter((x) => !UI.sec(x).reuse && x !== 'plus-mix')].map((id) => { const s = UI.sec(id); return `<option value="${esc(id)}">${esc(s.plus ? s.title : (s.id === '5' ? 'Ch 5' : s.id) + ' ' + s.title)}</option>`; }).join('')}</select>
      <h3 style="font-size:1.1rem;margin-top:18px">Try asking</h3>
      <div class="chips" id="ex"></div>
    </aside>
    <section class="panel chat"><div class="log" id="log" aria-live="polite"></div>
      <form class="composer" id="cf" autocomplete="off"><label class="sr" for="q">Your question</label><textarea id="q" rows="2" placeholder="Ask about a topic or a section, like &quot;I don’t understand 4.5&quot;"></textarea><button class="btn primary" type="submit">Ask</button></form>
    </section></div></div>`;
  const examples = ['I don’t understand 4.5', 'Why do you flip the inequality sign?', 'What is a radian?', 'Mean vs median', 'How do I find percent increase?', 'Elimination or substitution?'];
  const ex = document.getElementById('ex');
  ex.innerHTML = examples.map((e, i) => `<button type="button" data-e="${i}">${esc(e)}</button>`).join('');
  ex.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { const t = examples[+b.dataset.e]; user(t); reply(t); }));
  document.getElementById('pick').onchange = (e) => { if (e.target.value) { const s = UI.sec(e.target.value); user(`Explain ${secName(s)}`); overview(s); } };
  const qa = document.getElementById('q');
  document.getElementById('cf').onsubmit = (e) => { e.preventDefault(); const t = qa.value; if (!t.trim()) return; user(t); qa.value = ''; reply(t); };
  qa.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.getElementById('cf').requestSubmit(); } });
  if (pre && UI.sec(pre)) overview(UI.sec(pre), 'Here is a summary of this section:');
  else bot('<p>Hi. Ask me about any section, like "I don’t understand 7.5", or a topic, like "What is standard deviation?" I explain the ideas behind the math and point you to the textbook, a guided activity and a practice game. I won’t solve your homework problems for you, but I will help you understand how to.</p>');
  window.__tutorReply = reply; // used by automated tests
})();
