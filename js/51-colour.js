'use strict';
/* Step 3: colour the room, the insides under the flaps, and the hidden pictures. */
const TOOLS = [['crayon', 'Crayon'], ['pencil', 'Pencil'], ['marker', 'Marker'], ['fill', 'Fill'], ['eraser', 'Eraser']];
const CS = { tool: 'crayon', colour: 'tomato', size: 26, view: 'room', undo: [] };
let TMP = null;

function surfaceLabels(s) {
  if (s.L) return s.L;
  if (s.kind === 'room') return s.L = ART.room[s.r].labR || (ART.room[s.r].labR = makeLabels(ART.room[s.r].line));
  if (s.kind === 'inside') return s.L = ART.room[s.r].labI || (ART.room[s.r].labI = makeLabels(ART.room[s.r].inLine, ART.room[s.r].holes));
  const a = picArt(s.key); return s.L = a.lab || (a.lab = makeLabels(a.line, a.sil));
}
function makeSurface(kind, r, key) {
  const node = el('div', 'surf surf-' + kind);
  let col, line, mask = null, w, h;
  if (kind === 'room') { col = roomCol(BOOK, r); line = ART.room[r].line; w = W0; h = H0; }
  else if (kind === 'inside') { col = inCol(BOOK, r); line = ART.room[r].inLine; mask = ART.room[r].holes; w = W0; h = H0; }
  else { const a = picArt(key); col = picCol(BOOK, key); line = a.line; mask = a.sil; w = a.w; h = a.h; }
  const s = { kind, r, key, col, line, mask, w, h, node };
  if (kind === 'inside') { const dim = canvas(W0, H0), dx = dim.getContext('2d'); dx.drawImage(roomCol(BOOK, r), 0, 0); dx.drawImage(ART.room[r].line, 0, 0); dx.globalCompositeOperation = 'destination-out'; dx.drawImage(ART.room[r].holes, 0, 0); dim.className = 'dim'; node.appendChild(dim); }
  if (kind === 'pic') { const pp = paperOf(picArt(key), 0); const pc = canvas(w, h); pc.getContext('2d').drawImage(pp, 0, 0); pc.className = 'paperbg'; node.appendChild(pc); }
  col.className = 'col'; const lc = canvas(w, h); lc.getContext('2d').drawImage(line, 0, 0); lc.className = 'line';
  node.append(col, lc);
  // pointer -> surface pixels
  const at = e => { const b = lc.getBoundingClientRect(); return { x: (e.clientX - b.left) * w / b.width, y: (e.clientY - b.top) * h / b.height }; };
  let st = null;
  drag(lc, {
    down(e) { const p = at(e); st = startPaint(s, p); if (!st) return false; },
    move(e) { if (st) movePaint(s, st, at(e)); },
    up() { if (st) endPaint(s, st); st = null; }
  });
  return s;
}
function startPaint(s, p) {
  const L = surfaceLabels(s), rid = regionAt(L, p.x, p.y);
  if (rid === 0) return null;
  const snap = canvas(s.w, s.h); snap.getContext('2d').drawImage(s.col, 0, 0);
  if (CS.tool === 'fill') {
    if (rid < 2) return null;
    const m = regionMask(L, rid), x = s.col.getContext('2d'), c = canvas(s.w, s.h), cx = c.getContext('2d');
    cx.fillStyle = pattern(cx, 'crayon', PAL[CS.colour]); cx.fillRect(0, 0, s.w, s.h); cx.save(); cx.translate(3, 2); cx.globalAlpha = 0.6; cx.fillRect(-3, -2, s.w, s.h); cx.restore();
    cx.globalCompositeOperation = 'destination-in'; cx.drawImage(m, 0, 0); x.drawImage(c, 0, 0);
    pushUndo(s, snap); SFX.fill(); return null;
  }
  let mask = s.mask;
  if (SET.stayIn) { if (rid < 2) return null; mask = regionMask(L, rid); }
  const st = { last: p, t: performance.now(), mask, snap };
  paintSeg(s, mask, p, p); return st;
}
function movePaint(s, st, p) {
  const d = Math.hypot(p.x - st.last.x, p.y - st.last.y); if (d < 1.2 * s.w / 1400) return;
  const now = performance.now(); SFX.draw(CS.tool, d / Math.max(8, now - st.t) / 1.5); st.t = now;
  paintSeg(s, st.mask, st.last, p); st.last = p;
}
function endPaint(s, st) { pushUndo(s, st.snap); }
function pushUndo(s, snap) { CS.undo.push([{ col: s.col, snap }]); if (CS.undo.length > 14) CS.undo.shift(); }
function paintSeg(s, mask, a, b) {
  const k = s.w / W0 < 0.6 ? 0.55 : 1, R = CS.size * k, hex = PAL[CS.colour], tool = CS.tool;
  const pad = R + 4, bx = Math.floor(Math.max(0, Math.min(a.x, b.x) - pad)), by = Math.floor(Math.max(0, Math.min(a.y, b.y) - pad));
  const bw = Math.ceil(Math.min(s.w, Math.max(a.x, b.x) + pad)) - bx, bh = Math.ceil(Math.min(s.h, Math.max(a.y, b.y) + pad)) - by;
  if (bw <= 0 || bh <= 0) return;
  if (!TMP || TMP.width < bw || TMP.height < bh) TMP = canvas(Math.max(bw, TMP ? TMP.width : 0, 256), Math.max(bh, TMP ? TMP.height : 0, 256));
  const t = TMP.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, TMP.width, TMP.height);
  t.save(); t.translate(-bx, -by); t.lineCap = 'round'; t.lineJoin = 'round';
  const line = (w, ox = 0, oy = 0) => { t.lineWidth = w; t.beginPath(); t.moveTo(a.x + ox, a.y + oy); t.lineTo(b.x + ox + (a.x === b.x && a.y === b.y ? 0.1 : 0), b.y + oy); t.stroke(); };
  if (tool === 'crayon') { t.strokeStyle = pattern(t, 'crayon', hex); line(R); t.globalAlpha = 0.5; line(R * 0.55, R * 0.12, -R * 0.1); }
  else if (tool === 'pencil') { t.strokeStyle = pattern(t, 'pencil', hex); const w = Math.max(3, R * 0.42); line(w); line(w * 0.7, w * 0.35, w * 0.25); }
  else if (tool === 'marker') { t.strokeStyle = hex; t.globalAlpha = 0.94; line(R * 0.9); }
  else { t.strokeStyle = '#000'; line(R * 1.1); }
  t.restore(); t.globalAlpha = 1;
  if (mask) { t.globalCompositeOperation = 'destination-in'; t.drawImage(mask, bx, by, bw, bh, 0, 0, bw, bh); t.globalCompositeOperation = 'source-over'; }
  const x = s.col.getContext('2d'); x.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
  x.drawImage(TMP, 0, 0, bw, bh, bx, by, bw, bh); x.globalCompositeOperation = 'source-over';
}

