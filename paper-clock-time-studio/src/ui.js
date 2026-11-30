/* ===== STATE, STORAGE, SHARED UI ===== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function h(tag, attrs, html) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (k === 'style') e.setAttribute('style', attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  if (html != null) e.innerHTML = html;
  return e;
}
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function seeded(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function sshuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const STORE_KEY = 'paperClockTimeStudio_v1';
const DEFAULTS = {
  face: 'classic', theme: 'lemon', marks: true, minuteNums: false, hourOnly: false, geared: true,
  digital24: false, display: 'both', dayStrip: true,
  styles: ['pastto'], multiWays: false, v3: true,
  past: 'past', to: 'to', half: 'half past', ohNine: false,
  level: 1, qCount: 10, answerMode: 'choose',
  types: { read: true, set: true, match: true, words: true, ampm: true, convert: true, elapsed: true, myday: true },
  games: { cuckoo: true, tom: true, bingo: true }, raceTime: 30,
  character: 'cat', pin: '1234', lockOptions: false, tick: true, tipLang: 'th'
};
const S = {
  set: Object.assign({}, DEFAULTS),
  prog: { stars: 0, results: [], mistakes: [], seen: {}, tests: {} },
  muted: false
};
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.set) S.set = Object.assign({}, DEFAULTS, d.set, { types: Object.assign({}, DEFAULTS.types, d.set.types || {}), games: Object.assign({}, DEFAULTS.games, d.set.games || {}) });
    if (d.prog) S.prog = Object.assign(S.prog, d.prog);
    S.muted = !!d.muted;
    if (!S.set.v3) { S.set.styles = ['pastto']; S.set.multiWays = false; S.set.v3 = true; }
    S.prog.tests = S.prog.tests || {};
  } catch (e) {}
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify({ set: S.set, prog: S.prog, muted: S.muted })); } catch (e) {} }
const wordOpts = () => ({ past: S.set.past, to: S.set.to, half: S.set.half, ohNine: S.set.ohNine });

/* ---- stars & unlocks ---- */
function unlockedList() {
  const s = S.prog.stars;
  return {
    themes: THEMES.filter((t) => s >= t.cost).map((t) => t.id),
    stickers: ART.STICKERS.filter((t) => s >= t.cost).map((t) => t.id),
    chars: Object.keys(ART.CH).filter((k) => s >= ART.CH[k].cost)
  };
}
function addStars(n) {
  if (!n) return;
  const before = unlockedList();
  S.prog.stars += n;
  save();
  updateStarBadge(true);
  const after = unlockedList();
  const news = [];
  after.themes.forEach((id) => { if (!before.themes.includes(id)) news.push('New clock design: ' + THEMES.find((t) => t.id === id).name); });
  after.stickers.forEach((id) => { if (!before.stickers.includes(id)) news.push('New sticker: ' + ART.STICKERS.find((t) => t.id === id).name); });
  after.chars.forEach((id) => { if (!before.chars.includes(id)) news.push('New friend: ' + ART.CH[id].name + ' the ' + ART.CH[id].animal); });
  if (news.length) setTimeout(() => { SFX.play('unlock'); news.forEach((n, i) => setTimeout(() => toast(n, 'unlock'), i * 900)); }, 700);
}
function updateStarBadge(bump) {
  $$('.starCount').forEach((e) => { e.textContent = S.prog.stars; if (bump) { e.parentNode.classList.remove('bump'); void e.offsetWidth; e.parentNode.classList.add('bump'); } });
}

