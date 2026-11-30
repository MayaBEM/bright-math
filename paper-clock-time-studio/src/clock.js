/* ===== PAPER CLOCK (SVG) ===== */
const SVGNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent) {
  const e = document.createElementNS(SVGNS, tag);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const INK = '#231A15';
const COL = { hour: '#E0412F', hourLight: '#F26A57', hourDark: '#A82A1E', min: '#2C6FD1', minLight: '#4C8FEA', minDark: '#1D4E99', ink: '#2E2622', part: '#C77A00' };

const THEMES = [
  { id: 'lemon', name: 'Sunny Lemon', cost: 0, scallop: '#F6B93B', ring: '#FFD84D', face: '#FFF8E4', tick: '#5B4A3A', num: '#2E2622' },
  { id: 'mint', name: 'Mint Leaf', cost: 0, scallop: '#4BAE7F', ring: '#8ED6A8', face: '#F3FBF2', tick: '#35574A', num: '#23332C' },
  { id: 'peach', name: 'Peach Petal', cost: 6, scallop: '#F07F5A', ring: '#FFB38F', face: '#FFF3EA', tick: '#6A4636', num: '#3A2A22' },
  { id: 'sky', name: 'Sky Kite', cost: 14, scallop: '#3E9BD6', ring: '#9AD2F2', face: '#F2FAFF', tick: '#30506A', num: '#1F2E3B' },
  { id: 'berry', name: 'Strawberry', cost: 24, scallop: '#E2577B', ring: '#FF9EB5', face: '#FFF2F5', tick: '#6A3343', num: '#3A1E26' },
  { id: 'kraft', name: 'Kraft Paper', cost: 36, scallop: '#9C6B3F', ring: '#C8975F', face: '#F1DFC1', tick: '#5A3C22', num: '#3A2716' },
  { id: 'sea', name: 'Sea Glass', cost: 50, scallop: '#1C9A90', ring: '#7FD3C8', face: '#EFFAF7', tick: '#24524D', num: '#16332F' },
  { id: 'sunset', name: 'Sunset Stripes', cost: 70, scallop: '#F08A24', ring: '#FFC25A', face: '#FFF6E8', tick: '#6A4A20', num: '#3A2810', stripes: true }
];
const FACES = [
  { id: 'classic', name: 'Classic 1-12' },
  { id: 'minutes', name: 'Numbers + minutes' },
  { id: 'roman', name: 'Roman numerals' },
  { id: 'quarters', name: '12, 3, 6, 9 only' },
  { id: 'blank', name: 'No numbers' },
  { id: 'learning', name: 'Learning face' }
];
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

function scallopPath(rOut, rIn, n) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rIn, y = Math.sin(a) * rIn;
    if (i === 0) d += 'M' + x.toFixed(2) + ' ' + y.toFixed(2);
    else {
      const am = ((i - 0.5) / n) * Math.PI * 2;
      const cx = Math.cos(am) * rOut * 1.04, cy = Math.sin(am) * rOut * 1.04;
      d += ' Q' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ' ' + x.toFixed(2) + ' ' + y.toFixed(2);
    }
  }
  return d + 'Z';
}
function gearPath(r, teeth, depth) {
  let d = '';
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = (i % 4 === 0 || i % 4 === 1) ? r : r - depth;
    d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(2) + ' ' + (Math.sin(a) * rr).toFixed(2);
  }
  return d + 'Z';
}
function polar(r, deg) { const a = (deg - 90) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; }
function arcPath(r, a0, a1) {
  const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
  const large = (a1 - a0) % 360 > 180 ? 1 : 0;
  return 'M0 0 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z';
}
function handPath(len, w, tail) {
  const tip = Math.min(w * 1.6, 16);
  return 'M' + (-w / 2) + ' ' + tail + ' L' + (-w / 2) + ' ' + (-len + tip) + ' L0 ' + (-len) + ' L' + (w / 2) + ' ' + (-len + tip) + ' L' + (w / 2) + ' ' + tail + ' Q0 ' + (tail + w * 0.7) + ' ' + (-w / 2) + ' ' + tail + 'Z';
}

