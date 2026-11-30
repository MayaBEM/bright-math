'use strict';
/* The book maker: a step bar on top, the work area (stage) and a tool panel. Steps 1 and 2 live here. */
const STEPS = [['book', 'Book'], ['flaps', 'Flaps'], ['colour', 'Color'], ['cut', 'Cut & Glue'], ['write', 'Write'], ['cover', 'Cover'], ['read', 'Read & Save']];
const M = { step: 'book', page: 0, cleanup: null };
const THUMB = {};
function roomThumb(r, w = 280) { const k = r + w; if (THUMB[k]) return THUMB[k]; const c = canvas(w, w * H0 / W0), x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, c.width, c.height); x.drawImage(ART.room[r].line, 0, 0, c.width, c.height); return THUMB[k] = c.toDataURL(); }
const picURL = {};
function picThumb(key) { if (picURL[key]) return picURL[key]; const c = picCanvas(null, key, { colour: false, m: 4, paper: false }); return picURL[key] = c.toDataURL(); }
function spotThumb(r, s, w = 120) { const k = r + s.id + w; if (THUMB[k]) return THUMB[k]; const [x, y, bw, bh] = s.box, p = 14, sc = w / Math.max(bw, bh), c = canvas((bw + p * 2) * sc, (bh + p * 2) * sc), cx = c.getContext('2d'); cx.fillStyle = '#fffaf0'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(ART.room[r].line, x - p, y - p, bw + p * 2, bh + p * 2, 0, 0, c.width, c.height); return THUMB[k] = c.toDataURL(); }

function openMaker(step = 'book') {
  showScreen('maker'); const s = $('#maker');
  if (!s.dataset.built) {
    s.dataset.built = 1;
    s.innerHTML = `<header class="bar"><img class="logo-s" alt="Bright EngMath"><nav class="steps"></nav><div class="bar-r"></div></header>
      <div class="mbody"><section class="stage"></section><aside class="panel"><div class="ptop"></div><div class="pscroll panel-scroll"></div><div class="pfoot"></div></aside></div>`;
    $('.logo-s', s).src = LOGO;
    $('.logo-s', s).after(btn('Back', 'prev', 'back', () => { const i = STEPS.findIndex(x => x[0] === M.step); if (i > 0) enterStep(STEPS[i - 1][0]); else openStart(); }));
    $('.bar-r', s).append(soundBtn(), btn('', 'full', 'sq', toggleFull), btn('', 'home', 'sq', () => confirmBox('Go back to the start? Your book stays here until you start a new one.', 'Start screen', () => openStart())));
  }
  enterStep(step);
}
function renderSteps() {
  const nav = $('#maker .steps'); nav.innerHTML = '';
  STEPS.forEach(([k, l], i) => {
    const b = el('button', 'stp' + (k === M.step ? ' on' : ''), `<b>${i + 1}</b><span>${l}</span>`); b.type = 'button';
    b.addEventListener('click', () => { SFX.tap(); enterStep(k); }); nav.appendChild(b);
  });
}
function enterStep(k) {
  if (M.cleanup) { try { M.cleanup(); } catch (e) { console.warn(e); } M.cleanup = null; }
  M.step = k; renderSteps();
  const s = $('#maker'); s.className = 'screen on step-' + k;
  M.stage = $('.stage', s); M.top = $('.ptop', s); M.panel = $('.pscroll', s); M.foot = $('.pfoot', s);
  [M.stage, M.top, M.panel, M.foot].forEach(n => n.innerHTML = '');
  M.page = clamp(M.page, 0, BOOK.pages.length - 1);
  ({ book: stepBook, flaps: stepFlaps, colour: stepColour, cut: stepCut, write: stepWrite, cover: stepCover, read: stepRead })[k]();
}
function nextBtn(label, to) { const i = STEPS.findIndex(s => s[0] === to); const b = btn(label, 'next', 'green wide next', () => enterStep(to)); M.foot.appendChild(b); return b; }
function panelHead(title, sub) { M.top.innerHTML = `<h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}`; }
/* page tabs for the steps that work page by page */
function pageTabs(onPick, extra) {
  const row = el('div', 'ptabs');
  BOOK.pages.forEach((p, i) => {
    const b = el('button', 'ptab' + (i === M.page ? ' on' : ''), `<img src="${roomThumb(p.room, 120)}" alt=""><span>${i + 1}</span>`); b.type = 'button'; b.title = 'Page ' + (i + 1) + ': ' + ROOMS[p.room].title;
    b.addEventListener('click', () => { SFX.tap(); M.page = i; onPick(i); $$('.ptab', row).forEach((x, j) => x.classList.toggle('on', j === i)); });
    row.appendChild(b);
  });
  if (extra) row.appendChild(extra);
  M.top.appendChild(row); return row;
}

