'use strict';
/* Print the paper book: A4 or US Letter (each laid out for its own paper), coloured or blank.
   Guide, cover, room pages with writing lines, The End, flap sheets, hidden pictures, -ing page + answer key. */
const PAPERS = { a4: { name: 'A4', w: 297, h: 210 }, letter: { name: 'US Letter', w: 279.4, h: 215.9 } };
const DPI = 150, K = DPI / 25.4;
const PR = { paper: 'a4', colour: 'colour', lines: null };
const FOOT = '© Bright EngMath, for single classroom use';

function openPrint(b) {
  PR.lines = PR.lines || SET.lines;
  const m = modal(`<h2>Print the paper book</h2><div class="popts"></div><p class="small pinfo">Print at 100% scale (no "fit to page"). Landscape.</p><div class="mrow"></div>`, 'printm');
  const box = $('.popts', m);
  const group = (title, key, opts) => { const g = el('div', 'pgroup', `<b>${title}</b><div class="seg3"></div>`); opts.forEach(([v, l]) => { const o = el('button', 'segb' + (PR[key] === v ? ' on' : ''), l); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); PR[key] = v; $$('.segb', g).forEach(x => x.classList.toggle('on', x === o)); }); $('.seg3', g).appendChild(o); }); box.appendChild(g); };
  group('Paper', 'paper', [['a4', 'A4'], ['letter', 'US Letter']]);
  group('Pictures', 'colour', [['colour', 'Colored (my colors)'], ['blank', 'Blank (black and white)']]);
  group('Writing lines', 'lines', [['primary', 'K–1 (primary lines)'], ['regular', 'Grades 2–3']]);
  const info = $('.pinfo', m);
  const go = async mode => { info.textContent = 'Making the pages...'; await sleep(30); const pages = await buildPrint(b); if (mode === 'pdf') { const blob = makePDF(pages, PAPERS[PR.paper]); const u = URL.createObjectURL(blob); download(u, `${fileBase(b)}-${PR.colour === 'colour' ? 'colored' : 'blank'}-${PAPERS[PR.paper].name.replace(/\s+/g, '')}.pdf`); setTimeout(() => URL.revokeObjectURL(u), 10000); info.textContent = `PDF ready: ${pages.length} pages.`; SFX.good(); } else { printPages(pages); info.textContent = `${pages.length} pages sent to print.`; } };
  $('.mrow', m).append(btn('Cancel', null, 'ghost', closeModal), btn('Download PDF', 'save', '', () => go('pdf')), btn('Print', 'print', 'green', () => go('print')));
}