/* ---- toast ---- */
function toast(msg, kind) {
  const t = h('div', { class: 'toast ' + (kind || '') }, msg);
  $('#toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}

/* ---- star burst ---- */
function starBurst(fromEl, n) {
  const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const badge = $('#topbar .stars');
  const br = badge ? badge.getBoundingClientRect() : { left: innerWidth - 60, top: 10 };
  for (let i = 0; i < (n || 1); i++) {
    const s = h('div', { class: 'flystar' }, '<svg viewBox="0 0 100 100"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#F6C343" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>');
    s.style.left = (r.left + r.width / 2 - 20) + 'px'; s.style.top = (r.top + r.height / 2 - 20) + 'px';
    document.body.appendChild(s);
    setTimeout(() => { s.style.transform = 'translate(' + (br.left - r.left - r.width / 2 + 10) + 'px,' + (br.top - r.top - r.height / 2 + 4) + 'px) scale(.5) rotate(200deg)'; s.style.opacity = '0.2'; }, 60 + i * 140);
    setTimeout(() => { s.remove(); SFX.play('star'); }, 900 + i * 140);
  }
}

/* ---- confetti (paper bits) ---- */
function confetti(n) {
  const cols = ['#E0412F', '#2C6FD1', '#F6C343', '#4BAE7F', '#F07F5A', '#E2577B'];
  for (let i = 0; i < (n || 40); i++) {
    const c = h('div', { class: 'confetti' });
    c.style.left = (Math.random() * 100) + 'vw';
    c.style.background = pick(cols);
    c.style.animationDelay = (Math.random() * 0.5) + 's';
    c.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
    c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    c.style.setProperty('--x', (Math.random() * 30 - 15) + 'vw');
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3400);
  }
}

/* ---- chips to choose the way of saying the time (one at a time, or several) ---- */
const STYLE_SHORT = { oclock: 'O\'clock', pastto: 'Past and to', digital: 'Digital reading', ampm: 'a.m. / p.m.', h24: '24-hour', military: 'Military', special: 'Special words' };
function wordChips(host, onChange) {
  const draw = () => {
    host.innerHTML = '<div class="wchiprow">' + TW.STYLES.map((st) => '<button class="wchip' + (S.set.styles.includes(st.id) ? ' on' : '') + '" data-ws="' + st.id + '">' + STYLE_SHORT[st.id] + '</button>').join('') + '</div>' +
      '<button class="wmulti' + (S.set.multiWays ? ' on' : '') + '" title="Show one way or several ways at once"><span class="wmbox"></span>Several ways</button>';
    $$('.wchip', host).forEach((b) => b.onclick = () => {
      const id = b.dataset.ws;
      if (!S.set.multiWays) S.set.styles = [id];
      else if (S.set.styles.includes(id)) { if (S.set.styles.length > 1) S.set.styles = S.set.styles.filter((x) => x !== id); }
      else S.set.styles = S.set.styles.concat(id);
      save(); SFX.play('tap'); draw(); onChange();
    });
    $('.wmulti', host).onclick = () => {
      S.set.multiWays = !S.set.multiWays;
      if (!S.set.multiWays && S.set.styles.length > 1) S.set.styles = [S.set.styles.includes('pastto') ? 'pastto' : S.set.styles[0]];
      save(); SFX.play('tap'); draw(); onChange();
    };
  };
  draw();
  return draw;
}

/* ---- words / digital / day strip components ---- */
function wordsHTML(t, styles, opts) {
  styles = styles || S.set.styles;
  const o = Object.assign(wordOpts(), opts || {});
  let s = '';
  const solo = styles.length === 1;
  TW.STYLES.forEach((st) => {
    if (!styles.includes(st.id)) return;
    const ls = TW.lines(st.id, t, o);
    s += '<div class="wrow' + (solo ? ' solo' : '') + '" data-style="' + st.id + '"><span class="wtag">' + st.name + '</span><div class="wlines">' + ls.map((l) => '<div class="wline">' + TW.html(l) + '</div>').join('') + '</div></div>';
  });
  return s || '<div class="wrow"><div class="wlines"><div class="wline muted">Choose a way to say the time in Clock options.</div></div></div>';
}
function digitalHTML(t, mode24, big) {
  const hh = TW.hh(t), mm = TW.mm(t);
  const hs = mode24 ? TW.pad(hh) : String(TW.h12(hh));
  let s = '<div class="digi' + (big ? ' big' : '') + '" data-t="' + t + '">';
  s += '<span class="dtiles dh">' + hs.split('').map((c) => '<b>' + c + '</b>').join('') + '</span><span class="dcolon">:</span>';
  s += '<span class="dtiles dm">' + TW.pad(mm).split('').map((c) => '<b>' + c + '</b>').join('') + '</span>';
  if (!mode24) s += '<span class="dap">' + TW.ampm(t) + '</span>';
  return s + '</div>';
}
/* digital clock that flips only the digits that change */
function setDigital(host, t, mode24, big) {
  const prev = host.dataset.prev || '';
  host.innerHTML = digitalHTML(t, mode24, big);
  const now = $$('b', host).map((b) => b.textContent).join('') + (mode24 ? '' : TW.ampm(t));
  if (prev) $$('b', host).forEach((b, i) => { if (prev.length !== now.length || prev[i] !== b.textContent) b.classList.add('flip'); });
  host.dataset.prev = now;
}
function dayStripHTML() {
  return '<div class="daystrip"><div class="dsbar">' +
    '<span class="dsb b1"></span><span class="dsb b2"></span><span class="dsb b3"></span><span class="dsb b4"></span><span class="dsb b5"></span>' +
    '<span class="dshalf am">a.m.</span><span class="dshalf pm">p.m.</span>' +
    '<span class="dsmark"><svg viewBox="0 0 40 40" class="dssun"><g fill="#F6B93B">' + Array.from({ length: 8 }, (_, i) => '<path d="M20 1 L23 9 L17 9Z" transform="rotate(' + i * 45 + ' 20 20)"/>').join('') + '</g><circle cx="20" cy="20" r="10" fill="#FFD84D" stroke="#fff" stroke-width="2"/></svg>' +
    '<svg viewBox="0 0 40 40" class="dsmoon"><path d="M24 5 a15 15 0 1 0 12 22 a12 12 0 1 1 -12 -22z" fill="#F6E27A" stroke="#fff" stroke-width="2"/></svg></span></div>' +
    '<div class="dslabels"><span style="left:10.4%">early<br>morning</span><span style="left:35.4%">morning</span><span style="left:62.5%">afternoon</span><span style="left:81.25%">evening</span><span style="left:93.75%">night</span></div>' +
    '<div class="dsticks"><span style="left:0">12 a.m.<i>00:00</i></span><span style="left:25%">6 a.m.<i>06:00</i></span><span style="left:50%">12 p.m.<i>12:00</i></span><span style="left:75%">6 p.m.<i>18:00</i></span><span style="left:100%">12 a.m.<i>24:00</i></span></div></div>';
}
function updateDayStrip(root, t) {
  const m = $('.dsmark', root); if (!m) return;
  m.style.left = (t / 1440 * 100) + '%';
  const night = t < 360 || t >= 1110;
  m.classList.toggle('night', night);
  $$('.dslabels span', root).forEach((s, i) => s.classList.toggle('on', ['early morning', 'morning', 'afternoon', 'evening', 'night'][i] === TW.band(t)));
  root.querySelector('.dshalf.am').classList.toggle('on', t < 720);
  root.querySelector('.dshalf.pm').classList.toggle('on', t >= 720);
}

/* sky colours through the day */
function skyColors(t) {
  const stops = [[0, '#1B2A4A', '#2A3F66'], [300, '#22355A', '#3D5A80'], [360, '#F3A97A', '#FBD9A6'], [480, '#8FD0F2', '#D6F0FB'], [720, '#6EC3F0', '#C8EBFB'], [1020, '#8BC8EC', '#E6F2D9'], [1110, '#F09A6C', '#FBD38D'], [1200, '#4A5A8A', '#E79B83'], [1260, '#22355A', '#344E76'], [1440, '#1B2A4A', '#2A3F66']];
  let i = 0; while (i < stops.length - 2 && t >= stops[i + 1][0]) i++;
  const a = stops[i], b = stops[i + 1];
  const k = (t - a[0]) / (b[0] - a[0]);
  const mix = (c1, c2) => { const p = (c) => [1, 3, 5].map((j) => parseInt(c.substr(j, 2), 16)); const x = p(c1), y = p(c2); return '#' + x.map((v, j) => Math.round(v + (y[j] - v) * k).toString(16).padStart(2, '0')).join(''); };
  return [mix(a[1], b[1]), mix(a[2], b[2])];
}
function skyHTML() {
  let stars = '';
  for (let i = 0; i < 14; i++) stars += '<span class="skystar" style="left:' + (5 + (i * 37) % 90) + '%;top:' + (6 + (i * 23) % 40) + '%"></span>';
  return '<div class="sky"><div class="skystars">' + stars + '</div><div class="skysun"></div><div class="skymoon"><svg viewBox="0 0 40 40"><path d="M24 4 a16 16 0 1 0 12 24 a13 13 0 1 1 -12 -24z" fill="#F6E27A" stroke="#231A15" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="22" r="2" fill="#E8C94A"/><circle cx="19" cy="30" r="1.6" fill="#E8C94A"/></svg></div>' +
    '<svg class="cloud c1" viewBox="0 0 120 50"><path d="M10 44 Q0 44 4 34 Q8 22 24 26 Q28 8 50 12 Q66 0 80 16 Q100 10 104 28 Q120 30 114 44Z" fill="#fff"/></svg>' +
    '<svg class="cloud c2" viewBox="0 0 120 50"><path d="M10 44 Q0 44 4 34 Q8 22 24 26 Q28 8 50 12 Q66 0 80 16 Q100 10 104 28 Q120 30 114 44Z" fill="#fff"/></svg>' +
    '<svg class="hills" viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 40 Q60 10 130 34 Q200 54 270 24 Q340 0 400 30 V60 H0Z" fill="#7CC47A"/><path d="M0 52 Q90 30 180 48 Q280 64 400 44 V60 H0Z" fill="#4BAE7F"/></svg></div>';
}
function updateSky(root, t) {
  const sky = $('.sky', root); if (!sky) return;
  const [a, b] = skyColors(t);
  sky.style.background = 'linear-gradient(180deg,' + a + ',' + b + ')';
  const day = t >= 360 && t < 1110;
  const sun = $('.skysun', sky), moon = $('.skymoon', sky);
  const p = day ? (t - 360) / 750 : ((t >= 1110 ? t - 1110 : t + 330) / 690);
  const x = 8 + p * 84, y = 62 - Math.sin(p * Math.PI) * 50;
  sun.style.cssText = 'left:' + x + '%;top:' + y + '%;opacity:' + (day ? 1 : 0);
  moon.style.cssText = 'left:' + x + '%;top:' + y + '%;opacity:' + (day ? 0 : 1);
  $('.skystars', sky).style.opacity = day ? 0 : 1;
  sky.classList.toggle('night', !day);
}

/* ---- modal ---- */
function modal(html, opts) {
  opts = opts || {};
  closeModal();
  const m = h('div', { class: 'modalwrap', id: 'modal' });
  const box = h('div', { class: 'modal paper ' + (opts.cls || '') }, html);
  m.appendChild(box);
  if (opts.close !== false) {
    const x = h('button', { class: 'btn icon xbtn', 'aria-label': 'Close' }, '<svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>');
    x.onclick = () => { closeModal(); if (opts.onClose) opts.onClose(); };
    box.appendChild(x);
    m.addEventListener('pointerdown', (e) => { if (e.target === m) { closeModal(); if (opts.onClose) opts.onClose(); } });
  }
  document.body.appendChild(m);
  return box;
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }

/* ---- PIN ---- */
function askPin(onOK) {
  const box = modal('<h2 class="mtitle">Teacher PIN</h2><p class="small">Enter the 4-digit teacher PIN.<br><span class="muted">The starting PIN is 1234. You can change it in Teacher mode.</span></p>' +
    '<div class="pinrow"><input id="pinIn" class="pinin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="PIN"><button class="btn yellow" id="pinGo">Open</button></div><p class="pinerr" id="pinErr"></p>');
  const inp = $('#pinIn', box);
  setTimeout(() => inp.focus(), 50);
  const go = () => {
    if (inp.value === S.set.pin) { closeModal(); SFX.play('tap'); onOK(); }
    else { $('#pinErr', box).textContent = 'That PIN is not right. Try again.'; SFX.play('wrong'); inp.value = ''; }
  };
  $('#pinGo', box).onclick = go;
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
}

/* ---- fullscreen ---- */
function toggleFullscreen() {
  const d = document, e = d.documentElement;
  const fsEl = d.fullscreenElement || d.webkitFullscreenElement;
  if (fsEl) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const req = e.requestFullscreen || e.webkitRequestFullscreen;
  if (!req) { toast('Full screen is not available on this device. Tip: add this page to your Home Screen.'); return; }
  try { const p = req.call(e); if (p && p.catch) p.catch(() => toast('Full screen is not available here.')); } catch (err) { toast('Full screen is not available here.'); }
}

/* ---- drag & drop / tap-to-place for cards ---- */
function makeDnD(root, opts) {
  /* cards: .dcard ; slots: .dslot ; opts.onPlace(cardEl, slotEl) ; opts.onReturn(cardEl) */
  let sel = null;
  const clearSel = () => { if (sel) sel.classList.remove('sel'); sel = null; $$('.dslot', root).forEach((s) => s.classList.remove('ready')); };
  root.addEventListener('click', (e) => {
    if (root.dataset.locked) return;
    const card = e.target.closest('.dcard'), slot = e.target.closest('.dslot');
    if (card && card.dataset.justDragged) { delete card.dataset.justDragged; return; }
    if (card && !card.closest('.dslot')) {
      if (sel === card) { clearSel(); return; }
      clearSel(); sel = card; card.classList.add('sel'); SFX.play('tap');
      $$('.dslot', root).forEach((s) => { if (!opts.accepts || opts.accepts(card, s)) s.classList.add('ready'); });
      return;
    }
    if (slot && sel) { if (!opts.accepts || opts.accepts(sel, slot)) { const c = sel; clearSel(); opts.onPlace(c, slot); } return; }
    if (card && card.closest('.dslot') && opts.onReturn) { clearSel(); opts.onReturn(card); }
  });
  root.addEventListener('pointerdown', (e) => {
    if (root.dataset.locked) return;
    const card = e.target.closest('.dcard'); if (!card) return;
    const sx = e.clientX, sy = e.clientY; let ghost = null, moved = false;
    const r = card.getBoundingClientRect();
    const mv = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      ev.preventDefault();
      if (!moved) {
        moved = true; clearSel();
        ghost = card.cloneNode(true); ghost.classList.add('ghost');
        ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        document.body.appendChild(ghost); card.classList.add('dragsrc');
      }
      ghost.style.left = (r.left + dx) + 'px'; ghost.style.top = (r.top + dy) + 'px';
      $$('.dslot', root).forEach((s) => s.classList.remove('over'));
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const slot = under && under.closest('.dslot');
      if (slot && root.contains(slot)) slot.classList.add('over');
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!moved) return;
      card.dataset.justDragged = '1'; setTimeout(() => delete card.dataset.justDragged, 300);
      card.classList.remove('dragsrc'); if (ghost) ghost.remove();
      $$('.dslot', root).forEach((s) => s.classList.remove('over'));
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const slot = under && under.closest('.dslot');
      if (slot && root.contains(slot) && (!opts.accepts || opts.accepts(card, slot))) opts.onPlace(card, slot);
      else if (card.closest('.dslot') && opts.onReturn && !(under && under.closest('.dslot'))) opts.onReturn(card);
    };
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
}

/* ---- a friend pops up to cheer ---- */
function cheer(text) {
  const old = $('.cheer'); if (old) old.parentNode.removeChild(old);
  const c = h('div', { class: 'cheer', 'aria-hidden': 'true' }, '<div class="cheerchar">' + ART.character(S.set.character, 'happy') + '</div><div class="cheerbub">' + text + '</div>');
  document.body.appendChild(c);
  setTimeout(() => c.classList.add('out'), 1500);
  setTimeout(() => { if (c.parentNode) c.parentNode.removeChild(c); }, 1950);
}
function sparkle(el, n) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const cols = ['#FFD23F', '#FF6FA5', '#4DB8FF', '#3DD6A3'];
  n = n || 8;
  for (let i = 0; i < n; i++) {
    const s = h('div', { class: 'spark' });
    s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
    s.style.background = cols[i % 4];
    const a = (i / n) * Math.PI * 2;
    s.style.setProperty('--dx', Math.cos(a) * (50 + Math.random() * 40) + 'px');
    s.style.setProperty('--dy', Math.sin(a) * (50 + Math.random() * 40) + 'px');
    document.body.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 750);
  }
}

/* ---- character helper with speech note ---- */
function helperHTML(text, mood) {
  return '<div class="helper"><div class="hchar">' + ART.character(S.set.character, mood || 'idle') + '</div><div class="hnote paper">' + (text || '') + '</div></div>';
}
function setHelper(root, text, mood) {
  const hp = $('.helper', root); if (!hp) return;
  if (mood) { $('.hchar', hp).innerHTML = ART.character(S.set.character, mood); hp.classList.remove('jump', 'shake'); void hp.offsetWidth; hp.classList.add(mood === 'happy' ? 'jump' : (mood === 'think' ? 'shake' : 'x')); }
  if (text != null) $('.hnote', hp).innerHTML = text;
}

/* ---- current clock options for new clocks ---- */
function clockOpts(extra) {
  return Object.assign({ face: S.set.face, theme: S.set.theme, marks: S.set.marks, minuteNums: S.set.minuteNums, hourOnly: S.set.hourOnly, geared: S.set.geared }, extra || {});
}
