'use strict';
/* The craft table: stage, sheet layout, piece elements, step tabs, pointer routing. */
let W = null; // current workspace
const STEPS = [['colour', 'Color'], ['cut', 'Cut'], ['glue', 'Glue'], ['write', 'Write'], ['save', 'Save & Print']];
const SHEET_M = 46, SHEET_G = 34;

function stepList() { return STEPS.filter(s => s[0] !== 'write' || SET.write); }

async function openCraft(key) {
  SFX.rustle(); if (W) stopLife();
  const C = await loadCraft(key);
  const scr = $('#work'); scr.innerHTML = '';
  W = {
    key, C, cfg: C.cfg, step: 'colour', tool: 'crayon', colour: 'red', size: 26, code: 'off', undo: [], ps: [], gluedStarted: false,
    done: false, mathAns: null, written: [], name: ''
  };
  const top = el('div', 'topbar');
  top.innerHTML = `<img class="tlogo" src="${LOGO}" alt="Bright EngMath"><div class="ttl">${C.cfg.title}</div><nav class="tabs"></nav><div class="tright"></div>`;
  $('.tright', top).append(btn('', 'print', 'sq tp', () => openPrint()), soundBtn(), btn('', 'full', 'sq', toggleFull), btn('', 'home', 'sq', () => confirmBox('Leave this craft?', 'Leave', goHome)));
  $$('.tright .cbtn', top).forEach((b, i) => b.setAttribute('aria-label', ['Print', 'Sound', 'Full screen', 'Home'][i]));
  const main = el('div', 'main');
  const stage = el('div', 'stage'); stage.id = 'stage';
  stage.innerHTML = `<div class="props"><div class="prop p-cup">${DECOR.cup}</div><div class="prop p-crayons">${DECOR.crayons}</div><div class="prop p-glue">${DECOR.glue}</div><div class="prop p-sc">${DECOR.scissors}</div><div class="prop p-ruler">${DECOR.ruler}</div></div><div class="mat"></div><div id="world"><div class="sheet"></div><svg class="usvg" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="matpat" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#2f7a5b"/><path d="M40 0H0V40" fill="none" stroke="#5fa587" stroke-width="1.4"/></pattern></defs><g class="holes"></g></svg><div class="pieces"></div><svg class="wsvg" xmlns="http://www.w3.org/2000/svg"><g class="cuts"></g><g class="nums"></g><g class="ghosts"></g></svg></div><div id="scissors">${scissorsSVG()}</div><div class="stage-msg"></div>`;
  const panel = el('aside', 'panel'); panel.innerHTML = '<div class="panel-scroll"></div>';
  main.append(stage, panel); scr.append(top, main);
  show('work');
  W.stage = stage; W.world = $('#world', stage); W.svg = $('.wsvg', stage); W.panel = $('.panel-scroll', panel);
  // pieces
  C.pieces.forEach(a => {
    const c = canvas(a.w, a.h);
    const p = { a, colour: c, cx: c.getContext('2d'), cut: false, glued: false, x: 0, y: 0, rot: 0, flip: 0, scale: 1, z: 0 };
    p.el = el('div', 'pc'); p.el.dataset.id = a.id; p.el.style.width = a.w + 'px'; p.el.style.height = a.h + 'px';
    p.inner = el('div', 'pc-a'); const paper = el('div', 'pc-p'); paper.style.clipPath = a.poly; paper.style.webkitClipPath = a.poly;
    c.className = 'col'; const ln = el('img', 'ln'); ln.src = a.line.src; ln.draggable = false; ln.alt = '';
    paper.append(c, ln); p.inner.append(paper); p.el.append(p.inner);
    $('.pieces', W.world).append(p.el);
    // cut path samples every ~5 units, starting at the top point
    let pts = a.path.slice(); let top = 0; pts.forEach((q, i) => { if (q[1] < pts[top][1]) top = i; }); pts = pts.slice(top).concat(pts.slice(0, top));
    const s = []; for (let i = 0; i < pts.length; i++) { const A = pts[i], Bq = pts[(i + 1) % pts.length], d = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), n = Math.max(1, Math.ceil(d / 5)); for (let k = 0; k < n; k++) s.push([A[0] + (Bq[0] - A[0]) * k / n, A[1] + (Bq[1] - A[1]) * k / n]); }
    p.samples = s; p.cov = new Uint8Array(s.length);
    W.ps.push(p);
  });
  W.byId = {}; W.ps.forEach(p => W.byId[p.a.id] = p);
  layoutSheet();
  bindStage();
  window.addEventListener('resize', onResize);
  setStep('colour');
}
function goHome() { if (W) stopLife(); window.removeEventListener('resize', onResize); W = null; closeModal(); showStart(); }

