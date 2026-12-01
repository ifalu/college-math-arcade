/* Optional music and sound effects.
   Everything is synthesized in the browser with the Web Audio API: no audio files,
   no downloads, nothing sent anywhere. Music is off by default. */
(function () {
  'use strict';
  const KEY = 'cm-arcade-audio-v1';
  const DEF = { music: 'off', sfx: true, vol: 0.5 };
  const load = () => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return Object.assign({}, DEF); } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* storage blocked */ } };
  const cfg = load();
  const AC = window.AudioContext || window.webkitAudioContext;

  let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  function ensure() {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = cfg.vol; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function tone(dest, { f, f2, t = 0, dur = 0.15, type = 'sine', vol = 0.3, a = 0.005, r = null, cut = null }) {
    const now = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, now);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + dur);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + a);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (r || dur));
    let node = o; if (cut) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); node = fl; }
    node.connect(g); g.connect(dest); o.start(now); o.stop(now + (r || dur) + 0.05);
  }
  function noise(dest, { t = 0, dur = 0.1, vol = 0.2, cut = 6000, cut2 = null, hp = null }) {
    const now = ctx.currentTime + t, s = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    s.buffer = noiseBuf; fl.type = hp ? 'highpass' : 'lowpass'; fl.frequency.setValueAtTime(hp || cut, now);
    if (cut2) fl.frequency.exponentialRampToValueAtTime(cut2, now + dur);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(now, Math.random() * 0.5); s.stop(now + dur + 0.05);
  }

  // ---------------- sound effects ----------------
  const FX = {
    correct() { tone(sfxBus, { f: hz(76), dur: 0.09, type: 'triangle', vol: 0.25 }); tone(sfxBus, { f: hz(83), t: 0.08, dur: 0.16, type: 'triangle', vol: 0.25 }); },
    wrong() { tone(sfxBus, { f: 196, f2: 140, dur: 0.22, type: 'square', vol: 0.12, cut: 900 }); },
    streak() { [72, 76, 79, 84].forEach((m, i) => tone(sfxBus, { f: hz(m), t: i * 0.06, dur: 0.1, type: 'square', vol: 0.09, cut: 3000 })); },
    laser() { tone(sfxBus, { f: 1400, f2: 260, dur: 0.16, type: 'square', vol: 0.08, cut: 2600 }); },
    boom() { noise(sfxBus, { dur: 0.45, vol: 0.35, cut: 2400, cut2: 120 }); tone(sfxBus, { f: 110, f2: 40, dur: 0.35, vol: 0.3 }); },
    hit() { noise(sfxBus, { dur: 0.6, vol: 0.4, cut: 900, cut2: 60 }); tone(sfxBus, { f: 80, f2: 30, dur: 0.5, type: 'sawtooth', vol: 0.18, cut: 400 }); },
    tick() { tone(sfxBus, { f: 1800, dur: 0.03, type: 'square', vol: 0.04, cut: 4000 }); },
    pop() { tone(sfxBus, { f: 520, f2: 880, dur: 0.07, type: 'sine', vol: 0.2 }); },
    level() { [60, 64, 67, 72, 76].forEach((m, i) => tone(sfxBus, { f: hz(m), t: i * 0.09, dur: 0.2, type: 'triangle', vol: 0.2 })); },
    over() { [67, 63, 60, 55].forEach((m, i) => tone(sfxBus, { f: hz(m), t: i * 0.16, dur: 0.3, type: 'triangle', vol: 0.18 })); },
    fanfare() { [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [67, 0.56], [72, 0.68]].forEach(([m, t]) => tone(sfxBus, { f: hz(m), t, dur: t > 0.6 ? 0.5 : 0.14, type: 'square', vol: 0.1, cut: 3200 })); }
  };
  function play(name) { if (!cfg.sfx || !FX[name]) return; if (!ensure()) return; try { FX[name](); } catch (e) { /* ignore */ } }

  // ---------------- music ----------------
  // Each style: tempo, an 8-bar chord loop (MIDI roots + quality), and how each voice plays.
  const MAJ = [0, 4, 7], MIN = [0, 3, 7];
  const STYLES = {
    focus: { label: 'Focus', note: 'slow, soft keys', bpm: 82, prog: [[57, MIN], [53, MAJ], [48, MAJ], [55, MAJ]],
      voice(step, ch, t, spb) {
        const [root, q] = ch, s16 = spb / 4;
        if (step % 8 === 0) tone(musicBus, { f: hz(root - 12), t, dur: spb * 1.8, type: 'sine', vol: 0.22, a: 0.02 });
        const arp = [0, 1, 2, 1, 2, 1, 0, 2];
        if (step % 2 === 0) { const i = arp[(step / 2) % 8], m = root + 12 + q[i] + (step % 16 === 8 ? 12 : 0); tone(musicBus, { f: hz(m), t, dur: s16 * 3, type: 'triangle', vol: 0.07, a: 0.01, cut: 1800 }); }
        if (step % 8 === 4) noise(musicBus, { t, dur: 0.12, vol: 0.05, hp: 5000 });
        if (step % 16 === 0) noise(musicBus, { t, dur: 0.16, vol: 0.08, cut: 300 });
      } },
    arcade: { label: 'Arcade', note: 'upbeat chiptune', bpm: 132, prog: [[48, MAJ], [55, MAJ], [57, MIN], [53, MAJ]],
      voice(step, ch, t, spb, bar) {
        const [root, q] = ch, s16 = spb / 4;
        if (step % 2 === 0) tone(musicBus, { f: hz(root - 12 + (step % 4 === 2 ? 12 : 0)), t, dur: s16 * 1.6, type: 'square', vol: 0.06, cut: 900 });
        const lead = [0, 2, 1, 2, 0, 2, 1, 0, 2, 1, 0, 1, 2, 2, 1, 0];
        const m = root + 24 + q[lead[(step + bar * 3) % 16]];
        if (step % 16 !== 14) tone(musicBus, { f: hz(m), t, dur: s16 * 0.9, type: 'square', vol: 0.035, cut: 3600 });
        if (step % 4 === 0) tone(musicBus, { f: 150, f2: 50, t, dur: 0.12, vol: 0.25 });
        if (step % 8 === 4) noise(musicBus, { t, dur: 0.12, vol: 0.12, cut: 4500 });
        if (step % 2 === 1) noise(musicBus, { t, dur: 0.04, vol: 0.04, hp: 7000 });
      } },
    calm: { label: 'Calm', note: 'ambient pads', bpm: 64, prog: [[48, MAJ], [57, MIN], [53, MAJ], [55, MAJ]],
      voice(step, ch, t, spb) {
        const [root, q] = ch;
        if (step === 0) q.forEach((iv) => tone(musicBus, { f: hz(root + 12 + iv), t, dur: spb * 4, type: 'sine', vol: 0.06, a: spb * 1.2, r: spb * 4.2 }));
        if (step === 0) tone(musicBus, { f: hz(root - 12), t, dur: spb * 4, type: 'sine', vol: 0.12, a: 0.3, r: spb * 4 });
        if (step % 6 === 2 && Math.random() < 0.7) tone(musicBus, { f: hz(root + 24 + q[Math.floor(Math.random() * 3)]), t, dur: 1.2, type: 'sine', vol: 0.045, a: 0.005, r: 1.6 });
      } }
  };
  let timer = null, step = 0, bar = 0, nextT = 0, current = null, override = null;
  function startMusic(style) {
    stopMusic();
    const S = STYLES[style]; if (!S || !ensure()) return;
    current = style; step = 0; bar = 0; nextT = ctx.currentTime + 0.08;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(0.0001, ctx.currentTime); musicBus.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
    timer = setInterval(() => {
      const spb = 60 / S.bpm, s16 = spb / 4;
      while (nextT < ctx.currentTime + 0.15) {
        const ch = S.prog[Math.floor(bar / 2) % S.prog.length];
        try { S.voice(step, ch, nextT - ctx.currentTime, spb, bar); } catch (e) { /* ignore */ }
        nextT += s16; step++; if (step >= 16) { step = 0; bar = (bar + 1) % 8; }
      }
    }, 30);
  }
  function stopMusic() { clearInterval(timer); timer = null; current = null; }
  const wanted = () => (cfg.music === 'off' ? null : override || cfg.music);
  function sync() { const w = wanted(); if (w === current) return; if (!w) { stopMusic(); return; } startMusic(w); }
  // games can ask for the upbeat track while they run, only if music is on
  function mood(style) { override = style || null; if (cfg.music !== 'off') sync(); }

  // Browsers only allow sound after the person interacts with the page.
  let unlocked = false;
  function unlock() { if (unlocked) return; unlocked = true; if (cfg.music !== 'off') sync(); }
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { once: false, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (cfg.music !== 'off' || cfg.sfx) ctx.resume(); });

  // ---------------- control in the top bar ----------------
  const SPK = (on) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" stroke-linejoin="round"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke-linecap="round"/>' : '<path d="M17 9l5 6M22 9l-5 6" stroke-linecap="round"/>'}</svg>`;
  function mount() {
    const host = document.querySelector('.bar .wrap'); if (!host || document.getElementById('snd')) return;
    const box = document.createElement('div'); box.className = 'snd'; box.id = 'snd';
    const on = () => cfg.music !== 'off' || cfg.sfx;
    box.innerHTML = `<button type="button" class="snd-btn" aria-expanded="false" aria-controls="snd-panel">${SPK(on())}<span>Sound</span></button>
      <div class="snd-panel" id="snd-panel" hidden>
        <fieldset><legend>Background music</legend>
          ${[['off', 'Off', 'silent'], ...Object.entries(STYLES).map(([k, v]) => [k, v.label, v.note])].map(([k, l, n]) => `<label><input type="radio" name="snd-music" value="${k}"${cfg.music === k ? ' checked' : ''}> ${l} <small>${n}</small></label>`).join('')}
        </fieldset>
        <label class="snd-row"><input type="checkbox" id="snd-fx"${cfg.sfx ? ' checked' : ''}> Game sound effects</label>
        <label class="snd-row snd-vol">Volume <input type="range" id="snd-vol" min="0" max="1" step="0.05" value="${cfg.vol}"></label>
        <p class="snd-note">Music is generated on this device. Nothing is downloaded or sent.</p>
      </div>`;
    host.appendChild(box);
    const btn = box.querySelector('.snd-btn'), panel = box.querySelector('.snd-panel');
    const refresh = () => { btn.innerHTML = `${SPK(on())}<span>Sound</span>`; };
    const toggle = (open) => { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.onclick = (e) => { e.stopPropagation(); toggle(panel.hidden); };
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) toggle(false); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
    box.querySelectorAll('[name=snd-music]').forEach((r) => (r.onchange = () => { cfg.music = r.value; save(); unlocked = true; sync(); refresh(); }));
    box.querySelector('#snd-fx').onchange = (e) => { cfg.sfx = e.target.checked; save(); refresh(); if (cfg.sfx) play('pop'); };
    box.querySelector('#snd-vol').oninput = (e) => { cfg.vol = +e.target.value; save(); if (master) master.gain.value = cfg.vol; };
  }

  window.SND = { play, mood, mount, get settings() { return Object.assign({}, cfg); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
