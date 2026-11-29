/* ===== GAMES ===== */
SCREENS.games = (root) => {
  const g = S.set.games;
  const list = [
    ['cuckoo', 'Cuckoo Clock Race', 'Set the clock before the cuckoo bird pops out!', ART.cuckooHouse('menuic')],
    ['tom', 'What Time Is Tom?', 'Drag the right clock to each friend.', ART.character('cat', 'happy')],
    ['bingo', 'Time Bingo', 'Mark the times you hear. Play with the whole class!', '<svg viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" fill="#FFF8E4"/>' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => '<rect x="' + (12 + c * 28) + '" y="' + (12 + r * 28) + '" width="24" height="24" fill="' + ((r + c) % 2 ? '#9AD2F2' : '#FFD84D') + '"/>').join('')).join('') + '<circle cx="50" cy="50" r="10" fill="#E0412F" opacity=".85"/><circle cx="22" cy="22" r="10" fill="#E0412F" opacity=".85"/><circle cx="78" cy="78" r="10" fill="#E0412F" opacity=".85"/></svg>']
  ].filter((x) => g[x[0]]);
  root.innerHTML = '<div class="games"><div class="pagehead"><h2 class="ptitle">Games</h2><p>Level ' + S.set.level + ' (' + LEVELS[S.set.level - 1].sub + '). Change the level in Practice or Teacher mode.</p></div><div class="ggrid">' +
    (list.length ? list.map(([k, t, d, ic]) => '<button class="gcard paper" data-g="' + k + '"><span class="gic">' + ic + '</span><b>' + t + '</b><small>' + d + '</small></button>').join('') : '<p class="paper card">The teacher has turned the games off.</p>') + '</div></div>';
  $$('.gcard', root).forEach((b) => b.onclick = () => { SFX.play('tap'); go(b.dataset.g); });
};