/* Pack the pieces on one sheet of cardstock, shaped to fit the stage. */
function packShelves(items, width, gap, margin) {
  let x = margin, y = margin, rowH = 0; const out = [];
  items.forEach(it => {
    if (x + it.w > width - margin && x > margin) { x = margin; y += rowH + gap; rowH = 0; }
    out.push({ it, x, y }); x += it.w + gap; rowH = Math.max(rowH, it.h);
  });
  return { out, h: y + rowH + margin };
}
function layoutSheet() {
  const r = W.stage.getBoundingClientRect(); const aspect = Math.max(0.4, (r.width - 20) / Math.max(200, r.height - 20));
  const items = W.ps.map(p => ({ p, w: p.a.w, h: p.a.h })).sort((a, b) => b.h - a.h || b.w - a.w);
  const minW = Math.max(...items.map(i => i.w)) + SHEET_M * 2; const total = items.reduce((s, i) => s + i.w + SHEET_G, 0) + SHEET_M * 2;
  let best = null;
  for (let w = minW; w <= total + 1; w += 20) {
    const pk = packShelves(items, w, SHEET_G, SHEET_M); const fit = Math.min(aspect / w, 1 / pk.h);
    if (!best || fit > best.fit) best = { w, pk, fit };
  }
  // centre each row
  const rows = {}; best.pk.out.forEach(o => (rows[o.y] = rows[o.y] || []).push(o));
  Object.values(rows).forEach(row => { const last = row[row.length - 1], used = last.x + last.it.w - SHEET_M, off = (best.w - SHEET_M * 2 - used) / 2; row.forEach(o => o.x += off); });
  best.pk.out.forEach(o => { o.it.p.sx = o.x; o.it.p.sy = o.y; });
  W.sheet = { w: best.w, h: best.pk.h };
  const sh = $('.sheet', W.world); sh.style.width = W.sheet.w + 'px'; sh.style.height = W.sheet.h + 'px';
  W.ps.forEach(p => { if (!p.cut) { p.x = p.sx + p.a.w / 2; p.y = p.sy + p.a.h / 2; p.rot = 0; p.flip = 0; p.scale = 1; } placeEl(p); });
  W.worldBox = { x0: -30, y0: -30, w: W.sheet.w + 60, h: W.sheet.h + 60 };
  drawCutLines(); fitWorld();
}
function placeEl(p) {
  p.el.style.transform = `translate(${p.x - p.a.w / 2}px,${p.y - p.a.h / 2}px) rotate(${p.rot || 0}deg) scale(${(p.flip ? -1 : 1) * (p.scale || 1)},${p.scale || 1})`;
  p.el.style.zIndex = Math.round(p.z || 0) + (p.lift ? 500 : 0);
}
function fitWorld() {
  const r = W.stage.getBoundingClientRect(), b = W.worldBox;
  const k = Math.min(r.width / b.w, r.height / b.h);
  W.k = k; W.ox = (r.width - b.w * k) / 2 - b.x0 * k; W.oy = (r.height - b.h * k) / 2 - b.y0 * k;
  W.world.style.transform = `translate(${W.ox}px,${W.oy}px) scale(${k})`;
  const mat = $('.mat', W.stage);
  if (W.mode === 'build') { mat.style.cssText = `left:${W.ox + (W.board.x0) * k}px;top:${W.oy + W.board.y0 * k}px;width:${W.board.w * k}px;height:${W.board.h * k}px`; }
  else mat.style.cssText = `left:${W.ox - 18 * k}px;top:${W.oy - 18 * k}px;width:${(W.sheet.w + 36) * k}px;height:${(W.sheet.h + 36) * k}px`;
  W.stage.style.setProperty('--k', k);
}
let resizeT = 0;
function onResize() { clearTimeout(resizeT); resizeT = setTimeout(() => { if (!W) return; if (W.mode === 'build') layoutBuild(true); else fitWorld(); }, 120); }
function toWorld(e) { const r = W.stage.getBoundingClientRect(); return { x: (e.clientX - r.left - W.ox) / W.k, y: (e.clientY - r.top - W.oy) / W.k, sx: e.clientX - r.left, sy: e.clientY - r.top }; }
/* local coords inside a piece (handles rotation, flip, scale) */
function toLocal(p, w) {
  const r = -(p.rot || 0) * Math.PI / 180, dx = w.x - p.x, dy = w.y - p.y, sc = p.scale || 1;
  let lx = (dx * Math.cos(r) - dy * Math.sin(r)) / sc, ly = (dx * Math.sin(r) + dy * Math.cos(r)) / sc;
  if (p.flip) lx = -lx; return { x: lx + p.a.w / 2, y: ly + p.a.h / 2 };
}

