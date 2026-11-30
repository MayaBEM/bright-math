/* ===== REWARDS + TEACHER MODE ===== */
SCREENS.rewards = (root) => {
  const render = () => {
    const un = unlockedList(), s = S.prog.stars;
    const nextCost = [].concat(THEMES.map((t) => t.cost), ART.STICKERS.map((t) => t.cost), Object.values(ART.CH).map((c) => c.cost)).filter((c) => c > s).sort((a, b) => a - b)[0];
    root.innerHTML = '<div class="rewards">' +
      '<div class="rhead card paper"><div class="bigstar"><svg viewBox="0 0 100 100"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#F6C343" stroke="#B9851C" stroke-width="3" stroke-linejoin="round"/></svg><b>' + s + '</b></div><div><h2>My stars</h2><p>' + (nextCost ? 'Earn <b>' + (nextCost - s) + '</b> more ' + (nextCost - s === 1 ? 'star' : 'stars') + ' to unlock the next prize.' : 'You have unlocked everything. Amazing!') + '</p><p class="small">Get stars in Practice and Games.</p></div></div>' +
      '<section class="card paper rsec"><h3>Friends</h3><div class="rchars">' + Object.keys(ART.CH).map((k) => { const c = ART.CH[k], ok = un.chars.includes(k); return '<button class="rchar' + (ok ? '' : ' locked') + (S.set.character === k ? ' on' : '') + '" data-c="' + k + '" ' + (ok ? '' : 'disabled') + '>' + ART.character(k, S.set.character === k ? 'happy' : 'idle') + '<b>' + c.name + '</b><small>' + (ok ? (S.set.character === k ? 'My helper' : 'Choose') : c.cost + ' stars') + '</small></button>'; }).join('') + '</div></section>' +
      '<section class="card paper rsec"><h3>Clock designs</h3><div class="rthemes">' + THEMES.map((t) => { const ok = un.themes.includes(t.id); return '<button class="rtheme' + (ok ? '' : ' locked') + (S.set.theme === t.id ? ' on' : '') + '" data-t="' + t.id + '" ' + (ok ? '' : 'disabled') + '><span class="rtclock" data-th="' + t.id + '"></span><b>' + t.name + '</b><small>' + (ok ? (S.set.theme === t.id ? 'In use' : 'Use') : t.cost + ' stars') + '</small></button>'; }).join('') + '</div></section>' +
      '<section class="card paper rsec stickerbook"><span class="washi w1"></span><span class="washi w2"></span><h3>Sticker book</h3><div class="rstickers">' + ART.STICKERS.map((st) => { const ok = un.stickers.includes(st.id); return '<div class="rstk' + (ok ? '' : ' locked') + '">' + ART.sticker(st.id, !ok) + '<small>' + (ok ? st.name : st.cost + ' stars') + '</small></div>'; }).join('') + '</div></section></div>';
    $$('.rtclock', root).forEach((e) => { const c = new PaperClock(e, clockOpts({ theme: e.dataset.th, mini: true, face: 'classic', minuteNums: false })); c.setTime(10 * 60 + 10); });
    $$('.rchar', root).forEach((b) => b.onclick = () => { if (b.disabled) return; S.set.character = b.dataset.c; save(); SFX.play('pop'); render(); });
    $$('.rtheme', root).forEach((b) => b.onclick = () => { if (b.disabled) return; S.set.theme = b.dataset.t; save(); SFX.play('pop'); render(); });
    $$('.rstk:not(.locked)', root).forEach((e) => e.onclick = () => { e.classList.remove('wiggle'); void e.offsetWidth; e.classList.add('wiggle'); SFX.play('pop'); });
  };
  render();
};

const TIP_EXTRA = [
  { th: 'สลับ "past" กับ "to": ให้ดูว่าเข็มนาทีอยู่ครึ่งขวา (past) หรือครึ่งซ้าย (to) ของหน้าปัด ใช้ Show me → "Past and to" ช่วยสอน', en: 'Mixing up "past" and "to": check which half of the clock the minute hand is on, right (past) or left (to). Use "Show me: Past and to".' },
  { th: 'อ่านเข็มชั่วโมงผิดก่อนครึ่งชั่วโมง: เช่น 2:20 เด็กอาจอ่านเป็น "twenty past three" เพราะเห็นเข็มชั่วโมงใกล้เลข 3 ให้ชี้ว่าเข็มเพิ่งผ่านเลข 2 มาเท่านั้น', en: 'Reading the hour hand wrongly: at 2:20 some children say "twenty past three". Point out that the hour hand has only just passed 2.' },
  { th: 'สอนออนไลน์ผ่าน Zoom: กด Full screen แล้วใช้หน้า Teach กดปุ่ม Hide answers เพื่อซ่อนเวลาดิจิทัลและคำอ่าน ลากเข็มให้เด็กดูและให้เด็กพูดเวลาเองก่อน แล้วค่อยกด Show answers เพื่อเฉลย', en: 'Teaching on Zoom: press Full screen and open Teach. Press Hide answers, move the hands and let the children say the time first, then press Show answers to check.' },
  { th: 'เด็กเล็กเริ่มจากโหมด Hour hand only เพื่อฝึกพูด "about three o\'clock" ก่อน แล้วค่อยเพิ่มเข็มนาที', en: 'Start young children with "Hour hand only" to practise "about three o\'clock", then add the minute hand.' }
];

