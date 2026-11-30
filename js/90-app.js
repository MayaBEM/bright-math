'use strict';
/* Start screen, teacher mode, screens, autosave, start-up. */
function showScreen(id) {
  if (id !== 'maker' && M.cleanup) { try { M.cleanup(); } catch (e) { } M.cleanup = null; }
  closeModal(); $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('#app').dataset.screen = id;
  if (id === 'maker' || id === 'start') autosave();
}
let saveT = 0;
function autosave() { clearTimeout(saveT); saveT = setTimeout(async () => { if (!BOOK || !ART.ready) return; try { const rec = await serialize(BOOK); rec.id = '__current'; await DB.put(rec); } catch (e) { } }, 400); }

function openStart() {
  showScreen('start'); const s = $('#start');
  const flags = Array.from({ length: 22 }, (_, i) => { const x = i * 66 + 10, y = 10 + Math.sin(i / 21 * Math.PI) * 26; return `<path d="M${x} ${y}l56 ${(Math.sin((i + 1) / 21 * Math.PI) - Math.sin(i / 21 * Math.PI)) * 26}l-26 44z" fill="${['#E4572E', '#F3B33D', '#2A9D8F', '#4D8FD6', '#6BA368', '#F28BB0'][i % 6]}" stroke="#2A2420" stroke-width="3" stroke-linejoin="round"/>`; }).join('');
  s.innerHTML = `<svg class="bunting" viewBox="0 0 1460 90" preserveAspectRatio="none"><path d="M0 8Q730 64 1460 8" fill="none" stroke="#2A2420" stroke-width="3"/>${flags}</svg>
    <div class="props"><div class="p-cr">${['#E4572E', '#F3B33D', '#2A9D8F', '#4D8FD6', '#6BA368'].map(c => PROPS.crayon(c)).join('')}</div><div class="p-sc">${PROPS.scissors}</div></div>
    <div class="st-wrap">
      <header class="st-top"><img class="logo-st" alt="Bright EngMath"><h1 class="st-title"><span class="strip s1">Lift-the-Flap</span><span class="strip s2">Story Book Maker</span></h1></header>
      <div class="st-main">
        <div class="st-book"><div class="openbook"><div class="demoframe"></div></div><div class="cut c1"></div><div class="cut c2"></div>
          <div class="st-tools"><span class="tag">Pull the doors, the blanket and the curtains!</span></div></div>
        <nav class="st-menu"></nav>
      </div>
    </div>`;
  $('.logo-st', s).src = LOGO;
  // the demo book, colored at random every time
  const demo = { type: 'A', friend: SET.friend, name: SET.name || 'Mochi', level: 1, cover: { stickers: [] } };
  const p = { room: 'bedroom', under: { wardrobe: { k: 'thing', v: 'sock' }, bed: { k: 'friend' }, curtains: { k: 'thing', v: 'kite' }, toybox: { k: 'thing', v: 'robot' } }, cut: {}, glued: {}, picGlued: {}, answers: {} };
  const fr = $('.demoframe', s), book = $('.openbook', s);
  let scheme = null;
  const paint = () => {
    scheme = pickScheme(scheme); demo.col = null; autoColourPage(demo, p, scheme);
    ['kitten_jump', 'teddy_wave', 'monkey_dancing', 'bunny_reading', 'cat_sleeping'].forEach(k => autoPaint(picLabels(k), picCol(demo, k), scheme, { bigShare: 0.9 }));
    fr.innerHTML = ''; const v = PageView(demo, p); fr.appendChild(v.el);
    v.onTap = sid => { if (v.open.has(sid)) { v.setOpen(sid, false); $$('.bubble', v.el).forEach(x => x.remove()); return; } v.setOpen(sid, true); v.surprise(sid); setTimeout(() => { bubble(v, ROOMS.bedroom.spots[sid], caption(demo, p, sid), p.under[sid].k === 'friend' ? 'found' : ''); if (p.under[sid].k === 'friend') v.friendJump(sid); }, 600); };
    const cutout = (cls, k) => { const c = $(cls, s); c.innerHTML = ''; c.appendChild(picCanvas(demo, k, { m: 10 })); };
    cutout('.c1', 'kitten_jump'); cutout('.c2', 'teddy_wave');
    $$('.scard img[data-k]', s).forEach(i => { i.src = picCanvas(demo, i.dataset.k, { m: 6 }).toDataURL(); });
  };
  fitInto(book, fr, W0 / H0);
  const dice = btn('New colors', 'shuffle', 'yellow dice', () => { SFX.fill(); paint(); SFX.star(); }); $('.st-tools', s).prepend(dice);
  // the menu: paper cards with pictures
  const menu = $('.st-menu', s);
  const card = (title, sub, pic, cls, f) => { const b = el('button', 'scard ' + cls, `<span class="pic">${pic.startsWith('<') ? pic : `<img data-k="${pic}" alt="">`}</span><span class="txt"><b>${title}</b><small>${sub}</small></span>`); b.type = 'button'; b.addEventListener('click', () => { SFX.tap(); f(); }); menu.appendChild(b); return b; };
  card('Make a Book', 'Color, cut, glue and write', 'puppy_jump', 'c-green big', () => { if (!BOOK) { BOOK = newBook(); M.step = 'book'; } openMaker(M.step || 'book'); });
  card('Find It!', 'Read the clue, lift a flap', 'kitten_peek', 'c-sun', openFind);
  card('Bookshelf', 'Read our class books', 'bunny_reading', 'c-sky', openShelf);
  card('Make it -ing', 'dance → dancing', 'monkey_dancing', 'c-pink', () => ingGame());
  const balance = () => { const cs = $$('.scard:not(.big)', menu); cs.forEach(c => c.classList.toggle('span', false)); if (cs.length % 2) cs[cs.length - 1].classList.add('span'); };
  const row = el('div', 'st-small'); row.append(btn('Teacher', 'lock', '', teacherPin), btn('Full screen', 'full', '', toggleFull), soundBtn()); menu.appendChild(row);
  DB.all().then(all => { const cur = all.find(r => r.id === '__current'); if (cur && !BOOK) { const c = card('Continue my book', 'Go on with your last book', `<span class="ico">${icon('pen')}</span>`, 'c-cream', async () => { BOOK = await deserialize(cur); BOOK.id = cur.book.id; openMaker('book'); }); menu.insertBefore(c, menu.children[1]); balance(); } });
  balance();
  paint();
}

