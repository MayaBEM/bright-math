'use strict';
/* Step 3: glue the pieces onto the base piece. Snap or free building, rotate, flip, layers, add-on questions, coming to life. */
const MIRROR = { reindeer: ['antL', 'antR', 'earL', 'earR'], elf: ['earL', 'earR'] };
const groupKey = (key, a) => a.name + ((MIRROR[key] || []).includes(a.id) ? ':' + a.id : '');

function initGlue() {
  W.gluedStarted = true;
  W.targets = W.ps.map(p => ({ id: p.a.id, g: groupKey(W.key, p.a), pl: targetOf(p.a), a: p.a, taken: null }));
  const base = W.byId[W.cfg.base];
  W.ps.forEach(p => { p.el.classList.add('free'); p.el.classList.remove('curl'); p.glued = false; p.inTray = true; });
  glueAt(base, W.targets.find(t => t.id === base.a.id), true);
  // add-on questions
  const used = new Set();
  (W.cfg.addon || []).forEach(id => {
    const p = W.byId[id]; if (SET.addon === 'none' || !p) return;
    p.q = makeQuestion(SET.addon, SET.level, used); p.solved = false;
    const tag = el('div', 'tag q', '?'); p.el.appendChild(tag); p.tag = tag; positionTag(p);
  });
  $('.sheet', W.world).classList.add('gone'); $('.holes', W.world).classList.add('gone'); $('.cuts', W.svg).innerHTML = ''; $('.nums', W.svg).innerHTML = '';
}
function positionTag(p) {
  const a = p.a; const big = a.regions[0] || [0, 0, a.w / 2, a.h / 2, 20];
  let x = a.w / 2, y = a.h * 0.58;
  if (/^ant/.test(a.id)) { x = big[2]; y = big[3]; }
  const fs = clamp(Math.min(a.w, a.h) * 0.2, 14, 26);
  p.tag.style.cssText = `left:${x}px;top:${y}px;font-size:${fs}px`;
}
function enterGlue() {
  const first = !W.gluedStarted;
  if (first) initGlue();
  W.mode = 'build';
  layoutBuild(!first);
  if (first) { SFX.rustle(); W.ps.forEach((p, i) => { p.el.classList.add('fly'); setTimeout(() => p.el.classList.remove('fly'), 700); }); }
  panelHead(W.done ? 'Finished!' : 'Glue and build', W.done ? 'Your craft came to life.' : (SET.snap ? 'Drag a piece onto the dashed shape.' : 'Drag the pieces to make your own design.'));
  const guide = el('ol', 'guide'); W.panel.appendChild(guide); W.guide = guide;
  W.cfg.steps.forEach((s, i) => {
    const li = el('li', '', `<span class="gnum">${i + 1}</span><span class="gpic"></span><span class="gtxt">${s[1]}</span>`);
    li.dataset.i = i; guide.appendChild(li);
  });
  stepThumbs();
  const tools = el('div', 'seltools');
  [['rotL', 'Rotate left', () => rotateSel(-15)], ['rotR', 'Rotate right', () => rotateSel(15)], ['flip', 'Flip', flipSel], ['front', 'To front', () => layerSel(1)], ['back', 'To back', () => layerSel(-1)]]
    .forEach(([k, l, f]) => { const b = btn(l, k, 'tool sm', f); b.dataset.k = k; tools.appendChild(b); });
  W.panel.appendChild(tools); W.selTools = tools;
  if (!SET.snap && !W.done) W.panel.appendChild(btn("I'm finished!", 'check', 'big green', () => complete()));
  if (W.done) nextBtn(SET.write ? 'Next: Write' : 'Next: Save and Print');
  W.h = { down: glueDown, move: glueMove, up: glueUp };
  refreshGuide(); select(null);
}
/* tiny pictures for the step guide: the craft so far, with this step's pieces in full colour */
function stepThumbs() {
  const colour = a => { const p = W.byId[a.id]; return p ? p.colour : null; };
  W.cfg.steps.forEach((s, i) => {
    const doneIds = new Set([W.cfg.base]); W.cfg.steps.slice(0, i).forEach(t => t[0].forEach(id => doneIds.add(id)));
    const list = W.C.pieces.filter(a => doneIds.has(a.id) || s[0].includes(a.id)).map(a => ({ a, pl: targetOf(a), fade: s[0].includes(a.id) ? 0 : 0.55 }));
    const c = renderCraft(W.key, { w: 120, h: 120 }, colour, { list, pad: 4, shadow: 0 });
    const slot = $(`li[data-i="${i}"] .gpic`, W.guide); if (slot) { slot.innerHTML = ''; slot.appendChild(c); }
  });
}
function curStepIndex() {
  return W.cfg.steps.findIndex(s => s[0].some(id => !W.targets.find(t => t.id === id).taken));
}
function refreshGuide() {
  if (!W.guide) return; const cur = SET.snap ? curStepIndex() : -1;
  $$('li', W.guide).forEach((li, i) => {
    const s = W.cfg.steps[i]; const done = s[0].every(id => W.byId[id].glued);
    li.classList.toggle('done', done); li.classList.toggle('cur', i === cur);
  });
  const curLi = $('li.cur', W.guide); if (curLi && curLi.scrollIntoView) curLi.scrollIntoView({ block: 'nearest' });
  drawGhosts();
}
function drawGhosts() {
  const g = $('.ghosts', W.svg); g.innerHTML = ''; if (!SET.snap || W.done) return;
  const i = curStepIndex(); if (i < 0) return;
  const ids = W.cfg.steps[i][0];
  W.targets.filter(t => ids.includes(t.id) && !t.taken).forEach(t => {
    const pl = t.pl; const gg = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    gg.setAttribute('transform', `translate(${pl.x} ${pl.y}) rotate(${pl.rot || 0}) scale(${pl.flip ? -1 : 1} 1) translate(${-t.a.w / 2} ${-t.a.h / 2})`);
    gg.innerHTML = `<polygon class="ghost" points="${ptsStr(t.a.path, 0, 0)}"/>`; gg.dataset.id = t.id; g.appendChild(gg);
  });
}
function layoutBuild(keep) {
  const tb = placedBounds(W.C, W.targets.map(t => ({ a: t.a, pl: t.pl })));
  const pad = 60; const board = { x0: tb.x0 - pad, y0: tb.y0 - pad, w: tb.w + pad * 2, h: tb.h + pad * 2 };
  if (W.step === 'write' || W.step === 'save') { if (W.cardBox) { const c = W.cardBox; const x1 = Math.max(board.x0 + board.w, c.x + c.w + 40), y1 = Math.max(board.y0 + board.h, c.y + c.h + 40); board.x0 = Math.min(board.x0, c.x - 40); board.y0 = Math.min(board.y0, c.y - 40); board.w = x1 - board.x0; board.h = y1 - board.y0; } }
  board.x1 = board.x0 + board.w; board.y1 = board.y0 + board.h; W.board = board;
  const r = W.stage.getBoundingClientRect(); const ar = r.width / Math.max(1, r.height);
  const loose = W.ps.filter(p => !p.glued);
  const trays = [];
  if (loose.length && !W.done) {
    if (ar >= 1.05) { const tw = board.w * 0.46; trays.push({ x0: board.x0 - tw - 24, y0: board.y0, w: tw, h: board.h }, { x0: board.x1 + 24, y0: board.y0, w: tw, h: board.h }); }
    else { const th = board.h * 0.42; trays.push({ x0: board.x0, y0: board.y1 + 24, w: board.w, h: th }); }
  }
  W.trays = trays;
  const all = [board, ...trays]; const x0 = Math.min(...all.map(b => b.x0)), y0 = Math.min(...all.map(b => b.y0));
  const x1 = Math.max(...all.map(b => b.x0 + b.w)), y1 = Math.max(...all.map(b => b.y0 + b.h));
  W.worldBox = { x0: x0 - 10, y0: y0 - 10, w: x1 - x0 + 20, h: y1 - y0 + 20 };
  // tray pieces in neat cells
  W.stage.classList.toggle('trays', trays.length > 0);
  const trayEls = $$('.tray', W.world); trayEls.forEach(t => t.remove());
  trays.forEach(t => { const d = el('div', 'tray'); d.style.cssText = `left:${t.x0}px;top:${t.y0}px;width:${t.w}px;height:${t.h}px`; $('.pieces', W.world).prepend(d); });
  if (trays.length) {
    const inTray = loose.filter(p => p.inTray);
    const cells = [];
    const perTray = Math.ceil(inTray.length / trays.length);
    trays.forEach((t, ti) => {
      const n = Math.min(perTray, inTray.length - ti * perTray); if (n <= 0) return;
      const cols = t.w > t.h ? Math.ceil(Math.sqrt(n * t.w / t.h)) : Math.max(1, Math.round(Math.sqrt(n * t.w / t.h)));
      const rows = Math.ceil(n / cols), cw = t.w / cols, ch = t.h / rows;
      for (let i = 0; i < n; i++) cells.push({ x: t.x0 + (i % cols + 0.5) * cw, y: t.y0 + (Math.floor(i / cols) + 0.5) * ch, cw, ch });
    });
    inTray.sort((a, b) => b.a.w * b.a.h - a.a.w * a.a.h).forEach((p, i) => {
      const c = cells[i]; p.x = c.x; p.y = c.y; p.scale = Math.min(1, c.cw * 0.86 / p.a.w, c.ch * 0.86 / p.a.h); p.traySc = p.scale; p.rot = p.rot && !keep ? 0 : (p.rot || 0); p.z = 50 + i; placeEl(p);
    });
  }
  fitWorld();
}
let selP = null;
function select(p) {
  selP = p; W.ps.forEach(q => q.el.classList.toggle('sel', q === p));
  if (W.selTools) $$('button', W.selTools).forEach(b => b.disabled = !p || (SET.snap && p.glued) || W.done);
}
function hitPiece(w) {
  const list = W.ps.slice().sort((a, b) => (b.z + (b.lift ? 1e4 : 0)) - (a.z + (a.lift ? 1e4 : 0)));
  for (const p of list) { const l = toLocal(p, w); if (labelAt(p.a, l.x, l.y) > 0) return p; }
  return null;
}
function glueDown(w) {
  if (W.done) return;
  const p = hitPiece(w);
  if (!p || (SET.snap && p.glued)) { select(null); return; }
  if (p.q && !p.solved) { askQuestion(p); return; }
  select(p); SFX.pick();
  const sc = p.scale || 1; p.drag = { dx: (w.x - p.x) / sc, dy: (w.y - p.y) / sc };
  p.scale = 1; p.lift = true; p.inTray = false; if (p.glued && !SET.snap) p.glued = false;
  p.el.classList.add('lifted'); p.x = w.x - p.drag.dx; p.y = w.y - p.drag.dy; placeEl(p);
  W.dragP = p;
}
function nearTarget(p) {
  const g = groupKey(W.key, p.a); let best = null;
  W.targets.forEach(t => { if (t.g !== g || t.taken) return; const d = Math.hypot(t.pl.x - p.x, t.pl.y - p.y); if (!best || d < best.d) best = { t, d }; });
  const R = 70 + Math.max(p.a.w, p.a.h) * 0.25;
  return best && best.d < R ? best.t : null;
}
function glueMove(w) {
  const p = W.dragP; if (!p) return;
  p.x = w.x - p.drag.dx; p.y = w.y - p.drag.dy; placeEl(p);
  if (SET.snap) { const t = nearTarget(p); $$('.ghosts g', W.svg).forEach(g => g.classList.toggle('near', !!t && g.dataset.id === t.id)); }
}
function glueUp() {
  const p = W.dragP; if (!p) return; W.dragP = null; p.lift = false; p.el.classList.remove('lifted');
  const B = W.board, inBoard = p.x > B.x0 && p.x < B.x1 && p.y > B.y0 && p.y < B.y1;
  if (SET.snap) {
    const t = nearTarget(p);
    if (t) { glueAt(p, t); return; }
    if (inBoard) { p.z = 300; placeEl(p); const cur = curStepIndex(); hint(cur >= 0 && !W.cfg.steps[cur][0].some(id => W.byId[id].a.name === p.a.name) ? 'Try this piece later. Look at the dashed shape.' : 'Move it onto the dashed shape.'); }
    else backToTray(p);
  } else {
    if (inBoard) { p.z = 200 + W.ps.filter(q => q.glued).length; glueFx(p); p.glued = true; placeEl(p); refreshGuide(); }
    else backToTray(p);
  }
}
function backToTray(p) { p.inTray = true; p.scale = p.traySc || 0.6; placeEl(p); }
function glueAt(p, t, quiet) {
  t.taken = p; p.glued = true; p.inTray = false;
  // a mirror twin can take the other side's place by flipping
  p.x = t.pl.x; p.y = t.pl.y; p.rot = t.pl.rot || 0; p.flip = t.pl.flip; p.scale = 1; p.z = (t.pl.z || 0) * 10 + 10;
  p.el.classList.remove('sel'); placeEl(p);
  if (!quiet) { glueFx(p); select(null); refreshGuide(); if (W.targets.every(x => x.taken)) setTimeout(complete, 700); }
}
function glueFx(p) {
  SFX.squish();
  const dots = el('div', 'gdots'); const n = 5;
  for (let i = 0; i < n; i++) { const d = el('i'); const ang = i / n * 6.28 + Math.random(); const r = Math.min(p.a.w, p.a.h) * 0.22; d.style.left = (p.a.w / 2 + Math.cos(ang) * r) + 'px'; d.style.top = (p.a.h / 2 + Math.sin(ang) * r) + 'px'; d.style.animationDelay = i * 40 + 'ms'; dots.appendChild(d); }
  p.el.appendChild(dots); setTimeout(() => dots.remove(), 1100);
  p.inner.classList.remove('squash'); void p.inner.offsetWidth; p.inner.classList.add('squash');
  setTimeout(() => SFX.pat(), 160);
}
function rotateSel(d) { if (!selP) return; selP.rot = ((selP.rot || 0) + d) % 360; placeEl(selP); SFX.pick(); }
function flipSel() { if (!selP) return; selP.flip = selP.flip ? 0 : 1; placeEl(selP); SFX.pick(); }
function layerSel(d) {
  if (!selP) return; const zs = W.ps.map(p => p.z || 0);
  selP.z = d > 0 ? Math.max(...zs) + 1 : Math.min(...zs) - 1; placeEl(selP); SFX.tap();
}

