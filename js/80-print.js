'use strict';
/* Printable pages: pieces at real size with dashed cut lines and scissors, step guide, writing card. Print or Download PDF. */
const PAPER = { a4: { w: 210, h: 297, name: 'A4' }, letter: { w: 215.9, h: 279.4, name: 'US Letter' } };
const DPI = 200, PXMM = DPI / 25.4, CRAFT_MM = 220, GAP_MM = 8, MARGIN = 10, HEAD = 17, FOOT = 11, TOPGAP = 5;
let PR = { colour: 'blank', paper: 'a4', guide: true, card: true, lines: null, craft: null };

function openPrint(craftKey) {
  const k = craftKey || (W && W.key) || PR.craft || SET.crafts[0];
  PR.craft = k; PR.lines = PR.lines || SET.lines; if (!W || W.key !== k) PR.colour = 'blank'; else if (PR.colour === 'blank' && W.ps.some(p => p.cut || p.glued)) PR.colour = 'colour';
  const crafts = SET.crafts.map(c => `<option value="${c}" ${c === k ? 'selected' : ''}>${CRAFT_CFG[c].title}</option>`).join('');
  const canColour = W && W.key === k;
  const m = modal(`<h2>Print pages</h2>
    <div class="pform">
      ${W ? `<input type="hidden" name="craft" value="${k}">` : `<label class="prow"><span>Craft</span><select name="craft">${crafts}</select></label>`}
      <div class="prow"><span>Pieces</span><div class="seg2"><button type="button" data-f="colour" data-v="colour" ${canColour ? '' : 'disabled'}>My colored pieces</button><button type="button" data-f="colour" data-v="blank">Blank to color by hand</button></div></div>
      <div class="prow"><span>Paper</span><div class="seg2"><button type="button" data-f="paper" data-v="a4">A4</button><button type="button" data-f="paper" data-v="letter">US Letter</button></div></div>
      <div class="prow"><span>Add</span><div class="seg2 multi"><button type="button" data-f="guide" data-v="1">Step guide page</button><button type="button" data-f="card" data-v="1">Writing card</button></div></div>
      <div class="prow"><span>Lines</span><div class="seg2"><button type="button" data-f="lines" data-v="primary">Primary lines (K–1)</button><button type="button" data-f="lines" data-v="regular">Regular lines (Grades 2–3)</button></div></div>
      <p class="pinfo"></p>
    </div><div class="mrow"></div>`, 'print');
  const sync = () => {
    $$('.seg2 button', m).forEach(b => { const f = b.dataset.f; b.classList.toggle('on', f === 'guide' || f === 'card' ? !!PR[f] : PR[f] === b.dataset.v); });
    $('.pinfo', m).textContent = 'Working out the pages...';
    planPages(PR).then(pl => { $('.pinfo', m).textContent = `${pl.pages} page${pl.pages > 1 ? 's' : ''} on ${PAPER[PR.paper].name}. The finished craft is about ${Math.round(pl.heightMM / 10)} cm tall.`; });
  };
  $$('.seg2 button', m).forEach(b => b.addEventListener('click', () => { SFX.tap(); const f = b.dataset.f; if (f === 'guide' || f === 'card') PR[f] = !PR[f]; else PR[f] = b.dataset.v; sync(); }));
  const sel = $('select', m); if (sel) sel.addEventListener('change', () => { PR.craft = sel.value; sync(); });
  $('.mrow', m).append(btn('Cancel', null, 'ghost', closeModal), btn('Download PDF', 'save', '', () => runPrint('pdf')), btn('Print', 'print', 'green', () => runPrint('print')));
  sync();
}
/* ---------- MaxRects packing (pieces may turn 90 degrees to save paper) ---------- */
function packPages(items, PW, PH, sorter) {
  const pages = [];
  const newPage = () => { const p = { free: [{ x: 0, y: 0, w: PW, h: PH }], used: [] }; pages.push(p); return p; };
  const place = (pg, it) => {
    let best = null;
    pg.free.forEach(f => [[it.w, it.h, false], [it.h, it.w, true]].forEach(([w, h, rot]) => {
      if (w <= f.w + 0.01 && h <= f.h + 0.01) { const s = Math.min(f.w - w, f.h - h); if (!best || s < best.s || (s === best.s && f.y < best.y)) best = { x: f.x, y: f.y, w, h, rot, s }; }
    }));
    if (!best) return false;
    const r = { x: best.x, y: best.y, w: best.w, h: best.h };
    const nf = [];
    pg.free.forEach(f => {
      if (r.x >= f.x + f.w || r.x + r.w <= f.x || r.y >= f.y + f.h || r.y + r.h <= f.y) { nf.push(f); return; }
      if (r.x > f.x) nf.push({ x: f.x, y: f.y, w: r.x - f.x, h: f.h });
      if (r.x + r.w < f.x + f.w) nf.push({ x: r.x + r.w, y: f.y, w: f.x + f.w - r.x - r.w, h: f.h });
      if (r.y > f.y) nf.push({ x: f.x, y: f.y, w: f.w, h: r.y - f.y });
      if (r.y + r.h < f.y + f.h) nf.push({ x: f.x, y: r.y + r.h, w: f.w, h: f.y + f.h - r.y - r.h });
    });
    pg.free = nf.filter((a, i) => !nf.some((b, j) => j !== i && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h && (j < i || a.w !== b.w || a.h !== b.h || a.x !== b.x || a.y !== b.y)));
    pg.used.push({ it, x: best.x, y: best.y, w: best.w, h: best.h, rot: best.rot }); return true;
  };
  items.slice().sort(sorter || ((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h)).forEach(it => {
    if (!pages.some(pg => place(pg, it))) { const pg = newPage(); if (!place(pg, it)) throw new Error('piece too big'); }
  });
  return pages;
}
async function planPages(o) {
  const C = await loadCraft(o.craft); const paper = PAPER[o.paper];
  const tb = placedBounds(C, C.pieces.map(a => ({ a, pl: targetOf(a) })));
  const AW = paper.w - MARGIN * 2, AH = paper.h - MARGIN * 2 - HEAD - FOOT - TOPGAP;
  let s = CRAFT_MM / tb.h; // mm per unit
  const maxDim = Math.max(...C.pieces.map(a => Math.max(a.w, a.h))), minDim = Math.max(...C.pieces.map(a => Math.min(a.w, a.h)));
  s = Math.min(s, (AH - GAP_MM) / maxDim, (AW - GAP_MM) / minDim);
  const items = C.pieces.map(a => ({ a, w: a.w * s + GAP_MM, h: a.h * s + GAP_MM }));
  if (o.card) items.push({ card: true, w: 140 + GAP_MM, h: (o.lines === 'primary' ? 100 : 92) + GAP_MM });
  const sorters = [null, (a, b) => b.w * b.h - a.w * a.h, (a, b) => b.h - a.h, (a, b) => b.w - a.w, (a, b) => (b.w + b.h) - (a.w + a.h)];
  let pages = null;
  sorters.forEach(srt => { const pg = packPages(items, AW + GAP_MM, AH + GAP_MM, srt); if (!pages || pg.length < pages.length) pages = pg; });
  return { C, s, pages, paper, AW, AH, pages_: pages, pages: pages.length + (o.guide ? 1 : 0), heightMM: tb.h * s };
}
function pageCanvas(paper) { const c = canvas(paper.w * PXMM, paper.h * PXMM), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return { c, x }; }
function pageFrame(x, paper, title, sub, n, total) {
  const lg = new Image(); lg.src = LOGO; const lh = 12 * PXMM;
  if (lg.complete) x.drawImage(lg, MARGIN * PXMM, MARGIN * PXMM - 1 * PXMM, lh * 1.5, lh);
  x.fillStyle = INK; x.textBaseline = 'alphabetic';
  x.font = `600 ${6.2 * PXMM}px Poppins, sans-serif`; x.fillText(title, MARGIN * PXMM + lh * 1.5 + 4 * PXMM, (MARGIN + 6.5) * PXMM);
  x.font = `400 ${3.6 * PXMM}px Lexend, sans-serif`; x.fillText(sub, MARGIN * PXMM + lh * 1.5 + 4 * PXMM, (MARGIN + 12) * PXMM);
  x.fillRect(MARGIN * PXMM, (MARGIN + HEAD - 2) * PXMM, (paper.w - MARGIN * 2) * PXMM, 0.5 * PXMM);
  x.font = `400 ${3.3 * PXMM}px Lexend, sans-serif`; x.textAlign = 'center';
  x.fillText('© Bright EngMath, for single classroom use', paper.w / 2 * PXMM, (paper.h - MARGIN + 1) * PXMM);
  x.textAlign = 'right'; x.fillText(`Page ${n} of ${total}`, (paper.w - MARGIN) * PXMM, (paper.h - MARGIN + 1) * PXMM); x.textAlign = 'left';
}
/* scissors symbol, about 6 mm, drawn at (cx, cy) in page pixels */
function drawScissors(x, cx, cy, ang) {
  x.save(); x.translate(cx, cy); x.rotate(ang); const k = 6 * PXMM / 60; x.scale(k, k); x.translate(-30, -30);
  x.strokeStyle = '#222'; x.lineWidth = 4.5; x.lineCap = 'round'; x.fillStyle = '#fff';
  x.beginPath(); x.arc(10, 44, 8, 0, 6.3); x.fill(); x.stroke(); x.beginPath(); x.arc(10, 16, 8, 0, 6.3); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(17, 40); x.lineTo(58, 18); x.moveTo(17, 20); x.lineTo(58, 42); x.stroke(); x.restore();
}
function topPoint(a) { let t = a.path[0]; a.path.forEach(q => { if (q[1] < t[1]) t = q; }); return t; }
function drawLines(x, x0, y0, w, n, kind) {
  for (let i = 0; i < n; i++) {
    if (kind === 'primary') {
      const top = y0 + i * 22 * PXMM, mid = top + 7 * PXMM, base = top + 14 * PXMM;
      x.strokeStyle = '#2861B8'; x.lineWidth = 0.5 * PXMM; x.setLineDash([]); x.beginPath(); x.moveTo(x0, top); x.lineTo(x0 + w, top); x.stroke();
      x.strokeStyle = '#2861B8'; x.lineWidth = 0.35 * PXMM; x.setLineDash([2 * PXMM, 1.6 * PXMM]); x.beginPath(); x.moveTo(x0, mid); x.lineTo(x0 + w, mid); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#D62839'; x.lineWidth = 0.6 * PXMM; x.beginPath(); x.moveTo(x0, base); x.lineTo(x0 + w, base); x.stroke();
    } else {
      const yy = y0 + (i + 1) * 10 * PXMM; x.strokeStyle = '#2861B8'; x.lineWidth = 0.4 * PXMM; x.beginPath(); x.moveTo(x0, yy); x.lineTo(x0 + w, yy); x.stroke();
    }
  }
}
function drawPrintCard(x, r, cfg, lines) {
  const X = r.x * PXMM, Y = r.y * PXMM, Wd = r.w * PXMM, Ht = r.h * PXMM;
  x.save(); x.setLineDash([3 * PXMM, 2 * PXMM]); x.strokeStyle = '#333'; x.lineWidth = 0.45 * PXMM; x.strokeRect(X, Y, Wd, Ht); x.setLineDash([]);
  drawScissors(x, X + 8 * PXMM, Y - 3.5 * PXMM, 0);
  x.strokeStyle = '#D62839'; x.lineWidth = 0.8 * PXMM; x.strokeRect(X + 3 * PXMM, Y + 3 * PXMM, Wd - 6 * PXMM, Ht - 6 * PXMM);
  const text = cfg.frame.map(s => s === B ? '________' : s).join('');
  x.fillStyle = INK; let fs = 4.4 * PXMM; x.font = `500 ${fs}px Lexend, sans-serif`;
  const words = text.split(' '); const out = [[]]; const maxW = Wd - 14 * PXMM;
  words.forEach(wd => { const line = out[out.length - 1]; if (x.measureText([...line, wd].join(' ')).width > maxW && line.length) out.push([wd]); else line.push(wd); });
  out.forEach((l, i) => x.fillText(l.join(' '), X + 7 * PXMM, Y + 11 * PXMM + i * fs * 1.35));
  const ly = Y + 11 * PXMM + out.length * fs * 1.35 + 3 * PXMM;
  const n = lines === 'primary' ? Math.max(1, Math.floor((Y + Ht - 6 * PXMM - ly) / (22 * PXMM))) : Math.max(2, Math.floor((Y + Ht - 6 * PXMM - ly) / (10 * PXMM)));
  drawLines(x, X + 7 * PXMM, ly, Wd - 14 * PXMM, n, lines);
  x.restore();
}
async function buildPages(o) {
  const pl = await planPages(o); const { C, s, paper } = pl; const cfg = CRAFT_CFG[o.craft];
  const total = pl.pages; const out = [];
  const colourOf = a => (o.colour === 'colour' && W && W.key === o.craft ? W.byId[a.id].colour : null);
  pl.pages_.forEach((pg, i) => {
    const { c, x } = pageCanvas(paper);
    pageFrame(x, paper, `${cfg.title} Paper Craft`, o.colour === 'colour' ? 'Cut on the dashed lines. Then glue.' : 'Color the pieces. Cut on the dashed lines. Then glue.', i + 1, total);
    const ox = MARGIN, oy = MARGIN + HEAD + TOPGAP;
    pg.used.forEach(u => {
      const cx = (ox + u.x + u.w / 2) * PXMM, cy = (oy + u.y + u.h / 2) * PXMM;
      if (u.it.card) { drawPrintCard(x, { x: ox + u.x + GAP_MM / 2, y: oy + u.y + GAP_MM / 2, w: u.w - GAP_MM, h: u.h - GAP_MM }, cfg, o.lines); return; }
      const a = u.it.a; const k = s * PXMM;
      x.save(); x.translate(cx, cy); if (u.rot) x.rotate(Math.PI / 2); x.scale(k, k);
      drawPiece(x, a, colourOf(a), { x: 0, y: 0 }, { cut: { dash: [3 / s, 2 / s], width: 0.45 / s }, paper: '#ffffff' });
      const t = topPoint(a); x.restore();
      // scissors next to the start of the cut line
      const lx = (t[0] - a.w / 2) * k, ly = (t[1] - a.h / 2) * k - 3.6 * PXMM; const rx = u.rot ? -ly : lx, ry = u.rot ? lx : ly;
      drawScissors(x, cx + rx, cy + ry, u.rot ? Math.PI / 2 : 0);
    });
    out.push(c);
  });
  if (o.guide) out.push(await guidePage(o, pl, total));
  return out;
}
async function guidePage(o, pl, total) {
  const { C, paper } = pl; const cfg = CRAFT_CFG[o.craft]; const { c, x } = pageCanvas(paper);
  pageFrame(x, paper, `How to make your ${cfg.title}`, '1. Color.  2. Cut on the dashed lines.  3. Glue the pieces in order.', total, total);
  const colourOf = a => (o.colour === 'colour' && W && W.key === o.craft ? W.byId[a.id].colour : null);
  const steps = cfg.steps.map(s => s).concat([[null, 'Finished!']]);
  const cols = 3, rows = Math.ceil(steps.length / cols);
  const AW = paper.w - MARGIN * 2, AH = paper.h - MARGIN * 2 - HEAD - FOOT;
  const cw = AW / cols, ch = AH / rows;
  steps.forEach((s, i) => {
    const X = MARGIN + (i % cols) * cw, Y = MARGIN + HEAD + Math.floor(i / cols) * ch;
    x.strokeStyle = '#bbb'; x.lineWidth = 0.3 * PXMM; x.strokeRect((X + 1.5) * PXMM, (Y + 1.5) * PXMM, (cw - 3) * PXMM, (ch - 3) * PXMM);
    const done = new Set([cfg.base]); cfg.steps.slice(0, i).forEach(t => t[0].forEach(id => done.add(id)));
    const list = C.pieces.filter(a => !s[0] || done.has(a.id) || s[0].includes(a.id)).map(a => ({ a, pl: targetOf(a), fade: !s[0] || s[0].includes(a.id) ? 0 : 0.6 }));
    const picH = ch - 22; const img = renderCraft(o.craft, { w: (cw - 6) * PXMM, h: picH * PXMM }, a => (s[0] ? colourOf(a) : (colourOf(a) || exampleCanvas(o.craft, a))), { list, pad: 6, shadow: 0 });
    x.drawImage(img, (X + 3) * PXMM, (Y + 3) * PXMM);
    x.fillStyle = '#D62839'; x.font = `600 ${5 * PXMM}px Poppins, sans-serif`; x.fillText(s[0] ? String(i + 1) : '', (X + 4) * PXMM, (Y + 8) * PXMM);
    x.fillStyle = INK; x.font = `500 ${3.7 * PXMM}px Lexend, sans-serif`; x.textAlign = 'center';
    const words = s[1].split(' '), lines = [[]]; words.forEach(w => { const l = lines[lines.length - 1]; if (x.measureText([...l, w].join(' ')).width > (cw - 8) * PXMM && l.length) lines.push([w]); else l.push(w); });
    lines.forEach((l, k) => x.fillText(l.join(' '), (X + cw / 2) * PXMM, (Y + ch - 13 + k * 5) * PXMM)); x.textAlign = 'left';
  });
  return c;
}
async function runPrint(mode) {
  const m = $('#modal'); const info = m && $('.pinfo', m); if (info) info.textContent = 'Making the pages...';
  await document.fonts.ready; await sleep(30);
  const pages = await buildPages(PR); const paper = PAPER[PR.paper];
  const fname = `${CRAFT_CFG[PR.craft].title.replace(/\s+/g, '-')}-${PR.colour === 'colour' ? 'colored' : 'blank'}-${paper.name.replace(/\s+/g, '')}.pdf`;
  if (mode === 'pdf') { const blob = makePDF(pages, paper); const u = URL.createObjectURL(blob); download(u, fname); setTimeout(() => URL.revokeObjectURL(u), 8000); if (info) info.textContent = 'PDF ready.'; SFX.rustle(); return pages; }
  let area = $('#printArea'); if (area) area.remove(); area = el('div'); area.id = 'printArea';
  pages.forEach(p => { const im = el('img'); im.src = p.toDataURL('image/png'); im.style.width = paper.w + 'mm'; im.style.height = paper.h + 'mm'; area.appendChild(im); });
  document.body.appendChild(area);
  let st = $('#pageStyle'); if (!st) { st = el('style'); st.id = 'pageStyle'; document.head.appendChild(st); }
  st.textContent = `@page{size:${paper.w}mm ${paper.h}mm;margin:0}`;
  closeModal(); SFX.rustle();
  await Promise.all($$('img', area).map(i => i.decode ? i.decode().catch(() => { }) : 0));
  if (!window.__noPrintDialog) window.print();
  return pages;
}
/* A small PDF writer: one JPEG image per page */
function makePDF(pages, paper) {
  const enc = new TextEncoder(); const parts = []; const offs = []; let len = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const pw = paper.w / 25.4 * 72, ph = paper.h / 25.4 * 72; const n = pages.length;
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = (id, body) => { offs[id] = len; add(`${id} 0 obj\n`); body(); add('\nendobj\n'); };
  obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => add(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
  pages.forEach((c, i) => {
    const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2;
    const b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1]; const bin = atob(b64); const jpg = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) jpg[k] = bin.charCodeAt(k);
    const content = `q ${pw.toFixed(2)} 0 0 ${ph.toFixed(2)} 0 0 cm /Im${i} Do Q`;
    obj(pid, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`));
    obj(cid, () => { add(`<< /Length ${content.length} >>\nstream\n`); add(content); add('\nendstream'); });
    obj(iid, () => { add(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add('\nendstream'); });
  });
  const total = 3 + n * 3; const xref = len;
  add(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) add(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
