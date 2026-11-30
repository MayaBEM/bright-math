'use strict';
/* "Make it -ing" (drag the right ending to the verb) and the Find It! game. */

function ingGame({ verbs = null, quick = false, back = false, done = null } = {}) {
  const list = (verbs && verbs.length ? verbs : shuffle(Object.keys(VERBS)).slice(0, 6)).filter(v => VERBS[v]);
  let i = 0, score = 0, tries = 0;
  const m = modal(`<div class="inghead"><h2>Make it -ing</h2><div class="rules">${Object.entries(ING_RULES).map(([k, r]) => `<span class="rtag r-${k}">${r.name}: ${r.ex[0]} → ${r.ex[1]}</span>`).join('')}</div></div>
    <div class="ingplay"><div class="verb"><b></b><span class="slot">?</span></div><div class="ends"></div><p class="ingmsg"></p></div><div class="mrow"></div>`, 'ingm sticky');
  const vb = $('.verb b', m), slot = $('.slot', m), ends = $('.ends', m), msg = $('.ingmsg', m), row = $('.mrow', m);
  const finish = () => { closeModal(); if (done) done(); };
  row.append(btn(quick ? 'Skip' : 'Close', null, 'ghost', finish));
  const show = () => {
    if (i >= list.length) { msg.innerHTML = `<b>${score} of ${list.length} right!</b>`; slot.textContent = ''; vb.textContent = ''; ends.innerHTML = ''; SFX.star(); row.innerHTML = ''; row.append(btn(quick ? 'Next page' : 'Done', 'check', 'green', finish)); if (!quick) row.prepend(btn('Play again', 'shuffle', '', () => { closeModal(); ingGame({ verbs: null, done }); })); return; }
    const v = list[i], [ing, rule] = VERBS[v]; tries = 0;
    vb.textContent = v; slot.className = 'slot'; slot.textContent = '?'; msg.textContent = 'Drag the right ending to the word.';
    ends.innerHTML = '';
    const opts = [['add', '+ ing', 'ing'], ['drop', '<s>e</s> + ing', 'ing'], ['double', `+ ${v.slice(-1)}ing`, v.slice(-1) + 'ing']];
    opts.forEach(([k, label]) => {
      const t = el('div', 'endtile r-' + k, label); ends.appendChild(t);
      const place = () => {
        if (k === rule) {
          SFX.star(); if (!tries) score++; slot.className = 'slot ok'; vb.innerHTML = ingHTML(v); slot.textContent = '';
          msg.innerHTML = `${ruleTip(rule)} <b>${v} → ${ing}</b>`; ends.innerHTML = ''; i++; setTimeout(show, quick ? 1300 : 1500);
        } else {
          tries++; SFX.oops(); slot.className = 'slot bad';
          msg.innerHTML = rule === 'drop' ? `Oops! <b>${v}</b> ends in <b>e</b>. Drop the e.` : rule === 'double' ? `Oops! <b>${v}</b> is short: one vowel, one consonant. Double the last letter.` : `Oops! For <b>${v}</b>, just add -ing.`;
        }
      };
      let gh = null;
      drag(t, {
        down(e) { gh = t.cloneNode(true); gh.classList.add('dragghost', 'tileghost'); $('#app').appendChild(gh); gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; SFX.pick(); },
        move(e) { gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; },
        up(e) { gh.remove(); const b = $('.verb', m).getBoundingClientRect(); const moved = true; if (e.clientX > b.left - 30 && e.clientX < b.right + 30 && e.clientY > b.top - 30 && e.clientY < b.bottom + 30) place(); else if (Math.abs(e.clientX - t.getBoundingClientRect().left - t.offsetWidth / 2) < 30) place(); }
      });
    });
  };
  show();
}

