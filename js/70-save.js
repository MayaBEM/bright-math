'use strict';
/* Step 5: save the finished craft as a PNG, add it to the class gallery, print. */
function enterSave() {
  if (SET.write) ensureCard();
  W.mode = 'build'; layoutBuild(true);
  panelHead('Save and print', 'Well done! What is your name?');
  const nm = el('label', 'namebox', `<span>Your name</span><input type="text" maxlength="24" autocomplete="off" placeholder="Name">`);
  const inp = $('input', nm); inp.value = W.name || store.get('lastName', ''); inp.addEventListener('input', () => { W.name = inp.value; store.set('lastName', inp.value); });
  W.name = inp.value; W.panel.appendChild(nm);
  W.panel.appendChild(btn('Save picture (PNG)', 'save', 'wide', savePNG));
  W.panel.appendChild(btn('Add to class gallery', 'gallery', 'wide green', addToGallery));
  W.panel.appendChild(btn('Print pages', 'print', 'wide', () => openPrint()));
  W.panel.appendChild(btn('Make another craft', 'home', 'wide ghost', () => goHome()));
  W.h = { down() { } };
}
/* Draw the finished craft (and its writing card) onto a canvas */
function wrapText(x, parts, maxW, fs) {
  // parts: [{t, w}] → lines of [{t, w}] words
  const words = []; parts.forEach(p => p.t.split(/(\s+)/).forEach(s => { if (s) words.push({ t: s, w: p.w }); }));
  const lines = [[]]; let lw = 0;
  words.forEach(wd => {
    x.font = `${wd.w ? 600 : 500} ${fs}px Lexend, sans-serif`; const ww = x.measureText(wd.t).width;
    if (lw + ww > maxW && /\S/.test(wd.t) && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    if (!lines[lines.length - 1].length && !/\S/.test(wd.t)) return;
    lines[lines.length - 1].push(Object.assign({ ww }, wd)); lw += ww;
  });
  return lines;
}
function drawCard(x, box, sent, o = {}) {
  x.save();
  x.shadowColor = 'rgba(40,25,10,.3)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = '#fffdf6'; x.fillRect(box.x, box.y, box.w, box.h); x.restore();
  x.fillStyle = '#e9dfcd'; x.fillRect(box.x, box.y + box.h, box.w, 3);
  x.strokeStyle = '#D62839'; x.lineWidth = 6; x.strokeRect(box.x + 14, box.y + 14, box.w - 28, box.h - 28);
  let fs = 30, lines; for (; fs > 16; fs -= 2) { lines = wrapText(x, sent, box.w - 70, fs); if (lines.length * fs * 1.45 < box.h - 60) break; }
  let y = box.y + (box.h - lines.length * fs * 1.45) / 2 + fs;
  lines.forEach(line => {
    const tw = line.reduce((s, w) => s + w.ww, 0); let cx = box.x + (box.w - tw) / 2;
    line.forEach(w => { x.font = `${w.w ? 600 : 500} ${fs}px Lexend, sans-serif`; x.fillStyle = w.w ? '#1f4fa3' : INK; x.fillText(w.t, cx, y); if (w.w) { x.fillRect(cx, y + 5, w.ww, 2); } cx += w.ww; });
    y += fs * 1.45;
  });
}
function renderFinal() {
  const list = W.ps.filter(p => p.glued).map(p => ({ a: p.a, pl: { x: p.x, y: p.y, rot: p.rot, flip: p.flip, z: p.z, scale: 1 }, p }));
  let b = placedBounds(W.C, list);
  const card = SET.write && W.cardBox ? W.cardBox : null;
  if (card) { const x1 = Math.max(b.x1, card.x + card.w), y1 = Math.max(b.y1, card.y + card.h); b = { x0: Math.min(b.x0, card.x), y0: Math.min(b.y0, card.y), x1, y1 }; b.w = b.x1 - b.x0; b.h = b.y1 - b.y0; }
  const pad = 70, foot = 90; const S = Math.min(1, 1500 / (b.w + pad * 2));
  const cw = Math.round((b.w + pad * 2) * S), ch = Math.round((b.h + pad * 2 + foot) * S);
  const c = canvas(cw, ch), x = c.getContext('2d');
  x.fillStyle = '#f4ecde'; x.fillRect(0, 0, cw, ch);
  const pi = new Image(); pi.src = TEX.paper; if (pi.complete) { x.globalAlpha = 0.6; x.fillStyle = x.createPattern(pi, 'repeat'); x.fillRect(0, 0, cw, ch); x.globalAlpha = 1; }
  x.save(); x.scale(S, S); x.translate(pad - b.x0, pad - b.y0);
  if (card) drawCard(x, card, cardSentence());
  list.sort((p, q) => p.pl.z - q.pl.z).forEach(({ a, pl, p }) => {
    drawPiece(x, a, p.colour, pl, { shadow: 12 });
    if (p.tag && p.solved) {
      x.save(); x.translate(pl.x, pl.y); x.rotate((pl.rot || 0) * Math.PI / 180); const fs = parseFloat(p.tag.style.fontSize);
      const tx = parseFloat(p.tag.style.left) - a.w / 2, ty = parseFloat(p.tag.style.top) - a.h / 2;
      x.font = `600 ${fs}px Poppins, sans-serif`; const tw = x.measureText(p.q.label).width + fs * 0.8;
      x.fillStyle = '#fffdf6'; x.fillRect(tx - tw / 2, ty - fs * 0.75, tw, fs * 1.5); x.strokeStyle = INK; x.lineWidth = 2.5; x.strokeRect(tx - tw / 2, ty - fs * 0.75, tw, fs * 1.5);
      x.fillStyle = INK; x.textAlign = 'center'; x.fillText(p.q.label, tx, ty + fs * 0.35); x.restore();
    }
  });
  x.restore();
  // footer: name and logo (straight on the paper, no box)
  const lg = new Image(); lg.src = LOGO;
  const lh = 64 * Math.max(0.7, S); if (lg.complete) x.drawImage(lg, cw - lh * 1.5 - 24, ch - lh - 18, lh * 1.5, lh);
  x.fillStyle = INK; x.font = `600 ${Math.round(34 * Math.max(0.7, S))}px Poppins, sans-serif`;
  x.fillText((W.name ? W.name + "'s " : 'My ') + W.cfg.title, 28, ch - 34);
  return c;
}
function download(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
function savePNG() {
  const c = renderFinal(); const fname = ((W.name || 'my') + ' ' + W.cfg.title).replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') + '.png';
  if (c.toBlob) c.toBlob(b => { const u = URL.createObjectURL(b); download(u, fname); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png');
  else download(c.toDataURL('image/png'), fname);
  SFX.sparkle(); hint('Picture saved!', 'good'); W.lastPNG = c;
}
function addToGallery() {
  const c = renderFinal(); const s = Math.min(1, 560 / Math.max(c.width, c.height)); const t = canvas(c.width * s, c.height * s); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  const item = { id: Date.now(), craft: W.key, name: (W.name || '').trim(), date: new Date().toISOString().slice(0, 10), img: t.toDataURL('image/jpeg', 0.82) };
  const g = store.get('gallery', []); g.push(item);
  while (g.length && !store.set('gallery', g)) g.shift();
  SFX.sparkle(); SFX.pat();
  const m = modal(`<h2>Added to the class gallery!</h2><div class="mrow"></div>`, 'small');
  $('.mrow', m).append(btn('Stay here', null, 'ghost', closeModal), btn('See the gallery', 'gallery', 'green', () => { closeModal(); showGallery(); }));
}

/* ---------- Class gallery: a Christmas display board ---------- */
function showGallery() {
  const scr = $('#gallery'); scr.innerHTML = '';
  const items = store.get('gallery', []);
  const top = el('div', 'topbar');
  top.innerHTML = `<img class="tlogo" src="${LOGO}" alt="Bright EngMath"><div class="ttl">Class Gallery</div><div class="tright"></div>`;
  $('.tright', top).append(soundBtn(), btn('', 'full', 'sq', toggleFull), btn('Back', 'back2', '', () => { if (W) show('work'); else showStart(); }));
  const board = el('div', 'board');
  board.innerHTML = `<div class="lights">${Array.from({ length: 18 }, (_, i) => `<i style="--c:${['#D62839', '#F7C934', '#2E9150', '#62C0E8'][i % 4]};animation-delay:${i * 0.17}s"></i>`).join('')}</div><div class="banner">Our Christmas Crafts</div><div class="gal-scroll"><div class="gal"></div></div>`;
  const gal = $('.gal', board);
  if (!items.length) gal.appendChild(el('div', 'gal-empty', '<p>No crafts yet.</p><p>Finish a craft and tap <b>Add to class gallery</b>.</p>'));
  items.slice().reverse().forEach((it, i) => {
    const f = el('figure', 'gitem'); f.style.setProperty('--r', ((i * 37) % 7 - 3) + 'deg');
    f.innerHTML = `<span class="pin"></span><img src="${it.img}" alt="${CRAFT_CFG[it.craft].title}"><figcaption>${it.name ? it.name.replace(/[<>&]/g, '') : CRAFT_CFG[it.craft].title}</figcaption>`;
    f.addEventListener('click', () => {
      SFX.tap(); const m = modal(`<img class="gbig" src="${it.img}" alt=""><div class="mrow"></div>`, 'gview');
      $('.mrow', m).append(btn('Download', 'save', '', () => download(it.img, (it.name || 'craft') + '-' + it.craft + '.jpg')), btn('Close', 'close', '', closeModal));
    });
    gal.appendChild(f);
  });
  scr.append(top, board); show('gallery');
}