/* ---------- page helpers (drawing in millimetres) ---------- */
function newSheet(P) { const c = canvas(P.w * K, P.h * K), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(K, K); x.lineJoin = 'round'; x.lineCap = 'round'; return { c, x }; }
function footer(x, P, label) {
  if (LOGO_IMG) { const h = 7, w = h * LOGO_IMG.width / LOGO_IMG.height; x.drawImage(LOGO_IMG, 10, P.h - 9.5, w, h); }
  x.fillStyle = '#333'; x.font = `500 3.1px ${FONT_B}`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(FOOT, 10 + 7 * (LOGO_IMG ? LOGO_IMG.width / LOGO_IMG.height : 0) + 3, P.h - 6);
  if (label) { x.textAlign = 'right'; x.fillText(label, P.w - 10, P.h - 6); }
}
function stapleMargin(x, P) {
  x.save(); x.strokeStyle = '#555'; x.lineWidth = 0.35; x.setLineDash([2, 1.6]); x.beginPath(); x.moveTo(11, 6); x.lineTo(11, P.h - 12); x.stroke(); x.setLineDash([]);
  x.lineWidth = 1.1; x.strokeStyle = '#333'; [0.25, 0.75].forEach(f => { const y = 6 + (P.h - 18) * f; x.beginPath(); x.moveTo(8, y - 5); x.lineTo(8, y + 5); x.stroke(); });
  x.translate(5, P.h / 2); x.rotate(-Math.PI / 2); x.fillStyle = '#555'; x.font = `500 2.8px ${FONT_B}`; x.textAlign = 'center'; x.fillText('staple here', 0, 0); x.restore();
}
function dashedPoly(x, pts, ox, oy, s, lw = 0.45) { x.save(); x.strokeStyle = '#111'; x.lineWidth = lw; x.setLineDash([2.4, 1.6]); x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(ox + px * s, oy + py * s) : x.moveTo(ox + px * s, oy + py * s)); x.closePath(); x.stroke(); x.restore(); }
function scissorsMark(x, px, py, size = 5) { x.save(); x.translate(px - size * 0.6, py - size * 0.9); x.scale(size / 24, size / 24); x.lineWidth = 2; x.strokeStyle = '#111'; x.fillStyle = '#fff'; const p = new Path2D('M8.5 8.5L20 18M8.5 15.5L20 6'); x.beginPath(); x.arc(6, 7, 3, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(6, 17, 3, 0, 7); x.fill(); x.stroke(); x.stroke(p); x.restore(); }
function label(x, t, px, py, size = 3, maxW = 0) { x.fillStyle = '#333'; x.font = `500 ${size}px ${FONT_B}`; while (maxW && size > 1.6 && x.measureText(t).width > maxW) { size -= 0.2; x.font = `500 ${size}px ${FONT_B}`; } x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(t, px, py); }
/* shelf packing of items {w,h} (mm) into pages */
function pack(items, P, top = 18) {
  const pages = []; let cur = null, xx = 0, yy = 0, rowH = 0; const L = 12, R = P.w - 12, B = P.h - 14, G = 7;
  items.forEach(it => {
    if (!cur || xx + it.w > R) { if (cur) { xx = L; yy += rowH + G; rowH = 0; } }
    if (!cur || yy + it.h + 4 > B) { cur = []; pages.push(cur); xx = L; yy = top; rowH = 0; }
    it.px = xx; it.py = yy + 4; cur.push(it); xx += it.w + G; rowH = Math.max(rowH, it.h + 4);
  });
  return pages;
}

/* ---------- building all pages ---------- */
async function buildPrint(b) {
  await document.fonts.ready; if (!LOGO_IMG) LOGO_IMG = await loadImg(LOGO);
  const P = PAPERS[PR.paper], col = PR.colour === 'colour', prim = PR.lines === 'primary', out = [], n = b.pages.length;
  const add = (s, lab) => { footer(s.x, P, lab); out.push(s.c); };
  // the room scale: the same on every page, so the flaps fit
  const nLines = Math.max(...b.pages.map(p => frameLines(b, p).length)), lineH = prim ? 16 : 10.5;
  const CL = 18, CR = 10, CT = 7, CB = 13, CW = P.w - CL - CR, CH = P.h - CT - CB;
  const roomHmax = CH - nLines * lineH - 4; let roomW = CW, roomH = roomW * H0 / W0; if (roomH > roomHmax) { roomH = roomHmax; roomW = roomH * W0 / H0; }
  const S = roomW / W0, rx = CL + (CW - roomW) / 2, ry = CT;
  let pg = 0; const lab = t => `${t}`;
  // 1. guide
  add(guidePage(b, P), 'How to make it');
  // 2. cover
  { const s = newSheet(P); stapleMargin(s.x, P); const cw = CW, ch = cw * PH / PW > CH ? CH : cw * PH / PW, w2 = ch * PW / PH; s.x.drawImage(renderCover(b, { colour: col, scale: 1.2 }), CL + (CW - w2) / 2, CT, w2, ch); add(s, 'Cover'); }
  // 3. room pages
  b.pages.forEach((p, i) => {
    const s = newSheet(P), x = s.x; stapleMargin(x, P);
    x.drawImage(renderBase(b, p.room, { colour: col, shade: false, scale: 1.15 }), rx, ry, roomW, roomH);
    x.lineWidth = 0.4; x.strokeStyle = '#111'; x.strokeRect(rx, ry, roomW, roomH);
    // where the hidden pictures and the glue strips go
    x.save(); x.setLineDash([1.6, 1.2]); x.lineWidth = 0.3; x.strokeStyle = '#8a8a8a';
    spotList(p.room).forEach(sp => {
      const [hx, hy, hw, hh] = sp.hide; x.strokeRect(rx + hx * S, ry + hy * S, hw * S, hh * S); label(x, 'picture', rx + hx * S + 1, ry + hy * S + 3, 2.4);
      sp.leaves.forEach(l => { const [tx, ty, tw, th] = l.tab; x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(rx + tx * S, ry + ty * S, tw * S, th * S); x.strokeRect(rx + tx * S, ry + ty * S, tw * S, th * S); });
    });
    x.restore();
    // writing lines with the sentence frames
    const frames = frameLines(b, p); let y = ry + roomH + 4;
    frames.forEach(l => { writingLine(x, l, p, CL + 2, y, CW - 4, lineH, prim); y += lineH; });
    x.fillStyle = '#333'; x.font = `600 3.4px ${FONT_B}`; x.textAlign = 'center'; x.fillText(String(i + 1), P.w / 2, P.h - 6);
    add(s, `Page ${i + 1}: ${ROOMS[p.room].title}`);
  });
  // 4. The End
  { const s = newSheet(P); stapleMargin(s.x, P); const ch = Math.min(CH, CW * PH / PW), w2 = ch * PW / PH; s.x.drawImage(renderEnd(b, { colour: col, scale: 1.2 }), CL + (CW - w2) / 2, CT, w2, ch); s.x.lineWidth = 0.4; s.x.strokeRect(CL + (CW - w2) / 2, CT, w2, ch); add(s, 'The End'); }
  // 5. flap sheets (same scale as the rooms)
  const flaps = [];
  b.pages.forEach((p, i) => spotList(p.room).forEach(sp => sp.leaves.forEach((l, li) => { const bx = cutBox(l); flaps.push({ w: bx[2] * S, h: bx[3] * S, draw: (x, ox, oy) => {
    x.drawImage(pieceCanvas(b, p.room, l, { colour: col, scale: S * K * 1.0 }), ox, oy, bx[2] * S, bx[3] * S);
    const cut = l.cut.map(([qx, qy]) => [qx - bx[0], qy - bx[1]]); dashedPoly(x, cut, ox, oy, S); scissorsMark(x, ox + cut[0][0] * S, oy + cut[0][1] * S);
    const [tx, ty, tw, th] = l.tab; x.save(); x.fillStyle = '#111'; x.font = `700 2.6px ${FONT_B}`; x.textAlign = 'center'; x.textBaseline = 'middle'; const cx = ox + (tx - bx[0] + tw / 2) * S, cy = oy + (ty - bx[1] + th / 2) * S; x.translate(cx, cy); if (tw < th) x.rotate(-Math.PI / 2); x.fillText('glue', 0, 0); x.restore();
    label(x, `P${i + 1} · ${(sp.leafNames || [])[li] || sp.word}`, ox, oy - 1.5, 2.8, bx[2] * S + 5);
  } }); })));
  pack(flaps, P).forEach((items, k, all) => { const s = newSheet(P); headline(s.x, P, 'Flaps', 'Cut on the dashed line. Fold on the dotted line. Put glue on the back of the striped strip and stick it next to the place on the page.'); items.forEach(it => it.draw(s.x, it.px, it.py)); add(s, `Flaps ${k + 1}/${all.length}`); });
  // 6. hidden pictures
  const pics = [];
  b.pages.forEach((p, i) => spotList(p.room).forEach(sp => {
    const keys = underPics(b, p, sp.id), boxes = keys.length === 2 ? [[0, 0, sp.hide[2] * 0.52, sp.hide[3] * 0.92], [0, 0, sp.hide[2] * 0.52, sp.hide[3]]] : [sp.hide];
    keys.forEach((k2, j) => {
      const a = picArt(k2), m = 6, pw = a.w + m * 2, ph = a.h + m * 2, f = fitBox(pw, ph, boxes[j], 0.03), w = f.w * S, h = f.h * S;
      pics.push({ w, h, draw: (x, ox, oy) => {
        x.drawImage(picCanvas(col ? b : null, k2, { colour: col, m, scale: Math.min(2, (w * K) / pw) }), ox, oy, w, h);
        const outline = a.outline || (a.outline = traceOutline(paperOf(a, m))); dashedPoly(x, outline, ox, oy, w / pw, 0.4); if (outline[0]) scissorsMark(x, ox + outline[0][0] * w / pw, oy + outline[0][1] * w / pw, 4.2);
        label(x, `P${i + 1} · ${phrase(sp)}`, ox, oy - 1.5, 2.6, w + 5);
      } });
    });
  }));
  pack(pics, P).forEach((items, k, all) => { const s = newSheet(P); headline(s.x, P, 'Hidden pictures', 'Cut out each picture. Glue it in the dashed box on its page, under the flap.'); items.forEach(it => it.draw(s.x, it.px, it.py)); add(s, `Hidden pictures ${k + 1}/${all.length}`); });
  // 7. -ing page + answer key (Book B)
  if (b.type === 'B') { add(ingPage(b, P, false, col), 'Make it -ing'); add(ingPage(b, P, true, col), 'Answer key'); }
  return out;
}
function headline(x, P, t, sub) { x.fillStyle = '#111'; x.font = `700 6px ${FONT_H}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(t, 12, 12); x.font = `500 3.2px ${FONT_B}`; x.fillStyle = '#333'; x.fillText(sub, 12 + x.measureText(t).width * 1.9 + 6, 11.4); }
/* a writing line: primary (K–1) or regular (Grades 2–3), with the frame words printed and blanks to write in */
function writingLine(x, line, p, X, Y, Wd, H, prim) {
  const base = prim ? Y + H * 0.72 : Y + H * 0.78, top = prim ? Y + H * 0.12 : null, mid = prim ? (top + base) / 2 : null;
  x.save();
  if (prim) { x.strokeStyle = '#9a9a9a'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(X, top); x.lineTo(X + Wd, top); x.stroke(); x.setLineDash([1.4, 1.2]); x.beginPath(); x.moveTo(X, mid); x.lineTo(X + Wd, mid); x.stroke(); x.setLineDash([]); }
  x.strokeStyle = '#333'; x.lineWidth = 0.45; x.beginPath(); x.moveTo(X, base); x.lineTo(X + Wd, base); x.stroke();
  if (!(line[0] && line[0].cat === 'free')) {
    const fs = prim ? (base - top) * 1.32 : H * 0.62; x.font = `400 ${fs}px ${FONT_B}`; x.fillStyle = '#6d6d6d'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    let cx = X + 2; const gap = fs * 0.2;
    line.forEach(t => {
      if (typeof t === 'string') { x.fillText(t, cx, base - 0.4); cx += x.measureText(t).width; }
      else { const ans = blankAnswer(t, p) || 'xxxxxxxx', w = Math.max(fs * 2.6, x.measureText(ans).width * 1.25); x.strokeStyle = '#6d6d6d'; x.lineWidth = 0.35; x.setLineDash([0.9, 0.9]); x.beginPath(); x.moveTo(cx + gap, base - 0.6); x.lineTo(cx + w - gap, base - 0.6); x.stroke(); x.setLineDash([]); cx += w; }
    });
  }
  x.restore();
}
/* step-by-step guide with pictures drawn in code */
function guidePage(b, P) {
  const s = newSheet(P), x = s.x; x.fillStyle = '#111'; x.font = `700 8px ${FONT_H}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillText(`How to make your lift-the-flap book: ${b.title || defaultTitle(b)}`, P.w / 2, 18);
  const steps = [['1. Color', 'Color the pages, the flaps and the pictures.'], ['2. Cut', 'Cut out the flaps and the pictures on the dashed lines.'], ['3. Glue the picture', 'Glue each hidden picture in its dashed box.'], ['4. Glue the flap', 'Fold on the dotted line. Glue the striped strip next to the place. Lift it!'], ['5. Staple', 'Put the pages in order: cover, pages, The End. Staple on the left.']];
  const bw = (P.w - 24 - 4 * 6) / 5, by = 30, bh = P.h - by - 20;
  steps.forEach(([t, d], i) => {
    const bx = 12 + i * (bw + 6); x.lineWidth = 0.6; x.strokeStyle = '#111'; x.strokeRect(bx, by, bw, bh);
    x.fillStyle = '#111'; x.font = `700 5px ${FONT_H}`; x.textAlign = 'left'; x.fillText(t, bx + 3, by + 9);
    x.save(); x.translate(bx + bw / 2, by + 48); guidePic(x, i, bw); x.restore();
    x.font = `400 3.6px ${FONT_B}`; wrapText(x, d, bx + 3, by + 92, bw - 6, 5);
  });
  return s;
}
function wrapText(x, t, X, Y, Wd, lh) { const w = t.split(' '); let line = ''; w.forEach(word => { const tt = line ? line + ' ' + word : word; if (x.measureText(tt).width > Wd && line) { x.fillText(line, X, Y); Y += lh; line = word; } else line = tt; }); if (line) x.fillText(line, X, Y); }
function guidePic(x, i, bw) {
  x.lineWidth = 0.7; x.strokeStyle = '#111'; x.fillStyle = '#fff'; const R = (a, b, c, d) => { x.fillRect(a, b, c, d); x.strokeRect(a, b, c, d); };
  if (i === 0) { R(-16, -28, 32, 50); x.beginPath(); x.moveTo(0, -28); x.lineTo(0, 22); x.stroke(); x.fillStyle = 'rgba(228,87,46,.55)'; for (let k = 0; k < 6; k++) x.fillRect(-14, -24 + k * 6, 13, 3); x.save(); x.translate(10, 4); x.rotate(-0.7); x.fillStyle = '#E4572E'; x.fillRect(-3, -22, 6, 26); x.strokeRect(-3, -22, 6, 26); x.restore(); }
  if (i === 1) { x.setLineDash([1.6, 1.2]); x.strokeRect(-18, -24, 36, 44); x.setLineDash([]); scissorsMark(x, -14, -22, 14); }
  if (i === 2) { R(-20, -20, 40, 40); x.setLineDash([1.2, 1]); x.strokeRect(-10, -10, 20, 24); x.setLineDash([]); x.beginPath(); x.arc(0, -26, 7, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -18); x.lineTo(0, -4); x.moveTo(-3, -7); x.lineTo(0, -3); x.lineTo(3, -7); x.stroke(); }
  if (i === 3) { R(-20, -24, 40, 46); x.save(); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(-20, -24, 7, 46); x.restore(); x.setLineDash([0.8, 0.8]); x.beginPath(); x.moveTo(-13, -24); x.lineTo(-13, 22); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(-13, -10); x.quadraticCurveTo(10, -30, 22, -4); x.stroke(); x.beginPath(); x.moveTo(18, -8); x.lineTo(22, -4); x.lineTo(24, -10); x.stroke(); }
  if (i === 4) { for (let k = 2; k >= 0; k--) R(-18 + k * 3, -22 + k * 3, 36, 40); x.lineWidth = 1.4; [-12, 10].forEach(y => { x.beginPath(); x.moveTo(-15, y - 4); x.lineTo(-15, y + 4); x.stroke(); }); }
}
/* cut-and-paste -ing page (and its answer key) */
function ingPage(b, P, key, col) {
  const s = newSheet(P), x = s.x;
  const bookVerbs = [...new Set(b.pages.flatMap(p => spotList(p.room).map(t => ACTS[p.under[t.id].v].base)))];
  // 4 words for each rule: the book's own verbs first, then extra examples
  const extras = { add: ['jump', 'sleep', 'read', 'eat'], drop: ['dance', 'write', 'take', 'make', 'ride'], double: ['run', 'swim', 'sit', 'hop', 'clap'] };
  const verbs = ['add', 'drop', 'double'].flatMap(r => [...new Set(bookVerbs.filter(v => VERBS[v] && VERBS[v][1] === r).concat(extras[r]))].slice(0, 4));
  const rules = ['add', 'drop', 'double'], cols = { add: '#4E9F4A', drop: '#F58A1F', double: '#3C74C9' };
  x.fillStyle = '#111'; x.font = `700 7px ${FONT_H}`; x.textAlign = 'left'; x.fillText(key ? 'Make it -ing: Answer key' : 'Make it -ing: Cut and paste', 12, 15);
  x.font = `400 3.6px ${FONT_B}`; x.fillText(key ? 'Each verb with its -ing word, under its rule.' : 'Cut out the words at the bottom. Glue each word under the right rule. Then write the -ing word.', 12, 22);
  const tw = (P.w - 24 - 12) / 3, ty = 28, rows = Math.max(...rules.map(r => verbs.filter(v => VERBS[v][1] === r).length)), rh = 10.5;
  rules.forEach((r, i) => {
    const tx = 12 + i * (tw + 6); x.fillStyle = col ? cols[r] : '#fff'; x.fillRect(tx, ty, tw, 13); x.lineWidth = 0.5; x.strokeStyle = '#111'; x.strokeRect(tx, ty, tw, 13);
    x.fillStyle = col ? '#fff' : '#111'; x.font = `700 4px ${FONT_H}`; x.fillText(ING_RULES[r].name, tx + 3, ty + 6); x.font = `500 3.4px ${FONT_B}`; x.fillText(`${ING_RULES[r].ex[0]} → ${ING_RULES[r].ex[1]}`, tx + 3, ty + 11);
    const list = verbs.filter(v => VERBS[v][1] === r);
    for (let k = 0; k < rows; k++) {
      const yy = ty + 16 + k * rh; x.strokeStyle = '#999'; x.lineWidth = 0.3; x.setLineDash([1.2, 1]); x.strokeRect(tx, yy, tw * 0.42, rh - 2.5); x.setLineDash([]);
      x.strokeStyle = '#333'; x.beginPath(); x.moveTo(tx + tw * 0.48, yy + rh - 3); x.lineTo(tx + tw, yy + rh - 3); x.stroke();
      if (key && list[k]) { x.fillStyle = '#111'; x.font = `500 4.4px ${FONT_B}`; x.fillText(list[k], tx + 2, yy + rh - 4.5); x.fillStyle = col ? cols[r] : '#111'; x.font = `700 4.4px ${FONT_B}`; x.fillText(VERBS[list[k]][0], tx + tw * 0.5, yy + rh - 4.5); }
    }
  });
  if (!key) {
    const cy = ty + 16 + rows * rh + 8, cw = 34, ch = 11; x.fillStyle = '#111'; x.font = `600 3.4px ${FONT_B}`; x.fillText('Cut out the words:', 12, cy - 2);
    shuffle(verbs).forEach((v, i) => { const cx = 12 + (i % 7) * (cw + 4), yy = cy + 2 + Math.floor(i / 7) * (ch + 4); x.save(); x.setLineDash([1.6, 1.2]); x.lineWidth = 0.4; x.strokeStyle = '#111'; x.strokeRect(cx, yy, cw, ch); x.restore(); x.font = `500 5px ${FONT_B}`; x.textAlign = 'center'; x.fillStyle = '#111'; x.fillText(v, cx + cw / 2, yy + ch / 2 + 1.8); x.textAlign = 'left'; });
    scissorsMark(x, 10, cy + 4, 5);
  }
  return s;
}

function printPages(pages) {
  const P = PAPERS[PR.paper], box = $('#print'); box.innerHTML = '';
  let st = $('#pagesize'); if (!st) { st = el('style'); st.id = 'pagesize'; document.head.appendChild(st); }
  st.textContent = `@page{size:${P.w}mm ${P.h}mm;margin:0} #print img{width:${P.w}mm;height:${P.h}mm}`;
  pages.forEach(c => { const i = el('img'); i.src = c.toDataURL('image/jpeg', 0.92); box.appendChild(i); });
  setTimeout(() => window.print(), 300);
}
/* a small PDF writer: one JPEG image per page */
function makePDF(pages, paper) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const pw = paper.w / 25.4 * 72, ph = paper.h / 25.4 * 72, n = pages.length;
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = (id, body) => { offs[id] = len; add(`${id} 0 obj\n`); body(); add('\nendobj\n'); };
  obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => add(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
  pages.forEach((c, i) => {
    const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2, bin = atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]), jpg = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) jpg[k] = bin.charCodeAt(k);
    const content = `q ${pw.toFixed(2)} 0 0 ${ph.toFixed(2)} 0 0 cm /Im${i} Do Q`;
    obj(pid, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`));
    obj(cid, () => { add(`<< /Length ${content.length} >>\nstream\n`); add(content); add('\nendstream'); });
    obj(iid, () => { add(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add('\nendstream'); });
  });
  const total = 3 + n * 3, xref = len;
  add(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) add(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
  add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