/* add-on question card */
function askQuestion(p) {
  const q = p.q; SFX.pick();
  const m = modal(`<h2>${q.prompt}</h2><div class="qbody">${q.html}</div><div class="qopts"></div>`, 'question');
  q.options.forEach(o => {
    const b = el('button', 'qopt', o); b.type = 'button';
    b.addEventListener('click', () => {
      if (o === q.answer) {
        b.classList.add('right'); SFX.good(); p.solved = true; p.tag.textContent = q.label; p.tag.classList.remove('q');
        setTimeout(() => { closeModal(); burstAt(p, 6); hint('Yes! Now glue it on.', 'good'); }, 550);
      } else { b.classList.add('wrong'); b.disabled = true; SFX.oops(); hint('Try again!'); }
    });
    $('.qopts', m).appendChild(b);
  });
}

/* sparkles (flat 4-point stars, no glow) */
const SPARK_COLS = ['#F7C934', '#fff', '#D62839', '#62C0E8', '#8DC63F'];
function burst(host, n) {
  const r = host.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = el('div', 'spark', SPARK(pick(SPARK_COLS))); s.style.left = (10 + Math.random() * 80) + '%'; s.style.top = (10 + Math.random() * 70) + '%';
    s.style.animationDelay = (Math.random() * 400) + 'ms'; s.style.width = s.style.height = (16 + Math.random() * 22) + 'px';
    host.appendChild(s); setTimeout(() => s.remove(), 1600);
  }
}
function burstAt(p, n) {
  for (let i = 0; i < n; i++) {
    const s = el('div', 'spark', SPARK(pick(SPARK_COLS))); const z = 26 + Math.random() * 30;
    s.style.cssText = `left:${p.x + (Math.random() - 0.5) * p.a.w}px;top:${p.y + (Math.random() - 0.5) * p.a.h}px;width:${z}px;height:${z}px;animation-delay:${Math.random() * 300}ms;z-index:2000`;
    $('.pieces', W.world).appendChild(s); setTimeout(() => s.remove(), 1600);
  }
}

