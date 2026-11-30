'use strict';
/* Core: small helpers, storage, sound effects (Web Audio, all made in code), pointer rules, paper textures, dialogs. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

const store = {
  get(k, d) { try { const v = localStorage.getItem('bem-flap-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bem-flap-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('bem-flap-' + k); } catch (e) { } }
};
let SET = Object.assign({}, DEFAULT_SETTINGS, store.get('settings', {}));
const saveSettings = () => store.set('settings', SET);

/* The class bookshelf lives in IndexedDB (books with pictures are too big for localStorage) */
const DB = (() => {
  let dbp = null; const mem = new Map();
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(res => {
      try {
        const r = indexedDB.open('bem-flapbook', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' });
        r.onsuccess = () => res(r.result); r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function tx(mode, f) { const db = await open(); if (!db) return f(null); return new Promise(res => { try { const t = db.transaction('books', mode); const s = t.objectStore('books'); const r = f(s); t.oncomplete = () => res(r && r.result); t.onerror = () => res(null); } catch (e) { res(f(null)); } }); }
  return {
    async put(b) { const ok = await tx('readwrite', s => s ? s.put(b) : mem.set(b.id, b)); return ok !== null; },
    async all() { const db = await open(); if (!db) return [...mem.values()]; return new Promise(res => { try { const r = db.transaction('books').objectStore('books').getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); } catch (e) { res([]); } }); },
    async del(id) { return tx('readwrite', s => s ? s.delete(id) : mem.delete(id)); },
    async clear() { return tx('readwrite', s => s ? s.clear() : mem.clear()); }
  };
})();

/* ---------- Sound effects (soft and cosy) ---------- */
const SFX = (() => {
  let ctx = null, master = null, muted = store.get('muted', false), nb = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = 0.5;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      nb = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function noise(t, dur, { type = 'bandpass', f = 2000, f2 = null, q = 1, g = 0.3, a = 0.005 } = {}) {
    const c = ac(); if (!c || muted) return;
    const s = c.createBufferSource(); s.buffer = nb; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(gn); gn.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tone(t, f, dur, { type = 'sine', g = 0.2, f2 = null, a = 0.008, vib = 0 } = {}) {
    const c = ac(); if (!c || muted) return;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 7; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    const gn = c.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  const now = () => (ac() ? ctx.currentTime : 0);
  let lastDraw = 0;
  const animal = {
    woof(t) { tone(t, 330, 0.13, { type: 'sawtooth', g: 0.08, f2: 150 }); noise(t, 0.1, { f: 700, q: 2, g: 0.08 }); tone(t + 0.2, 300, 0.12, { type: 'sawtooth', g: 0.07, f2: 140 }); noise(t + 0.2, 0.1, { f: 650, q: 2, g: 0.07 }); },
    meow(t) { tone(t, 520, 0.5, { type: 'triangle', g: 0.09, f2: 820, vib: 10 }); tone(t + 0.25, 800, 0.3, { type: 'triangle', g: 0.06, f2: 480 }); },
    squeak(t) { [0, 0.12, 0.22].forEach((d, i) => tone(t + d, 1800 + i * 300, 0.08, { g: 0.06, f2: 2600 + i * 200 })); },
    tweet(t) { for (let i = 0; i < 4; i++) tone(t + i * 0.09, 2600 + rnd(500), 0.06, { g: 0.05, f2: 3600 }); },
    quack(t) { [0, 0.18].forEach(d => { tone(t + d, 380, 0.13, { type: 'square', g: 0.04, f2: 300 }); noise(t + d, 0.12, { f: 1200, q: 4, g: 0.05 }); }); },
    ribbit(t) { for (let i = 0; i < 6; i++) tone(t + i * 0.035, 220, 0.03, { type: 'square', g: 0.04 }); for (let i = 0; i < 5; i++) tone(t + 0.3 + i * 0.035, 260, 0.03, { type: 'square', g: 0.04 }); },
    oink(t) { tone(t, 260, 0.18, { type: 'sawtooth', g: 0.05, f2: 200, vib: 30 }); noise(t, 0.16, { f: 900, q: 5, g: 0.05 }); },
    hoot(t) { tone(t, 420, 0.25, { g: 0.1, f2: 380 }); tone(t + 0.35, 420, 0.35, { g: 0.1, f2: 360 }); },
    trumpet(t) { tone(t, 600, 0.45, { type: 'sawtooth', g: 0.04, f2: 900, vib: 25 }); },
    roar(t) { noise(t, 0.5, { type: 'lowpass', f: 600, f2: 300, g: 0.12, a: 0.05 }); tone(t, 140, 0.45, { type: 'sawtooth', g: 0.035, f2: 110 }); },
    yip(t) { tone(t, 900, 0.08, { type: 'triangle', g: 0.08, f2: 1300 }); tone(t + 0.12, 950, 0.08, { type: 'triangle', g: 0.08, f2: 1400 }); },
    ooh(t) { tone(t, 400, 0.18, { type: 'triangle', g: 0.07, f2: 700 }); tone(t + 0.2, 500, 0.18, { type: 'triangle', g: 0.07, f2: 900 }); tone(t + 0.4, 600, 0.22, { type: 'triangle', g: 0.07, f2: 1100 }); },
    pop(t) { tone(t, 500, 0.12, { g: 0.12, f2: 1100 }); }
  };
  return {
    unlock() { ac(); },
    get muted() { return muted; },
    setMuted(m) { muted = m; store.set('muted', m); },
    draw(tool, speed) {
      const t0 = performance.now(); if (t0 - lastDraw < 55) return; lastDraw = t0; const t = now() + 0.01, s = clamp(speed, 0.15, 1);
      if (tool === 'crayon') noise(t, 0.09, { f: 900 + Math.random() * 500, q: 0.8, g: 0.1 * s, a: 0.01 });
      else if (tool === 'pencil') { noise(t, 0.05, { f: 3800 + Math.random() * 1500, q: 2.5, g: 0.09 * s }); noise(t + 0.03, 0.03, { f: 5200, q: 3, g: 0.05 * s }); }
      else if (tool === 'marker') { if (Math.random() < 0.35) tone(t, 1400 + Math.random() * 500, 0.09, { type: 'triangle', g: 0.03, f2: 1900 }); noise(t, 0.07, { f: 1600, q: 1.2, g: 0.04 * s }); }
      else if (tool === 'eraser') noise(t, 0.08, { type: 'lowpass', f: 700, g: 0.12 * s });
    },
    fill() { const t = now(); noise(t, 0.28, { f: 700, f2: 1500, q: 0.9, g: 0.16, a: 0.03 }); tone(t + 0.05, 520, 0.12, { g: 0.05, f2: 700 }); },
    snip() { const t = now(); noise(t, 0.035, { type: 'highpass', f: 3500, g: 0.25, a: 0.002 }); noise(t + 0.05, 0.05, { f: 2600, q: 1.5, g: 0.18, a: 0.002 }); tone(t + 0.045, 2400, 0.03, { type: 'square', g: 0.02 }); },
    tear() { const t = now(); noise(t, 0.35, { f: 1200, f2: 4200, q: 0.7, g: 0.2, a: 0.02 }); },
    squish() { const t = now(); noise(t, 0.22, { type: 'lowpass', f: 1200, f2: 300, g: 0.25, a: 0.02 }); tone(t + 0.02, 260, 0.16, { g: 0.08, f2: 140 }); },
    glueRub() { const t0 = performance.now(); if (t0 - lastDraw < 70) return; lastDraw = t0; const t = now(); noise(t, 0.08, { type: 'lowpass', f: 500, g: 0.07, a: 0.01 }); },
    creak() { const t = now(); tone(t, 180, 0.55, { type: 'sawtooth', g: 0.03, f2: 320, vib: 18 }); noise(t, 0.5, { f: 900, f2: 1400, q: 12, g: 0.05, a: 0.05 }); },
    lift() { const t = now(); noise(t, 0.2, { f: 1800, f2: 3200, q: 0.8, g: 0.12, a: 0.02 }); },
    flop() { const t = now(); noise(t, 0.12, { type: 'lowpass', f: 900, g: 0.22, a: 0.004 }); tone(t, 130, 0.1, { g: 0.12, f2: 80 }); },
    swish() { const t = now(); noise(t, 0.45, { f: 600, f2: 3000, q: 0.6, g: 0.16, a: 0.08 }); for (let i = 0; i < 5; i++) tone(t + 0.05 + i * 0.05, 3000 + i * 300, 0.03, { g: 0.015 }); },
    page() { const t = now(); noise(t, 0.4, { f: 1200, f2: 3500, q: 0.6, g: 0.15, a: 0.05 }); noise(t + 0.3, 0.12, { type: 'lowpass', f: 800, g: 0.12 }); },
    peekaboo() { const t = now(); tone(t, 400, 0.14, { g: 0.13, f2: 1300 }); tone(t + 0.12, 900, 0.18, { type: 'triangle', g: 0.08, f2: 1500 }); },
    animal(k) { const t = now() + 0.15; (animal[k] || animal.pop)(t); },
    tap() { const t = now(); tone(t, 520, 0.05, { type: 'triangle', g: 0.07 }); },
    pick() { const t = now(); noise(t, 0.08, { f: 2200, q: 1, g: 0.06, a: 0.01 }); tone(t, 660, 0.06, { g: 0.04 }); },
    oops() { const t = now(); tone(t, 330, 0.16, { type: 'triangle', g: 0.08, f2: 240 }); tone(t + 0.14, 250, 0.2, { type: 'triangle', g: 0.07, f2: 200 }); },
    good() { const t = now(); [660, 880].forEach((f, i) => tone(t + i * 0.09, f, 0.14, { type: 'triangle', g: 0.1 })); },
    star() { const t = now(); [1046, 1318, 1568, 2093].forEach((f, i) => tone(t + i * 0.07, f, 0.22, { g: 0.06 })); },
    jingle() {
      const t = now(), bell = (tt, f) => { tone(tt, f, 0.4, { type: 'triangle', g: 0.09 }); tone(tt, f * 2, 0.2, { g: 0.03 }); };
      [[0, 523], [0.12, 659], [0.24, 784], [0.36, 1046], [0.6, 784], [0.72, 1046], [0.9, 1318]].forEach(([d, f]) => bell(t + d, f));
      [[0.36, 262], [0.9, 392]].forEach(([d, f]) => tone(t + d, f, 0.5, { type: 'triangle', g: 0.07 }));
    }
  };
})();

/* ---------- UI helpers ---------- */
function btn(label, ico, cls = '', onClick) {
  const b = el('button', 'cbtn ' + cls, (ico ? icon(ico) : '') + (label ? `<span>${label}</span>` : ''));
  b.type = 'button'; if (onClick) b.addEventListener('click', e => { SFX.tap(); onClick(e); });
  return b;
}
let hintTimer = 0;
function hint(text, kind = '') { const h = $('#hint'); h.textContent = text; h.className = 'show ' + kind; clearTimeout(hintTimer); hintTimer = setTimeout(() => { h.className = ''; }, 2600); }
function modal(html, cls = '') {
  closeModal();
  const m = el('div', 'modal ' + cls); m.id = 'modal'; m.innerHTML = `<div class="mcard">${html}</div>`;
  $('#app').appendChild(m);
  m.addEventListener('pointerdown', e => { if (e.target === m && !m.classList.contains('sticky')) closeModal(); });
  return m;
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function confirmBox(text, yes, onYes) {
  const m = modal(`<h2>${text}</h2><div class="mrow"></div>`, 'small');
  $('.mrow', m).append(btn('No', null, 'ghost', closeModal), btn(yes, 'check', 'red', () => { closeModal(); onYes(); }));
}
function toggleFull() {
  const d = document, e = d.documentElement;
  if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const req = e.requestFullscreen || e.webkitRequestFullscreen;
  if (req) { const p = req.call(e); if (p && p.catch) p.catch(() => hint('Full screen is not available here.')); }
  else hint('This device cannot go full screen. Add it to the Home Screen instead.');
}
function soundBtn() {
  const b = btn('', SFX.muted ? 'soundOff' : 'soundOn', 'sq sound', () => { SFX.setMuted(!SFX.muted); $$('.sound').forEach(x => x.innerHTML = icon(SFX.muted ? 'soundOff' : 'soundOn')); });
  b.setAttribute('aria-label', 'Sound on or off'); b.title = 'Sound'; return b;
}
function download(url, name) { const a = el('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

/* one finger at a time + Apple Pencil palm rejection */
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
/* drag helper with pointer capture: h = {down(e), move(e), up(e)} */
function drag(node, h) {
  node.addEventListener('pointerdown', e => {
    if (e.button > 0 || !Pointer.accept(e)) return;
    SFX.unlock(); e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (_) { }
    if (h.down && h.down(e) === false) { Pointer.release(e); return; }
    const mv = ev => { if (Pointer.is(ev)) { ev.preventDefault(); h.move && h.move(ev); } };
    const up = ev => { if (!Pointer.is(ev)) return; node.removeEventListener('pointermove', mv); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up); Pointer.release(ev); h.up && h.up(ev); };
    node.addEventListener('pointermove', mv); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
}

/* ---------- paper and wood textures made in code ---------- */
const TEX = {};
function makeTextures() {
  const p = canvas(256, 256), c = p.getContext('2d');
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 256);
  const id = c.getImageData(0, 0, 256, 256), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 9; d[i] += n; d[i + 1] += n; d[i + 2] += n - 1; }
  c.putImageData(id, 0, 0);
  c.globalAlpha = 0.07; c.strokeStyle = '#8b7a5c'; c.lineWidth = 0.6;
  for (let i = 0; i < 90; i++) { const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * 6.28, l = 4 + Math.random() * 14; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.6 + 2, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  TEX.paper = p.toDataURL(); TEX.paperCanvas = p;
  const w = canvas(512, 512), g = w.getContext('2d');
  const planks = 4, ph = 512 / planks, tones = ['#b98153', '#b07a4d', '#bd8858', '#a87447'];
  for (let k = 0; k < planks; k++) {
    g.fillStyle = tones[k]; g.fillRect(0, k * ph, 512, ph);
    for (let i = 0; i < 46; i++) {
      const y = k * ph + Math.random() * ph; g.strokeStyle = `rgba(${86 + rnd(30)},${48 + rnd(20)},20,${0.1 + Math.random() * 0.14})`; g.lineWidth = 0.6 + Math.random() * 1.8;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin((x + k * 90 + i * 13) / 70) * 3 + (Math.random() - 0.5) * 1.5); g.stroke();
    }
    if (Math.random() < 0.8) { const kx = 60 + Math.random() * 380, ky = k * ph + ph * 0.3 + Math.random() * ph * 0.4; g.strokeStyle = 'rgba(80,40,15,.35)'; g.lineWidth = 1.2; for (let r = 3; r < 16; r += 4) { g.beginPath(); g.ellipse(kx, ky, r * 2.4, r * 0.8, 0, 0, 6.3); g.stroke(); } }
    g.fillStyle = 'rgba(60,30,10,.55)'; g.fillRect(0, k * ph, 512, 2); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(0, k * ph + 2, 512, 1.5);
  }
  TEX.wood = w.toDataURL('image/jpeg', 0.86);
  const r = document.documentElement.style; r.setProperty('--paper', `url(${TEX.paper})`); r.setProperty('--wood', `url(${TEX.wood})`);
}

/* colours: a big crayon box */
const PALETTE = [
  ['red', '#E03A2F'], ['cherry', '#B8232F'], ['rose', '#D9466F'], ['pink', '#F28BB0'], ['bubblegum', '#F7B8D0'], ['coral', '#F07A6A'], ['tomato', '#F0643C'], ['peach', '#F8B68A'],
  ['orange', '#F58A1F'], ['apricot', '#F6A65B'], ['mustard', '#D9A21B'], ['gold', '#E8B730'], ['yellow', '#F7D23E'], ['lemon', '#FBE98A'], ['cream', '#FFF1C9'], ['sand', '#E9D7B5'],
  ['lime', '#A7CF4A'], ['green', '#4E9F4A'], ['dark green', '#2E6B3A'], ['olive', '#7D8B3A'], ['sage', '#9DB58A'], ['mint', '#9ED9B8'], ['forest', '#24503A'], ['teal', '#2A9D8F'],
  ['aqua', '#7FD6D1'], ['turquoise', '#2BB3C0'], ['sky blue', '#7CC3EC'], ['blue', '#3C74C9'], ['denim', '#4A6FA5'], ['navy', '#2B3F7A'], ['periwinkle', '#9AA8E8'], ['lilac', '#B79CD9'],
  ['lavender', '#CDB8EA'], ['purple', '#7C4DA8'], ['plum', '#6B3466'], ['magenta', '#C2338E'], ['tan', '#D2B48C'], ['light brown', '#C99A6B'], ['brown', '#8B5A34'], ['dark brown', '#5A3A22'],
  ['skin 1', '#FAD9BE'], ['skin 2', '#E2B08A'], ['skin 3', '#B27A54'], ['skin 4', '#7A4A2E'], ['silver', '#C7CBD1'], ['gray', '#9A9A9A'], ['black', '#2A2A2A'], ['white', '#FFFFFF']
];
const PAL = {}; PALETTE.forEach(([n, h]) => PAL[n] = h);
