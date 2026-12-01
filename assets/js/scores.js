/* High scores: top 5 per section and mode, kept on this device only. */
(function () {
  'use strict';
  const KEY = 'cm-arcade-scores-v1', INI = 'cm-arcade-initials';
  const MODES = {
    L1: 'Level 1: Warm-up', L2: 'Level 2: Build', L3: 'Level 3: Challenge',
    meteor: 'Meteor Defense', gallery: 'Target Gallery'
  };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const write = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* storage blocked */ } };
  const SC = {
    MODES,
    list(id, mode) { const a = read(); return ((a[id] && a[id][mode]) || []).slice().sort((x, y) => y.s - x.s).slice(0, 5); },
    qualifies(id, mode, score) { if (!(score > 0)) return false; const l = this.list(id, mode); return l.length < 5 || score > l[l.length - 1].s; },
    add(id, mode, ini, score) {
      const a = read(); a[id] = a[id] || {}; const l = (a[id][mode] || []);
      const entry = { n: String(ini || 'YOU').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'YOU', s: Math.round(score), d: new Date().toISOString().slice(0, 10), k: Date.now() };
      l.push(entry); l.sort((x, y) => y.s - x.s); a[id][mode] = l.slice(0, 5); write(a);
      return a[id][mode].findIndex((e) => e.k === entry.k);
    },
    best(id) { const a = read()[id] || {}; return Object.values(a).reduce((m, l) => Math.max(m, ...l.map((e) => e.s)), 0); },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } },
    initials: { get() { try { return localStorage.getItem(INI) || ''; } catch (e) { return ''; } }, set(v) { try { localStorage.setItem(INI, v); } catch (e) { /* ignore */ } } },
    num: (n) => Math.round(n).toLocaleString('en-US'),
    table(id, mode, hi = -1) {
      const l = this.list(id, mode);
      if (!l.length) return '<p class="hs-empty">No scores yet. Be the first.</p>';
      return `<ol class="hs">${l.map((e, i) => `<li class="${i === hi ? 'me' : ''}"><span class="r">${i + 1}</span><span class="n">${CM.esc(e.n)}</span><span class="s">${this.num(e.s)}</span><span class="d">${e.d}</span></li>`).join('')}</ol>`;
    }
  };
  window.SC = SC;
})();