/* the craft comes to life */
const LIFE_ORIGIN = { earL: '88% 88%', earR: '12% 88%', antL: '80% 95%', antR: '20% 95%', scarf: '50% 12%', hat: '50% 90%', star: '50% 60%', ball: '50% 50%', nose: '50% 50%' };
function complete() {
  if (W.done) return; W.done = true; select(null);
  $('.ghosts', W.svg).innerHTML = '';
  W.ps.filter(p => !p.glued).forEach(p => p.el.classList.add('gone'));
  layoutBuild(true);
  startLife();
  SFX.sparkle(); setTimeout(() => SFX.jingle(), 300);
  burst(W.stage, 22);
  W.panel.innerHTML = '';
  panelHead('Hooray! It came to life!', 'Look at it move!');
  W.panel.appendChild(btn('Play again', 'sparkle', 'wide', () => { stopLife(); requestAnimationFrame(() => startLife()); SFX.jingle(); burst(W.stage, 14); }));
  nextBtn(SET.write ? 'Next: Write' : 'Next: Save and Print');
  renderTabs();
}
function startLife() {
  const pcs = $('.pieces', W.world); const tb = placedBounds(W.C, W.ps.filter(p => p.glued).map(p => ({ a: p.a, pl: p })));
  pcs.style.transformOrigin = `${tb.x0 + tb.w / 2}px ${tb.y1}px`;
  W.world.classList.add('life', 'life-' + W.key);
  W.ps.forEach(p => { if (LIFE_ORIGIN[p.a.id]) p.inner.style.transformOrigin = LIFE_ORIGIN[p.a.id]; });
  if (W.cfg.bubble) {
    const head = W.byId[{ santa: 'face', reindeer: 'head', snowman: 'head', elf: 'head', ginger: 'body' }[W.key]];
    const b = el('div', 'bubble', W.cfg.bubble); let hy = W.key === 'ginger' ? head.y - head.a.h / 2 + 40 : head.y - head.a.h * 0.55;
    const bw = W.cfg.bubble.length * 27 + 70; let bx = head.x + head.a.w * 0.42;
    if (W.key === 'ginger') hy -= 20;
    if (bx + bw > W.board.x1 - 10) { bx = head.x - head.a.w * 0.42 - bw; b.classList.add('left'); }
    b.style.left = bx + 'px'; b.style.top = (hy - 40) + 'px'; $('.pieces', W.world).appendChild(b); W.bubble = b;
  }
  if (W.key === 'tree') W.twinkle = setInterval(() => { if (!W || !W.done || W.key !== 'tree') return; const p = W.byId[pick(['b1', 'b2', 'b3', 'b4', 'b5', 'star'])]; burstAt(p, 1); }, 450);
}
function stopLife() { if (!W) return; W.world.classList.remove('life', 'life-' + W.key); if (W.bubble) W.bubble.remove(); clearInterval(W.twinkle); }