/* ---------- CUCKOO CLOCK RACE ---------- */
SCREENS.cuckoo = (root) => {
  const level = S.set.level, rounds = 8, limit = S.set.raceTime;
  let round = 0, stars = 0, timer = null, tLeft = 0, target = 0, live = false;
  root.innerHTML = '<div class="race"><div class="racehouse card paper"><div class="rh">' + ART.cuckooHouse('race') + '</div><div class="fuse"><i></i></div><div class="rtime"></div><div class="rstars"></div></div>' +
    '<div class="racemain card paper"><div class="rtop"><span class="rround"></span></div><h2 class="qq rtarget"></h2><div class="qclock big"></div><div class="qbtns"><button class="btn green big" id="cuck">Cuckoo! Check</button></div></div></div>';
  const house = $('.rh .cuckoo', root);
  const c = new PaperClock($('.qclock', root), clockOpts({ interactive: true, snap: level <= 3 ? 5 : 1 }));
  const tstars = () => { $('.rstars', root).innerHTML = Array.from({ length: rounds }, (_, i) => '<svg viewBox="0 0 100 100" class="' + (i < stars ? 'on' : '') + '"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z"/></svg>').join(''); };
  const style = answerStyle();
  const next = () => {
    if (round >= rounds) return end();
    round++; live = true;
    target = randTime(level) % 720;
    root.dataset.target = target;
    let st = (target + 200 + rnd(4) * 60) % 720; if (st === target) st = (st + 60) % 720;
    c.o.locked = false; c.setTime(st);
    house.classList.remove('pop', 'sleepy');
    $('.rround', root).textContent = 'Round ' + round + ' of ' + rounds;
    const showDigital = style === 'num' || (level >= 3 && rnd(3) === 0);
    $('.rtarget', root).innerHTML = 'Set the clock to <b class="target">' + (showDigital ? '<span class="wh">' + TW.h12(TW.hh(target)) + '</span>:<span class="wm">' + TW.pad(TW.mm(target)) + '</span>' : timeTextHTML(target, style)) + '</b>';
    tLeft = limit;
    $('.fuse i', root).style.transition = 'none'; $('.fuse i', root).style.width = '100%';
    $('#cuck', root).disabled = false;
    clearInterval(timer);
    let tick = 0;
    timer = setInterval(() => {
      tLeft -= 0.5;
      $('.fuse i', root).style.transition = 'width .5s linear';
      $('.fuse i', root).style.width = Math.max(0, tLeft / limit * 100) + '%';
      $('.rtime', root).textContent = Math.ceil(tLeft) + ' s';
      if (tick++ % 2 === 0) SFX.play(tick % 4 < 2 ? 'tick' : 'tock');
      if (tLeft <= 0) timeout();
    }, 500);
    $('.rtime', root).textContent = limit + ' s';
  };
  const timeout = () => {
    clearInterval(timer); live = false; c.o.locked = true; $('#cuck', root).disabled = true;
    house.classList.add('pop', 'sleepy'); SFX.play('cuckoo');
    c.setTime(target, { animate: true, dur: 900 });
    toast('Time is up! This is ' + timeText(target, style) + '.');
    setTimeout(next, 2600);
  };
  $('#cuck', root).onclick = () => {
    if (!live) return;
    const got = c.getTime();
    const ok = (got % 720) === target && (S.set.geared || c.hourHandOK(target));
    if (ok) {
      clearInterval(timer); live = false; c.o.locked = true; $('#cuck', root).disabled = true;
      house.classList.remove('pop'); void house.offsetWidth; house.classList.add('pop');
      SFX.play('cuckoo'); setTimeout(() => SFX.play('correct'), 700);
      stars++; tstars(); starBurst($('.rh', root), 1);
      setTimeout(next, 1700);
    } else {
      SFX.play('wrong');
      $('.racemain', root).classList.remove('shake'); void root.offsetWidth; $('.racemain', root).classList.add('shake');
      toast((got % 60) !== (target % 60) ? 'Check the long blue minute hand.' : 'Check the short red hour hand.');
    }
  };
  const end = () => {
    clearInterval(timer);
    SFX.play('fanfare'); confetti(60);
    const earned = Math.max(1, Math.round(stars / 2));
    addStars(earned);
    S.prog.results.unshift({ type: 'game:cuckoo', level, score: stars, total: rounds, date: new Date().toISOString() }); save();
    modal('<div class="endcard"><div class="endhouse">' + ART.cuckooHouse('pop') + '</div><h2>' + (stars >= 6 ? 'Cuckoo champion!' : 'Well played!') + '</h2><p class="endscore">You set <b>' + stars + '</b> of <b>' + rounds + '</b> clocks in time.</p><p>You earned <b>' + earned + '</b> ' + (earned === 1 ? 'star' : 'stars') + '.</p><div class="endbtns"><button class="btn yellow" id="ag">Play again</button><button class="btn white" id="gm">Games</button></div></div>', { close: false });
    $('#ag').onclick = () => { closeModal(); go('cuckoo'); };
    $('#gm').onclick = () => { closeModal(); go('games'); };
  };
  tstars();
  modal('<div class="endcard"><h2>Cuckoo Clock Race</h2><p>Set the clock before the time runs out.<br>Press <b>Cuckoo! Check</b> when you are ready.</p><p class="small">' + rounds + ' rounds · ' + limit + ' seconds each</p><div class="endbtns"><button class="btn green big" id="goRace">Start</button></div></div>', { close: false });
  $('#goRace').onclick = () => { closeModal(); SFX.play('tap'); next(); };
  return { destroy() { clearInterval(timer); } };
};