/* dashed cut lines, holes, scissors symbols */
const ptsStr = (pts, ox, oy) => pts.map(q => `${(q[0] + ox).toFixed(1)},${(q[1] + oy).toFixed(1)}`).join(' ');
function drawCutLines() {
  const g = $('.cuts', W.svg); g.innerHTML = '';
  W.ps.forEach(p => {
    if (p.cut) return;
    const pg = document.createElementNS('http://www.w3.org/2000/svg', 'g'); pg.setAttribute('class', 'cutg'); pg.dataset.id = p.a.id;
    pg.innerHTML = `<polygon class="dash" points="${ptsStr(p.a.path, p.sx, p.sy)}"/><path class="done" d=""/><g class="ssym" transform="translate(${p.sx + p.samples[0][0] - 13} ${p.sy + p.samples[0][1] - 30}) scale(.42)">${scissorsGlyph()}</g>`;
    g.appendChild(pg); p.cutG = pg;
  });
}
function scissorsGlyph() { return `<g fill="none" stroke="${INK}" stroke-width="5"><circle cx="12" cy="44" r="9" fill="#fff"/><circle cx="12" cy="16" r="9" fill="#fff"/><path d="M19 39 L58 16 M19 21 L58 44"/></g>`; }
function scissorsSVG() { return `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">${scissorsArt('csc')}</svg>`; }

/* tabs */
function renderTabs() {
  const nav = $('.tabs'); nav.innerHTML = '';
  const order = stepList().map(s => s[0]); const cur = order.indexOf(W.step);
  stepList().forEach(([k, label], i) => {
    const b = el('button', 'tab' + (k === W.step ? ' on' : '') + (i < cur ? ' done' : ''), `<b>${i + 1}</b><span>${label}</span>`); b.type = 'button';
    b.addEventListener('click', () => { SFX.tap(); tryStep(k); });
    nav.appendChild(b);
  });
}
function tryStep(k) {
  if (k === W.step) return;
  const allCut = W.ps.every(p => p.cut);
  if ((k === 'colour' || k === 'cut') && W.gluedStarted) return hint('The pieces are glued now. Keep building!');
  if (k === 'glue' && !allCut) {
    const m = modal(`<h2>Cut out all the pieces first.</h2><p>${W.ps.filter(p => !p.cut).length} pieces are still on the sheet.</p><div class="mrow"></div>`, 'small');
    $('.mrow', m).append(btn('Keep cutting', 'scissors', 'ghost', () => { closeModal(); setStep('cut'); }));
    if (SET.autoCut) $('.mrow', m).append(btn('Auto cut', 'scissors', 'green', () => { closeModal(); setStep('cut'); autoCut(); }));
    return;
  }
  if ((k === 'write' || k === 'save') && !W.done) return hint('Finish gluing your craft first.');
  setStep(k);
}
function setStep(k) {
  W.step = k; renderTabs(); W.panel.innerHTML = ''; W.stage.dataset.step = k;
  $('#scissors').classList.remove('on');
  ({ colour: enterColour, cut: enterCut, glue: enterGlue, write: enterWrite, save: enterSave })[k]();
  W.panel.scrollTop = 0;
}
function nextStep() { const o = stepList().map(s => s[0]); const i = o.indexOf(W.step); if (i < o.length - 1) tryStep(o[i + 1]); }

/* pointer routing: each step sets W.h = {down, move, up} */
function bindStage() {
  const s = W.stage;
  s.addEventListener('pointerdown', e => {
    if (!W || !W.h || e.button > 0) return;
    if (e.target.closest('input,textarea,button,.wcard')) return;
    if (!Pointer.accept(e)) return;
    SFX.unlock(); e.preventDefault();
    try { s.setPointerCapture(e.pointerId); } catch (_) { }
    W.h.down && W.h.down(toWorld(e), e);
  });
  s.addEventListener('pointermove', e => {
    if (!W || !W.h) return;
    if (W.h.hover && e.pointerType === 'mouse') W.h.hover(toWorld(e), e);
    if (!Pointer.is(e)) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(ev => W.h.move && W.h.move(toWorld(ev), ev));
  });
  const up = e => { if (!W || !Pointer.is(e)) return; Pointer.release(e); W.h && W.h.up && W.h.up(toWorld(e), e); };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
  s.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && W && W.h && W.h.leave) W.h.leave(); });
}
function panelHead(title, text) { const h = el('div', 'phead', `<h3>${title}</h3>${text ? `<p>${text}</p>` : ''}`); W.panel.appendChild(h); return h; }
function nextBtn(label, fn) { const b = btn(label, 'next', 'big green next-btn', fn || nextStep); W.panel.appendChild(b); return b; }
