'use strict';
/* Step 1: colour with crayon, coloured pencil, marker, fill bucket and eraser. Colour by code / by math. */
const TOOLS = [['crayon', 'Crayon'], ['pencil', 'Pencil'], ['marker', 'Marker'], ['fill', 'Fill'], ['eraser', 'Eraser']];
let TMP = null;

function enterColour() {
  W.mode = 'sheet';
  panelHead('Color the pieces', SET.stayIn ? 'Color inside the lines.' : 'Color your way.');
  const tools = el('div', 'tools');
  TOOLS.forEach(([k, l]) => {
    const b = btn(l, k, 'tool' + (W.tool === k ? ' on' : ''), () => { W.tool = k; $$('.tool', tools).forEach(x => x.classList.toggle('on', x.dataset.k === k)); });
    b.dataset.k = k; b.style.setProperty('--c', PAL[W.colour]); tools.appendChild(b);
  });
  W.panel.appendChild(tools);
  const size = el('label', 'size', `<span>Size</span><input type="range" min="8" max="64" value="${W.size}" aria-label="Brush size"><i></i>`);
  const dot = $('i', size); const setDot = () => { const v = W.size; dot.style.width = dot.style.height = clamp(v * 0.55, 6, 34) + 'px'; dot.style.background = PAL[W.colour]; };
  $('input', size).addEventListener('input', e => { W.size = +e.target.value; setDot(); }); setDot();
  W.panel.appendChild(size);
  const pal = el('div', 'palette');
  PALETTE.forEach(([n, h]) => {
    const s = el('button', 'sw' + (n === W.colour ? ' on' : ''), `<span style="background:${h}"></span>`); s.type = 'button'; s.title = n; s.setAttribute('aria-label', n); s.dataset.n = n;
    s.addEventListener('click', () => { SFX.tap(); pickColour(n); });
    pal.appendChild(s);
  });
  W.panel.appendChild(pal); W.setDot = setDot;
  const row = el('div', 'brow');
  row.append(btn('Undo', 'undo', '', undo), btn('Clear', 'clear', '', () => confirmBox('Clear all your colors?', 'Clear', clearColours)), btn('Show example', 'eye', '', showExample));
  W.panel.appendChild(row);
  if (SET.autoColour !== false) W.panel.appendChild(btn('Auto color', 'fill', 'wide autoc', autoColour));
  // colour by code
  const code = el('div', 'codebox', `<div class="seg"></div><div class="key"></div>`);
  [['off', 'My colors'], ['num', 'Numbers'], ['math', 'Math']].forEach(([k, l]) => {
    const b = el('button', 'segb' + (W.code === k ? ' on' : ''), l); b.type = 'button'; b.dataset.k = k;
    b.addEventListener('click', () => { SFX.tap(); W.code = k; $$('.segb', code).forEach(x => x.classList.toggle('on', x.dataset.k === k)); drawCodes(); renderKey(); });
    $('.seg', code).appendChild(b);
  });
  W.panel.appendChild(code); W.keyBox = $('.key', code);
  W.nextB = nextBtn('Next: Cut');
  drawCodes(); renderKey();
  W.h = { down: colourDown, move: colourMove, up: colourUp, leave() { } };
}
function pickColour(n) {
  W.colour = n; $$('.sw').forEach(x => x.classList.toggle('on', x.dataset.n === n)); $$('.tool').forEach(b => b.style.setProperty('--c', PAL[n]));
  if (W.tool === 'eraser') { W.tool = 'crayon'; $$('.tool').forEach(x => x.classList.toggle('on', x.dataset.k === 'crayon')); }
  W.setDot && W.setDot();
}
/* the uncut piece under a world point */
function pieceAt(w, needInside) {
  const list = W.ps.filter(p => !p.cut).sort((a, b) => (b.z || 0) - (a.z || 0));
  for (const p of list) { const l = toLocal(p, w); const lab = labelAt(p.a, l.x, l.y); if (lab > 0 && (!needInside || lab >= 2)) return { p, l, lab }; }
  return null;
}
function snap(stroke, p) {
  if (stroke.snaps.has(p)) return;
  const c = canvas(p.a.w, p.a.h); c.getContext('2d').drawImage(p.colour, 0, 0); stroke.snaps.set(p, c);
}
function colourDown(w) {
  const hit = pieceAt(w, false); const tool = W.tool;
  const stroke = { snaps: new Map(), last: w, t: performance.now() };
  if (tool === 'fill') {
    if (!hit) return;
    const rid = regionAt(hit.p.a, hit.l.x, hit.l.y); if (rid < 1 || rid === 2) return;
    snap(stroke, hit.p); fillRegion(hit.p, rid, W.colour); pushUndo(stroke); SFX.fill(); afterPaint(); return;
  }
  if (SET.stayIn) {
    if (!hit) return;
    const rid = regionAt(hit.p.a, hit.l.x, hit.l.y); if (rid < 1 || rid === 2) return;
    stroke.only = hit.p; stroke.mask = regionMask(hit.p.a, rid);
  }
  W.stroke = stroke; paintAt(w, w);
}
function colourMove(w) {
  const s = W.stroke; if (!s) return;
  const d = Math.hypot(w.x - s.last.x, w.y - s.last.y); if (d < 1.2) return;
  const now = performance.now(); SFX.draw(W.tool, d / Math.max(8, now - s.t) / 1.5); s.t = now;
  paintAt(s.last, w); s.last = w;
}
function colourUp() { const s = W.stroke; if (!s) return; W.stroke = null; if (s.snaps.size) { pushUndo(s); afterPaint(); } }
function afterPaint() { if (W.checked) { W.checked = false; $$('.miss', W.svg).forEach(m => m.remove()); } }
function paintAt(a, b) {
  const s = W.stroke, R = W.size;
  const targets = s.only ? [s.only] : W.ps.filter(p => !p.cut && Math.max(a.x, b.x) + R > p.x - p.a.w / 2 && Math.min(a.x, b.x) - R < p.x + p.a.w / 2 && Math.max(a.y, b.y) + R > p.y - p.a.h / 2 && Math.min(a.y, b.y) - R < p.y + p.a.h / 2);
  targets.forEach(p => {
    const la = toLocal(p, a), lb = toLocal(p, b);
    snap(s, p); paintSeg(p, s.mask || p.a.paperMask, la, lb);
  });
}
function paintSeg(p, mask, a, b) {
  const tool = W.tool, R = W.size, hex = PAL[W.colour];
  const pad = R + 4; const bx = Math.floor(Math.max(0, Math.min(a.x, b.x) - pad)), by = Math.floor(Math.max(0, Math.min(a.y, b.y) - pad));
  const bw = Math.ceil(Math.min(p.a.w, Math.max(a.x, b.x) + pad)) - bx, bh = Math.ceil(Math.min(p.a.h, Math.max(a.y, b.y) + pad)) - by;
  if (bw <= 0 || bh <= 0) return;
  if (!TMP || TMP.width < bw || TMP.height < bh) TMP = canvas(Math.max(bw, TMP ? TMP.width : 0, 256), Math.max(bh, TMP ? TMP.height : 0, 256));
  const t = TMP.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, bw, bh);
  t.save(); t.translate(-bx, -by); t.lineCap = 'round'; t.lineJoin = 'round';
  const line = (w, ox = 0, oy = 0) => { t.lineWidth = w; t.beginPath(); t.moveTo(a.x + ox, a.y + oy); t.lineTo(b.x + ox + (a.x === b.x && a.y === b.y ? 0.1 : 0), b.y + oy); t.stroke(); };
  if (tool === 'crayon') {
    t.strokeStyle = pattern(t, 'crayon', hex); line(R); t.globalAlpha = 0.5; line(R * 0.55, R * 0.12, -R * 0.1);
  } else if (tool === 'pencil') {
    t.strokeStyle = pattern(t, 'pencil', hex); const w = Math.max(3, R * 0.42); line(w); line(w * 0.7, w * 0.35, w * 0.25);
  } else if (tool === 'marker') {
    t.strokeStyle = hex; t.globalAlpha = 0.94; line(R * 0.9);
  } else if (tool === 'eraser') {
    t.strokeStyle = '#000'; line(R * 1.1);
  }
  t.restore(); t.globalAlpha = 1;
  t.globalCompositeOperation = 'destination-in'; t.drawImage(mask, bx, by, bw, bh, 0, 0, bw, bh); t.globalCompositeOperation = 'source-over';
  p.cx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
  p.cx.drawImage(TMP, 0, 0, bw, bh, bx, by, bw, bh); p.cx.globalCompositeOperation = 'source-over';
}
function fillRegion(p, rid, name) {
  const m = regionMask(p.a, rid), c = canvas(p.a.w, p.a.h), x = c.getContext('2d');
  x.fillStyle = pattern(x, 'crayon', PAL[name]); x.fillRect(0, 0, c.width, c.height);
  x.save(); x.translate(3, 2); x.globalAlpha = 0.6; x.fillRect(-3, -2, c.width, c.height); x.restore();
  x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0);
  p.cx.drawImage(c, 0, 0);
}
function pushUndo(s) { W.undo.push(s.snaps); if (W.undo.length > 14) W.undo.shift(); }
function undo() {
  const u = W.undo.pop(); if (!u) return hint('Nothing to undo.');
  u.forEach((c, p) => { p.cx.clearRect(0, 0, p.a.w, p.a.h); p.cx.drawImage(c, 0, 0); });
}
function clearColours() { W.ps.forEach(p => { if (!p.cut) p.cx.clearRect(0, 0, p.a.w, p.a.h); }); W.undo = []; SFX.rustle(); afterPaint(); }
/* colour every piece with the example colours (one Undo brings the old colours back) */
let autoColouring = false;
async function autoColour() {
  if (autoColouring) return; autoColouring = true;
  const todo = W.ps.filter(p => !p.cut), snaps = new Map();
  todo.forEach(p => { const c = canvas(p.a.w, p.a.h); c.getContext('2d').drawImage(p.cx.canvas, 0, 0); snaps.set(p, c); });
  W.undo.push(snaps); if (W.undo.length > 14) W.undo.shift();
  for (const p of todo) {
    if (W.step !== 'colour') break;
    p.cx.clearRect(0, 0, p.a.w, p.a.h); p.cx.drawImage(exampleCanvas(W.key, p.a), 0, 0);
    SFX.fill(); await new Promise(r => setTimeout(r, 70));
  }
  afterPaint(); autoColouring = false;
  if (W.step === 'colour') { SFX.sparkle(); hint('All colored! Now cut them out.', 'good'); if (W.nextB) W.nextB.classList.add('pulse'); }
}
function showExample() {
  const m = modal(`<h2>Color it your way!</h2><div class="ex"></div><div class="mrow"></div>`, 'example');
  const c = renderCraft(W.key, { w: 700, h: 760 }, a => exampleCanvas(W.key, a));
  $('.ex', m).appendChild(c); $('.mrow', m).append(btn('Close', 'close', '', closeModal));
}

