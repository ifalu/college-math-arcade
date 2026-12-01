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
  let coach = null;   // step-by-step problem in progress
  let ctx = null;     // section currently being discussed
  let offer = null;   // what a reply of "yes" should do
  let lastPlan = null;
  let paused = null;  // a problem set aside while the student asks about something else
  const PH = 'Ask a question or type a problem, like 3x + 15 = 45';
  const setPh = (t) => { const q = document.getElementById('q'); if (q) q.placeholder = t || PH; };
  const praise = () => pick(['Yes.', 'Right.', 'Exactly.', 'Good.', 'Nice work.', 'That’s it.']);
  const UNITWORDS = /^(in|inches?|ft|feet|foot|cm|mm|m|km|kg|g|mg|lb|lbs|oz|l|ml|degrees?|radians?|rad|pi|yes|no|none|x|y|percent|units?|sq|square|cubic|and|or|is|it|its|i|think|got|maybe)$/i;
  function looksLikeAnswer(t) {
    const s = t.trim(); if (!s || s.length > 48 || /\?\s*$/.test(s)) return false;
    const words = (s.match(/[a-z]{2,}/gi) || []).filter((w) => !UNITWORDS.test(w));
    if (words.length > 1) return false;
    return !!(COACH.readNum(s) || /^\s*[<>≤≥]=?\s*$/.test(s) || /^-?[\d.]+(\s*,\s*-?[\d.]+)+$/.test(s.replace(/[−–]/g, '-')) || /^(yes|no|none)$/i.test(s) || /^[\d\s\/]+$/.test(s) || CM.parseNumber(s) === CM.parseNumber(s));
  }
  function bot(html, chips) {
    if (paused && !coach) chips = [...(chips || []), { label: 'Back to my problem', run: () => { user('Back to my problem'); resume(); } }];
    const el = document.createElement('div'); el.className = 'msg-b'; el.innerHTML = html + (chips && chips.length ? `<div class="chips">${chips.map((c, i) => `<button type="button" data-i="${i}">${esc(c.label)}</button>`).join('')}</div>` : '');
    if (chips) el.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => chips[+b.dataset.i].run()));
    log().appendChild(el); el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function user(text) { const el = document.createElement('div'); el.className = 'msg-u'; el.textContent = text; log().appendChild(el); }
  const secName = (s) => (s.plus ? s.title : s.id === '5' ? 'Chapter 5: Signed numbers' : `Section ${s.id}: ${s.title}`);
  function chipsFor(s) {
    const c = [
      ...(COACH.sample(s.reuse || s.id) ? [{ label: 'Walk me through a problem', run: () => { user('Walk me through a problem'); walk(s); } }] : []),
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
    ctx = s; offer = () => quick(s);
    const L = s.learn;
    const passages = (window.KB_TEXT || []).filter((t) => t.sec === s.id).slice(0, 1);
    bot(`${lead ? `<p>${esc(lead)}</p>` : ''}<h4>${esc(secName(s))}</h4><p>${esc(L.big)}</p>
      <h4>How to do it</h4><ol>${L.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <h4>Example</h4><p><b>${esc(L.example.prompt)}</b></p><ol>${L.example.lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      ${passages.map((t) => `<h4>From the textbook</h4><p>${esc(t.text.slice(0, 600))}${t.text.length > 600 ? '…' : ''}</p>`).join('')}
      ${readList(s)}${links(s)}`, chipsFor(s));
  }
  function example(s) {
    ctx = s;
    const q = s.gen(pick([1, 2]));
    bot(`<h4>Another example</h4><p><b>${esc(q.prompt)}</b></p>${q.viz || ''}<p>${esc(q.hint || '')}</p><p>${esc(q.why || '')}</p>`, chipsFor(s));
  }
  function quick(s) {
    ctx = s; coach = null;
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

  // ---------- step-by-step coaching ----------
  const coachChips = () => [
    { label: 'Hint', run: () => { user('Hint'); coachHint(); } },
    { label: 'Why this step?', run: () => { user('Why this step?'); coachWhy(); } },
    { label: 'Show me this step', run: () => { user('Show me this step'); coachShow(); } },
    { label: 'Stop', run: () => { user('Stop'); coachStop(); } }
  ];
  function coachAsk(lead) {
    const P = coach.plan, st = P.steps[coach.i];
    bot(`${lead || ''}${st.say ? `<p>${st.say}</p>` : ''}<p class="ask"><b>Step ${coach.i + 1}${P.steps.length > 1 ? ' of ' + P.steps.length : ''}.</b> ${st.ask}</p>`, coachChips());
    setPh('Type your answer, or ask for a hint');
  }
  function walk(s) {
    const smp = COACH.sample(s.reuse || s.id);
    if (!smp) return bot(`<p>I don’t have a step-by-step problem for ${esc(secName(s))} yet. Here is the idea instead:</p>`, chipsFor(s)) || overview(s);
    startCoach(smp.plan, `Here’s a problem from ${esc(secName(s))}: <b>${esc(smp.text)}</b>. You do each step; I’ll check it.`);
  }
  function resume() {
    if (!paused) return bot('<p>There’s no problem in progress. Type a new one whenever you’re ready.</p>', starterChips());
    coach = paused; paused = null; pending = null;
    coachAsk('<p>Back to your problem.</p>');
  }
  function startCoach(plan, lead) {
    paused = null;
    if (!plan.steps || !plan.steps.length) { coach = null; return bot(`${lead ? `<p>${lead}</p>` : ''}<h4>${plan.title}</h4><p>${plan.done}</p>`, UI.sec(plan.sec) ? chipsFor(UI.sec(plan.sec)) : starterChips()); }
    pending = null; coach = { plan, i: 0, tries: 0 }; lastPlan = plan; offer = null;
    const s = UI.sec(plan.sec); if (s) ctx = s;
    coachAsk(`${lead ? `<p>${lead}</p>` : ''}<h4>${plan.title}</h4>${plan.intro ? `<p>${plan.intro}</p>` : ''}`);
  }
  function coachNext(lead) {
    coach.i++; coach.tries = 0;
    if (coach.i < coach.plan.steps.length) return coachAsk(lead);
    const P = coach.plan; coach = null; setPh();
    const s = UI.sec(P.sec);
    offer = P.similar ? () => { const t = P.similar(); const np = COACH.detect(t); if (np && !np.fail) startCoach(np, `Here’s one like it: <b>${esc(t)}</b>. You lead this time.`); } : null;
    bot(`${lead || ''}<p>${P.done}</p>${P.similar ? '<p>Want to try a similar one on your own?</p>' : ''}`, [
      ...(P.similar ? [{ label: 'Yes, give me a similar one', run: () => { user('Yes, give me a similar one'); offer(); } }] : []),
      ...(s ? [{ label: `Review ${s.plus ? s.title : 'Section ' + s.id}`, run: () => { user(`Review ${s.plus ? s.title : 'Section ' + s.id}`); overview(s); } }, { label: `Practice with ${s.game}`, run: () => { location.href = `game.html?s=${encodeURIComponent(s.id)}`; } }] : [])
    ]);
  }
  function coachHint() { const st = coach.plan.steps[coach.i]; bot(`<p>Hint: ${esc(st.hint || 'Do just this one small step.')}</p><p>Give it a try.</p>`, coachChips()); }
  function coachWhy() { const st = coach.plan.steps[coach.i]; bot(`<p>${esc(st.why || 'Each step makes the problem a little simpler without changing its answer.')}</p><p>So, ${st.ask.charAt(0).toLowerCase() + st.ask.slice(1)}</p>`, coachChips()); }
  function coachShow() { const st = coach.plan.steps[coach.i]; coachNext(`<p>Here’s that step: <b>${esc(st.show)}</b>. ${st.after || ''}</p>`); }
  function coachStop() { coach = null; setPh(); bot('<p>No problem, we can stop there. Ask me about a topic or type another problem whenever you’re ready.</p>'); }
  function coachAnswer(text) {
    const st = coach.plan.steps[coach.i], r = st.check(text);
    if (r === 'ok') return coachNext(`<p><b>${praise()}</b> ${st.after || ''}</p>`);
    if (r === 'format') return bot(`<p>I’m looking for ${/sign/.test(st.ask) ? 'a sign: <, >, ≤ or ≥' : /list/.test(st.ask) ? 'a list of numbers separated by commas' : /yes or no/.test(st.ask) ? 'yes or no' : 'a number'} here. You can also type “hint” or “show me”.</p>`.replace('<, >', '&lt;, &gt;'), coachChips());
    if (r === 'notlow') return bot('<p>That’s the right value. Now reduce it to lowest terms.</p>', coachChips());
    if (r === 'asfrac') return bot('<p>That’s the right value. Now write it as a fraction in lowest terms.</p>', coachChips());
    coach.tries++;
    if (coach.tries < 2) return bot(`<p>Not quite. ${esc(st.hint ? 'Hint: ' + st.hint : 'Check that one again.')}</p><p>Try once more.</p>`, coachChips());
    coachNext(`<p>Not quite. Here’s that step: <b>${esc(st.show)}</b>. ${st.after || ''}</p>`);
  }

  // ---------- conversation ----------
  function simpler(s) {
    const L = s.learn;
    offer = () => quick(s);
    bot(`<p>Let’s slow down. Here is ${esc(secName(s))} in one sentence:</p><p><b>${esc(L.big)}</b></p><p>Watch it on an example: <b>${esc(L.example.prompt)}</b></p><ol>${L.example.lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p>Which line loses you? Tell me, or try a quick check and I’ll help as you go.</p>`, [{ label: 'Give me a quick check', run: () => quick(s) }, { label: 'Common mistakes', run: () => mistakes(s) }, { label: 'Open the guided activity', run: () => { location.href = `explore.html?s=${encodeURIComponent(s.id)}`; } }]);
  }
  const STARTERS = ['Solve 3x + 15 = 45', 'Convert 180 degrees to radians', 'What is 25% of 80?', 'I don’t understand 4.5'];
  const starterChips = () => STARTERS.map((t) => ({ label: t, run: () => { user(t); reply(t); } }));
  function small(t) {
    const l = t.toLowerCase().trim().replace(/[.!]+$/, ''), n = l.split(/\s+/).length;
    if (/^(hi|hello|hey|hiya|howdy|good (morning|afternoon|evening)|hola|yo)\b/.test(l) && n <= 5) { bot('<p>Hi! I can explain any section of the course, or walk you through a problem one step at a time. You do each step and I check it. What are you working on?</p>', starterChips()); return true; }
    if (/^(how are you|how'?s it going|what'?s up|sup)\b/.test(l)) { bot('<p>Doing well, thanks for asking. Ready for some math? Type a problem or a topic and we’ll work through it.</p>', starterChips()); return true; }
    if (/\b(thanks|thank you|thx|ty|gracias|appreciate it)\b/.test(l) && n <= 8) { offer = ctx ? () => quick(ctx) : null; bot(`<p>You’re welcome!${ctx ? ` Want a quick check on ${esc(secName(ctx))} to lock it in?` : ' Anything else you want to work on?'}</p>`, ctx ? [{ label: 'Yes, quick check', run: () => quick(ctx) }] : starterChips()); return true; }
    if (/^(bye|goodbye|see (you|ya)|later|that'?s all|i'?m done|done for (today|now))\b/.test(l)) { bot('<p>Good luck with your studying. Come back any time. Your progress in the games stays saved on this device.</p>'); return true; }
    if (/(who|what) are you|what can you do|how (does this|do you) work|what do you do|can you help/.test(l) && n <= 10 && !/\d/.test(l)) {
      bot('<p>I’m the Textbook Tutor for College Mathematics. I can:</p><ul><li>Explain any section, like “I don’t understand 7.5.”</li><li>Answer concept questions, like “What is a radian?” or “Mean vs median.”</li><li>Walk you through a problem step by step: equations, inequalities, order of operations, fractions, percents, unit conversions, the Pythagorean theorem, and mean, median, mode and range.</li></ul><p>I run entirely in your browser. Nothing you type is saved or sent anywhere.</p>', starterChips()); return true;
    }
    if (/^(yes|yeah|yep|yup|sure|ok|okay|please|let'?s (do it|go)|go|y|sounds good|alright)\b/.test(l) && n <= 4) { if (offer) { const o = offer; offer = null; o(); } else bot('<p>Great. What would you like to work on? Type a problem or name a section.</p>', starterChips()); return true; }
    if (/^(no|nope|nah|not now|no thanks|not really)\b/.test(l) && n <= 4) { offer = null; bot('<p>No problem. Ask me about any section, or type a problem when you have one.</p>'); return true; }
    if (/^(back|continue|resume|go back|back to (my |the )?problem|where were we)\b/.test(l) && n <= 5 && paused) { resume(); return true; }
    if (/(walk me through|give me a problem|give me one|practice problem|let'?s practice|quiz me|test me|try one|work one|do one together)/.test(l) && !/\d\s*[+\-*/=^]/.test(l)) {
      const sm = sectionFrom(t), target = sm && sm.explicit ? UI.sec(sm.id === '5.0' ? '5' : sm.id) || (sm.ch === 5 ? UI.sec('5') : null) : ctx;
      if (target) { walk(target); return true; }
      bot('<p>Sure. Which section? Pick one, or type a number like 7.2.</p>', COURSE.map((id) => ({ label: id === '5' ? 'Ch 5' : id, run: () => walk(UI.sec(id)) }))); return true;
    }
    if (/^(another|another one|one more|more|again|next|another example|give me another|similar)\b/.test(l) && n <= 5) {
      if (lastPlan && lastPlan.similar) { const tx = lastPlan.similar(), np = COACH.detect(tx); if (np && !np.fail) { startCoach(np, `Here’s another: <b>${esc(tx)}</b>.`); return true; } }
      if (ctx) { example(ctx); return true; }
    }
    if (/(i don'?t (get|understand)( it| this| that)?$|^i'?m (so )?(confused|lost|stuck)|this is (hard|confusing)|makes no sense|still (confused|don'?t get it)|explain (it |that )?(again|differently|simpler)|^simpler$|^huh$|^what\?*$)/.test(l) && !/\d/.test(l)) {
      if (ctx) { simpler(ctx); return true; }
      bot('<p>That’s okay, let’s figure it out together. Which section or topic is it? You can type a section number, like 7.2, or paste the problem.</p>', starterChips()); return true;
    }
    if (/(do|solve|finish|answer) (my|the|all my) homework|just (give|tell) me (the )?answers?|do my test|take my (quiz|test)/.test(l)) { bot('<p>I won’t do assignments for you, but I can make them a lot easier. Type one problem and I’ll walk you through it one step at a time. You’ll do each step, and by the end you’ll know how to do the rest.</p>', starterChips()); return true; }
    if (/\b(stupid|dumb|hate (math|this)|i suck|i'?m bad at math|give up)\b/.test(l) && !/\d/.test(l)) { bot('<p>Math feels that way to almost everyone at some point. It gets easier one small step at a time, and that’s exactly how we’ll do it. What’s the problem or topic that’s bugging you?</p>', starterChips()); return true; }
    if (/^(cool|nice|awesome|great|lol|haha|ok cool|got it|i see|makes sense|that makes sense|oh)\b/.test(l) && n <= 4) { offer = ctx ? () => quick(ctx) : null; bot(`<p>Nice!${ctx ? ' Want to test yourself with a quick check?' : ' What’s next?'}</p>`, ctx ? [{ label: 'Yes, quick check', run: () => quick(ctx) }] : starterChips()); return true; }
    return false;
  }

  // ---------- main reply ----------
  function reply(q) {
    const text = q.trim(); if (!text) return;
    if (coach) {
      const l = text.toLowerCase().trim().replace(/[.!]+$/, '');
      const sm = sectionFrom(text);
      const sectionAsk = sm && sm.explicit && (/[a-z]{3,}/.test(l) || (COURSE.includes(sm.id) && coach.plan.steps[coach.i].check(text) !== 'ok'));
      if (sectionAsk || (/\?$/.test(l) && l.split(/\s+/).length > 3 && !/^why\b/.test(l))) { paused = coach; coach = null; setPh(); }
      else if (/^(hint|clue|help|give me a hint|i need a hint|a hint)$/.test(l)) return coachHint();
      else if (/^why\b/.test(l) && l.split(/\s+/).length <= 6) return coachWhy();
      else if (/^(show( me)?( this| the)?( step| answer| it)?( please)?|i don'?t know|idk|no idea|skip|skip it|tell me|just tell me|i give up|stuck|i'?m stuck|what is it|what'?s the answer)$/.test(l)) return coachShow();
    }
    if (coach) {
      const l = text.toLowerCase().trim();
      if (/^(stop|cancel|quit|never ?mind|exit|end|start over|new question|forget it)\b/.test(l)) return coachStop();
      if (looksLikeAnswer(text)) {
        const st = coach.plan.steps[coach.i];
        if (st.check(text) !== 'ok' && /[\d)a-z]\s*([+*\/^=<>×÷]|-\s*\d)\s*[\d(a-zπ]/i.test(text)) { const np = COACH.detect(text); if (np && !np.fail) return startCoach(np, 'New problem. Let’s switch to this one.'); }
        return coachAnswer(text);
      }
      paused = coach; coach = null; setPh(); // a new question: set the problem aside and answer it
    }
    if (pending) {
      const pl = text.toLowerCase().trim();
      if (/^(hint|clue|help|give me a hint|a hint)\b/.test(pl)) return bot(`<p>Hint: ${esc(pending.q.hint || 'Look back at the steps for this section.')}</p><p>Give it a try.</p>`);
      if (/^(show( me)?( the)?( answer| it)?|i don'?t know|idk|no idea|skip|tell me|just tell me|i give up|what'?s the answer|why)\.?$/.test(pl)) { const { s: ps, q: pq } = pending; pending = null; setPh(); return bot(`<p>Here is how it works: ${esc(pq.why || '')}</p><p>Want to try another one?</p>`, [{ label: 'Yes, another quick check', run: () => quick(ps) }, ...chipsFor(ps).slice(2)]); }
      if (!looksLikeAnswer(text) && !(pending.q.type === 'choice' && pending.q.choices.some((c) => c.toLowerCase().replace(/\s/g, '') === text.toLowerCase().replace(/\s/g, '')))) { pending = null; setPh(); return reply(text); }
      const { s, q: qq } = pending; pending.tries++;
      const raw = qq.type === 'choice' ? (qq.choices.find((c) => c.toLowerCase().replace(/\s/g, '') === text.toLowerCase().replace(/\s/g, '')) || text) : text;
      const r = check(qq, raw);
      setPh();
      if (r.ok) { pending = null; bot(`<p><b>Correct.</b> ${esc(qq.why || '')}</p>`, chipsFor(s)); return; }
      if (pending.tries < 2 && !r.message) { bot(`<p>Not quite. Hint: ${esc(qq.hint || 'Look back at the steps.')}</p><p>Try once more.</p>`); document.getElementById('q').placeholder = 'Type your answer to the quick check'; return; }
      if (r.message && pending.tries < 2) { pending.tries--; bot(`<p>${esc(r.message)}</p>`); document.getElementById('q').placeholder = 'Type your answer to the quick check'; return; }
      pending = null; bot(`<p>Here is how it works: ${esc(qq.why || '')}</p>`, chipsFor(s)); return;
    }
    if (small(text)) return;
    if (/^(menu|sections|list sections|start)$/i.test(text)) return sectionMenu('Pick a section:');
    const plan = COACH.detect(text);
    if (plan && !plan.fail) return startCoach(plan, pick(['Let’s do it together.', 'Good one. Let’s work through it.', 'Sure. We’ll take it one step at a time.']));
    if (plan && plan.fail === 'nl') { const s = UI.sec('7.2'); ctx = s; return bot('<p>That one has a variable that is squared or multiplied by itself, so it isn’t a linear equation. This course solves linear equations, where x appears only to the first power. Quadratic equations come in later courses. Here is the linear-equation method:</p>', [{ label: 'Show Section 7.2', run: () => overview(s) }]); }
    if (plan && plan.fail === 'twovar') { const s = UI.sec('10.2'); ctx = s; return bot('<p>That has two different variables, so it’s a system of equations. You need two equations to solve it. Systems are Chapter 10:</p>', ['10.1', '10.2', '10.3'].map((id) => ({ label: `${id} ${UI.sec(id).title}`, run: () => overview(UI.sec(id)) }))); }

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
      return overview(s, 'I can’t walk through that exact kind of problem step by step yet, but here is the idea it uses. If you type a simpler piece of it, like one equation, I can coach you through that.');
    }
    if (!best || best.s < 1.2) {
      const hint = symbolHints(text)[0];
      if (hint) return overview(UI.sec(hint), 'Here is the closest topic I found:');
      return bot('<p>I’m not sure I followed that. I’m best with this course’s math. You can type a problem, like <b>3x + 15 = 45</b> or <b>convert 5 ft to inches</b>, ask about a topic, like “what is a radian?”, or name a section, like 7.5.</p>', [...starterChips(), { label: 'See all sections', run: () => sectionMenu('Pick a section:') }]);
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
    <div class="page-head"><div><h1>Textbook Tutor</h1><p class="sub">Ask about any topic, or type a problem and work through it step by step.</p></div></div>
    <div class="tutor"><aside class="panel">
      <div class="notice"><b>Private by design</b>This tutor runs entirely in your browser. Nothing you type is stored or sent anywhere. It explains concepts and coaches you through problems one step at a time. You do each step; it checks your work.</div>
      <label for="pick" style="font-weight:600;display:block;margin-bottom:6px">Jump to a section</label>
      <select id="pick"><option value="">Choose a section</option>${[...COURSE, ...UI.PLUS.filter((x) => !UI.sec(x).reuse && x !== 'plus-mix')].map((id) => { const s = UI.sec(id); return `<option value="${esc(id)}">${esc(s.plus ? s.title : (s.id === '5' ? 'Ch 5' : s.id) + ' ' + s.title)}</option>`; }).join('')}</select>
      <h3 style="font-size:1.1rem;margin-top:18px">Try asking</h3>
      <div class="chips" id="ex"></div>
    </aside>
    <section class="panel chat"><div class="log" id="log" aria-live="polite"></div>
      <form class="composer" id="cf" autocomplete="off"><label class="sr" for="q">Your question</label><textarea id="q" rows="2" placeholder="Ask a question or type a problem, like 3x + 15 = 45"></textarea><button class="btn primary" type="submit">Ask</button></form>
    </section></div></div>`;
  const examples = ['Solve 3x + 15 = 45', 'Convert 180 degrees to radians', 'What is 25% of 80?', 'I don’t understand 4.5', 'Why do you flip the inequality sign?', 'What is a radian?', 'Mean vs median', 'Legs 5 and 12, find the hypotenuse'];
  const ex = document.getElementById('ex');
  ex.innerHTML = examples.map((e, i) => `<button type="button" data-e="${i}">${esc(e)}</button>`).join('');
  ex.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { const t = examples[+b.dataset.e]; user(t); reply(t); }));
  document.getElementById('pick').onchange = (e) => { if (e.target.value) { const s = UI.sec(e.target.value); user(`Explain ${secName(s)}`); overview(s); } };
  const qa = document.getElementById('q');
  document.getElementById('cf').onsubmit = (e) => { e.preventDefault(); const t = qa.value; if (!t.trim()) return; user(t); qa.value = ''; reply(t); };
  qa.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.getElementById('cf').requestSubmit(); } });
  if (pre && UI.sec(pre)) overview(UI.sec(pre), 'Here is a summary of this section:');
  else bot('<p>Hi! Ask me about any section, like “I don’t understand 7.5,” or a topic, like “What is standard deviation?” Or type a problem, like <b>3x + 15 = 45</b>, and we’ll solve it together one step at a time. You do each step and I check it.</p>', starterChips());
  window.__tutorReply = reply; // used by automated tests
})();