/* ---------- Step 1: book type, rooms, friend ---------- */
function stepBook() {
  panelHead('Make a book', 'Choose the book, the rooms and the little friend.');
  const st = el('div', 'form scroll panel-scroll'); M.stage.appendChild(st);
  const draw = () => {
    st.innerHTML = '';
    const types = el('div', 'sec', '<h3>1. Choose the book</h3><div class="types"></div>');
    [['A', 'Hide-and-Seek Story', `Where is ${BOOK.name}? Lift the flaps to find a lost friend.`, FRIENDS[BOOK.friend].happy], ['B', 'What Is It Doing?', 'Guess what each animal is doing, then lift the flap to check.', 'cat_sleeping']].forEach(([k, t, d, img]) => {
      const c = el('button', 'tcard' + (BOOK.type === k ? ' on' : ''), `<img src="${picThumb(img)}" alt=""><div><b>${t}</b><span>${d}</span></div>`); c.type = 'button';
      c.addEventListener('click', () => { SFX.pick(); if (BOOK.type !== k) { BOOK.type = k; BOOK.title = ''; setupPages(BOOK); } draw(); });
      $('.types', types).appendChild(c);
    });
    st.appendChild(types);
    const rs = el('div', 'sec', `<h3>2. Choose the rooms <small>(4 to 6 pages, in this order)</small></h3><div class="rooms"></div>`);
    ROOM_ORDER.forEach(r => {
      const i = BOOK.rooms.indexOf(r), c = el('button', 'rcard' + (i >= 0 ? ' on' : ''), `<img src="${roomThumb(r)}" alt=""><b>${ROOMS[r].title}</b>${i >= 0 ? `<em>${i + 1}</em>` : ''}`); c.type = 'button';
      c.addEventListener('click', () => {
        if (i >= 0) { if (BOOK.rooms.length <= 4) { SFX.oops(); hint('A book needs at least 4 rooms.'); return; } BOOK.rooms.splice(i, 1); }
        else { if (BOOK.rooms.length >= 6) { SFX.oops(); hint('A book can have 6 rooms at most.'); return; } BOOK.rooms.push(r); }
        SFX.pick(); setupPages(BOOK, true); draw();
      });
      $('.rooms', rs).appendChild(c);
    });
    st.appendChild(rs);
    if (BOOK.type === 'A') {
      const fs = el('div', 'sec', `<h3>3. Who is lost?</h3><div class="friends"></div><label class="namebox">Name <input maxlength="14" value="${esc(BOOK.name)}" aria-label="Friend's name"></label>`);
      Object.entries(FRIENDS).forEach(([k, f]) => {
        const c = el('button', 'fcard' + (BOOK.friend === k ? ' on' : ''), `<img src="${picThumb(f.happy)}" alt=""><b>${cap(f.word)}</b>`); c.type = 'button';
        c.addEventListener('click', () => { SFX.animal(f.sound); BOOK.friend = k; draw(); }); $('.friends', fs).appendChild(c);
      });
      $('input', fs).addEventListener('change', e => { const v = e.target.value.replace(/[^A-Za-z '-]/g, '').trim(); BOOK.name = v ? cap(v) : 'Mochi'; e.target.value = BOOK.name; });
      st.appendChild(fs);
    } else {
      st.appendChild(el('div', 'sec', `<h3>3. Level</h3><div class="lvl"><b>Level ${BOOK.level}</b><span>${['', 'The cat is sleeping. / It is eating.', 'Is the dog eating? Yes, it is. / What is the bunny doing? It\'s reading.', 'The birds are singing. / They aren\'t dancing. + your own sentence'][BOOK.level]}</span><small>Your teacher sets the level.</small></div>`));
    }
  };
  draw();
  M.panel.appendChild(el('div', 'note', '<p>You will make the book on the screen first. Then your teacher can print it, and you make the real paper book.</p>'));
  nextBtn('Next: What is under the flaps?', 'flaps');
}

/* ---------- Step 2: what goes under each flap ---------- */
function stepFlaps() {
  panelHead('Under the flaps', BOOK.type === 'A' ? `Choose what is under each flap. ${BOOK.name} hides on the last page.` : 'Choose an animal for each flap.');
  const st = el('div', 'form scroll panel-scroll'); M.stage.appendChild(st);
  const draw = () => {
    st.innerHTML = '';
    BOOK.pages.forEach((p, i) => {
      const last = i === BOOK.pages.length - 1, row = el('div', 'frow', `<div class="fhead"><img src="${roomThumb(p.room, 200)}" alt=""><b>Page ${i + 1}: ${ROOMS[p.room].title}</b>${BOOK.type === 'A' && last ? `<em>${BOOK.name} hides here!</em>` : ''}</div><div class="fspots"></div>`);
      spotList(p.room).forEach(s => {
        const u = p.under[s.id], keys = underPics(BOOK, p, s.id);
        const lab = u.k === 'friend' ? BOOK.name : u.k === 'thing' ? THINGS[u.v] : actIng(u.v, u.pl);
        const c = el('button', 'fspot' + (u.k === 'friend' ? ' friend' : '') + (p.focus === s.id ? ' focus' : ''), `<span class="sp"><img src="${spotThumb(p.room, s)}" alt=""></span><span class="arrow">${icon('next')}</span><span class="un"><img src="${picThumb(keys[0])}" alt="">${u.pl ? '<i>2</i>' : ''}</span><b>${phrase(s)}</b><small>${lab}</small>`);
        c.type = 'button'; c.addEventListener('click', () => { SFX.tap(); chooseUnder(p, s, last, draw); }); $('.fspots', row).appendChild(c);
      });
      st.appendChild(row);
    });
  };
  draw();
  M.panel.appendChild(btn('Set it up for me', 'shuffle', 'wide', () => { SFX.rustle && SFX.rustle(); BOOK.pages.forEach(p => { p.under = {}; p.focus = null; p.ask = null; }); setupPages(BOOK); draw(); SFX.good(); }));
  M.panel.appendChild(el('div', 'note', BOOK.type === 'A' ? `<p>Tap a flap to change it. The star flap is the one you write about.</p>` : '<p>Tap a flap to change the animal. The star flap is the one you write about.</p>'));
  nextBtn('Next: Color', 'colour');
}
function chooseUnder(p, s, last, redraw) {
  const m = modal(`<h2>${cap(phrase(s))}</h2><div class="opts"></div><div class="mrow"></div>`, 'pickm');
  const box = $('.opts', m);
  const add = (key, label, on, f) => { const b = el('button', 'opt' + (on ? ' on' : ''), `<img src="${picThumb(key)}" alt=""><span>${label}</span>`); b.type = 'button'; b.addEventListener('click', () => { SFX.pick(); f(); closeModal(); redraw(); }); box.appendChild(b); };
  const u = p.under[s.id];
  if (BOOK.type === 'A') {
    if (last) add(FRIENDS[BOOK.friend].happy, `${BOOK.name} hides here`, u.k === 'friend', () => { spotList(p.room).forEach(t => { if (p.under[t.id].k === 'friend') p.under[t.id] = { k: 'thing', v: t.things[0] }; }); p.under[s.id] = { k: 'friend' }; p.focus = s.id; });
    Object.keys(THINGS).sort((a, b) => (s.things.includes(b) - s.things.includes(a))).forEach(t => add('thing:' + t, THINGS[t], u.k === 'thing' && u.v === t, () => {
      const wasFriend = u.k === 'friend'; p.under[s.id] = { k: 'thing', v: t };
      if (wasFriend) { const o = spotList(p.room).find(x => x !== s && !x.small) || spotList(p.room).find(x => x !== s); p.under[o.id] = { k: 'friend' }; p.focus = o.id; }
    }));
  } else {
    const order = ROOMS[p.room].acts.concat(ACT_ORDER.filter(a => !ROOMS[p.room].acts.includes(a)));
    order.forEach(a => add(ACTS[a].img, actIng(a), u.v === a, () => {
      const other = spotList(p.room).find(t => t !== s && p.under[t.id].v === a); if (other) p.under[other.id] = { k: 'act', v: u.v, pl: p.under[other.id].pl };
      p.under[s.id] = { k: 'act', v: a, pl: u.pl };
      const truth = p.under[p.focus].v; const others = spotList(p.room).map(t => p.under[t.id].v).filter(x => !guessRight(x, truth) && !guessRight(truth, x)); p.ask.other = others[0] || ACT_ORDER.find(x => !guessRight(x, truth) && !guessRight(truth, x));
    }));
  }
  const row = $('.mrow', m);
  if (!(BOOK.type === 'A' && last)) row.appendChild(btn('Write about this flap', 'pen', p.focus === s.id ? 'on' : '', () => { p.focus = s.id; if (BOOK.type === 'B') { const truth = p.under[s.id].v; p.ask.other = spotList(p.room).map(t => p.under[t.id].v).find(x => !guessRight(x, truth) && !guessRight(truth, x)) || ACT_ORDER.find(x => !guessRight(x, truth) && !guessRight(truth, x)); } p.answers = {}; closeModal(); redraw(); }));
  if (BOOK.type === 'B' && BOOK.level === 3) row.appendChild(btn(u.pl ? 'Make it 1 animal' : 'Make it 2 animals', 'people', '', () => { u.pl = !u.pl; p.answers = {}; closeModal(); redraw(); }));
  row.appendChild(btn('Close', 'close', 'ghost', closeModal));
}
