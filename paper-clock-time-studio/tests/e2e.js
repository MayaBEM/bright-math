/* End-to-end check of every screen with Playwright.
   Run: node tests/e2e.js   (needs the built ../Paper-Clock-Time-Studio.html) */
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../../Paper-Clock-Time-Studio.html');
let fails = 0, passes = 0;
const ok = (cond, what) => { if (cond) passes++; else { fails++; console.log('FAIL:', what); } };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('PAGEERR ' + e.message));
  await p.goto(URL);
  await p.waitForTimeout(400);
  const ev = (fn, arg) => p.evaluate(fn, arg);
  const wait = (ms) => p.waitForTimeout(ms);

  /* ---------- 1. hands, digital and words for every minute of the day ---------- */
  await ev(() => go('teach'));
  await wait(300);
  const handRes = await ev(() => {
    const B = CUR.board; const bad = [];
    S.set.styles = ['oclock', 'pastto', 'digital', 'ampm', 'h24', 'military', 'special'];
    for (let t = 0; t < 1440; t++) {
      B.clock.setTime(t); B.update(t, true);
      const hA = +B.clock.svg.dataset.hang, mA = +B.clock.svg.dataset.mang;
      const wantH = ((t % 720) / 60) * 30, wantM = (t % 60) * 6;
      if (Math.abs(hA - wantH) > 0.01 || Math.abs(mA - wantM) > 0.01) bad.push('angle ' + t + ' ' + hA + ' ' + mA);
      const tr = B.clock.hourG.getAttribute('transform');
      if (tr !== 'rotate(' + wantH.toFixed(2) + ')') bad.push('transform ' + t + ' ' + tr);
      const dg = document.querySelector('.digihost .digi');
      const txt = dg.textContent.replace(/\s/g, '');
      const want12 = TW.h12(TW.hh(t)) + ':' + TW.pad(TW.mm(t)) + TW.ampm(t);
      if (txt !== want12) bad.push('digital ' + t + ' ' + txt);
      const rows = Array.from(document.querySelectorAll('.wordhost .wrow')).map((r) => r.querySelector('.wlines').textContent);
      const want = TW.STYLES.map((s) => TW.lines(s.id, t, wordOpts()).map(TW.text).join(''));
      if (rows.join('|') !== want.join('|')) bad.push('words ' + t);
      const mark = document.querySelector('.dsmark');
      if (Math.abs(parseFloat(mark.style.left) - t / 1440 * 100) > 0.01) bad.push('strip ' + t);
      const amOn = document.querySelector('.dshalf.am').classList.contains('on');
      if (amOn !== (t < 720)) bad.push('am/pm strip ' + t);
      if (getComputedStyle(B.clock.minG).display === 'none') bad.push('minute hand hidden ' + t);
    }
    S.set.digital24 = true; B.refresh();
    for (let t = 0; t < 1440; t += 7) { B.update(t); const txt = document.querySelector('.digihost .digi').textContent.replace(/\s/g, ''); if (txt !== TW.digital24(t)) bad.push('24h digital ' + t + ' ' + txt); }
    S.set.digital24 = false; B.refresh();
    return bad;
  });
  ok(handRes.length === 0, 'hands/digital/words every minute: ' + handRes.slice(0, 5).join('; '));
  console.log('1440 minutes checked on the live clock:', handRes.length ? handRes.length + ' problems' : 'all correct');

  /* hour hand between numbers */
  const between = await ev(() => { const c = CUR.board.clock; c.setTime(14 * 60 + 30); const a = +c.svg.dataset.hang; c.setTime(14 * 60 + 45); const b2 = +c.svg.dataset.hang; return [a, b2]; });
  ok(between[0] === 75 && between[1] === 82.5, 'hour hand at 2:30 halfway (75deg) and 2:45 (82.5deg): ' + between);

  /* ---------- 2. dragging the hands with a real mouse ---------- */
  const dragTest = async (geared) => {
    await ev((g) => { S.set.geared = g; S.set.hourOnly = false; S.set.face = 'classic'; CUR.board.refresh(); CUR.board.clock.setTime(2 * 60); CUR.board.update(120, true); }, geared);
    await wait(100);
    const box = await p.locator('.clockhost svg').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, R = box.width / 2 * (80 / 118);
    // minute hand tip (pointing to 12) -> drag to 3 (15 min)
    await p.mouse.move(cx, cy - R * 0.85);
    await p.mouse.down();
    for (let a = 0; a <= 90; a += 10) { const r = a * Math.PI / 180; await p.mouse.move(cx + Math.sin(r) * R * 0.85, cy - Math.cos(r) * R * 0.85); }
    await p.mouse.up();
    const t = await ev(() => CUR.board.clock.getTime());
    const hAng = await ev(() => +CUR.board.clock.svg.dataset.hang);
    return { t, hAng };
  };
  let r = await dragTest(true);
  ok(r.t === 135 && Math.abs(r.hAng - 67.5) < 0.01, 'geared drag minute hand to 3 -> 2:15 and hour hand moves: ' + JSON.stringify(r));
  r = await dragTest(false);
  ok(r.t === 135 && Math.abs(r.hAng - 60) < 0.01, 'free drag minute hand -> hour hand stays on 2: ' + JSON.stringify(r));
  // geared drag over 12 changes the hour
  await ev(() => { S.set.geared = true; CUR.board.refresh(); CUR.board.clock.setTime(2 * 60 + 50); });
  {
    const box = await p.locator('.clockhost svg').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, R = box.width / 2 * (70 / 118);
    await p.mouse.move(cx + Math.sin(300 * Math.PI / 180) * R, cy - Math.cos(300 * Math.PI / 180) * R);
    await p.mouse.down();
    for (let a = 300; a <= 420; a += 10) { const rr = a * Math.PI / 180; await p.mouse.move(cx + Math.sin(rr) * R, cy - Math.cos(rr) * R); }
    await p.mouse.up();
    const t = await ev(() => CUR.board.clock.getTime());
    ok(t === 3 * 60 + 10, 'geared minute drag past 12 goes to the next hour (3:10): ' + t);
  }
  // touch drag (iPad) via pointer events with pointerType touch
  /* ---------- 3. teach buttons, typing, show me ---------- */
  await ev(() => { CUR.board.clock.setTime(600); CUR.board.update(600, true); });
  await p.click('[data-step="15"]'); await wait(900);
  ok(await ev(() => CUR.board.t) === 615, '+15 min button');
  await p.click('[data-step="60"]'); await wait(1100);
  ok(await ev(() => CUR.board.t) === 675, '+1 h button');
  await p.click('[data-step="-1"]'); await wait(500);
  ok(await ev(() => CUR.board.t) === 674, '-1 min button');
  await p.fill('#typeT', '14:45'); await p.click('#typeGo'); await wait(1100);
  ok(await ev(() => CUR.board.t) === 885, 'type 14:45');
  await p.fill('#typeT', '9:05 pm'); await p.press('#typeT', 'Enter'); await wait(1100);
  ok(await ev(() => CUR.board.t) === 21 * 60 + 5, 'type 9:05 pm');
  // cuckoo pops on the hour
  await ev(() => { CUR.board.clock.setTime(659); CUR.board.update(659, true); });
  await p.click('[data-step="1"]'); await wait(300);
  ok(await ev(() => document.querySelector('.scuckoo .cuckoo').classList.contains('pop')), 'cuckoo bird pops out on the hour');
  for (const sh of ['count5', 'pastto', 'hourslow', 'pm24', 'elapsed']) {
    await p.click('[data-show="' + sh + '"]');
    await wait(sh === 'count5' ? 9500 : sh === 'pm24' ? 13000 : 9500);
    const note = await ev(() => document.querySelector('.stagehelp .hnote').textContent);
    ok(note.length > 10, 'show me ' + sh + ' shows a message: ' + note.slice(0, 60));
  }
  const finalT = await ev(() => CUR.board.t);
  ok(finalT === 16 * 60 + 40, 'show me How long ends at 4:40 p.m.: ' + finalT);
  await p.click('#runT'); await wait(1300); await p.click('#runT');
  ok(await ev(() => CUR.board.t) > finalT, 'Run makes the clock move');

  /* ---------- 4. every face, toggle and display option ---------- */
  const faceRes = await ev(() => {
    const out = [];
    for (const f of FACES) for (const marks of [true, false]) for (const mn of [true, false]) for (const ho of [true, false]) {
      Object.assign(S.set, { face: f.id, marks, minuteNums: mn, hourOnly: ho });
      CUR.board.refresh();
      const svg = document.querySelector('.clockhost svg');
      const nums = Array.from(svg.querySelectorAll('.hnum')).map((x) => x.textContent);
      const wantN = { classic: 12, minutes: 12, roman: 12, quarters: 4, blank: 0, learning: 12 }[f.id];
      if (nums.length !== wantN) out.push(f.id + ' numbers ' + nums.length);
      if (f.id === 'roman' && nums[0] !== 'XII') out.push('roman XII');
      if (f.id === 'quarters' && nums.join(',') !== '12,3,6,9') out.push('quarters ' + nums);
      const minuteNums = Array.from(svg.querySelectorAll('text')).filter((x) => /^(00|5|10|15|20|25|30|35|40|45|50|55)$/.test(x.textContent) && x.getAttribute('font-size') === '8.4').length;
      if (minuteNums !== ((mn || f.id === 'minutes') ? 12 : 0)) out.push(f.id + ' minuteNums ' + minuteNums);
      const ticks = svg.querySelectorAll('g line').length;
      const minHidden = svg.querySelector('.minHand').style.display === 'none';
      if (minHidden !== ho) out.push(f.id + ' hourOnly');
      if (marks && ticks < 60) out.push(f.id + ' marks ' + ticks);
      if (f.id === 'learning' && !Array.from(svg.querySelectorAll('text')).some((x) => x.textContent === 'past')) out.push('learning past label');
    }
    for (const d of ['analog', 'digital', 'both']) {
      S.set.display = d; CUR.board.refresh();
      const ch = !document.querySelector('.clockhost').classList.contains('hide');
      const bd = !document.querySelector('.bigdigi').classList.contains('hide');
      if (ch !== (d !== 'digital') || bd !== (d === 'digital')) out.push('display ' + d);
    }
    S.set.dayStrip = false; CUR.board.refresh(); if (!document.querySelector('.stripcard').classList.contains('hide')) out.push('strip off');
    Object.assign(S.set, { face: 'classic', marks: true, minuteNums: false, hourOnly: false, display: 'both', dayStrip: true }); CUR.board.refresh();
    return out;
  });
  ok(faceRes.length === 0, 'faces/toggles: ' + faceRes.join('; '));
  console.log('6 faces x 8 toggle combinations + 3 display modes checked');

  /* clock options drawer UI */
  await p.click('#tbOpts'); await wait(300);
  for (const f of ['roman', 'learning', 'blank', 'quarters', 'minutes', 'classic']) { await p.click('.facebtn[data-face="' + f + '"]'); await wait(80); ok(await ev(() => document.querySelector('.clockhost svg') && S.set.face), 'face button ' + f); }
  await p.click('[data-preset="us"]'); await wait(100);
  ok(await ev(() => S.set.past === 'after' && S.set.to === 'of' && S.set.half === 'thirty'), 'American preset');
  await ev(() => { CUR.board.update(14 * 60 + 35); });
  ok((await ev(() => document.querySelector('.wordhost').textContent)).includes('twenty-five of three'), 'American words shown');
  await p.click('[data-preset="uk"]'); await wait(100);
  ok(await ev(() => S.set.past === 'past' && S.set.to === 'to' && S.set.half === 'half past'), 'British preset');
  const styleIds = await ev(() => TW.STYLES.map((s) => s.id));
  for (const sid of styleIds) {
    await p.evaluate((id) => { const c = document.querySelector('.stylechecks input[data-style="' + id + '"]'); c.checked = !c.checked; c.dispatchEvent(new Event('change')); }, sid);
  }
  await ev(() => { const c = document.querySelector('.stylechecks input[data-style="military"]'); if (!c.checked) { c.checked = true; c.dispatchEvent(new Event('change')); } });
  ok(await ev(() => S.set.styles.includes('military')), 'military style can be switched on');
  await ev(() => closeModal());

  /* ---------- 5. lessons ---------- */
  const nL = await ev(() => LESSONS.length);
  for (let i = 0; i < nL; i++) {
    await ev((k) => go('lesson', { i: k }), i);
    await wait(300);
    const steps = await ev(() => LESSONS[CUR_NAME === 'lesson' ? +($('#tbTitle').textContent.match(/\d+/)[0]) - 1 : 0].steps.length);
    for (let s = 0; s < steps; s++) {
      const isTry = await ev(() => !!document.querySelector('#tryCheck'));
      if (isTry) {
        await p.click('#tryCheck'); await wait(100);
        ok((await ev(() => document.querySelector('.tryfb').textContent)).includes('Not yet'), 'lesson ' + (i + 1) + ' try step marks a wrong clock');
        await ev((k) => { const L = LESSONS[k]; const st = L.steps.find((x) => x.try != null && document.querySelector('.lsteptext').innerHTML === fillTpl(x.text)); CUR.board.clock.setTime(st.try); }, i);
        await p.click('#tryCheck'); await wait(100);
        ok((await ev(() => document.querySelector('.tryfb').textContent)).includes('Correct'), 'lesson ' + (i + 1) + ' try step accepts the right clock');
      }
      const txt = await ev(() => document.querySelector('.lsteptext').textContent);
      ok(txt.length > 15 && !/[{}]/.test(txt), 'lesson ' + (i + 1) + ' step ' + (s + 1) + ' text');
      if (s < steps - 1) { await p.click('#lNext'); await wait(1300); }
    }
    await p.click('#lNext'); await wait(500);
    ok(await ev(() => CUR_NAME === 'quiz'), 'lesson ' + (i + 1) + ' ends with Practise now');
  }
  console.log(nL + ' lessons played through');

  /* ---------- 6. practice: every type at every level, answering correctly ---------- */
  const answerCorrect = async () => {
    const q = await ev(() => CUR.q());
    switch (q.type) {
      case 'read': {
        const want = await ev((t) => timeText(t), q.t);
        await p.locator('.opt', { hasText: new RegExp('^' + want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).click(); break;
      }
      case 'set': await ev((t) => { document.querySelector('.qclock').__clock.setTime(t); }, q.t); await p.click('#chk'); break;
      case 'match': {
        const n = q.ts.length;
        for (let i = 0; i < n; i++) for (const kind of ['d', 'w']) {
          await p.click('.mbank .dcard[data-kind="' + kind + '"][data-i="' + i + '"]');
          await p.click('.dslot[data-kind="' + kind + '"][data-row="' + i + '"]');
        }
        await p.click('#chk'); break;
      }
      case 'words': {
        const ans = await ev((t) => { const styles = ['pastto', 'digital'].filter((s) => S.set.styles.includes(s)); const style = styles.length ? styles[t % styles.length] : 'pastto'; return TW.say(style, t, wordOpts()); }, q.t);
        for (const w of ans.split(' ')) await p.locator('.wtray .tile', { hasText: new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click();
        await p.click('#chk'); break;
      }
      case 'ampm': await p.locator('.opt', { hasText: (await ev((t) => TW.ampm(t), q.t)) }).click(); break;
      case 'convert': { const c = await ev((qq) => convertOptions(qq).correct, q); await p.locator('.opt', { hasText: new RegExp('^' + c.replace(/\./g, '\\.') + '$') }).click(); break; }
      case 'elapsed': {
        const c = await ev((qq) => { const lab = (t) => TW.digital12(t) + (S.set.level >= 5 || qq.lvl >= 5 ? ' ' + TW.ampm(t) : ''); return qq.kind === 'dur' ? TW.dur(qq.d) : null; }, q);
        if (c) await p.locator('.opt', { hasText: new RegExp('^' + c + '$') }).click();
        else { const want = await ev(() => document.querySelector('.feedback') ? '' : ''); const texts = await p.locator('.opt').allTextContents(); const lvl = q.lv != null ? q.lv : await ev(() => document.querySelector('#tbTitle').textContent.match(/Level (\d)/)[1]); const target = await ev(({ qq, lv }) => { const ans = qq.kind === 'end' ? qq.s + qq.d : qq.s; return TW.digital12(ans) + (+lv >= 5 ? ' ' + TW.ampm(ans) : ''); }, { qq: q, lv: lvl }); await p.locator('.opt', { hasText: new RegExp('^' + target.replace(/\./g, '\\.') + '$') }).click(); }
        break;
      }
      case 'myday': {
        for (let i = 0; i < 4; i++) { await p.click('.daybank .dcard[data-i="' + i + '"]'); await p.click('.dayslot[data-pos="' + i + '"]'); }
        await p.click('#chk'); await wait(150);
        await ev((t) => { document.querySelector('.daypart2 .qclock').__clock.setTime(t); }, q.items[q.setIdx].t);
        await p.click('#chk2'); break;
      }
    }
    await wait(120);
    if (await ev(() => !!(CUR && CUR.isTest))) return true;
    const good = await ev(() => !!document.querySelector('.feedback.ok'));
    return good;
  };
  await ev(() => { S.set.qCount = 5; save(); });
  const types = await ev(() => Object.keys(QT));
  for (const lvl of [1, 2, 3, 4, 5]) for (const type of types) {
    await ev(({ t, l }) => { S.set.level = l; go('quiz', { type: t, level: l }); }, { t: type, l: lvl });
    await wait(200);
    for (let k = 0; k < 5; k++) {
      const g = await answerCorrect();
      if (!g) { const q = await ev(() => CUR.q()); ok(false, 'correct answer accepted: ' + type + ' L' + lvl + ' ' + JSON.stringify(q)); }
      else passes++;
      await p.click('#nextQ'); await wait(150);
    }
    const end = await ev(() => document.querySelector('.endscore') && document.querySelector('.endscore').textContent);
    ok(end && end.startsWith('5 out of 5'), 'round end ' + type + ' L' + lvl + ': ' + end);
  }
  console.log('practice: 8 types x 5 levels x 5 questions answered correctly');

  /* mini tests: one for each lesson, answers only at the end */
  const testIds = await ev(() => Object.keys(TESTS));
  for (const id of testIds) {
    await ev((t) => go('quiz', { test: t }), id); await wait(250);
    const n = await ev(() => document.querySelectorAll('.qprog i').length);
    for (let k = 0; k < n; k++) {
      if (k === 0 && id === 'five') {
        const q = await ev(() => CUR.q());
        if (q.type === 'read') { const want = await ev((t) => timeText(t), q.t); const opts = await p.locator('.opt').allTextContents(); await p.locator('.opt').nth(opts.findIndex((o) => o !== want)).click(); }
        else if (q.type === 'set') { await ev((t) => document.querySelector('.qclock').__clock.setTime((t + 60) % 720), q.t); await p.click('#chk'); }
        else if (q.type === 'words') { await p.locator('.wtray .tile').first().click(); await p.click('#chk'); }
        else { await p.click('.mbank .dcard[data-kind="d"][data-i="1"]'); await p.click('.dslot[data-kind="d"][data-row="0"]'); await p.click('.mbank .dcard[data-kind="d"][data-i="0"]'); await p.click('.dslot[data-kind="d"][data-row="1"]'); for (let i = 2; i < 4; i++) { if (await p.locator('.mbank .dcard[data-kind="d"][data-i="' + i + '"]').count()) { await p.click('.mbank .dcard[data-kind="d"][data-i="' + i + '"]'); await p.click('.dslot[data-kind="d"][data-row="' + i + '"]'); } } for (let i = 0; i < 4; i++) { if (await p.locator('.mbank .dcard[data-kind="w"][data-i="' + i + '"]').count()) { await p.click('.mbank .dcard[data-kind="w"][data-i="' + i + '"]'); await p.click('.dslot[data-kind="w"][data-row="' + i + '"]'); } } await p.click('#chk'); }
        await wait(100);
        ok(await ev(() => !document.querySelector('.feedback') && !!document.querySelector('.savedtag')), 'mini test: no answer shown during the test');
      } else {
        await answerCorrect();
      }
      await wait(850);
    }
    const sc = await ev(() => document.querySelector('.endscore') && document.querySelector('.endscore').textContent);
    const want = id === 'five' ? (n - 1) + ' out of ' + n : n + ' out of ' + n;
    ok(sc && sc.startsWith(want), 'mini test ' + id + ' result: ' + sc + ' (want ' + want + ')');
    ok(await ev((m) => document.querySelectorAll('.rv').length === m, n), 'mini test ' + id + ' reviews every question');
    if (id === 'five') {
      ok(await ev(() => !!document.querySelector('.rv.no') && document.querySelector('.rv.no').open), 'mini test: the wrong answer is open in the review');
      ok(await ev(() => S.prog.tests.five && S.prog.tests.five.total === 10), 'mini test score saved');
    }
  }
  console.log('mini tests: ' + testIds.length + ' tests taken');

  /* wrong answers are marked and go to Fix my mistakes */
  await ev(() => { S.prog.mistakes = []; go('quiz', { type: 'read', level: 3 }); });
  await wait(200);
  for (let k = 0; k < 5; k++) {
    const q = await ev(() => CUR.q());
    const want = await ev((t) => timeText(t), q.t);
    const opts = await p.locator('.opt').allTextContents();
    await p.locator('.opt').nth(opts.findIndex((o) => o !== want)).click(); await wait(100);
    ok(await ev(() => !!document.querySelector('.feedback.no') && !!document.querySelector('.opt.wrong') && !!document.querySelector('.opt.right')), 'wrong answer marked with YOUR ANSWER and CORRECT');
    await p.click('#nextQ'); await wait(120);
  }
  ok(await ev(() => S.prog.mistakes.length === 5), 'mistakes saved: ' + await ev(() => S.prog.mistakes.length));
  await p.click('#fixNow'); await wait(300);
  for (let k = 0; k < 5; k++) { ok(await answerCorrect(), 'fix round correct'); await p.click('#nextQ'); await wait(120); }
  ok(await ev(() => S.prog.mistakes.length === 0), 'fixed mistakes are removed');

  /* typed answers */
  await ev(() => { S.set.answerMode = 'type'; go('quiz', { type: 'read', level: 4 }); });
  await wait(200);
  {
    const q = await ev(() => CUR.q());
    await p.fill('.typebox input', TW_dig(q.t)); await p.click('.typebox button'); await wait(100);
    ok(await ev(() => !!document.querySelector('.feedback.ok')), 'typed digital answer accepted');
    await p.click('#nextQ'); await wait(100);
    const q2 = await ev(() => CUR.q());
    const words = await ev((t) => 'It\'s ' + TW.say('pastto', t, wordOpts()) + '.', q2.t);
    await p.fill('.typebox input', words); await p.press('.typebox input', 'Enter'); await wait(100);
    ok(await ev(() => !!document.querySelector('.feedback.ok')), 'typed words answer accepted: ' + words);
  }
  await ev(() => { S.set.answerMode = 'choose'; S.set.qCount = 10; save(); });
  function TW_dig(t) { const hh = Math.floor(t / 60) % 12 || 12; return hh + ':' + String(t % 60).padStart(2, '0'); }

  /* ---------- 7. games ---------- */
  await ev(() => { S.set.level = 2; S.set.raceTime = 30; go('cuckoo'); });
  await wait(300);
  await p.click('#goRace'); await wait(200);
  for (let rnd2 = 0; rnd2 < 8; rnd2++) {
    if (rnd2 === 0) { await p.click('#cuck'); await wait(100); ok(await ev(() => document.querySelector('.cuckoo.pop') === null), 'cuckoo: wrong clock does not pop the bird'); }
    await ev(() => { const t = +document.querySelector('.race').parentNode.dataset.target; document.querySelector('.qclock').__clock.setTime(t); });
    await p.click('#cuck'); await wait(1900);
  }
  await wait(400);
  ok(await ev(() => document.querySelector('.modal .endscore') && document.querySelector('.modal .endscore').textContent.includes('8')), 'cuckoo race finished with 8 of 8');
  await p.click('#gm'); await wait(200);

  await ev(() => go('tom')); await wait(300);
  for (let rr = 0; rr < 5; rr++) {
    for (let i = 0; i < 3; i++) { await p.click('.tombank .dcard[data-i="' + i + '"]'); await p.click('.tslot[data-i="' + i + '"]'); }
    await p.click('#tchk'); await wait(2300);
  }
  ok(await ev(() => document.querySelector('.modal .endscore') && document.querySelector('.modal .endscore').textContent.startsWith('5 of 5')), 'What Time Is Tom? all rounds correct');
  await p.click('#gm'); await wait(200);

  for (const show of ['clock', 'digital', 'words']) for (const size of [3, 4]) {
    await ev(() => go('bingo')); await wait(200);
    await p.click('#bsz .segb[data-v="' + size + '"]'); await p.click('#bsh .segb[data-v="' + show + '"]');
    await p.click('[data-m="solo"]'); await wait(300);
    // tapping a time that was not called is refused
    await p.click('.bcell[data-i="0"]'); await wait(50);
    ok(await ev(() => !document.querySelector('.bcell[data-i="0"]').classList.contains('on')), 'bingo refuses an uncalled time');
    let won = false;
    for (let c = 0; c < 24 && !won; c++) {
      await p.click('#bcall'); await wait(60);
      const called = await ev(() => document.querySelector('.bcalled .bcd').textContent);
      const idx = await ev((tx) => { const cells = Array.from(document.querySelectorAll('.bcell')); return cells.findIndex((cell, i) => { const clk = cell.querySelector('.bclk'); const t = clk ? +clk.dataset.t : null; const txt = cell.textContent.trim(); return (t != null && TW.digital12(t) === tx) || txt === tx || false; }); }, called);
      if (idx >= 0) { await p.click('.bcell[data-i="' + idx + '"]'); await wait(40); }
      else if (show === 'words') { const i2 = await ev((tx) => { const t = TW.parse(tx).t; return Array.from(document.querySelectorAll('.bcell')).findIndex((cell) => cell.textContent.trim() === timeText(t, answerStyle() === 'num' ? 'pastto' : answerStyle())); }, called); if (i2 >= 0) { await p.click('.bcell[data-i="' + i2 + '"]'); await wait(40); } }
      won = await ev(() => !!document.querySelector('.bcell.win'));
    }
    ok(won, 'bingo ' + size + 'x' + size + ' ' + show + ' reaches BINGO');
    await wait(900); await ev(() => closeModal());
  }
  await ev(() => go('bingo')); await wait(200);
  await p.fill('#bcode', '321'); await p.click('[data-m="caller"]'); await wait(200);
  for (let c = 0; c < 24; c++) await p.click('#bcall');
  await p.fill('#bchk', '7'); await p.click('#bchkgo'); await wait(100);
  ok((await ev(() => document.querySelector('.bchkres').textContent)).includes('BINGO'), 'caller: after all calls card 7 has bingo');
  await ev(() => go('bingo')); await wait(200);
  await p.fill('#bcode', '321'); await p.fill('#bcard', '7'); await p.click('[data-m="card"]'); await wait(300);
  const sameCard = await ev(() => Array.from(document.querySelectorAll('.bclk')).map((x) => +x.dataset.t).join(',') === bingoCard(321, S.set.level, 7, 3).join(','));
  ok(sameCard, 'player card matches the caller card number');
  console.log('games played: cuckoo race, What Time Is Tom?, bingo (6 card types + caller + player)');

  /* ---------- 8. rewards ---------- */
  await ev(() => { S.prog.stars = 200; go('rewards'); }); await wait(300);
  ok(await ev(() => document.querySelectorAll('.rchar.locked').length === 0 && document.querySelectorAll('.rstk.locked').length === 0), 'all rewards unlock with enough stars');
  await p.click('.rchar[data-c="owl"]'); await p.click('.rtheme[data-t="sunset"]');
  ok(await ev(() => S.set.character === 'owl' && S.set.theme === 'sunset'), 'choose character and clock design');
  await ev(() => { S.prog.stars = 0; S.set.theme = 'lemon'; S.set.character = 'cat'; go('rewards'); }); await wait(200);
  ok(await ev(() => document.querySelectorAll('.rtheme.locked').length === 6), 'designs locked at 0 stars');
  await ev(() => addStars(7)); await wait(1800);
  ok(await ev(() => document.querySelectorAll('.toast.unlock').length > 0), 'unlock message appears');

  /* ---------- 9. teacher mode ---------- */
  await ev(() => go('home')); await wait(300);
  await p.click('#homeTeacher'); await wait(200);
  await p.fill('#pinIn', '0000'); await p.click('#pinGo'); await wait(100);
  ok((await ev(() => document.querySelector('#pinErr').textContent)).length > 0, 'wrong PIN refused');
  await p.fill('#pinIn', '1234'); await p.click('#pinGo'); await wait(300);
  ok(await ev(() => CUR_NAME === 'teacher'), 'right PIN opens teacher mode');
  for (const tb of ['clock', 'practice', 'results', 'tips', 'pin']) { await p.click('.ttab[data-tab="' + tb + '"]'); await wait(150); ok(await ev(() => document.querySelector('.tbody').textContent.length > 40), 'teacher tab ' + tb); }
  await p.click('.ttab[data-tab="tips"]'); await wait(100);
  ok(await ev(() => document.querySelectorAll('.tip p[lang="th"]').length >= 8), 'Thai teacher tips for every lesson');
  await p.click('#tl .segb[data-v="en"]'); await wait(100);
  ok(await ev(() => document.querySelectorAll('.tip p[lang="en"]').length >= 8), 'English teacher tips');
  await p.click('.ttab[data-tab="practice"]'); await wait(100);
  await p.click('.lvl[data-l="4"]'); await p.click('#qc .segb[data-v="15"]');
  ok(await ev(() => S.set.level === 4 && S.set.qCount === 15), 'teacher sets level and number of questions');
  await p.click('label:has([data-game="bingo"])'); await wait(50);
  ok(await ev(() => S.set.games.bingo === false), 'teacher turns a game off');
  await ev(() => go('games')); await wait(200);
  ok(await ev(() => !document.querySelector('[data-g="bingo"]')), 'game hidden when off');
  await ev(() => { S.set.games.bingo = true; S.set.lockOptions = true; go('teach'); }); await wait(200);
  await p.click('#tbOpts'); await wait(100);
  ok(await ev(() => !!document.querySelector('#pinIn')), 'locked options ask for the PIN');
  await ev(() => { closeModal(); S.set.lockOptions = false; go('teacher'); }); await wait(200);
  await p.click('.ttab[data-tab="pin"]'); await wait(100);
  await p.fill('#np', '2468'); await p.click('#npGo');
  ok(await ev(() => S.set.pin === '2468'), 'PIN changed');
  await p.click('#rsProg'); await wait(100); await p.click('#yes'); await wait(100);
  ok(await ev(() => S.prog.stars === 0 && S.prog.results.length === 0), 'reset progress');
  await ev(() => { S.set.pin = '1234'; save(); });

  /* storage survives reload */
  await ev(() => { S.set.face = 'roman'; save(); });
  await p.reload(); await wait(400);
  ok(await ev(() => S.set.face === 'roman'), 'settings saved in the browser');
  await ev(() => { localStorage.clear(); });

  ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
  console.log(fails ? 'FAILED ' + fails + ' (passed ' + passes + ')' : 'ALL ' + passes + ' E2E CHECKS PASSED, no console errors');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
