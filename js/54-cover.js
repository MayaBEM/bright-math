'use strict';
/* Step 6: the cover. Title, "by ___", a cardboard colour, the picture, and stickers drawn in code. */
const PW = W0, PH = 988; // a book page: room (768) + text strip (220)
const COVER_COLS = { tomato: '#E4572E', sunflower: '#F3B33D', teal: '#2A9D8F', sky: '#4D8FD6', leaf: '#6BA368', pink: '#EE8FB1', kraft: '#C9A57A' };
const FONT_H = '"Poppins", "Lexend", system-ui, sans-serif', FONT_B = '"Lexend", system-ui, sans-serif';
const stickersOpen = () => STICKER_FREE + Math.floor(store.get('stars', 0) / 5);

const STK_COL = {};
function stickerCanvas(k, size, colour = true) {
  const a = picArt('stk:' + k), m = 9, paper = paperOf(a, m), c = canvas(size, size), x = c.getContext('2d');
  const sc = size / Math.max(paper.width, paper.height), ox = (size - paper.width * sc) / 2, oy = (size - paper.height * sc) / 2;
  x.save(); x.translate(ox, oy); x.scale(sc, sc);
  x.drawImage(paper, 0, 0);
  if (colour) {
    if (!STK_COL[k]) { STK_COL[k] = canvas(a.w, a.h); autoPaint(picLabels('stk:' + k), STK_COL[k], null, { fixed: STICKER_COLS[k] || ['#F7C948'] }); }
    x.drawImage(STK_COL[k], m, m);
  }
  x.drawImage(a.line, m, m); x.restore(); return c;
}
/* ---------- cover decorations ---------- */
const PATTERNS = ['plain', 'dots', 'stripes', 'checks', 'stars', 'hearts'];
const GLITTERS = { gold: '#D4A72C', silver: '#AEB6BF', pink: '#E85A9B', blue: '#3B7DD8', green: '#3FA45B', purple: '#8B55C9', rainbow: null };
function seeded(seed) { let a = 0; for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shade = (hex, k) => { const [r, g, b] = hexToRgb(hex), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(r)},${f(g)},${f(b)})`; };
function drawPattern(x, kind) {
  x.save(); x.fillStyle = 'rgba(255,255,255,.32)'; x.strokeStyle = 'rgba(255,255,255,.32)';
  if (kind === 'dots') for (let y = 20, r = 0; y < PH; y += 56, r++) for (let i = (r % 2) * 28; i < PW; i += 56) { x.beginPath(); x.arc(i, y, 9, 0, 7); x.fill(); }
  if (kind === 'stripes') { x.lineWidth = 22; for (let i = -PH; i < PW; i += 64) { x.beginPath(); x.moveTo(i, PH); x.lineTo(i + PH, 0); x.stroke(); } }
  if (kind === 'checks') { x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < PW; i += 80) x.fillRect(i, 0, 40, PH); for (let i = 0; i < PH; i += 80) x.fillRect(0, i, PW, 40); }
  if (kind === 'stars' || kind === 'hearts') for (let y = 40, r = 0; y < PH; y += 100, r++) for (let i = 40 + (r % 2) * 55; i < PW; i += 110) { x.save(); x.translate(i, y); x.beginPath(); if (kind === 'stars') for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 7 : 17; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } else { x.moveTo(0, 14); x.bezierCurveTo(-20, 0, -12, -16, 0, -6); x.bezierCurveTo(12, -16, 20, 0, 0, 14); } x.closePath(); x.fill(); x.restore(); }
  x.restore();
}
/* glitter: a glue line with tiny shiny flakes (light, dark and white) */
function glitterDot(x, px, py, r, base, rnd, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r, sz = 1.2 + rnd() * 2.6, t = rnd();
    x.fillStyle = t < 0.12 ? '#ffffff' : shade(base, t < 0.45 ? -0.35 * rnd() : 0.55 * rnd());
    x.save(); x.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); x.rotate(rnd() * 3); x.fillRect(-sz / 2, -sz / 2, sz, sz); x.restore();
  }
}
const FRAME_CACHE = {};
function glitterFrame(b, kind) {
  const k = kind + b.id; if (FRAME_CACHE[k]) return FRAME_CACHE[k];
  const c = canvas(PW, PH), x = c.getContext('2d'), rnd = seeded(k), base = GLITTERS[kind];
  const pts = []; const L = 34, T = 34, R = PW - 34, B = PH - 34;
  for (let i = L; i <= R; i += 3) { pts.push([i, T]); pts.push([i, B]); } for (let j = T; j <= B; j += 3) { pts.push([L, j]); pts.push([R, j]); }
  pts.forEach(([px, py], i) => { const col = base || `hsl(${(px + py) * 0.25 % 360},80%,55%)`.replace(/hsl\(([^,]+),([^,]+),([^)]+)\)/, (m, h, s2, l) => hslHex(+h, 80, 55)); x.globalAlpha = 0.35; x.fillStyle = col; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); x.globalAlpha = 1; glitterDot(x, px, py, 12, col, rnd, 3); });
  return FRAME_CACHE[k] = c;
}
function hslHex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0'); return '#' + f(0) + f(8) + f(4); }
const decoLayer = b => colLayer(b, 'cover', 'deco', PW, PH);

function fitText(x, text, maxW, size, font, weight = 700) { let s = size; do { x.font = `${weight} ${s}px ${font}`; s -= 2; } while (x.measureText(text).width > maxW && s > 16); return s + 2; }
function coverPics(b) { if (b.type === 'A') return [FRIENDS[b.friend].happy]; const acts = []; b.pages.forEach(p => spotList(p.room).forEach(s => { const v = p.under[s.id].v; if (!acts.includes(v)) acts.push(v); })); return acts.slice(0, 3).map(a => ACTS[a].img); }
function renderCover(b, { colour = true, scale = 1, target = null } = {}) {
  const c = target || canvas(PW * scale, PH * scale), x = c.getContext('2d'); x.save(); x.scale(scale, scale);
  const bg = colour ? COVER_COLS[b.cover.bg] || COVER_COLS.tomato : '#ffffff';
  x.fillStyle = bg; x.fillRect(0, 0, PW, PH);
  if (colour) { x.globalAlpha = 0.18; x.fillStyle = pattern(x, 'crayon', '#ffffff'); x.fillRect(0, 0, PW, PH); x.globalAlpha = 1; if (b.cover.pattern && b.cover.pattern !== 'plain') drawPattern(x, b.cover.pattern); }
  x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(34, 34, PW - 68, PH - 68);
  if (colour && b.cover.frame && b.cover.frame !== 'none') x.drawImage(glitterFrame(b, b.cover.frame), 0, 0);
  // title label (a paper card with tape)
  const title = b.title || defaultTitle(b), lw = 1040, lh = 210, lx = (PW - lw) / 2, ly = 80;
  x.fillStyle = '#fffaf0'; x.fillRect(lx, ly, lw, lh); x.fillStyle = paperFill(x); x.fillRect(lx, ly, lw, lh); x.lineWidth = 5; x.strokeRect(lx, ly, lw, lh);
  [[lx - 30, ly - 10, -0.3], [lx + lw - 70, ly - 12, 0.3]].forEach(([tx, ty, a]) => { x.save(); x.translate(tx + 50, ty + 18); x.rotate(a); x.fillStyle = 'rgba(243,214,140,.8)'; x.fillRect(-50, -16, 100, 32); x.restore(); });
  const fs = fitText(x, title, lw - 80, 112, FONT_H); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(title, PW / 2, ly + lh / 2 + 4);
  // picture
  const pics = coverPics(b), area = [140, 330, PW - 280, 480];
  pics.forEach((k, i) => { const pc = picCanvas(colour ? b : null, k, { colour, m: 10 }), n = pics.length, box = [area[0] + area[2] * i / n, area[1], area[2] / n, area[3]], f = fitBox(pc.width, pc.height, box, 0.04); x.drawImage(pc, f.x, f.y, f.w, f.h); });
  // by ___
  x.fillStyle = '#fffaf0'; x.fillRect(PW / 2 - 330, PH - 160, 660, 86); x.lineWidth = 4; x.strokeRect(PW / 2 - 330, PH - 160, 660, 86);
  const by = 'by ' + (b.author || '________'); fitText(x, by, 600, 54, FONT_B, 600); x.fillStyle = INK; x.fillText(by, PW / 2, PH - 116);
  if (colour && b.col && b.col.cover && b.col.cover.deco) x.drawImage(b.col.cover.deco, 0, 0);
  b.cover.stickers.forEach(s => { const sc = stickerCanvas(s.k, s.s, colour); x.save(); x.translate(s.x, s.y); x.rotate(s.r); x.drawImage(sc, -s.s / 2, -s.s / 2); x.restore(); });
  x.restore(); return c;
}
let LOGO_IMG = null;

const CV = { tool: 'move', glitter: 'gold', size: 18 };
function stepCover() {
  if (!BOOK.title) BOOK.title = defaultTitle(BOOK);
  panelHead('Cover', 'Make the cover: stickers, patterns, glitter and sequins.');
  const wrap = el('div', 'fitbox'), frame = el('div', 'coverframe'); wrap.appendChild(frame); M.stage.appendChild(wrap);
  const cv = canvas(PW, PH); cv.className = 'covercv'; frame.appendChild(cv); fitInto(wrap, frame, PW / PH);
  let sel = null;
  const redraw = () => { renderCover(BOOK, { target: cv }); if (sel) { const x = cv.getContext('2d'); x.setLineDash([10, 8]); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(sel.x - sel.s / 2 - 8, sel.y - sel.s / 2 - 8, sel.s + 16, sel.s + 16); x.setLineDash([]); } };
  const toC = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * PW / b.width, y: (e.clientY - b.top) * PH / b.height }; };
  let off = null, last = null, travel = 0, raf = 0, undo = [];
  const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; redraw(); }); };
  const rnd = Math.random, deco = () => decoLayer(BOOK);
  const paintDeco = (a, b2) => {
    const x = deco().getContext('2d'), d = Math.hypot(b2.x - a.x, b2.y - a.y), n = Math.max(1, Math.round(d / 3)), R = CV.size;
    for (let i = 0; i <= n; i++) {
      const px = a.x + (b2.x - a.x) * i / n, py = a.y + (b2.y - a.y) * i / n;
      if (CV.tool === 'eraser') { x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(px, py, R * 1.2, 0, 7); x.fill(); x.restore(); continue; }
      if (CV.tool === 'glitter') { travel += d / n; const col = GLITTERS[CV.glitter] || hslHex(travel * 0.6 % 360, 80, 55); x.globalAlpha = 0.18; x.fillStyle = col; x.beginPath(); x.arc(px, py, R * 0.8, 0, 7); x.fill(); x.globalAlpha = 1; glitterDot(x, px, py, R, col, rnd, Math.round(R * 0.7)); }
    }
    if (CV.tool === 'sequin') { travel += d; if (travel < R * 2.2 && a !== b2) return; travel = 0; const col = GLITTERS[CV.glitter] || hslHex(rnd() * 360, 75, 55), r = R * 0.9, g = x.createRadialGradient(b2.x - r * 0.35, b2.y - r * 0.35, r * 0.1, b2.x, b2.y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, shade(col, 0.35)); g.addColorStop(1, shade(col, -0.3)); x.fillStyle = g; x.beginPath(); x.arc(b2.x, b2.y, r, 0, 7); x.fill(); x.lineWidth = 2; x.strokeStyle = shade(col, -0.5); x.stroke(); x.fillStyle = shade(col, -0.45); x.beginPath(); x.arc(b2.x, b2.y, r * 0.18, 0, 7); x.fill(); SFX.pick(); }
  };
  drag(cv, {
    down(e) {
      const p = toC(e);
      if (CV.tool === 'move') { sel = BOOK.cover.stickers.slice().reverse().find(s => Math.abs(p.x - s.x) < s.s / 2 && Math.abs(p.y - s.y) < s.s / 2) || null; if (sel) { off = { x: p.x - sel.x, y: p.y - sel.y }; SFX.pick(); } redraw(); rm.disabled = !sel; return; }
      const sn = canvas(PW, PH); sn.getContext('2d').drawImage(deco(), 0, 0); undo.push(sn); if (undo.length > 10) undo.shift();
      last = p; travel = 99; paintDeco(p, p); soon();
    },
    move(e) {
      const p = toC(e);
      if (CV.tool === 'move') { if (!sel) return; sel.x = clamp(p.x - off.x, 30, PW - 30); sel.y = clamp(p.y - off.y, 30, PH - 30); soon(); return; }
      if (!last) return; paintDeco(last, p); last = p; if (CV.tool !== 'sequin') SFX.draw(CV.tool === 'eraser' ? 'eraser' : 'pencil', 0.6); soon();
    },
    up() { if (CV.tool === 'move' && sel) SFX.squish(); last = null; }
  });
  const f1 = el('label', 'field', `<span>Title</span><input maxlength="28" value="${esc(BOOK.title)}">`);
  $('input', f1).addEventListener('input', e => { BOOK.title = e.target.value; redraw(); });
  const f2 = el('label', 'field', `<span>by</span><input maxlength="22" placeholder="your name" value="${esc(BOOK.author)}">`);
  $('input', f2).addEventListener('input', e => { BOOK.author = e.target.value; redraw(); });
  M.panel.append(f1, f2);
  const cols = el('div', 'cols');
  Object.entries(COVER_COLS).forEach(([k, h]) => { const b = el('button', 'sw' + (BOOK.cover.bg === k ? ' on' : ''), `<span style="background:${h}"></span>`); b.type = 'button'; b.title = k; b.setAttribute('aria-label', k + ' cover'); b.addEventListener('click', () => { SFX.tap(); BOOK.cover.bg = k; $$('.sw', cols).forEach(x => x.classList.toggle('on', x === b)); redraw(); }); cols.appendChild(b); });
  M.panel.appendChild(el('h3', 'bh', 'Cover color')); M.panel.appendChild(cols);
  // patterns
  const pats = el('div', 'pats');
  PATTERNS.forEach(k => { const c = canvas(PW, PH), px = c.getContext('2d'); px.fillStyle = COVER_COLS[BOOK.cover.bg] || COVER_COLS.tomato; px.fillRect(0, 0, PW, PH); drawPattern(px, k); const o = el('button', 'pat' + ((BOOK.cover.pattern || 'plain') === k ? ' on' : ''), `<img src="${c.toDataURL('image/jpeg', 0.6)}" alt=""><span>${k}</span>`); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); BOOK.cover.pattern = k; $$('.pat', pats).forEach(x => x.classList.toggle('on', x === o)); redraw(); }); pats.appendChild(o); });
  M.panel.appendChild(el('h3', 'bh', 'Pattern')); M.panel.appendChild(pats);
  // decorate: glitter pen, sequins, eraser
  M.panel.appendChild(el('h3', 'bh', 'Decorate'));
  const tl = el('div', 'seg3 dtools'); [['move', 'Stickers'], ['glitter', 'Glitter'], ['sequin', 'Sequins'], ['eraser', 'Eraser']].forEach(([k, l]) => { const o = el('button', 'segb' + (CV.tool === k ? ' on' : ''), l); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); CV.tool = k; $$('.segb', tl).forEach(x => x.classList.toggle('on', x === o)); cv.classList.toggle('drawing', k !== 'move'); if (k !== 'move') { sel = null; redraw(); } }); tl.appendChild(o); });
  const gl = el('div', 'glits'); Object.entries(GLITTERS).forEach(([k, h]) => { const o = el('button', 'glit' + (CV.glitter === k ? ' on' : ''), `<span class="${k}" style="${h ? `--g:${h}` : ''}"></span>`); o.type = 'button'; o.title = k + ' glitter'; o.setAttribute('aria-label', k + ' glitter'); o.addEventListener('click', () => { SFX.tap(); CV.glitter = k; $$('.glit', gl).forEach(x => x.classList.toggle('on', x === o)); if (CV.tool === 'move' || CV.tool === 'eraser') $$('.segb', tl)[1].click(); }); gl.appendChild(o); });
  const sz = el('label', 'size', `<span>Size</span><input type="range" min="8" max="40" value="${CV.size}" aria-label="Glitter size">`); $('input', sz).addEventListener('input', e => CV.size = +e.target.value);
  const fr = el('div', 'seg3 frames'); [['none', 'No frame']].concat(Object.keys(GLITTERS).slice(0, 3).map(k => [k, k]), [['rainbow', 'rainbow']]).forEach(([k, l]) => { const o = el('button', 'segb' + ((BOOK.cover.frame || 'none') === k ? ' on' : ''), l); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); BOOK.cover.frame = k; $$('.segb', fr).forEach(x => x.classList.toggle('on', x === o)); redraw(); }); fr.appendChild(o); });
  const urow = el('div', 'brow'); urow.append(btn('Undo', 'undo', '', () => { const u = undo.pop(); if (!u) return hint('Nothing to undo.'); const x = deco().getContext('2d'); x.clearRect(0, 0, PW, PH); x.drawImage(u, 0, 0); redraw(); }), btn('Clear', 'clear', '', () => confirmBox('Clear the glitter and sequins?', 'Clear', () => { deco().getContext('2d').clearRect(0, 0, PW, PH); redraw(); })));
  M.panel.append(tl, gl, sz, el('h3', 'bh', 'Glitter frame'), fr, urow);
  M.panel.appendChild(el('h3', 'bh', 'Stickers'));
  const tray = el('div', 'stickers'), open = stickersOpen();
  STICKERS.forEach((k, i) => {
    const locked = i >= open, b = el('button', 'stk' + (locked ? ' locked' : '')); b.type = 'button'; b.title = locked ? 'Win stars in Find It! to open' : k;
    b.appendChild(stickerCanvas(k, 64, !locked)); if (locked) b.insertAdjacentHTML('beforeend', icon('lock'));
    b.addEventListener('click', () => { if (locked) { SFX.oops(); hint('Win stars in Find It! to open this sticker.'); return; } SFX.squish(); if (CV.tool !== 'move') $$('.dtools .segb')[0].click(); const s = { k, x: 220 + Math.random() * (PW - 440), y: 360 + Math.random() * 380, s: 120, r: (Math.random() - 0.5) * 0.5 }; BOOK.cover.stickers.push(s); sel = s; rm.disabled = false; redraw(); });
    tray.appendChild(b);
  });
  M.panel.appendChild(tray);
  const rm = btn('Remove sticker', 'trash', 'wide', () => { if (!sel) return; BOOK.cover.stickers.splice(BOOK.cover.stickers.indexOf(sel), 1); sel = null; rm.disabled = true; redraw(); }); rm.disabled = true; M.panel.appendChild(rm);
  nextBtn('Next: Read the book', 'read');
  document.fonts.ready.then(redraw); redraw();
}
