'use strict';
/* Core: storage, settings, sound effects (Web Audio, made in code), small UI helpers. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k, d) { try { const v = localStorage.getItem('bem-craft-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bem-craft-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('bem-craft-' + k); } catch (e) { } }
};
let SET = Object.assign({}, DEFAULT_SETTINGS, store.get('settings', {}));
if (!Array.isArray(SET.crafts) || !SET.crafts.length) SET.crafts = CRAFT_ORDER.slice();
const saveSettings = () => store.set('settings', SET);

/* ---------- Sound ---------- */
const SFX = (() => {
  let ctx = null, master = null, muted = store.get('muted', false), noiseBuf = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function noise(t, dur, { type = 'bandpass', f = 2000, f2 = null, q = 1, g = 0.3, a = 0.005 } = {}) {
    const c = ac(); if (!c || muted) return;
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(gn); gn.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tone(t, f, dur, { type = 'sine', g = 0.2, f2 = null, a = 0.008 } = {}) {
    const c = ac(); if (!c || muted) return;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  const now = () => (ac() ? ctx.currentTime : 0);
  let lastDraw = 0;
  const api = {
    unlock() { ac(); },
    get muted() { return muted; },
    setMuted(m) { muted = m; store.set('muted', m); },
    // drawing grains: called while the child colours (speed 0..1)
    draw(tool, speed) {
      const t0 = performance.now(); if (t0 - lastDraw < 55) return; lastDraw = t0; const t = now() + 0.01; const s = clamp(speed, 0.15, 1);
      if (tool === 'crayon') noise(t, 0.09, { f: 900 + Math.random() * 500, q: 0.8, g: 0.10 * s, a: 0.01 });
      else if (tool === 'pencil') { noise(t, 0.05, { f: 3800 + Math.random() * 1500, q: 2.5, g: 0.09 * s }); noise(t + 0.03, 0.03, { f: 5200, q: 3, g: 0.05 * s }); }
      else if (tool === 'marker') { if (Math.random() < 0.35) tone(t, 1400 + Math.random() * 500, 0.09, { type: 'triangle', g: 0.035, f2: 1900 + Math.random() * 400 }); noise(t, 0.07, { f: 1600, q: 1.2, g: 0.04 * s }); }
      else if (tool === 'eraser') noise(t, 0.08, { type: 'lowpass', f: 700, g: 0.12 * s });
    },
    fill() { const t = now(); noise(t, 0.28, { f: 700, f2: 1500, q: 0.9, g: 0.16, a: 0.03 }); tone(t + 0.05, 520, 0.12, { g: 0.05, f2: 700 }); },
    snip() { const t = now(); noise(t, 0.035, { type: 'highpass', f: 3500, g: 0.25, a: 0.002 }); noise(t + 0.05, 0.05, { f: 2600, q: 1.5, g: 0.18, a: 0.002 }); tone(t + 0.045, 2400, 0.03, { type: 'square', g: 0.02 }); },
    tear() { const t = now(); noise(t, 0.35, { f: 1200, f2: 4200, q: 0.7, g: 0.22, a: 0.02 }); noise(t + 0.12, 0.22, { type: 'highpass', f: 2500, g: 0.08 }); },
    squish() { const t = now(); noise(t, 0.22, { type: 'lowpass', f: 1200, f2: 300, g: 0.25, a: 0.02 }); tone(t + 0.02, 260, 0.16, { g: 0.08, f2: 140 }); },
    pat() { const t = now(); tone(t, 150, 0.12, { g: 0.35, f2: 70 }); noise(t, 0.06, { type: 'lowpass', f: 600, g: 0.2, a: 0.002 }); },
    rustle() { const t = now(); for (let i = 0; i < 4; i++) noise(t + i * 0.07, 0.12, { f: 1500 + i * 700, q: 0.6, g: 0.10, a: 0.02 }); },
    pick() { const t = now(); noise(t, 0.08, { f: 2200, q: 1, g: 0.07, a: 0.01 }); tone(t, 660, 0.06, { g: 0.04 }); },
    tap() { const t = now(); tone(t, 520, 0.05, { type: 'triangle', g: 0.08 }); },
    oops() { const t = now(); tone(t, 330, 0.14, { type: 'triangle', g: 0.08, f2: 260 }); },
    good() { const t = now(); [660, 880].forEach((f, i) => tone(t + i * 0.09, f, 0.14, { type: 'triangle', g: 0.1 })); },
    sparkle() { const t = now(); [1568, 2093, 2637, 3136].forEach((f, i) => tone(t + i * 0.06, f, 0.22, { g: 0.06 })); },
    jingle() {
      const t = now(); const bell = (tt, f) => { tone(tt, f, 0.5, { g: 0.07 }); tone(tt, f * 2.76, 0.25, { g: 0.03 }); tone(tt, f * 5.4, 0.12, { g: 0.015 }); };
      [[0, 659], [0.18, 659], [0.36, 659], [0.6, 659], [0.78, 659], [0.96, 659], [1.2, 659], [1.38, 784], [1.56, 523], [1.74, 587], [1.92, 659]].forEach(([d, f]) => bell(t + d, f));
      for (let i = 0; i < 10; i++) noise(t + i * 0.2, 0.06, { type: 'highpass', f: 6000, g: 0.05 });
    }
  };
  return api;
})();

/* ---------- small UI helpers ---------- */
function btn(label, ico, cls = '', onClick) {
  const b = el('button', 'cbtn ' + cls, (ico ? `<span class="ico">${icon(ico)}</span>` : '') + (label ? `<span class="lbl">${label}</span>` : ''));
  b.type = 'button'; if (onClick) b.addEventListener('click', e => { SFX.tap(); onClick(e); });
  return b;
}
let hintTimer = 0;
function hint(text, kind = '') {
  const h = $('#hint'); h.textContent = text; h.className = 'show ' + kind; clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { h.className = ''; }, 2200);
}
function modal(html, cls = '') {
  closeModal();
  const m = el('div', 'modal ' + cls); m.id = 'modal';
  m.innerHTML = `<div class="mcard">${html}</div>`;
  $('#app').appendChild(m);
  m.addEventListener('pointerdown', e => { if (e.target === m && !m.classList.contains('sticky')) closeModal(); });
  requestAnimationFrame(() => m.classList.add('open'));
  return m;
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function confirmBox(text, yes, onYes) {
  const m = modal(`<h2>${text}</h2><div class="mrow"></div>`, 'small');
  $('.mrow', m).append(btn('No', null, 'ghost', closeModal), btn(yes, 'check', 'red', () => { closeModal(); onYes(); }));
}

/* Fullscreen with a message where the device cannot (iPhone) */
function toggleFull() {
  const d = document, e = d.documentElement;
  const inFs = d.fullscreenElement || d.webkitFullscreenElement;
  if (inFs) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const req = e.requestFullscreen || e.webkitRequestFullscreen;
  if (req) { const p = req.call(e); if (p && p.catch) p.catch(() => hint('Full screen is not available here.')); }
  else hint('This device cannot go full screen. Add it to the Home Screen instead.');
}
function soundBtn() {
  const b = btn('', SFX.muted ? 'soundOff' : 'soundOn', 'sq sound', () => { SFX.setMuted(!SFX.muted); $$('.sound').forEach(x => x.querySelector('.ico').innerHTML = icon(SFX.muted ? 'soundOff' : 'soundOn')); });
  b.setAttribute('aria-label', 'Sound on or off'); return b;
}

/* ---------- one finger at a time + Apple Pencil palm rejection ---------- */
const Pointer = (() => {
  let active = null, since = 0, lastPen = -1e9;
  return {
    accept(e) {
      if (e.pointerType === 'pen') lastPen = performance.now();
      if (e.pointerType === 'touch' && performance.now() - lastPen < 1500) return false;
      if (active != null && active !== e.pointerId && performance.now() - since < 8000) return false;
      active = e.pointerId; since = performance.now(); return true;
    },
    is(e) { return e.pointerId === active; },
    release(e) { if (!e || e.pointerId === active) active = null; }
  };
})();

/* ---------- paper textures made in code ---------- */
const TEX = {};
function makeTextures() {
  // paper fibres
  const p = document.createElement('canvas'); p.width = p.height = 256; const c = p.getContext('2d');
  c.fillStyle = '#fffdf7'; c.fillRect(0, 0, 256, 256);
  const id = c.getImageData(0, 0, 256, 256), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n - 1; }
  c.putImageData(id, 0, 0);
  c.globalAlpha = 0.06; c.strokeStyle = '#8b7a5c'; c.lineWidth = 0.6;
  for (let i = 0; i < 90; i++) { const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * 6.28, l = 4 + Math.random() * 14; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.6 + 2, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  TEX.paper = p.toDataURL();
  // wood table
  const w = document.createElement('canvas'); w.width = 512; w.height = 512; const g = w.getContext('2d');
  const planks = 4, ph = 512 / planks, tones = ['#c08a55', '#b98250', '#c5915d', '#b47c4a'];
  for (let k = 0; k < planks; k++) {
    g.fillStyle = tones[k]; g.fillRect(0, k * ph, 512, ph);
    for (let i = 0; i < 46; i++) {
      const y = k * ph + Math.random() * ph; g.strokeStyle = `rgba(${90 + rnd(30)},${50 + rnd(20)},${20},${0.10 + Math.random() * 0.14})`; g.lineWidth = 0.6 + Math.random() * 1.8;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin((x + k * 90 + i * 13) / 70) * 3 + (Math.random() - 0.5) * 1.5); g.stroke();
    }
    if (Math.random() < 0.8) { const kx = 60 + Math.random() * 380, ky = k * ph + ph * 0.3 + Math.random() * ph * 0.4; g.strokeStyle = 'rgba(80,40,15,.35)'; g.lineWidth = 1.2; for (let r = 3; r < 16; r += 4) { g.beginPath(); g.ellipse(kx, ky, r * 2.4, r * 0.8, 0, 0, 6.3); g.stroke(); } }
    g.fillStyle = 'rgba(60,30,10,.55)'; g.fillRect(0, k * ph, 512, 2); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(0, k * ph + 2, 512, 1.5);
  }
  TEX.wood = w.toDataURL('image/jpeg', 0.86);
  document.documentElement.style.setProperty('--paper', `url(${TEX.paper})`);
  document.documentElement.style.setProperty('--wood', `url(${TEX.wood})`);
}

/* Colour helpers */
const PAL = {}; PALETTE.forEach(([n, h]) => PAL[n] = h);
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