SCREENS.teacher = (root) => {
  let tab = 'clock';
  const render = () => {
    const tabs = [['clock', 'Clock and words'], ['practice', 'Practice and games'], ['results', 'Results'], ['tips', 'Teacher tips'], ['pin', 'PIN and reset']];
    root.innerHTML = '<div class="teacher"><div class="ttabs">' + tabs.map(([k, l]) => '<button class="ttab' + (tab === k ? ' on' : '') + '" data-tab="' + k + '">' + l + '</button>').join('') + '</div><div class="tbody card paper"></div></div>';
    $$('.ttab', root).forEach((b) => b.onclick = () => { tab = b.dataset.tab; SFX.play('tap'); render(); });
    const body = $('.tbody', root);
    if (tab === 'clock') {
      body.innerHTML = '<div class="optrow"><span>Children can open Clock options</span><div class="seg" id="lockSeg"><button class="segb' + (!S.set.lockOptions ? ' on' : '') + '" data-v="0">Yes</button><button class="segb' + (S.set.lockOptions ? ' on' : '') + '" data-v="1">No, ask for PIN</button></div></div><div id="tOpts"></div>';
      $$('#lockSeg .segb', body).forEach((b) => b.onclick = () => { S.set.lockOptions = b.dataset.v === '1'; save(); render(); });
      renderOptions($('#tOpts', body), () => {});
    } else if (tab === 'practice') {
      const seg = (id, items, cur) => '<div class="seg" id="' + id + '">' + items.map(([v, l]) => '<button class="segb' + (String(cur) === String(v) ? ' on' : '') + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
      body.innerHTML = '<h3>Level</h3><div class="levels">' + LEVELS.map((l) => '<button class="lvl' + (S.set.level === l.n ? ' on' : '') + '" data-l="' + l.n + '"><b>' + l.name + '</b><small>' + l.sub + '</small></button>').join('') + '</div>' +
        '<div class="optrow"><span>Questions in a round</span>' + seg('qc', [[5, '5'], [10, '10'], [15, '15'], [20, '20']], S.set.qCount) + '</div>' +
        '<div class="optrow"><span>Answers</span>' + seg('am', [['choose', 'Tap to choose'], ['type', 'Type the answer']], S.set.answerMode) + '</div>' +
        '<h3>Practice types</h3><div class="chkgrid">' + Object.keys(QT).map((k) => '<label class="chk"><input type="checkbox" data-type="' + k + '"' + (S.set.types[k] ? ' checked' : '') + '><span class="box"></span><span><b>' + QT[k].name + '</b></span></label>').join('') + '</div>' +
        '<h3>Games</h3><div class="chkgrid">' + [['cuckoo', 'Cuckoo Clock Race'], ['tom', 'What Time Is Tom?'], ['bingo', 'Time Bingo']].map(([k, n]) => '<label class="chk"><input type="checkbox" data-game="' + k + '"' + (S.set.games[k] ? ' checked' : '') + '><span class="box"></span><span><b>' + n + '</b></span></label>').join('') + '</div>' +
        '<div class="optrow"><span>Cuckoo race time</span>' + seg('rt', [[20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s']], S.set.raceTime) + '</div>';
      $$('.lvl', body).forEach((b) => b.onclick = () => { S.set.level = +b.dataset.l; save(); render(); });
      $$('#qc .segb', body).forEach((b) => b.onclick = () => { S.set.qCount = +b.dataset.v; save(); render(); });
      $$('#am .segb', body).forEach((b) => b.onclick = () => { S.set.answerMode = b.dataset.v; save(); render(); });
      $$('#rt .segb', body).forEach((b) => b.onclick = () => { S.set.raceTime = +b.dataset.v; save(); render(); });
      $$('[data-type]', body).forEach((c) => c.onchange = () => { S.set.types[c.dataset.type] = c.checked; if (!Object.values(S.set.types).some(Boolean)) { S.set.types[c.dataset.type] = true; c.checked = true; toast('Keep at least one practice type.'); } save(); });
      $$('[data-game]', body).forEach((c) => c.onchange = () => { S.set.games[c.dataset.game] = c.checked; save(); });
    } else if (tab === 'results') {
      const R = S.prog.results;
      const name = (t) => t.startsWith('test:') ? 'Mini test: ' + ((LESSONS.find((l) => l.id === t.slice(5)) || {}).title || '') : t === 'fix' ? 'Fix my mistakes' : t === 'mixed' ? 'Mixed round' : t.startsWith('game:') ? { cuckoo: 'Cuckoo Clock Race', tom: 'What Time Is Tom?', bingo: 'Time Bingo' }[t.slice(5)] : (QT[t] ? QT[t].name : t);
      const by = {};
      R.forEach((r) => { if (r.type.startsWith('game:')) return; const k = name(r.type); by[k] = by[k] || { s: 0, t: 0, n: 0 }; by[k].s += r.score; by[k].t += r.total; by[k].n++; });
      body.innerHTML = '<h3>Summary</h3>' + (Object.keys(by).length ? '<table class="rtable"><tr><th>Practice</th><th>Rounds</th><th>Correct</th></tr>' + Object.keys(by).map((k) => '<tr><td>' + k + '</td><td>' + by[k].n + '</td><td><span class="pbar"><i style="width:' + Math.round(by[k].s / by[k].t * 100) + '%"></i></span> ' + Math.round(by[k].s / by[k].t * 100) + '%</td></tr>').join('') + '</table>' : '<p class="muted">No practice rounds yet.</p>') +
        '<p>Mistakes waiting in "Fix my mistakes": <b>' + S.prog.mistakes.length + '</b> · Stars: <b>' + S.prog.stars + '</b></p>' +
        '<h3>Recent rounds</h3>' + (R.length ? '<table class="rtable"><tr><th>Date</th><th>Activity</th><th>Level</th><th>Score</th></tr>' + R.slice(0, 40).map((r) => { const d = new Date(r.date); return '<tr><td>' + d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</td><td>' + name(r.type) + '</td><td>' + r.level + '</td><td>' + r.score + ' / ' + r.total + '</td></tr>'; }).join('') + '</table>' : '<p class="muted">Nothing yet.</p>') +
        '<p class="small muted">Results are saved in this browser on this device only.</p>';
    } else if (tab === 'tips') {
      const L = S.set.tipLang;
      body.innerHTML = '<div class="optrow"><span>Language</span><div class="seg" id="tl"><button class="segb' + (L === 'th' ? ' on' : '') + '" data-v="th">ภาษาไทย</button><button class="segb' + (L === 'en' ? ' on' : '') + '" data-v="en">English</button></div></div>' +
        '<div class="tips">' + LESSONS.map((l, i) => '<div class="tip"><span class="washi w1"></span><h4>Lesson ' + (i + 1) + ': ' + l.title + '</h4><p lang="' + L + '">' + (L === 'th' ? l.tipTh : l.tipEn) + '</p></div>').join('') +
        TIP_EXTRA.map((t) => '<div class="tip"><span class="washi w2"></span><h4>' + (L === 'th' ? 'เคล็ดลับ' : 'Tip') + '</h4><p lang="' + L + '">' + t[L] + '</p></div>').join('') + '</div>';
      $$('#tl .segb', body).forEach((b) => b.onclick = () => { S.set.tipLang = b.dataset.v; save(); render(); });
    } else if (tab === 'pin') {
      body.innerHTML = '<h3>Change the teacher PIN</h3><div class="optrow"><input class="tin num" id="np" type="password" inputmode="numeric" maxlength="8" placeholder="new PIN"><button class="btn small yellow" id="npGo">Save PIN</button></div>' +
        '<h3>Reset</h3><p>Reset clears stars, results and mistakes on this device. Settings stay the same.</p><div class="optrow"><button class="btn small red" id="rsProg">Reset progress</button><button class="btn small white" id="rsSet">Reset settings to default</button></div>';
      $('#npGo', body).onclick = () => { const v = $('#np', body).value.trim(); if (!/^\d{4,8}$/.test(v)) { toast('Use 4 to 8 numbers.'); return; } S.set.pin = v; save(); toast('PIN saved.'); $('#np', body).value = ''; };
      $('#rsProg', body).onclick = () => {
        const b = modal('<h2 class="mtitle">Reset progress?</h2><p>This clears all stars, results and mistakes on this device.</p><div class="endbtns"><button class="btn red" id="yes">Yes, reset</button><button class="btn white" id="no">Cancel</button></div>');
        $('#yes', b).onclick = () => { S.prog = { stars: 0, results: [], mistakes: [], seen: {} }; S.set.theme = 'lemon'; S.set.character = 'cat'; save(); updateStarBadge(); closeModal(); toast('Progress reset.'); render(); };
        $('#no', b).onclick = closeModal;
      };
      $('#rsSet', body).onclick = () => { const pin = S.set.pin; S.set = Object.assign({}, DEFAULTS, { pin, types: Object.assign({}, DEFAULTS.types), games: Object.assign({}, DEFAULTS.games), styles: DEFAULTS.styles.slice() }); save(); toast('Settings reset.'); render(); };
    }
  };
  render();
  return {};
};