/* ---------- WHAT TIME IS TOM? ---------- */
SCREENS.tom = (root) => {
  const level = S.set.level, rounds = 5;
  let round = 0, perfect = 0;
  const FRIENDS = ['cat', 'bear', 'bunny', 'owl', 'fox', 'penguin'];
  const THIRD = { wake: 'gets up at', breakfast: 'has breakfast at', school: 'goes to school at', lunch: 'has lunch at', play: 'plays in the park at', homework: 'does homework at', dinner: 'has dinner at', bath: 'has a bath at', read: 'reads a story at', sleep: 'goes to bed at' };
  const STORY = [
    ['wake', 'gets up at'], ['breakfast', 'has breakfast at'], ['school', 'goes to school at'], ['lunch', 'has lunch at'],
    ['play', 'plays in the park at'], ['homework', 'does homework at'], ['dinner', 'has dinner at'], ['bath', 'has a bath at'], ['read', 'reads a book at'], ['sleep', 'goes to bed at']
  ];
  root.innerHTML = '<div class="tomgame"><div class="tomhead"><h2 class="qq">Drag the right clock to each friend.</h2><span class="rround"></span></div><div class="tomfriends"></div><div class="tombank"></div><div class="qbtns"><button class="btn green" id="tchk" disabled>Check</button></div></div>';
  const style = answerStyle();
  const next = () => {
    if (round >= rounds) return end();
    round++;
    $('.rround', root).textContent = 'Round ' + round + ' of ' + rounds;
    const who = shuffle(FRIENDS).slice(0, 3);
    /* realistic times for each activity (from the daily routine ranges) */
    const mins = S.set.hourOnly ? [0] : levelMinutes(level);
    let acts, ts, guard = 0;
    do {
      acts = shuffle(ROUTINE).slice(0, 3);
      ts = acts.map((r) => { const c = []; for (let t = r.lo - 30; t <= r.hi + 30; t++) if (mins.includes(t % 60)) c.push(t); return pick(c); });
      guard++;
    } while (guard < 50 && new Set(ts.map((t) => t % 720)).size < 3);
    let g2 = 0; while (ts.length < 4 && g2++ < 200) { const t = randTime(level); if (!ts.some((x) => x % 720 === t % 720)) ts.push(t); }
    const fr = $('.tomfriends', root); fr.innerHTML = '';
    who.forEach((k, i) => {
      const ch = ART.CH[k];
      const d = h('div', { class: 'friend paper' }, '<div class="fchar">' + ART.character(k, 'idle') + '</div><div class="fsay"><span class="fpic">' + ART.icon(acts[i].k) + '</span><p><b>' + ch.name + '</b> ' + THIRD[acts[i].k] + ' <b>' + timeTextHTML(ts[i], style) + '</b>.</p></div><div class="dslot tslot" data-i="' + i + '"><span class="ph">clock here</span></div>');
      d.dataset.k = k;
      fr.appendChild(d);
    });
    const bank = $('.tombank', root); bank.innerHTML = '';
    shuffle([0, 1, 2, 3]).forEach((i) => {
      const card = h('div', { class: 'dcard tclock', 'data-i': i });
      bank.appendChild(card);
      if (level >= 4 && i % 2 === 1) card.innerHTML = digitalHTML(ts[i], false).replace(/<span class="dap">[^<]*<\/span>/, '');
      else miniClock(card, ts[i]);
    });
    delete root.querySelector('.tomgame').dataset.locked;
    $('#tchk', root).disabled = true;
  };
  const game = $('.tomgame', root);
  const upd = () => { $('#tchk', root).disabled = $$('.tslot', root).some((s) => !s.querySelector('.dcard')); $$('.tslot', root).forEach((s) => { s.querySelector('.ph').style.display = s.querySelector('.dcard') ? 'none' : ''; }); };
  makeDnD(game, {
    onPlace: (card, slot) => { const old = slot.querySelector('.dcard'); if (old) $('.tombank', root).appendChild(old); slot.appendChild(card); SFX.play('pop'); upd(); },
    onReturn: (card) => { $('.tombank', root).appendChild(card); upd(); }
  });
  $('#tchk', root).onclick = () => {
    game.dataset.locked = '1'; $('#tchk', root).disabled = true;
    let all = true;
    $$('.friend', root).forEach((f) => {
      const s = $('.tslot', f), c = s.querySelector('.dcard');
      const ok = c && c.dataset.i === s.dataset.i;
      s.classList.add(ok ? 'right' : 'wrong'); if (!ok) all = false;
      $('.fchar', f).innerHTML = ART.character(f.dataset.k, ok ? 'happy' : 'think');
    });
    if (all) { perfect++; SFX.play('correct'); starBurst($('.tomfriends', root), 1); confetti(20); }
    else SFX.play('wrong');
    setTimeout(() => {
      if (!all) {
        $$('.friend', root).forEach((f) => { const s = $('.tslot', f); const right = $('.tclock[data-i="' + s.dataset.i + '"]', root); if (right && right.parentNode !== s) { const cur = s.querySelector('.dcard'); if (cur) $('.tombank', root).appendChild(cur); s.appendChild(right); s.classList.remove('wrong'); s.classList.add('fixed'); } });
        toast('Here are the right clocks.');
        setTimeout(next, 2600);
      } else setTimeout(next, 1200);
    }, 900);
  };
  const end = () => {
    SFX.play('fanfare'); confetti(60);
    const earned = Math.max(1, perfect);
    addStars(earned);
    S.prog.results.unshift({ type: 'game:tom', level, score: perfect, total: rounds, date: new Date().toISOString() }); save();
    modal('<div class="endcard"><div class="endchars">' + ART.character('cat', 'happy') + ART.character('bear', 'happy') + ART.character('bunny', 'happy') + '</div><h2>Thank you for helping!</h2><p class="endscore"><b>' + perfect + '</b> of <b>' + rounds + '</b> rounds all correct.</p><p>You earned <b>' + earned + '</b> ' + (earned === 1 ? 'star' : 'stars') + '.</p><div class="endbtns"><button class="btn yellow" id="ag">Play again</button><button class="btn white" id="gm">Games</button></div></div>', { close: false });
    $('#ag').onclick = () => { closeModal(); go('tom'); };
    $('#gm').onclick = () => { closeModal(); go('games'); };
  };
  next();
  return {};
};