/* ---------- Teacher mode ---------- */
function teacherPin() {
  let code = '';
  const m = modal(`<h2>${icon('lock')} Teacher</h2><p>Enter the PIN.</p><div class="pin"><span></span><span></span><span></span><span></span></div><div class="keys"></div><div class="mrow"></div>`, 'pinm');
  const dots = $$('.pin span', m), keys = $('.keys', m);
  const press = k => { if (k === 'del') code = code.slice(0, -1); else if (code.length < 4) code += k; dots.forEach((d, i) => d.classList.toggle('on', i < code.length)); if (code.length === 4) { if (code === String(SET.pin)) { SFX.good(); teacherPanel(); } else { SFX.oops(); m.querySelector('.pin').classList.add('shake'); setTimeout(() => { code = ''; dots.forEach(d => d.classList.remove('on')); m.querySelector('.pin').classList.remove('shake'); }, 450); } } };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0'].forEach(k => { const b = el('button', 'key', k === 'del' ? icon('undo') : k); b.type = 'button'; b.addEventListener('click', () => { SFX.tap(); press(k); }); keys.appendChild(b); });
  $('.mrow', m).append(btn('Close', null, 'ghost', closeModal));
  m._key = e => { if (/^[0-9]$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('del'); };
  document.addEventListener('keydown', m._key); const obs = new MutationObserver(() => { if (!document.body.contains(m)) { document.removeEventListener('keydown', m._key); obs.disconnect(); } }); obs.observe($('#app'), { childList: true });
}
function teacherPanel() {
  const m = modal(`<div class="thead"><h2>Teacher mode</h2></div><div class="tbody scroll panel-scroll"><div class="tcol tset"></div><div class="tcol ttip"></div></div><div class="mrow"></div>`, 'teacherm sticky');
  const box = $('.tset', m);
  const seg = (title, key, opts, after) => { const g = el('div', 'pgroup', `<b>${title}</b><div class="seg3"></div>`); opts.forEach(([v, l]) => { const o = el('button', 'segb' + (String(SET[key]) === String(v) ? ' on' : ''), l); o.type = 'button'; o.addEventListener('click', () => { SFX.tap(); SET[key] = v; saveSettings(); $$('.segb', g).forEach(x => x.classList.toggle('on', x === o)); after && after(); }); $('.seg3', g).appendChild(o); }); box.appendChild(g); return g; };
  seg('Book type', 'type', [['A', 'A: Hide-and-Seek Story'], ['B', 'B: What Is It Doing?']], () => drawTips());
  const rg = el('div', 'pgroup', '<b>Rooms (4 to 6, in this order)</b><div class="trooms"></div>'); box.appendChild(rg);
  const drawRooms = () => { const t = $('.trooms', rg); t.innerHTML = ''; ROOM_ORDER.forEach(r => { const i = SET.rooms.indexOf(r), b = el('button', 'segb' + (i >= 0 ? ' on' : ''), `${i >= 0 ? `<em>${i + 1}</em>` : ''}${ROOMS[r].title}`); b.type = 'button'; b.addEventListener('click', () => { if (i >= 0) { if (SET.rooms.length <= 4) return hint('At least 4 rooms.'); SET.rooms.splice(i, 1); } else { if (SET.rooms.length >= 6) return hint('6 rooms at most.'); SET.rooms.push(r); } saveSettings(); drawRooms(); drawHide(); }); t.appendChild(b); }); };
  drawRooms();
  seg('Lost friend (Book A)', 'friend', Object.entries(FRIENDS).map(([k, f]) => [k, cap(f.word)]));
  const nm = el('label', 'field', `<span>Friend's name</span><input maxlength="14" value="${esc(SET.name)}">`); $('input', nm).addEventListener('change', e => { const v = e.target.value.replace(/[^A-Za-z '-]/g, '').trim(); SET.name = v ? cap(v) : 'Mochi'; e.target.value = SET.name; saveSettings(); }); box.appendChild(nm);
  const hg = el('div', 'pgroup', '<b>Hiding place (Book A, last page)</b><div class="hide2"><select class="hr" aria-label="Hiding room"></select><select class="hs" aria-label="Hiding spot"></select></div>'); box.appendChild(hg);
  const drawHide = () => {
    const hr = $('.hr', hg), hs = $('.hs', hg); hr.innerHTML = `<option value="auto">The app chooses</option>` + SET.rooms.map(r => `<option value="${r}" ${SET.hideRoom === r ? 'selected' : ''}>${ROOMS[r].title}</option>`).join('');
    if (!SET.rooms.includes(SET.hideRoom)) SET.hideRoom = 'auto';
    hs.innerHTML = SET.hideRoom === 'auto' ? '<option value="auto">Any place</option>' : `<option value="auto">Any place</option>` + spotList(SET.hideRoom).map(s => `<option value="${s.id}" ${SET.hideSpot === s.id ? 'selected' : ''}>${phrase(s)}</option>`).join('');
    hr.onchange = () => { SET.hideRoom = hr.value; SET.hideSpot = 'auto'; saveSettings(); drawHide(); }; hs.onchange = () => { SET.hideSpot = hs.value; saveSettings(); };
  };
  drawHide();
  seg('Book B level', 'levelB', [[1, 'Level 1'], [2, 'Level 2'], [3, 'Level 3']]);
  seg('Find It! level', 'findLevel', [[1, 'Level 1'], [2, 'Level 2'], [3, 'Level 3']]);
  seg('Stay in the lines', 'stayIn', [[true, 'On'], [false, 'Off']]);
  seg('Auto color button', 'autoColour', [[true, 'On'], [false, 'Off']]);
  seg('Auto cut button', 'autoCut', [[true, 'On'], [false, 'Off']]);
  seg('Writing lines (print)', 'lines', [['primary', 'K–1 primary'], ['regular', 'Grades 2–3']]);
  const pin = el('label', 'field', `<span>Change PIN (4 digits)</span><input inputmode="numeric" maxlength="4" placeholder="${'*'.repeat(4)}">`); $('input', pin).addEventListener('change', e => { if (/^\d{4}$/.test(e.target.value)) { SET.pin = e.target.value; saveSettings(); hint('PIN changed.', 'good'); } else hint('The PIN needs 4 digits.'); e.target.value = ''; }); box.appendChild(pin);
  const acts = el('div', 'tacts');
  acts.append(
    btn('New book with these settings', 'book', 'green', () => confirmBox('Start a new book with these settings? The current book will be cleared.', 'New book', () => { BOOK = newBook(); M.page = 0; openMaker('book'); })),
    btn('Clear the bookshelf', 'trash', '', () => confirmBox('Delete every book on the class bookshelf? This cannot be undone.', 'Delete all', async () => { const all = await DB.all(); for (const r of all) if (r.id !== '__current') await DB.del(r.id); hint('The bookshelf is empty.', 'good'); })),
    btn('Reset everything', 'clear', 'red', () => confirmBox('Reset all settings, stars and stickers, and clear the current book?', 'Reset', async () => { SET = Object.assign({}, DEFAULT_SETTINGS); saveSettings(); store.set('stars', 0); BOOK = null; await DB.del('__current'); openStart(); }))
  );
  box.appendChild(acts);
  const tip = $('.ttip', m);
  const drawTips = () => { tip.innerHTML = `<h3>${icon('tip')} Teacher tip (${SET.type === 'A' ? 'Book A' : 'Book B'})</h3><ol>${TEACHER_TIPS[SET.type].map(t => `<li>${esc(t)}</li>`).join('')}</ol>`; };
  drawTips();
  $('.mrow', m).append(btn('Done', 'check', 'green', () => { if (BOOK && BOOK.type === 'B' && BOOK.level !== +SET.levelB) { BOOK.level = +SET.levelB; setupPages(BOOK, true); } closeModal(); }));
}

/* ---------- start-up ---------- */
async function boot() {
  makeTextures();
  const ld = $('#loading');
  try { await Promise.all([document.fonts.load(`700 20px Poppins`), document.fonts.load(`400 20px Lexend`), document.fonts.load(`600 20px Lexend`)]); } catch (e) { }
  await loadArt(); LOGO_IMG = await loadImg(LOGO);
  ld.remove(); openStart();
  document.addEventListener('pointerdown', () => SFX.unlock(), { once: true });
  window.addEventListener('beforeunload', () => { if (BOOK) autosave(); });
}
window.addEventListener('DOMContentLoaded', boot);