/* ---------- colour by code and colour by math ---------- */
function codeRegions() {
  const out = [];
  W.ps.forEach(p => p.a.regions.forEach(r => { if (r[1] >= 260 && r[4] >= 6) out.push({ p, rid: r[0], x: r[2], y: r[3], r: r[4], col: p.a.col[r[0]] }); }));
  return out;
}
function codeKey() {
  if (W.codeKey) return W.codeKey;
  const count = {}; codeRegions().forEach(c => count[c.col] = (count[c.col] || 0) + 1);
  const cols = Object.keys(count).sort((a, b) => count[b] - count[a]);
  const answers = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const key = cols.map((c, i) => ({ col: c, num: i + 1, ans: answers[i] }));
  return W.codeKey = key;
}
function sumFor(ans) { const a = 1 + rnd(ans - 1); return `${a}+${ans - a}`; }
function drawCodes() {
  const g = $('.nums', W.svg); g.innerHTML = ''; if (W.code === 'off') return;
  const key = codeKey(), by = {}; key.forEach(k => by[k.col] = k);
  W.codeTexts = W.codeTexts || {};
  codeRegions().forEach(c => {
    if (c.p.cut) return;
    const k = by[c.col], id = c.p.a.id + ':' + c.rid;
    let txt = W.code === 'num' ? String(k.num) : (W.codeTexts[id] && W.codeTexts[id].ans === k.ans ? W.codeTexts[id].t : (W.codeTexts[id] = { ans: k.ans, t: sumFor(k.ans) }).t);
    const fs = W.code === 'num' ? clamp(c.r * 1.15, 11, 30) : clamp(c.r * 0.85, 10, 22);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', c.p.sx + c.x); t.setAttribute('y', c.p.sy + c.y + fs * 0.36); t.setAttribute('font-size', fs); t.textContent = txt.replace('+', ' + ');
    t.dataset.id = id; g.appendChild(t);
  });
}
function renderKey() {
  const k = W.keyBox; k.innerHTML = '';
  if (W.code === 'off') { k.innerHTML = '<p class="small">Pick a color and a tool, then color on the sheet.</p>'; return; }
  const grid = el('div', 'kgrid');
  codeKey().forEach(c => {
    const b = el('button', 'kitem', `<b>${W.code === 'num' ? c.num : c.ans}</b><span>=</span><i style="background:${PAL[c.col]}"></i><em>${c.col}</em>`); b.type = 'button';
    b.addEventListener('click', () => { SFX.tap(); pickColour(c.col); }); grid.appendChild(b);
  });
  k.appendChild(grid);
  if (W.code === 'math') k.appendChild(el('p', 'small', 'Solve the sum in each area. Find the answer in the key.'));
  k.appendChild(btn('Check my colors', 'check', 'green', checkCode));
}
function nearestColour(r, g, b) {
  let best = null, bd = 1e9; PALETTE.forEach(([n, h]) => { const c = hexRgb(h), d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < bd) { bd = d; best = n; } }); return best;
}
function regionVerdict(p, rid, want) {
  const L = p.a.labels, d = p.cx.getImageData(0, 0, p.a.w, p.a.h).data; let tot = 0, painted = 0; const votes = {};
  for (let i = 0; i < L.length; i += 2) if (L[i] === rid) { tot++; if (d[i * 4 + 3] > 60) { painted++; const n = nearestColour(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); votes[n] = (votes[n] || 0) + 1; } }
  if (!tot) return true;
  if (want === 'white') return painted / tot < 0.25 || (votes.white || 0) >= painted * 0.5;
  return painted / tot >= 0.3 && (votes[want] || 0) >= painted * 0.5;
}
function checkCode() {
  const regs = codeRegions().filter(c => !c.p.cut); let ok = 0; $$('.miss', W.svg).forEach(m => m.remove());
  const g = $('.nums', W.svg);
  regs.forEach(c => {
    if (regionVerdict(c.p, c.rid, c.col)) ok++;
    else { const m = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); m.setAttribute('class', 'miss'); m.setAttribute('cx', c.p.sx + c.x); m.setAttribute('cy', c.p.sy + c.y); m.setAttribute('r', clamp(c.r, 12, 34)); g.appendChild(m); }
  });
  W.checked = true;
  if (ok === regs.length) { SFX.sparkle(); burst(W.stage, 14); hint(`All ${regs.length} areas are right. Great coloring!`, 'good'); }
  else { SFX.oops(); hint(`${ok} of ${regs.length} areas are right. Look at the circles.`); }
  return { ok, total: regs.length };
}