/* ---------- TIME BINGO ---------- */
function bingoPool(code, level) {
  const r = seeded(code * 7919 + level);
  const mins = levelMinutes(level);
  const all = [];
  for (let hr = 1; hr <= 12; hr++) mins.forEach((m) => all.push((hr % 12) * 60 + m));
  return sshuffle(all, r).slice(0, Math.min(24, all.length));
}
function bingoCard(code, level, cardNo, size) {
  const pool = bingoPool(code, level);
  const r = seeded(code * 31 + cardNo * 1009 + size);
  return sshuffle(pool, r).slice(0, size * size);
}
function bingoLines(size) {
  const L = [];
  for (let i = 0; i < size; i++) { L.push(Array.from({ length: size }, (_, j) => i * size + j)); L.push(Array.from({ length: size }, (_, j) => j * size + i)); }
  L.push(Array.from({ length: size }, (_, j) => j * size + j)); L.push(Array.from({ length: size }, (_, j) => j * size + (size - 1 - j)));
  return L;
}
SCREENS.bingo = (root) => {
  const level = S.set.level;
  const st = { size: 3, show: 'clock', code: 100 + rnd(900), card: 1 + rnd(99) };
  const setup = () => {
    root.innerHTML = '<div class="bingo"><div class="card paper bsetup"><h2 class="ptitle">Time Bingo</h2>' +
      '<p>Everyone with the same <b>game number</b> plays the same game. Each child picks a different <b>card number</b> (for example, their class number).</p>' +
      '<div class="optrow"><span>Card size</span><div class="seg" id="bsz"><button class="segb' + (st.size === 3 ? ' on' : '') + '" data-v="3">3 × 3</button><button class="segb' + (st.size === 4 ? ' on' : '') + '" data-v="4">4 × 4</button></div></div>' +
      '<div class="optrow"><span>Squares show</span><div class="seg" id="bsh"><button class="segb' + (st.show === 'clock' ? ' on' : '') + '" data-v="clock">Clocks</button><button class="segb' + (st.show === 'digital' ? ' on' : '') + '" data-v="digital">Digital</button><button class="segb' + (st.show === 'words' ? ' on' : '') + '" data-v="words">Words</button></div></div>' +
      '<div class="optrow"><span>Game number</span><input class="tin num" id="bcode" type="number" min="100" max="999" value="' + st.code + '"></div>' +
      '<div class="optrow"><span>Card number</span><input class="tin num" id="bcard" type="number" min="1" max="999" value="' + st.card + '"></div>' +
      '<p class="small">Level ' + level + ': ' + LEVELS[level - 1].sub + '</p>' +
      '<div class="bmodes"><button class="btn green" data-m="solo">Play here (the app calls the times)</button><button class="btn blue" data-m="card">My card only (teacher calls)</button><button class="btn orange" data-m="caller">Teacher caller screen</button></div></div></div>';
    $$('#bsz .segb', root).forEach((b) => b.onclick = () => { st.size = +b.dataset.v; $$('#bsz .segb', root).forEach((x) => x.classList.toggle('on', x === b)); SFX.play('tap'); });
    $$('#bsh .segb', root).forEach((b) => b.onclick = () => { st.show = b.dataset.v; $$('#bsh .segb', root).forEach((x) => x.classList.toggle('on', x === b)); SFX.play('tap'); });
    $$('[data-m]', root).forEach((b) => b.onclick = () => {
      st.code = Math.max(1, Math.min(999, parseInt($('#bcode', root).value, 10) || 100));
      st.card = Math.max(1, Math.min(999, parseInt($('#bcard', root).value, 10) || 1));
      SFX.play('tap'); play(b.dataset.m);
    });
  };
  const cellHTML = (t) => {
    if (st.show === 'digital') return '<span class="bdig">' + TW.digital12(t) + '</span>';
    if (st.show === 'words') return '<span class="bword">' + TW.esc(timeText(t, answerStyle() === 'num' ? 'pastto' : answerStyle())) + '</span>';
    return '<span class="bclk" data-t="' + t + '"></span>';
  };
  const callHTML = (t, teacher) => '<div class="bcalltext">' + TW.html(TW.sayTokens(answerStyle() === 'num' ? 'pastto' : answerStyle(), t, wordOpts())) + '</div>' + (teacher || st.show !== 'digital' ? '<div class="bcalldig">' + TW.digital12(t) + '</div>' : '');
  const play = (mode) => {
    const pool = bingoPool(st.code, level);
    const order = sshuffle(pool, seeded(st.code * 13 + 5));
    let calls = 0;
    const called = () => order.slice(0, calls);
    if (mode === 'caller') {
      root.innerHTML = '<div class="bingo caller"><div class="card paper bcall"><div class="bhead"><b>Game ' + st.code + '</b> · Level ' + level + ' · ' + pool.length + ' times</div><div class="bcallbig"><span class="muted">Press Call to start.</span></div><div class="qbtns"><button class="btn green big" id="bcall">Call a time</button><button class="btn white" id="bshowclk">Show clock</button></div><div class="bcallclock hide"></div></div>' +
        '<div class="card paper blist"><h3>Called times</h3><div class="bcalled"></div><h3>Check a card</h3><div class="optrow"><input class="tin num" id="bchk" type="number" min="1" max="999" placeholder="card no."><button class="btn small yellow" id="bchkgo">Check</button></div><div class="bchkres"></div><button class="btn small white" id="bnew">New game</button></div></div>';
      let clk = null;
      $('#bcall', root).onclick = () => {
        if (calls >= order.length) { toast('All the times have been called.'); return; }
        calls++; const t = order[calls - 1];
        $('.bcallbig', root).innerHTML = callHTML(t, true); SFX.play('chime');
        $('.bcalled', root).insertAdjacentHTML('afterbegin', '<span class="bcd popin">' + TW.digital12(t) + '</span>');
        if (clk) clk.setTime(t, { animate: true, dur: 600 });
      };
      $('#bshowclk', root).onclick = () => { const host = $('.bcallclock', root); host.classList.toggle('hide'); if (!clk) clk = miniClock(host, calls ? order[calls - 1] : 0); else if (calls) clk.setTime(order[calls - 1]); };
      $('#bchkgo', root).onclick = () => {
        const no = parseInt($('#bchk', root).value, 10); if (!no) return;
        const cells = bingoCard(st.code, level, no, st.size), cs = called();
        const marked = cells.map((t) => cs.includes(t));
        const win = bingoLines(st.size).some((l) => l.every((i) => marked[i]));
        $('.bchkres', root).innerHTML = '<div class="bmini" style="--n:' + st.size + '">' + cells.map((t, i) => '<span class="' + (marked[i] ? 'on' : '') + '">' + TW.digital12(t) + '</span>').join('') + '</div><p>' + (win ? '<b class="okmark">BINGO! Card ' + no + ' has a line.</b>' : '<b class="nomark">No line yet on card ' + no + '.</b>') + '</p>';
        SFX.play(win ? 'fanfare' : 'tap');
      };
      $('#bnew', root).onclick = () => { st.code = 100 + rnd(900); setup(); };
      return;
    }
    const cells = bingoCard(st.code, level, st.card, st.size);
    const marked = cells.map(() => false);
    root.innerHTML = '<div class="bingo playing ' + mode + '"><div class="card paper bboard"><div class="bhead"><b>Card ' + st.card + '</b> · Game ' + st.code + '</div><div class="bgrid" style="--n:' + st.size + '">' +
      cells.map((t, i) => '<button class="bcell" data-i="' + i + '">' + cellHTML(t) + '<span class="bdot"></span></button>').join('') + '</div></div>' +
      (mode === 'solo' ? '<div class="card paper bcall"><div class="bcallbig"><span class="muted">Press Call a time to start.</span></div><div class="qbtns"><button class="btn green big" id="bcall">Call a time</button></div><div class="bcalled"></div></div>'
        : '<div class="card paper bcall"><p>Listen to your teacher. Tap the time you hear.</p><p class="small">Tap again to take a marker off.</p></div>') + '</div>';
    $$('.bclk', root).forEach((e) => miniClock(e, +e.dataset.t));
    const checkWin = () => {
      const lines = bingoLines(st.size).filter((l) => l.every((i) => marked[i]));
      if (lines.length) {
        lines[0].forEach((i) => $('.bcell[data-i="' + i + '"]', root).classList.add('win'));
        SFX.play('fanfare'); confetti(70);
        if (!root.dataset.won) { root.dataset.won = '1'; addStars(2); starBurst($('.bgrid', root), 2); S.prog.results.unshift({ type: 'game:bingo', level, score: 1, total: 1, date: new Date().toISOString() }); save(); }
        setTimeout(() => {
          modal('<div class="endcard"><h2>BINGO!</h2><p>You made a line' + (mode === 'solo' ? ' after <b>' + calls + '</b> calls' : '') + '!</p>' + (mode === 'card' ? '<p class="small">Tell your teacher your card number: <b>' + st.card + '</b>.</p>' : '') + '<div class="endbtns"><button class="btn yellow" id="bag">New card</button><button class="btn white" id="bkeep">Keep playing</button></div></div>');
          $('#bag').onclick = () => { closeModal(); st.card = 1 + rnd(99); st.code = mode === 'solo' ? 100 + rnd(900) : st.code; play(mode); };
          $('#bkeep').onclick = closeModal;
        }, 700);
      }
    };
    $$('.bcell', root).forEach((b) => b.onclick = () => {
      const i = +b.dataset.i, t = cells[i];
      if (marked[i]) { marked[i] = false; b.classList.remove('on'); SFX.play('tap'); return; }
      if (mode === 'solo' && !called().includes(t)) { SFX.play('wrong'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); toast('That time has not been called yet.'); return; }
      marked[i] = true; b.classList.add('on'); SFX.play('pop'); checkWin();
    });
    if (mode === 'solo') {
      $('#bcall', root).onclick = () => {
        if (calls >= order.length) { toast('All the times have been called.'); return; }
        calls++; const t = order[calls - 1];
        $('.bcallbig', root).innerHTML = callHTML(t); SFX.play('chime');
        $('.bcalled', root).insertAdjacentHTML('afterbegin', '<span class="bcd popin">' + TW.digital12(t) + '</span>');
      };
    }
  };
  setup();
  return {};
};