/* ---------- Find It! ---------- */
const FG = { type: 'A', room: 0, tries: 0, done: false };
function openFind() {
  showScreen('find'); const s = $('#find');
  FG.type = SET.type;
  s.innerHTML = `<header class="bar"><img class="logo-s" alt="Bright EngMath"><h1 class="ttl">Find It!</h1><div class="bar-r"></div></header>
    <div class="mbody"><section class="stage"></section><aside class="panel"><div class="ptop"></div><div class="pscroll panel-scroll"></div><div class="pfoot"></div></aside></div>`;
  $('.logo-s', s).src = LOGO; $('.logo-s', s).after(btn('Back', 'prev', 'back', openStart));
  $('.bar-r', s).append(soundBtn(), btn('', 'full', 'sq', toggleFull), btn('', 'home', 'sq', openStart));
  FG.room = rnd(ROOM_ORDER.length); findRound();
}
function findRound() {
  const s = $('#find'), stage = $('.stage', s), top = $('.ptop', s), panel = $('.pscroll', s), foot = $('.pfoot', s);
  stage.innerHTML = top.innerHTML = panel.innerHTML = foot.innerHTML = '';
  const r = ROOM_ORDER[FG.room % ROOM_ORDER.length], spots = spotList(r), lvl = +SET.findLevel || 1;
  const g = { type: FG.type, friend: SET.friend, name: SET.name || 'Mochi', level: 1, col: BOOK ? BOOK.col : null, cover: { stickers: [] } };
  const p = { room: r, under: {}, focus: null, cut: {}, glued: {}, picGlued: {}, answers: {} };
  if (FG.type === 'A') { const fr = pick(spots); spots.forEach(t => p.under[t.id] = t === fr ? { k: 'friend' } : { k: 'thing', v: pick(t.things) }); }
  else { const acts = shuffle(ROOMS[r].acts); spots.forEach((t, i) => p.under[t.id] = { k: 'act', v: acts[i % acts.length] }); }
  const clue = findClue(FG.type, lvl, r, p.under, g.name); FG.tries = 0; FG.done = false; FG.clue = clue;
  const seg = el('div', 'seg3 two'); [['A', 'Find the friend'], ['B', 'Find the animal']].forEach(([k, l]) => { const b = el('button', 'segb' + (FG.type === k ? ' on' : ''), l); b.type = 'button'; b.addEventListener('click', () => { SFX.tap(); FG.type = k; findRound(); }); seg.appendChild(b); });
  top.innerHTML = `<h2>${ROOMS[r].title}</h2><p>Level ${lvl} · Read the clue. Lift as few flaps as you can.</p>`; top.appendChild(seg);
  const card = el('div', 'cluecard', `<span>Clue</span><p>${esc(clue.text)}</p>`); panel.appendChild(card);
  const info = el('div', 'findinfo', `<div class="tries">Tries: <b>0</b></div><div class="stars">${icon('star')}<b>${store.get('stars', 0)}</b></div>`); panel.appendChild(info);
  const res = el('div', 'findres'); panel.appendChild(res);
  foot.appendChild(btn('Next room', 'next', 'wide green', () => { FG.room++; findRound(); }));
  const wrap = el('div', 'fitbox'), frame = el('div', 'findframe'); wrap.appendChild(frame); stage.appendChild(wrap);
  const view = PageView(g, p); frame.appendChild(view.el); fitInto(wrap, frame, W0 / H0);
  view.onTap = sid => {
    if (view.open.has(sid) || FG.done) { if (!FG.done) return; view.setOpen(sid, !view.open.has(sid)); return; }
    FG.tries++; $('.tries b', info).textContent = FG.tries;
    const sp = ROOMS[r].spots[sid], u = p.under[sid], right = sid === clue.answer;
    view.setOpen(sid, true); view.surprise(sid);
    setTimeout(() => {
      if (!right) { bubble(view, sp, u.k === 'thing' ? `No! It's ${THINGS[u.v]}.` : `No! The ${ACTS[u.v].animal} is ${actIng(u.v)}.`, 'no'); SFX.oops(); return; }
      FG.done = true; const stars = FG.tries === 1 ? 3 : FG.tries === 2 ? 2 : 1;
      bubble(view, sp, FG.type === 'A' ? `Here it is! ${g.name} is ${phrase(sp)}.` : `Here it is!`, 'found');
      if (u.k === 'friend') view.friendJump(sid); else { SFX.jingle(); confetti(view.el, 20); }
      const award = n => {
        const before = stickersOpen(); store.set('stars', store.get('stars', 0) + n); $('.stars b', info).textContent = store.get('stars', 0);
        res.innerHTML = `<div class="won">${Array.from({ length: 3 }, (_, i) => `<i class="${i < stars ? 'on' : ''}">${icon('star')}</i>`).join('')}<p>${FG.tries === 1 ? 'First try! Amazing!' : `You found it in ${FG.tries} tries.`}</p></div>`;
        if (stickersOpen() > before && stickersOpen() <= STICKERS.length) { res.appendChild(el('p', 'newstk', 'New sticker for your cover!')); res.lastChild.prepend(stickerCanvas(STICKERS[stickersOpen() - 1], 54)); SFX.star(); }
      };
      if (clue.ask) {
        const q = el('div', 'askq', `<p><b>What is it doing?</b></p><div class="gopts"></div>`); res.appendChild(q);
        const opts = shuffle([u.v].concat(shuffle(spotList(r).map(t => p.under[t.id].v).filter(a => a !== u.v && !guessRight(a, u.v))).slice(0, 2)));
        opts.forEach(a => { const o = el('button', 'gopt', `<span class="gact">${ingHTML(ACTS[a].base)}</span><small>${ACTS[a].rest || '&nbsp;'}</small>`); o.type = 'button'; o.addEventListener('click', () => { const ok = a === u.v; SFX[ok ? 'star' : 'oops'](); q.innerHTML = `<p class="${ok ? 'good' : 'tips'}">${ok ? `Yes! It's ${actIng(u.v)}.` : `No, it isn't ${actIng(a)}. It's ${actIng(u.v)}.`}</p>`; award(stars + (ok ? 1 : 0)); }); $('.gopts', q).appendChild(o); });
      } else award(stars);
    }, 700);
  };
}
