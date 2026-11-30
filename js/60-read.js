'use strict';
/* Read the book: turn pages with a page curl, lift the flaps, guess (Book B), Read to a friend, save PNG, bookshelf. */
const RD = { book: null, idx: 0, busy: false, stars: 0, host: null };
const TEXT_H = PH - H0;

function renderEnd(b, { colour = true, scale = 1 } = {}) {
  const c = canvas(PW * scale, PH * scale), x = c.getContext('2d'); x.scale(scale, scale);
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, PW, PH); x.fillStyle = paperFill(x); x.fillRect(0, 0, PW, PH);
  if (b.type === 'A') {
    const bed = picCanvas(colour ? b : null, 'pet_bed', { colour, m: 8 }), f = fitBox(bed.width, bed.height, [380, 420, 650, 400], 0);
    x.drawImage(bed, f.x, f.y, f.w, f.h);
    const fr = picCanvas(colour ? b : null, FRIENDS[b.friend].happy, { colour, m: 8 }), g = fitBox(fr.width, fr.height, [470, 170, 470, 470], 0); x.drawImage(fr, g.x, g.y, g.w, g.h);
  } else {
    const ks = coverPics(b).concat(b.pages.flatMap(p => spotList(p.room).map(s => ACTS[p.under[s.id].v].img))).filter((k, i, a) => a.indexOf(k) === i).slice(0, 5);
    ks.forEach((k, i) => { const pc = picCanvas(colour ? b : null, k, { colour, m: 8 }), f = fitBox(pc.width, pc.height, [90 + i * 250, 300, 240, 400], 0.02); x.drawImage(pc, f.x, f.y, f.w, f.h); });
  }
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 120px ${FONT_H}`; x.fillText('The End', PW / 2, 120);
  if (b.type === 'A') { x.font = `500 52px ${FONT_B}`; x.fillText(`${b.name} is home. Good night, ${b.name}!`, PW / 2, PH - 110); }
  else { x.font = `500 52px ${FONT_B}`; x.fillText('What are they doing? Tell a friend!', PW / 2, PH - 110); }
  return c;
}
function pageCount(b) { return b.pages.length + 2; }

function buildPage(b, idx) {
  const n = el('div', 'bpage'); n.style.setProperty('--tw', 1);
  if (idx === 0 || idx === pageCount(b) - 1) {
    const c = idx === 0 ? renderCover(b) : renderEnd(b); c.className = 'full'; n.appendChild(c); n.classList.add(idx === 0 ? 'cover' : 'end');
    if (idx === 0) n.appendChild(el('div', 'pnum', ''));
    return { el: n };
  }
  const p = b.pages[idx - 1], top = el('div', 'bp-room'), txt = el('div', 'bp-text');
  const view = PageView(b, p); top.appendChild(view.el); n.append(top, txt);
  pageText(b, p).forEach(t => txt.appendChild(el('p', '', esc(t))));
  n.appendChild(el('div', 'pnum', String(idx)));
  if (b.type === 'B' && b.level === 3) spotList(p.room).forEach(s => { if (p.under[s.id].pl) { const tag = el('div', 'twotag', '2'); place(tag, [s.box[0] + s.box[2] - 70, s.box[1] + 10, 56, 56]); view.el.appendChild(tag); } });
  view.onTap = (sid, o) => tapFlap(b, p, view, sid, o);
  view.canPull = sid => !(b.type === 'B' && !(p.guessed || {})[sid]);
  return { el: n, view, p };
}
function bubble(view, s, text, kind = '') {
  $$('.bubble', view.el).forEach(x => x.remove());
  const d = el('div', 'bubble ' + kind, esc(text)); const cx = s.box[0] + s.box[2] / 2, cy = Math.max(40, s.box[1] - 10);
  d.style.left = pc(clamp(cx, 220, W0 - 220), W0); d.style.top = pc(cy, H0); if (cy < 130) d.classList.add('below');
  view.el.appendChild(d);
  // keep the bubble inside the page
  const pb = view.el.getBoundingClientRect(), bb = d.getBoundingClientRect(); let dx = 0;
  if (bb.left < pb.left + 6) dx = pb.left + 6 - bb.left; else if (bb.right > pb.right - 6) dx = pb.right - 6 - bb.right;
  if (dx) d.style.left = `calc(${d.style.left} + ${dx}px)`;
  return d;
}
function tapFlap(b, p, view, sid, o = {}) {
  const s = ROOMS[p.room].spots[sid], u = p.under[sid];
  if (view.open.has(sid)) { view.setOpen(sid, false); $$('.bubble', view.el).forEach(x => x.remove()); return; }
  if (b.type === 'B') {
    const g = (p.guessed || {})[sid];
    if (!g) { view.leafEls[sid].forEach(clearPull); guessFlap(b, p, view, sid); return; }
    view.setOpen(sid, true); view.surprise(sid);
    setTimeout(() => {
      if (g.r && !g.shown) {
        g.shown = true; bubble(view, s, g.r.text, g.r.actOk ? 'found' : 'no');
        if (g.r.stars) { RD.stars += g.r.stars; SFX.star(); updStars(); confetti(view.el, 10 * g.r.stars); } else { SFX.oops(); view.picEls[sid].forEach(d => { d.classList.remove('a-wiggle'); void d.offsetWidth; d.classList.add('a-shake'); }); }
      } else bubble(view, s, caption(b, p, sid));
    }, 650);
    return;
  }
  bubble(view, s, b.type === 'A' ? question(b, sid, p) : guessSentenceFor(b, p, sid), 'ask');
  setTimeout(() => {
    view.setOpen(sid, true); view.surprise(sid);
    setTimeout(() => { bubble(view, s, caption(b, p, sid), u.k === 'friend' ? 'found' : ''); if (u.k === 'friend') view.friendJump(sid); }, 600);
  }, o.pulled ? 80 : 650);
}
function guessSentenceFor(b, p, sid) { const g = (p.guessed || {})[sid]; return g ? g.text : ''; }

/* Book B: guess before lifting */
function guessFlap(b, p, view, sid) {
  const u = p.under[sid], T = ACTS[u.v], s = ROOMS[p.room].spots[sid];
  const pageActs = spotList(p.room).map(t => p.under[t.id].v);
  const acts = shuffle([u.v].concat(shuffle(pageActs.filter(a => a !== u.v)).slice(0, 2), shuffle(ACT_ORDER.filter(a => !pageActs.includes(a))).slice(0, 1))).slice(0, 4);
  const animals = shuffle([u.v].concat(shuffle(pageActs.filter(a => a !== u.v)).slice(0, 2), shuffle(ACT_ORDER.filter(a => !pageActs.includes(a))).slice(0, 1))).map(a => ACTS[a].animal);
  let gA = null, gV = null;
  const m = modal(`<h2>What do you think?</h2><div class="gsent"></div><h3>Who is it?</h3><div class="gopts ga"></div><h3>What is it doing?</h3><div class="gopts gv"></div><div class="mrow"></div>`, 'guessm');
  const ready = () => { bubble(view, s, p.guessed[sid].text || 'Let\'s look!', 'ask'); hint('Now pull the flap open!'); view.leafEls[sid].forEach(x => { x.classList.add('peek'); setTimeout(() => x.classList.remove('peek'), 700); }); };
  const sent = $('.gsent', m), go = btn('That\'s my guess!', 'check', 'green', () => {
    if (!gA || !gV) return; closeModal(); const r = judgeGuess(b, u, gA, gV);
    p.guessed = p.guessed || {}; p.guessed[sid] = { text: guessSentence(b, gA, gV, u.pl), ok: r.actOk, r };
    ready();
  });
  const upd = () => { sent.textContent = guessSentence(b, gA, gV, u.pl); go.disabled = !(gA && gV); };
  animals.forEach(a => { const k = ACT_ORDER.find(x => ACTS[x].animal === a); const o = el('button', 'gopt', `<span class="gpic">${headOf(k)}</span><span>${u.pl ? ACTS[k].pl : a}</span>`); o.type = 'button'; o.addEventListener('click', () => { SFX.pick(); gA = a; $$('.ga .gopt', m).forEach(x => x.classList.toggle('on', x === o)); upd(); }); $('.ga', m).appendChild(o); });
  acts.forEach(a => { const o = el('button', 'gopt', `<span class="gact">${ingHTML(ACTS[a].base)}</span><small>${(u.pl ? ACTS[a].restPl : ACTS[a].rest) || '&nbsp;'}</small>`); o.type = 'button'; o.addEventListener('click', () => { SFX.pick(); gV = a; $$('.gv .gopt', m).forEach(x => x.classList.toggle('on', x === o)); upd(); }); $('.gv', m).appendChild(o); });
  $('.mrow', m).append(btn('No guess', null, 'ghost', () => { closeModal(); p.guessed = p.guessed || {}; p.guessed[sid] = { text: '', ok: false, skip: true }; ready(); }), go);
  upd();
}
const HEADS = {};
function headOf(actKey) { // the top part of the animal picture, as a face button
  if (HEADS[actKey]) return HEADS[actKey];
  const a = picArt(ACTS[actKey].img), c = canvas(a.w, a.h); const x = c.getContext('2d'); x.drawImage(a.sil, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, a.w, a.h); x.globalCompositeOperation = 'source-over'; x.drawImage(a.line, 0, 0);
  return HEADS[actKey] = `<img src="${c.toDataURL()}" alt="">`;
}

function openReader(b, host, opts = {}) {
  RD.book = b; RD.idx = opts.idx || 0; RD.busy = false; RD.stars = 0; RD.host = host; RD.opts = opts;
  host.innerHTML = '';
  const r = el('div', 'reader'), wrap = el('div', 'fitbox bookbox'), bk = el('div', 'book');
  bk.innerHTML = '<div class="edges"></div><div class="slot"></div><div class="curlback"></div>';
  wrap.appendChild(bk); r.appendChild(wrap);
  const nav = el('div', 'rnav');
  const prev = btn('', 'prev', 'sq big', () => turn(-1)), next = btn('', 'next', 'sq big', () => turn(1)); prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
  nav.append(prev, el('div', 'pind'), el('div', 'stars', ''), next); r.appendChild(nav); host.appendChild(r);
  RD.el = r; RD.bk = bk; fitInto(wrap, bk, PW / PH);
  const first = buildPage(b, RD.idx); $('.slot', bk).appendChild(first.el); RD.cur = first; updNav();
  // swipe to turn
  let sx = null; bk.addEventListener('pointerdown', e => { sx = e.target.closest('.leaf') ? null : e.clientX; });
  bk.addEventListener('pointerup', e => { if (sx == null) return; const d = e.clientX - sx; if (Math.abs(d) > 70) turn(d < 0 ? 1 : -1); sx = null; });
}
function updNav() { const n = pageCount(RD.book); $('.pind', RD.el).textContent = RD.idx === 0 ? 'Cover' : RD.idx === n - 1 ? 'The End' : `Page ${RD.idx} of ${n - 2}`; updStars(); }
function updStars() { const s = $('.stars', RD.el); if (!s) return; s.innerHTML = RD.book.type === 'B' ? `${icon('star')}<b>${RD.stars}</b>` : ''; }
async function turn(dir) {
  const b = RD.book, n = pageCount(b), to = RD.idx + dir; if (RD.busy || to < 0 || to >= n) return;
  // Book B: a quick "Make it -ing" between pages
  if (dir > 0 && b.type === 'B' && RD.cur.p && !RD.cur.ingDone && RD.cur.view.open.size) { RD.cur.ingDone = true; const verbs = spotList(RD.cur.p.room).filter(s => RD.cur.view.open.has(s.id)).map(s => ACTS[RD.cur.p.under[s.id].v].base); ingGame({ verbs: [pick(verbs)], quick: true, done: () => turn(dir) }); return; }
  RD.busy = true; $$('.bubble', RD.bk).forEach(x => x.remove());
  const slot = $('.slot', RD.bk), back = $('.curlback', RD.bk), nw = buildPage(b, to);
  if (dir > 0) { slot.insertBefore(nw.el, RD.cur.el); await pageCurl(RD.bk, nw.el, RD.cur.el, back, 1); RD.cur.el.remove(); }
  else { slot.appendChild(nw.el); nw.el.style.clipPath = 'polygon(0 0,0 0,0 0)'; await pageCurl(RD.bk, RD.cur.el, nw.el, back, -1); RD.cur.el.remove(); }
  RD.cur = nw; RD.idx = to; RD.busy = false; updNav();
  if (to === n - 1) { SFX.jingle(); confetti(RD.bk, 30); }
}

/* Read to a friend: full screen, big text, only the arrows */
function friendMode(on) {
  $('#app').classList.toggle('friendmode', on);
  if (on) { if (!(document.fullscreenElement || document.webkitFullscreenElement)) toggleFull(); const x = btn('Exit', 'close', 'exitfm', () => friendMode(false)); x.id = 'exitfm'; $('#app').appendChild(x); }
  else { const x = $('#exitfm'); if (x) x.remove(); if (document.fullscreenElement || document.webkitFullscreenElement) toggleFull(); }
  setTimeout(() => window.dispatchEvent(new Event('resize')), 300);
}

/* a page as one picture (flaps shown as they are now) */
function exportPage(b, idx, openSet = new Set(), colour = true) {
  const n = pageCount(b); if (idx === 0) return renderCover(b, { colour }); if (idx === n - 1) return renderEnd(b, { colour });
  const p = b.pages[idx - 1], c = canvas(PW, PH), x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, PW, PH); x.fillStyle = paperFill(x); x.fillRect(0, 0, PW, PH);
  x.drawImage(renderBase(b, p.room, { colour }), 0, 0);
  spotList(p.room).forEach(s => {
    if (openSet.has(s.id)) { const keys = underPics(b, p, s.id); const boxes = keys.length === 2 ? [[s.hide[0], s.hide[1] + s.hide[3] * 0.08, s.hide[2] * 0.52, s.hide[3] * 0.92], [s.hide[0] + s.hide[2] * 0.48, s.hide[1], s.hide[2] * 0.52, s.hide[3]]] : [s.hide]; keys.forEach((k, i) => { const pc = picCanvas(colour ? b : null, k, { colour, m: 6 }), f = fitBox(pc.width, pc.height, boxes[i], 0.03); x.drawImage(pc, f.x, f.y, f.w, f.h); }); }
    else s.leaves.forEach(l => x.drawImage(leafCanvas(b, p.room, l, { colour }), l.box[0], l.box[1]));
  });
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; const lines = pageText(b, p), lh = Math.min(64, TEXT_H / (lines.length + 0.6));
  lines.forEach((t, i) => { fitText(x, t, PW - 120, Math.round(lh * 0.72), FONT_B, 500); x.fillText(t, PW / 2, H0 + TEXT_H / 2 + (i - (lines.length - 1) / 2) * lh); });
  x.font = `600 28px ${FONT_B}`; x.textAlign = 'right'; x.fillText(String(idx), PW - 30, PH - 28);
  return c;
}
const fileBase = b => (b.title || defaultTitle(b)).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'My-Book';
function savePagePNG(b, idx, openSet) { const c = exportPage(b, idx, openSet); download(c.toDataURL('image/png'), `${fileBase(b)}-${idx === 0 ? 'cover' : idx === pageCount(b) - 1 ? 'the-end' : 'page-' + idx}.png`); SFX.good(); }
async function saveAllPNG(b) { for (let i = 0; i < pageCount(b); i++) { savePagePNG(b, i, new Set()); await sleep(350); } hint('All pages saved as PNG.', 'good'); }

/* ---------- Step 7 in the maker ---------- */
function stepRead() {
  panelHead('Read & Save', 'Turn the pages and lift the flaps.');
  openReader(BOOK, M.stage);
  M.panel.append(
    btn('Read to a friend', 'people', 'wide green', () => friendMode(true)),
    btn('Save this page (PNG)', 'save', 'wide', () => savePagePNG(BOOK, RD.idx, RD.cur.view ? RD.cur.view.open : new Set())),
    btn('Save all pages (PNG)', 'save', 'wide', () => saveAllPNG(BOOK)),
    btn('Add to the bookshelf', 'shelf', 'wide', async () => { const ok = await shelfAdd(BOOK); if (ok) { SFX.star(); hint('Your book is on the class bookshelf!', 'good'); } else { SFX.oops(); hint('The bookshelf is full or blocked in this browser.'); } }),
    btn('Print the paper book', 'print', 'wide', () => openPrint(BOOK)),
    btn('Start a new book', 'book', 'wide ghost', () => confirmBox('Start a new book? This book will be cleared (add it to the bookshelf first).', 'New book', () => { BOOK = newBook(); M.page = 0; enterStep('book'); }))
  );
  M.panel.appendChild(el('p', 'small', BOOK.type === 'B' ? 'Tap a flap and guess. Then pull the flap open with your finger. A right guess wins a star!' : 'Pull the flaps open with your finger (or tap them).'));
}