let CLOCK_ID = 0;
class PaperClock {
  /* opts: interactive, face, theme, marks, minuteNums, hourOnly, geared, snap, mini, onChange */
  constructor(host, opts) {
    this.host = host;
    this.o = Object.assign({ interactive: false, face: 'classic', theme: 'lemon', marks: true, minuteNums: false, hourOnly: false, geared: true, snap: 1, mini: false, label: 'Clock' }, opts || {});
    this.t = 0; this.hAng = 0; this.mAng = 0; this.pm = false;
    this.id = ++CLOCK_ID;
    this.svg = el('svg', { viewBox: '-118 -118 236 236', class: 'pclock' + (this.o.interactive ? ' live' : ''), role: 'img', 'aria-label': this.o.label });
    host.appendChild(this.svg);
    host.__clock = this;
    this.build();
    if (this.o.interactive) this.bindDrag();
  }
  theme() { return THEMES.find((x) => x.id === this.o.theme) || THEMES[0]; }
  set(opts) { Object.assign(this.o, opts); this.build(); this.render(); }
  build() {
    const s = this.svg; while (s.firstChild) s.removeChild(s.firstChild);
    const th = this.theme(), o = this.o;
    const g = el('g', {}, s);
    el('path', { d: scallopPath(112, 104, 28), fill: INK, transform: 'translate(5 7)' }, g);
    el('path', { d: scallopPath(112, 104, 28), fill: th.scallop, stroke: INK, 'stroke-width': o.mini ? 3 : 2.4, 'stroke-linejoin': 'round' }, g);
    el('path', { d: scallopPath(112, 104, 28), fill: 'url(#paperTex)', opacity: 0.3 }, g);
    el('circle', { cx: 1.5, cy: 3, r: 100, fill: 'rgba(60,40,20,.18)' }, g);
    el('circle', { r: 100, fill: th.ring }, g);
    if (th.stripes) {
      for (let i = 0; i < 24; i += 2) el('path', { d: arcPath(100, i * 15, i * 15 + 15), fill: '#FFAA45', opacity: 0.55 }, g);
      el('circle', { r: 100, fill: 'none', stroke: th.scallop, 'stroke-width': 1 }, g);
    }
    el('circle', { r: 100, fill: 'url(#paperTex)', opacity: 0.3 }, g);
    el('circle', { r: 100, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g);
    const showMinNums = o.face === 'minutes' || o.minuteNums;
    const faceR = 89;
    el('circle', { cx: 2, cy: 3, r: faceR, fill: 'rgba(35,26,21,.25)' }, g);
    el('circle', { r: faceR, fill: th.face }, g);
    if (o.face === 'learning') {
      el('path', { d: 'M0 ' + (-faceR) + ' A' + faceR + ' ' + faceR + ' 0 0 1 0 ' + faceR + ' Z', fill: '#C9EDB3' }, g);
      el('path', { d: 'M0 ' + faceR + ' A' + faceR + ' ' + faceR + ' 0 0 1 0 ' + (-faceR) + ' Z', fill: '#FFD2B3' }, g);
      el('line', { x1: 0, y1: -faceR, x2: 0, y2: faceR, stroke: '#7A6A5A', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g);
      el('line', { x1: -faceR, y1: 0, x2: faceR, y2: 0, stroke: '#7A6A5A', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g);
    }
    el('circle', { r: faceR, fill: 'url(#paperTex)', opacity: 0.35 }, g);
    el('circle', { r: faceR, fill: 'none', stroke: INK, 'stroke-width': 1.8 }, g);
    if (o.face === 'learning') {
      const lab = (x, y, txt, fill, size, w) => { const t = el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill, 'font-size': size, 'font-weight': w || 600, class: 'ctext' }, g); t.textContent = txt; return t; };
      lab(28, -34, 'past', '#2F7A26', 12, 800); lab(28, 36, 'past', '#2F7A26', 12, 800);
      lab(-28, -34, 'to', '#B5531A', 12, 800); lab(-28, 36, 'to', '#B5531A', 12, 800);
      lab(0, -40, 'o\'clock', '#4A3B2E', 7.5, 700); lab(0, 42, 'half past', '#4A3B2E', 7.5, 700);
      lab(34, -5, 'quarter', '#4A3B2E', 7.5, 700); lab(34, 4.5, 'past', '#4A3B2E', 7.5, 700);
      lab(-34, -5, 'quarter', '#4A3B2E', 7.5, 700); lab(-34, 4.5, 'to', '#4A3B2E', 7.5, 700);
    }
    /* minute marks */
    if (o.marks) {
      for (let i = 0; i < 60; i++) {
        const big = i % 5 === 0;
        const [x1, y1] = polar(faceR - 2, i * 6), [x2, y2] = polar(faceR - (big ? 10 : 6), i * 6);
        el('line', { x1, y1, x2, y2, stroke: th.tick, 'stroke-width': big ? 2.6 : 1.2, 'stroke-linecap': 'round', opacity: big ? 0.95 : 0.7 }, g);
      }
    } else if (o.face === 'blank') {
      for (let i = 0; i < 12; i++) {
        const [x1, y1] = polar(faceR - 3, i * 30), [x2, y2] = polar(faceR - 12, i * 30);
        el('line', { x1, y1, x2, y2, stroke: th.tick, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      }
    }
    /* minute numbers on the ring (minute-hand colour) */
    if (showMinNums) {
      for (let i = 0; i < 12; i++) {
        const [x, y] = polar(94.6, i * 30);
        const t = el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: COL.minDark, 'font-size': 8.4, 'font-weight': 700, class: 'ctext' }, g);
        t.textContent = i === 0 ? '00' : String(i * 5);
      }
    }
    /* hour numbers */
    const nums = el('g', { class: 'hnums' }, g);
    this.numEls = [];
    if (o.face !== 'blank') {
      for (let i = 0; i < 12; i++) {
        if (o.face === 'quarters' && i % 3 !== 0) { this.numEls.push(null); continue; }
        const isR = o.face === 'roman';
        const r = isR ? 69 : 68;
        const [x, y] = polar(r, i * 30);
        const t = el('text', { x, y: y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: th.num, 'font-size': isR ? (ROMAN[i].length > 2 ? 13 : 16) : (o.face === 'quarters' ? 24 : 20), 'font-weight': 700, class: 'ctext hnum' }, nums);
        t.textContent = isR ? ROMAN[i] : String(i || 12);
        this.numEls.push(t);
      }
    }
    this.overlay = el('g', { class: 'overlay' }, s);
    /* hands */
    const hands = el('g', {}, s);
    const mkHand = (len, w, c, cl, cd, cls) => {
      const hg0 = el('g', { class: cls }, hands);
      const hg = el('g', { class: 'hspring' }, hg0);
      el('path', { d: handPath(len, w, 13), fill: 'rgba(35,26,21,.35)', transform: 'translate(3 4)' }, hg);
      el('path', { d: handPath(len, w, 13), fill: c }, hg);
      el('path', { d: handPath(len - 3, w * 0.42, 9), fill: cl, transform: 'translate(' + (-w * 0.2) + ' 0)', opacity: 0.9 }, hg);
      el('path', { d: handPath(len, w, 13), fill: 'url(#paperTex)', opacity: 0.45 }, hg);
      el('path', { d: handPath(len, w, 13), fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', class: 'hline' }, hg);
      const hit = el('line', { x1: 0, y1: 10, x2: 0, y2: -len, stroke: 'transparent', 'stroke-width': o.mini ? 1 : 30, 'stroke-linecap': 'round', class: 'hit' }, hg);
      hit.dataset.hand = cls;
      return hg0;
    };
    this.hourG = mkHand(54, 13, COL.hour, COL.hourLight, COL.hourDark, 'hourHand');
    this.minG = mkHand(80, 8.5, COL.min, COL.minLight, COL.minDark, 'minHand');
    if (o.hourOnly) this.minG.style.display = 'none';
    /* brad fastener */
    const b = el('g', { class: 'brad' }, s);
    el('circle', { cx: 1, cy: 2, r: 8.5, fill: 'rgba(40,25,10,.3)' }, b);
    el('circle', { r: 8, fill: '#D9A21B' }, b);
    el('circle', { r: 6, fill: '#F2C744' }, b);
    el('ellipse', { cx: -2, cy: -2.4, rx: 2.6, ry: 1.6, fill: '#FFF1B8', opacity: 0.9 }, b);
    el('circle', { r: 8, fill: 'none', stroke: INK, 'stroke-width': 1.4 }, b);
    this.render();
  }
  /* ---- time state ---- */
  setTime(t, opt) {
    opt = opt || {};
    t = TW.norm(Math.round(t));
    if (this.anim) { cancelAnimationFrame(this.anim); this.anim = null; }
    if (opt.animate) {
      const from = this.t, dur = opt.dur || 600;
      let to = t;
      if (opt.forward) { while (to < from) to += 1440; }
      else if (Math.abs(to - from) > 720 && !opt.long) { to += to < from ? 1440 : -1440; }
      const t0 = performance.now();
      let lastMin = Math.round(from);
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const e = opt.linear ? k : (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        const v = from + (to - from) * e;
        this.applyContinuous(v);
        const rm = Math.round(v);
        if (rm !== lastMin) { lastMin = rm; if (opt.onStep) opt.onStep(TW.norm(rm)); }
        if (k < 1) this.anim = requestAnimationFrame(step);
        else { this.anim = null; this.t = t; this.syncAngles(); this.render(); if (opt.done) opt.done(); }
      };
      this.anim = requestAnimationFrame(step);
      return;
    }
    this.t = t; this.syncAngles(); this.render();
  }
  applyContinuous(v) {
    v = ((v % 1440) + 1440) % 1440;
    this.t = Math.round(v) % 1440;
    this.hAng = ((v % 720) / 720) * 360;
    this.mAng = ((v % 60) / 60) * 360;
    this.pm = v >= 720;
    this.renderAngles();
  }
  syncAngles() {
    this.hAng = ((this.t % 720) / 720) * 360;
    this.mAng = ((this.t % 60) / 60) * 360;
    this.pm = this.t >= 720;
  }
  getTime() {
    if (this.o.geared) return this.t;
    const m = Math.round(this.mAng / 6) % 60;
    let hs = Math.round((this.hAng - m * 0.5) / 30);
    hs = ((hs % 12) + 12) % 12;
    return (this.pm ? 720 : 0) + hs * 60 + m;
  }
  /* for free hands: is the hour hand close to where it should be for time t? */
  hourHandOK(t) {
    const want = ((t % 720) / 720) * 360;
    let d = Math.abs(this.hAng - want) % 360; if (d > 180) d = 360 - d;
    return d <= 12;
  }
  render() { this.renderAngles(); }
  renderAngles() {
    this.hourG.setAttribute('transform', 'rotate(' + this.hAng.toFixed(2) + ')');
    this.minG.setAttribute('transform', 'rotate(' + this.mAng.toFixed(2) + ')');
    this.svg.dataset.hang = this.hAng.toFixed(2);
    this.svg.dataset.mang = this.mAng.toFixed(2);
    this.svg.dataset.t = this.t;
  }
  /* ---- overlay helpers for "show me" animations ---- */
  clearOverlay() { while (this.overlay.firstChild) this.overlay.removeChild(this.overlay.firstChild); this.numEls.forEach((n) => n && n.classList.remove('popnum')); }
  arc(fromMin, toMin, fill, op) {
    return el('path', { d: arcPath(86, fromMin * 6, toMin * 6), fill, opacity: op == null ? 0.45 : op, class: 'fadein' }, this.overlay);
  }
  hourArc(fromDeg, toDeg, fill) { return el('path', { d: arcPath(60, fromDeg, toDeg), fill, opacity: 0.4, class: 'fadein' }, this.overlay); }
  bubble(min, text, color, r) {
    const [x, y] = polar(r || 50, min * 6);
    const g = el('g', { class: 'popin', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, this.overlay);
    el('rect', { x: -11, y: -8, width: 22, height: 16, fill: color || COL.min, transform: 'rotate(-4)' }, g);
    const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fff', 'font-size': 10, 'font-weight': 700, class: 'ctext' }, g);
    t.textContent = text;
    return g;
  }
  label(x, y, text, color, size) {
    const t = el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: color, 'font-size': size || 12, 'font-weight': 700, class: 'ctext popin' }, this.overlay);
    t.textContent = text; return t;
  }
  popNumber(i) { const n = this.numEls[i % 12]; if (n) { n.classList.remove('popnum'); void n.getBBox(); n.classList.add('popnum'); } }
  /* ---- dragging ---- */
  bindDrag() {
    const s = this.svg;
    let dragging = null, lastMin = null;
    const angleAt = (ev) => {
      const r = s.getBoundingClientRect();
      const x = ev.clientX - (r.left + r.width / 2), y = ev.clientY - (r.top + r.height / 2);
      let a = Math.atan2(x, -y) * 180 / Math.PI; if (a < 0) a += 360;
      return { a, dist: Math.hypot(x, y) / (r.width / 2) };
    };
    const onDown = (ev) => {
      if (this.o.locked) return;
      const { a, dist } = angleAt(ev);
      if (dist > 1.05) return;
      ev.preventDefault();
      const hit = ev.target && ev.target.dataset && ev.target.dataset.hand;
      if (hit === 'hourHand' || this.o.hourOnly) dragging = 'h';
      else if (hit === 'minHand') dragging = 'm';
      else {
        /* tap on the face: pick the hand whose tip angle is nearer to the tap, prefer the minute hand */
        const dm = Math.min(Math.abs(a - this.mAng), 360 - Math.abs(a - this.mAng));
        const dh = Math.min(Math.abs(a - this.hAng), 360 - Math.abs(a - this.hAng));
        dragging = (dh + 8 < dm && dist < 0.62) ? 'h' : 'm';
      }
      if (this.anim) { cancelAnimationFrame(this.anim); this.anim = null; this.syncAngles(); }
      try { s.setPointerCapture(ev.pointerId); } catch (e) {}
      s.classList.add('dragging');
      (dragging === 'h' ? this.hourG : this.minG).classList.add('lift');
      lastMin = null;
      this.dragTo(dragging, a, true);
    };
    const onMove = (ev) => { if (!dragging) return; ev.preventDefault(); this.dragTo(dragging, angleAt(ev).a, false); };
    const onUp = () => {
      if (!dragging) return;
      const sp = (dragging === 'h' ? this.hourG : this.minG).querySelector('.hspring');
      const t0 = performance.now();
      const wob = (now) => { const k = now - t0; const a = 5 * Math.exp(-k / 110) * Math.sin(k / 38); sp.setAttribute('transform', 'rotate(' + a.toFixed(2) + ')'); if (k < 520) requestAnimationFrame(wob); else sp.removeAttribute('transform'); };
      requestAnimationFrame(wob);
      this.hourG.classList.remove('lift'); this.minG.classList.remove('lift');
      s.classList.remove('dragging');
      dragging = null;
      if (this.o.onRelease) this.o.onRelease(this.getTime());
    };
    s.addEventListener('pointerdown', onDown);
    s.addEventListener('pointermove', onMove);
    s.addEventListener('pointerup', onUp);
    s.addEventListener('pointercancel', onUp);
    s.addEventListener('lostpointercapture', onUp);
  }
  dragTo(which, a, first) {
    const before = this.getTime();
    const snap = this.o.hourOnly ? Math.max(this.o.snap, 15) : this.o.snap;
    if (this.o.geared) {
      if (which === 'm') {
        let m = Math.round(a / 6 / snap) * snap % 60;
        const cur = this.t % 60;
        let d = m - cur; if (d > 30) d -= 60; if (d < -30) d += 60;
        if (d) this.t = TW.norm(this.t + d);
      } else {
        const want = Math.round(a * 2 / snap) * snap % 720;
        const cur = this.t % 720;
        let d = want - cur; if (d > 360) d -= 720; if (d < -360) d += 720;
        if (d) this.t = TW.norm(this.t + d);
      }
      this.syncAngles();
    } else {
      if (which === 'm') this.mAng = (Math.round(a / 6 / snap) * snap % 60) * 6;
      else this.hAng = Math.round(a * 2) / 2 % 360;
      this.t = this.getTime();
    }
    this.renderAngles();
    const after = this.getTime();
    if (after !== before) { SFX.play('click'); if (this.o.onChange) this.o.onChange(after, 'drag'); }
  }
}

/* small paper decorations */
function gearSVG(r, teeth, color, extra) {
  const s = el('svg', { viewBox: (-r - 4) + ' ' + (-r - 4) + ' ' + (2 * r + 8) + ' ' + (2 * r + 8), class: 'gear ' + (extra || '') });
  el('path', { d: gearPath(r, teeth, r * 0.18), fill: 'rgba(60,40,20,.22)', transform: 'translate(2 3)' }, s);
  el('path', { d: gearPath(r, teeth, r * 0.18), fill: color, stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, s);
  el('path', { d: gearPath(r, teeth, r * 0.18), fill: 'url(#paperTex)', opacity: 0.5 }, s);
  el('circle', { r: r * 0.42, fill: 'rgba(255,255,255,.35)' }, s);
  el('circle', { r: r * 0.16, fill: '#FFD23F', stroke: INK, 'stroke-width': 2 }, s);
  return s;
}