function stepColour() {
  panelHead('Color', SET.stayIn ? 'Stay in the lines is on.' : 'Color the room, the insides and the pictures.');
  pageTabs(() => drawColourStage());
  const vt = el('div', 'seg3');
  [['room', 'Room'], ['inside', 'Inside'], ['pics', 'Pictures']].forEach(([k, l]) => { const b = el('button', 'segb' + (CS.view === k ? ' on' : ''), l); b.type = 'button'; b.dataset.k = k; b.addEventListener('click', () => { SFX.tap(); CS.view = k; $$('.segb', vt).forEach(x => x.classList.toggle('on', x.dataset.k === k)); drawColourStage(); }); vt.appendChild(b); });
  M.top.appendChild(vt);
  const tools = el('div', 'tools');
  TOOLS.forEach(([k, l]) => { const b = btn(l, k, 'tool' + (CS.tool === k ? ' on' : ''), () => { CS.tool = k; $$('.tool', tools).forEach(x => x.classList.toggle('on', x.dataset.k === k)); }); b.dataset.k = k; b.style.setProperty('--c', PAL[CS.colour]); tools.appendChild(b); });
  M.panel.appendChild(tools);
  const size = el('label', 'size', `<span>Size</span><input type="range" min="8" max="70" value="${CS.size}" aria-label="Brush size"><i></i>`);
  const dot = $('i', size), setDot = () => { dot.style.width = dot.style.height = clamp(CS.size * 0.5, 5, 34) + 'px'; dot.style.background = PAL[CS.colour]; };
  $('input', size).addEventListener('input', e => { CS.size = +e.target.value; setDot(); }); setDot(); M.panel.appendChild(size);
  const pal = el('div', 'palette');
  const addSw = (n, h) => { const s = el('button', 'sw' + (n === CS.colour ? ' on' : ''), `<span style="background:${h}"></span>`); s.type = 'button'; s.title = n; s.setAttribute('aria-label', n); s.dataset.n = n; s.addEventListener('click', () => { SFX.tap(); CS.colour = n; $$('.sw', pal).forEach(x => x.classList.toggle('on', x.dataset.n === n)); $$('.tool', tools).forEach(b => b.style.setProperty('--c', PAL[n])); if (CS.tool === 'eraser') { CS.tool = 'crayon'; $$('.tool', tools).forEach(x => x.classList.toggle('on', x.dataset.k === 'crayon')); } setDot(); }); pal.insertBefore(s, plus); return s; };
  const plus = el('label', 'sw plus', `${icon('pen')}<input type="color" value="#ff7a59" aria-label="Make my own color">`); plus.title = 'My color'; pal.appendChild(plus);
  PALETTE.forEach(([n, h]) => addSw(n, h));
  store.get('mycolors', []).forEach((h, i) => { PAL['my color ' + (i + 1)] = h; addSw('my color ' + (i + 1), h); });
  $('input', plus).addEventListener('change', e => { const h = e.target.value, list = store.get('mycolors', []); list.push(h); if (list.length > 8) list.shift(); store.set('mycolors', list); const n = 'my color ' + list.length; PAL[n] = h; addSw(n, h).click(); hint('Your own color is ready!', 'good'); });
  M.panel.appendChild(pal);
  const row = el('div', 'brow'); row.append(btn('Undo', 'undo', '', colourUndo), btn('Clear', 'clear', '', () => confirmBox('Clear the colors on this view?', 'Clear', clearView))); M.panel.appendChild(row);
  if (SET.autoColour !== false) {
    M.panel.appendChild(el('h3', 'bh', 'Auto color'));
    const scope = el('div', 'seg3 two'); [[false, 'This page'], [true, 'Whole book']].forEach(([v, l]) => { const o = el('button', 'segb' + (!!CS.autoAll === v ? ' on' : ''), l); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); CS.autoAll = v; $$('.segb', scope).forEach(x => x.classList.toggle('on', x === o)); }); scope.appendChild(o); });
    const grid = el('div', 'themes');
    Object.entries(SCHEMES).forEach(([name, sc]) => { const o = el('button', 'theme', `<span class="tdots">${sc.light.slice(0, 2).concat(sc.main.slice(0, 4)).map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${name}</b>`); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); autoColour(!!CS.autoAll, name); }); grid.appendChild(o); });
    M.panel.append(scope, grid, btn('Surprise me!', 'shuffle', 'yellow wide', () => autoColour(!!CS.autoAll)), el('p', 'small', 'Undo brings your own colors back.'));
  }
  nextBtn('Next: Cut & Glue', 'cut');
  drawColourStage();
}
let SURFS = [];
function drawColourStage() {
  M.stage.innerHTML = ''; SURFS = [];
  const p = BOOK.pages[M.page];
  if (CS.view === 'pics') {
    const keys = [...new Set(Object.keys(p.under).flatMap(sid => underPics(BOOK, p, sid)).concat(BOOK.type === 'A' && M.page === BOOK.pages.length - 1 ? [FRIENDS[BOOK.friend].happy] : []))];
    const grid = el('div', 'picgrid n' + keys.length); M.stage.appendChild(grid);
    keys.forEach(k => { const s = makeSurface('pic', p.room, k), card = el('div', 'piccard'); card.appendChild(s.node); grid.appendChild(card); SURFS.push(s); const a = picArt(k); s.node.style.aspectRatio = a.w + '/' + a.h; });
    return;
  }
  const wrap = el('div', 'fitbox'), sheet = el('div', 'sheet paper'); wrap.appendChild(sheet); M.stage.appendChild(wrap);
  const s = makeSurface(CS.view === 'inside' ? 'inside' : 'room', p.room); sheet.appendChild(s.node); SURFS.push(s);
  fitInto(wrap, sheet, W0 / H0);
  if (CS.view === 'inside') hint('Color what is inside. Tap Room to color the room.');
}
function colourUndo() { const u = CS.undo.pop(); if (!u) return hint('Nothing to undo.'); u.forEach(o => { const x = o.col.getContext('2d'); x.clearRect(0, 0, o.col.width, o.col.height); x.drawImage(o.snap, 0, 0); }); SFX.tap(); }
function clearView() { SURFS.forEach(s => { const snap = canvas(s.w, s.h); snap.getContext('2d').drawImage(s.col, 0, 0); pushUndo(s, snap); s.col.getContext('2d').clearRect(0, 0, s.w, s.h); }); }
