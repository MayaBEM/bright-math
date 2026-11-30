/* ===== TEACH MODE + LESSONS ===== */

/* A reusable "clock board": sky stage + paper clock + digital + words */
function clockBoard(root, o) {
  o = Object.assign({ interactive: true, t: 600, words: true, controls: true }, o || {});
  const showA = S.set.display !== 'digital', showD = S.set.display !== 'analog';
  root.innerHTML =
    '<div class="board">' +
    '<div class="stage paper">' + skyHTML() +
    '<div class="sgear g1"></div><div class="sgear g2"></div>' +
    '<div class="scuckoo">' + ART.cuckooHouse('small') + '</div>' +
    '<div class="clockhost' + (showA ? '' : ' hide') + '"></div>' +
    '<div class="bigdigi' + (showA ? ' hide' : '') + '"></div>' +
    '<div class="stagehelp">' + helperHTML(o.help || '', 'idle') + '</div>' +
    '</div>' +
    '<div class="side">' +
    '<div class="card paper digicard"><div class="digihost' + (showD && showA ? '' : ' hide') + '"></div><div class="stripcard' + (S.set.dayStrip ? '' : ' hide') + '">' + dayStripHTML() + '</div></div>' +
    (o.words ? '<div class="card paper wordcard"><div class="wchips"></div><div class="wordhost"></div></div>' : '') +
    '<div class="extra"></div>' +
    '</div></div>';
  $('.sgear.g1', root).appendChild(gearSVG(40, 10, '#FFD23F'));
  $('.sgear.g2', root).appendChild(gearSVG(26, 8, '#FF6FA5'));
  let lastHour = null;
  const B = { root, t: o.t };
  const clock = new PaperClock($('.clockhost', root), clockOpts({
    interactive: o.interactive, label: 'Paper clock. Drag the hands to change the time.',
    onChange: (t) => { B.update(t, true); }
  }));
  B.clock = clock;
  B.update = (t, fromClock) => {
    B.t = t;
    if (!fromClock && !clock.anim) clock.setTime(t);
    const dh = $('.digihost', root); if (dh) setDigital(dh, t, S.set.digital24);
    const bd = $('.bigdigi', root); if (bd) setDigital(bd, t, S.set.digital24, true);
    if (TW.mm(t) % 5 === 0 && t !== B.lastPop && !B.quiet && fromClock) { clock.popNumber((TW.mm(t) / 5) || 12); B.lastPop = t; }
    const wh = $('.wordhost', root); if (wh) wh.innerHTML = wordsHTML(t, o.styles);
    updateDayStrip(root, t); updateSky(root, t);
    const g1 = $('.sgear.g1 svg', root), g2 = $('.sgear.g2 svg', root);
    if (g1) g1.style.transform = 'rotate(' + (t * 6) + 'deg)';
    if (g2) g2.style.transform = 'rotate(' + (-t * 9.2) + 'deg)';
    const hr = Math.floor(t / 60);
    if (TW.mm(t) === 0 && lastHour !== null && hr !== lastHour && !B.quiet) B.cuckoo();
    if (TW.mm(t) === 0) lastHour = hr; else lastHour = lastHour === null ? hr : lastHour;
    if (TW.mm(t) !== 0) lastHour = -1;
    if (o.onUpdate) o.onUpdate(t);
  };
  B.cuckoo = () => {
    const c = $('.scuckoo .cuckoo', root); if (!c) return;
    c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    SFX.play('cuckoo'); setTimeout(() => SFX.play('chime'), 650);
  };
  B.animateTo = (t, opt) => {
    opt = opt || {};
    clock.setTime(t, Object.assign({ animate: S.set.display !== 'digital', dur: opt.dur || 700, onStep: (x) => { B.update(x, true); if (opt.onStep) opt.onStep(x); }, done: () => { B.update(TW.norm(t), true); if (opt.done) opt.done(); } }, opt));
    if (S.set.display === 'digital') { B.update(TW.norm(t)); if (opt.done) opt.done(); }
  };
  B.refresh = () => {
    const keep = clock.getTime();
    clock.set(clockOpts({ interactive: o.interactive }));
    const showA2 = S.set.display !== 'digital', showD2 = S.set.display !== 'analog';
    $('.clockhost', root).classList.toggle('hide', !showA2);
    $('.bigdigi', root).classList.toggle('hide', showA2);
    $('.digihost', root).classList.toggle('hide', !(showD2 && showA2));
    $('.stripcard', root).classList.toggle('hide', !S.set.dayStrip);
    $('.digicard', root).classList.toggle('hide', !(showD2 && showA2) && !S.set.dayStrip);
    clock.setTime(keep); B.update(keep, true);
    if (B.drawChips) B.drawChips();
  };
  if (o.words) B.drawChips = wordChips($('.wchips', root), () => { B.update(B.t, true); });
  B.quiet = true; clock.setTime(o.t); B.update(o.t, true); B.quiet = false;
  return B;
}

SCREENS.teach = (root) => {
  root.innerHTML = '<div class="teach"><div class="tb"></div></div>';
  let t0 = S.prog.teachT != null ? S.prog.teachT : 9 * 60 + 15;
  const B = clockBoard($('.tb', root), { t: t0, help: 'Drag the <b class="wh">red hour hand</b> or the <b class="wm">long blue minute hand</b>.', onUpdate: (t) => { S.prog.teachT = t; } });
  const ex = $('.extra', root);
  ex.innerHTML =
    '<div class="card paper ctrlcard">' +
    '<div class="steps">' +
    [[-60, '-1 h', 'h'], [-15, '-15 min', 'm'], [-5, '-5 min', 'm'], [-1, '-1 min', 'm'], [1, '+1 min', 'm'], [5, '+5 min', 'm'], [15, '+15 min', 'm'], [60, '+1 h', 'h']]
      .map(([d, l, c]) => '<button class="btn small ' + (c === 'h' ? 'red' : 'blue') + '" data-step="' + d + '">' + l + '</button>').join('') +
    '</div>' +
    '<div class="typerow"><input id="typeT" class="tin" placeholder="Type a time: 2:45, 14:45, 2:45 pm" aria-label="Type a time"><button class="btn small yellow" id="typeGo">Set</button><button class="btn small white" id="rndT">Random</button><button class="btn small white" id="nowT">Now</button><button class="btn small green" id="runT">Run</button><button class="btn small pink" id="hideA">Hide answers</button></div>' +
    '<div class="showrow"><span class="showlbl">Show me</span><div class="showbtns">' +
    '<button class="btn small white" data-show="count5">Count by 5s</button>' +
    '<button class="btn small white" data-show="pastto">Past and to</button>' +
    '<button class="btn small white" data-show="hourslow">Slow hour hand</button>' +
    '<button class="btn small white" data-show="pm24">1 p.m. = 13:00</button>' +
    '<button class="btn small white" data-show="elapsed">How long?</button>' +
    '</div></div></div>';
  let busy = false, runIv = null;
  const setCover = (on) => {
    B.root.querySelector('.board').classList.toggle('covered', on);
    $('#hideA', root).textContent = on ? 'Show answers' : 'Hide answers';
  };
  $('#hideA', root).onclick = () => { const on = !B.root.querySelector('.board').classList.contains('covered'); setCover(on); SFX.play(on ? 'whoosh' : 'pop'); if (!on) sparkle($('.wordcard', root), 10); };
  const stopRun = () => { if (runIv) { clearInterval(runIv); runIv = null; $('#runT', root).textContent = 'Run'; } };
  $$('[data-step]', root).forEach((b) => b.onclick = () => {
    if (busy) return; stopRun(); B.clock.clearOverlay();
    const d = +b.dataset.step; SFX.play(Math.abs(d) >= 15 ? 'whoosh' : 'click');
    B.animateTo(B.t + d, { dur: Math.min(900, 250 + Math.abs(d) * 8), long: true });
  });
  const typeGo = () => {
    const p = TW.parse($('#typeT', root).value);
    if (!p) { toast('Try a time like 2:45, 14:45 or 2:45 pm.'); SFX.play('wrong'); return; }
    stopRun(); B.clock.clearOverlay(); SFX.play('whoosh'); B.animateTo(p.t, { dur: 900 });
  };
  $('#typeGo', root).onclick = typeGo;
  $('#typeT', root).addEventListener('keydown', (e) => { if (e.key === 'Enter') typeGo(); });
  $('#rndT', root).onclick = () => { stopRun(); B.clock.clearOverlay(); SFX.play('whoosh'); B.animateTo(rnd(1440), { dur: 900 }); };
  $('#nowT', root).onclick = () => { stopRun(); const d = new Date(); SFX.play('whoosh'); B.animateTo(d.getHours() * 60 + d.getMinutes(), { dur: 900 }); };
  $('#runT', root).onclick = () => {
    if (runIv) { stopRun(); return; }
    B.clock.clearOverlay(); $('#runT', root).textContent = 'Stop';
    let tk = 0;
    runIv = setInterval(() => { B.clock.setTime(B.t + 1); B.update(TW.norm(B.t + 1), true); SFX.play(tk++ % 2 ? 'tock' : 'tick'); }, 420);
  };
  const say = (html, mood) => setHelper(root, html, mood);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const anim = (t, dur, extra) => new Promise((r) => B.animateTo(t, Object.assign({ dur, done: r, linear: true, long: true }, extra || {})));
  let cancelled = false;
  const SHOWS = {
    async count5() {
      const hr = TW.hh(B.t);
      B.clock.setTime(hr * 60); B.update(hr * 60, true);
      say('Let\'s count the minutes by fives!', 'happy');
      await wait(500);
      for (let i = 1; i <= 12 && !cancelled; i++) {
        await anim(hr * 60 + i * 5, 420);
        B.clock.bubble(i * 5 % 60, String(i * 5), COL.min, 54);
        B.clock.popNumber(i);
        SFX.play(i % 2 ? 'tick' : 'tock');
        say('<span class="wm big">' + (i * 5) + '</span> minutes' + (i === 12 ? ' = one hour!' : ''), i === 12 ? 'happy' : 'idle');
        await wait(260);
      }
      if (!cancelled) { say('The minute hand goes all the way round in <b class="wm">60 minutes</b>. That is <b>one hour</b>.', 'happy'); }
    },
    async pastto() {
      const hr = TW.hh(B.t);
      B.clock.setTime(hr * 60); B.update(hr * 60, true);
      const cur = TW.num(TW.h12(hr)), nxt = TW.num(TW.h12(hr + 1));
      B.clock.arc(0, 30, '#7BC96F', 0.45); B.clock.label(44, -20, 'past', '#2F7A26', 15);
      say('From 12 to 6, the minute hand is on the <b class="past">past</b> side. We say minutes <b>past ' + '<span class="wh">' + cur + '</span></b>.', 'idle');
      await wait(800);
      await anim(hr * 60 + 30, 2600);
      if (cancelled) return;
      say('At 6 it is <b><span class="wm">half</span> past <span class="wh">' + cur + '</span></b>. Now the minute hand crosses to the <b class="to">to</b> side.', 'happy');
      await wait(1500);
      B.clock.arc(30, 60, '#F5A26B', 0.45); B.clock.label(-44, 20, 'to', '#B5531A', 15);
      say('From 6 back to 12, we count the minutes <b class="to">to</b> the next hour: <b class="wh">' + nxt + '</b>.', 'idle');
      await anim(hr * 60 + 60, 2600);
      if (!cancelled) say('Past side: the hour we just passed. To side: the <b>next</b> hour. Now it\'s <b><span class="wh">' + nxt + '</span> o\'clock</b>.', 'happy');
    },
    async hourslow() {
      const hr = TW.hh(B.t);
      B.clock.setTime(hr * 60); B.update(hr * 60, true);
      const cur = TW.h12(hr), nxt = TW.h12(hr + 1);
      say('Watch the <b class="wh">hour hand</b>. It moves very slowly from ' + cur + ' to ' + nxt + '.', 'idle');
      const a0 = (hr % 12) * 30;
      B.clock.hourArc(a0, a0 + 30, '#F5A08F');
      await wait(700);
      const marks = [[15, 'A quarter of the way from <b class="wh">' + cur + '</b> to <b class="wh">' + nxt + '</b>.'], [30, 'Half past: the hour hand is <b>halfway</b> between <b class="wh">' + cur + '</b> and <b class="wh">' + nxt + '</b>.'], [45, 'Quarter to: the hour hand is nearly at <b class="wh">' + nxt + '</b>. We say quarter to <b class="wh">' + nxt + '</b>.'], [60, '<b class="wh">' + nxt + '</b> o\'clock! It took one whole hour.']];
      for (const [m, txt] of marks) {
        if (cancelled) return;
        await anim(hr * 60 + m, 1700);
        say(txt, m === 60 ? 'happy' : 'idle');
        await wait(1300);
      }
    },
    async pm24() {
      say('After 12 noon, the 24-hour clock keeps counting: 13, 14, 15 ...', 'idle');
      const tbl = h('div', { class: 'pmtable' });
      B.root.querySelector('.stage').appendChild(tbl);
      B.clock.setTime(11 * 60); B.update(11 * 60, true);
      await wait(600);
      for (let hr = 12; hr <= 18 && !cancelled; hr++) {
        await anim(hr * 60, 900);
        const p = TW.h12(hr);
        const row = h('div', { class: 'pmrow popin' }, '<span><b class="wh">' + p + '</b>:00 p.m.</span><span class="arrow">=</span><span>' + (hr === 12 ? '<b class="wh">12</b>:00' : '<b class="wh">' + p + '</b> + 12 = <b class="wh">' + hr + '</b>:00') + '</span>');
        tbl.appendChild(row);
        SFX.play('pop');
        say(hr === 12 ? '12 noon is <b class="wh">12</b>:00 in both.' : '<b class="wh">' + p + '</b> p.m. becomes <b class="wh">' + p + ' + 12 = ' + hr + '</b>:00.', hr === 13 ? 'happy' : 'idle');
        await wait(700);
      }
      if (!cancelled) say('For p.m. times, add 12 to the hour. For 24-hour to 12-hour, take away 12.', 'happy');
      await wait(3500);
      tbl.remove();
    },
    async elapsed() {
      const s = 3 * 60 + 15 + 720, e = 4 * 60 + 40 + 720;
      say('The film starts at <b>3:15</b> and ends at <b>4:40</b>. How long is it?', 'think');
      B.clock.setTime(s); B.update(s, true);
      await wait(1500);
      B.clock.arc(15, 60, '#9AD2F2', 0.6);
      await anim(16 * 60, 2000);
      if (cancelled) return;
      say('3:15 to 4:00 is <b class="wm">45 minutes</b>.', 'idle');
      await wait(1600);
      B.clock.clearOverlay(); B.clock.arc(0, 40, '#FFC25A', 0.6);
      await anim(e, 1800);
      if (cancelled) return;
      say('4:00 to 4:40 is <b class="wm">40 minutes</b>. 45 + 40 = 85 minutes = <b>1 hour 25 minutes</b>.', 'happy');
    }
  };
  $$('[data-show]', root).forEach((b) => b.onclick = async () => {
    if (busy) { cancelled = true; await wait(50); }
    stopRun(); cancelled = false; busy = true;
    B.clock.clearOverlay(); $$('.pmtable', root).forEach((x) => x.remove());
    SFX.play('tap');
    try { await SHOWS[b.dataset.show](); } catch (e) { console.error(e); }
    busy = false;
  });
  return {
    board: B,
    destroy() { cancelled = true; stopRun(); save(); },
    onOptions() { B.refresh(); }
  };
};

/* ---------- LESSONS ---------- */
const LESSONS = [
  { id: 'oclock', title: 'O\'clock', level: 1, practice: 'read', icon: 'wake',
    tipTh: 'เด็กมักสับสนเข็มสั้นกับเข็มยาว ครูควรเรียกให้ชัดทุกครั้งว่า "hour hand" (เข็มสั้น สีแดง) และ "minute hand" (เข็มยาว สีน้ำเงิน) ฝึกให้ดูเข็มชั่วโมงก่อนเสมอ และจำว่าเวลาเต็มชั่วโมง (o\'clock) เข็มนาทีจะชี้ที่เลข 12 ทุกครั้ง',
    tipEn: 'Children often mix up the two hands. Always say "hour hand" (short, red) and "minute hand" (long, blue), and teach them to look at the hour hand first. At o\'clock, the minute hand always points to 12.',
    steps: [
      { t: 180, text: 'This is a clock. It has a <b class="wh">short hand</b> and a <b class="wm">long hand</b>.' },
      { t: 180, hl: 'h', text: 'The short red hand is the <b class="wh">hour hand</b>. It tells us the hour.' },
      { t: 180, hl: 'm', text: 'The long blue hand is the <b class="wm">minute hand</b>. At o\'clock, it points straight up to <b>12</b>.' },
      { t: 180, text: 'The hour hand points to <b class="wh">3</b>. The minute hand points to 12. <b>It\'s <span class="wh">three</span> o\'clock.</b>' },
      { t: 420, anim: true, text: 'Now the hour hand points to <b class="wh">7</b>. It\'s <b><span class="wh">seven</span> o\'clock</b>. In digital we write <b><span class="wh">7</span>:<span class="wm">00</span></b>.' },
      { try: 540, text: 'Your turn! Set the clock to <b><span class="wh">nine</span> o\'clock</b>.' }
    ] },
  { id: 'half', title: 'Half past', level: 1, practice: 'read', icon: 'lunch',
    tipTh: 'ข้อผิดพลาดที่พบบ่อย: ตอนครึ่งชั่วโมง เข็มชั่วโมงจะอยู่ตรงกลางระหว่างสองตัวเลข เด็กมักอ่านตัวเลขที่ใกล้กว่า เช่น 2:30 อ่านเป็น "half past three" ให้สอนว่าต้องอ่านตัวเลขที่เข็มชั่วโมง "เพิ่งผ่านมา" ปุ่ม Show me → "Slow hour hand" ช่วยให้เห็นภาพชัดมาก',
    tipEn: 'Common mistake: at half past, the hour hand is between two numbers and children read the nearer one (2:30 read as "half past three"). Teach them to read the number the hour hand has just passed. "Show me: Slow hour hand" helps a lot.',
    steps: [
      { t: 120, text: 'It\'s <b><span class="wh">two</span> o\'clock</b>. Watch the minute hand.' },
      { t: 150, anim: 2200, arc: [0, 30, '#9AD2F2'], text: 'The minute hand goes <b>halfway</b> round the clock. Now it points to <b class="wm">6</b>.' },
      { t: 150, arc: [0, 30, '#9AD2F2'], text: 'Half an hour is <b class="wm">30 minutes</b>. In digital we write <b><span class="wh">2</span>:<span class="wm">30</span></b>.' },
      { t: 150, hl: 'h', text: 'The hour hand is <b>halfway</b> between <b class="wh">2</b> and <b class="wh">3</b>. It has passed 2, so <b>it\'s <span class="wm">half</span> past <span class="wh">two</span></b>.' },
      { t: 150, hl: 'h', text: 'Careful! The hour hand is close to 3, but it has <b>not reached 3</b> yet. The hour is still <b class="wh">2</b>.' },
      { try: 510, text: 'Your turn! Set the clock to <b><span class="wm">half</span> past <span class="wh">eight</span></b>.' }
    ] },
  { id: 'quarters', title: 'Quarter past and quarter to', level: 2, practice: 'read', icon: 'cake', face: 'learning',
    tipTh: 'ใช้หน้าปัด Learning face: ครึ่งขวา (สีเขียว) คือ past ครึ่งซ้าย (สีส้ม) คือ to เมื่อพูด "quarter to" ต้องใช้ชั่วโมงถัดไป เช่น 4:45 = quarter to five (เด็กมักพูดผิดเป็น quarter to four) ถ้าสอนแบบอเมริกัน เลือก quarter after / quarter of ได้ใน Clock options',
    tipEn: 'Use the Learning face: right side (green) = past, left side (orange) = to. With "quarter to" we say the NEXT hour: 4:45 = quarter to five (children often say "quarter to four"). For American English, choose "quarter after / quarter of" in Clock options.',
    steps: [
      { t: 240, text: 'A <b>quarter</b> is one of <b>four</b> equal parts. The clock face has four quarters.' },
      { t: 255, anim: 1600, arc: [0, 15, '#9AD2F2'], text: 'The minute hand moves a quarter of the way round: <b class="wm">15 minutes</b>. It\'s <b><span class="wm">quarter</span> {past} <span class="wh">four</span></b>.' },
      { t: 270, anim: 1400, arc: [0, 30, '#9AD2F2'], text: 'Two quarters make a half: <b class="wm">30 minutes</b>. It\'s <b>{half4}</b>.' },
      { t: 285, anim: 1400, arc: [45, 60, '#FFC25A'], text: 'Now the minute hand is on the <b class="to">to</b> side. 15 minutes until 5 o\'clock. It\'s <b><span class="wm">quarter</span> {to} <span class="wh">five</span></b>.' },
      { t: 285, hl: 'h', text: 'On the <b class="to">to</b> side, say the <b>next</b> hour. The hour hand is nearly at <b class="wh">5</b>. Digital: <b><span class="wh">4</span>:<span class="wm">45</span></b>.' },
      { try: 345, text: 'Your turn! Set the clock to <b><span class="wm">quarter</span> {to} <span class="wh">six</span></b>.' }
    ] },
  { id: 'five', title: '5-minute times', level: 3, practice: 'read', icon: 'play',
    tipTh: 'ตัวเลขบนหน้าปัดไม่ใช่จำนวนนาที ต้องนับเพิ่มทีละ 5 (ใช้ Show me → "Count by 5s") ช่วงแรกเปิด Minute numbers ไว้ช่วยได้ ส่วนฝั่ง "to" ให้นับถอยหลังจากเลข 12 เช่น 3:40 = twenty to four',
    tipEn: 'The numbers on the clock are not minutes: count in fives ("Show me: Count by 5s") and turn on Minute numbers at first. On the "to" side, count back from 12: 3:40 = twenty to four.',
    steps: [
      { t: 180, count5: true, text: 'Each number on the clock means <b class="wm">5 more minutes</b>. Let\'s count: 5, 10, 15 ...' },
      { t: 200, anim: 1200, arc: [0, 20, '#9AD2F2'], text: 'The minute hand points to <b>4</b>. 4 × 5 = <b class="wm">20</b>. It\'s <b><span class="wm">twenty</span> {past} <span class="wh">three</span></b>. Digital: <b><span class="wh">3</span>:<span class="wm">20</span></b>.' },
      { t: 220, anim: 1200, arc: [40, 60, '#FFC25A'], text: 'Now it points to <b>8</b>: <b class="wm">40</b> minutes. Count back from 12: 4 jumps = 20 minutes <b class="to">to</b>. It\'s <b><span class="wm">twenty</span> {to} <span class="wh">four</span></b>.' },
      { t: 205, anim: 1200, text: '<b><span class="wh">3</span>:<span class="wm">25</span></b> is <b><span class="wm">twenty-five</span> {past} <span class="wh">three</span></b>. We can also say <b><span class="wh">three</span> <span class="wm">twenty-five</span></b>.' },
      { try: 385, text: 'Your turn! Set the clock to <b><span class="wm">twenty-five</span> {past} <span class="wh">six</span></b>.' },
      { try: 590, text: 'One more! Set the clock to <b><span class="wm">ten</span> {to} <span class="wh">ten</span></b>.' }
    ] },
  { id: 'one', title: '1-minute times', level: 4, practice: 'read', icon: 'homework',
    tipTh: 'ให้นับทีละ 5 ไปจนถึงตัวเลขก่อนหน้า แล้วนับต่อทีละ 1 ตามขีดเล็ก ถ้านาทีไม่ลงตัวกับ 5 ต้องมีคำว่า "minutes" เช่น seven minutes past two และเวลาดิจิทัล 2:05 อ่านว่า "two oh five" (ไม่ใช่ "two five")',
    tipEn: 'Count in fives to the number before, then count on in ones on the small marks. When the minutes are not a multiple of 5, say "minutes": seven minutes past two. Read 2:05 as "two oh five", not "two five".',
    steps: [
      { t: 120, text: 'The small marks between the numbers are <b class="wm">single minutes</b>. There are 60 marks.' },
      { t: 127, anim: 1400, arc: [0, 7, '#9AD2F2'], text: 'Count 5 to the 1, then 2 more: 6, 7. That\'s <b class="wm">7 minutes</b>. It\'s <b><span class="wm">seven minutes</span> {past} <span class="wh">two</span></b>.' },
      { t: 127, text: 'In digital: <b><span class="wh">2</span>:<span class="wm">07</span></b>. We say <b><span class="wh">two</span> <span class="wm">oh seven</span></b>.' },
      { t: 173, anim: 1600, arc: [53, 60, '#FFC25A'], text: '<b><span class="wh">2</span>:<span class="wm">53</span></b>: 7 more minutes to 3 o\'clock. It\'s <b><span class="wm">seven minutes</span> {to} <span class="wh">three</span></b>.' },
      { try: 252, text: 'Your turn! Set the clock to <b><span class="wh">4</span>:<span class="wm">12</span></b>.' }
    ] },
  { id: 'ampm', title: 'a.m. and p.m.', level: 5, practice: 'ampm', icon: 'sleep', strip: true,
    tipTh: 'หนึ่งวันมี 24 ชั่วโมง เข็มชั่วโมงจึงหมุนครบสองรอบ a.m. คือตั้งแต่เที่ยงคืนจนถึงก่อนเที่ยงวัน p.m. คือตั้งแต่เที่ยงวันจนถึงก่อนเที่ยงคืน จุดที่เด็กสับสนที่สุดคือ 12:00 p.m. = เที่ยงวัน (noon) และ 12:00 a.m. = เที่ยงคืน (midnight) ใช้แถบกลางวัน–กลางคืนช่วยอธิบาย',
    tipEn: 'A day has 24 hours, so the hour hand goes round twice. a.m. = midnight to just before noon; p.m. = noon to just before midnight. The hardest part: 12:00 p.m. is noon and 12:00 a.m. is midnight. Use the day and night strip.',
    steps: [
      { t: 420, text: 'A day has <b>24 hours</b>. The hour hand goes round the clock <b>two times</b> every day.' },
      { t: 450, text: '<b>a.m.</b> times are from <b>midnight</b> to <b>noon</b>. I eat breakfast at <b><span class="wh">7</span>:<span class="wm">30</span> a.m.</b> <span class="small">(in the morning)</span>', pic: 'breakfast' },
      { t: 720, anim: 1600, text: '<b>12:00</b> in the middle of the day is <b>noon</b> (or <b>midday</b>). It is <b>12:00 p.m.</b>' },
      { t: 1140, anim: 1600, text: '<b>p.m.</b> times are from <b>noon</b> to <b>midnight</b>. I eat dinner at <b><span class="wh">7</span>:<span class="wm">00</span> p.m.</b> <span class="small">(in the evening)</span>', pic: 'dinner' },
      { t: 1290, anim: 1300, text: 'I go to bed at <b><span class="wh">9</span>:<span class="wm">30</span> p.m.</b> <span class="small">(at night)</span>', pic: 'sleep' },
      { t: 0, anim: 1300, text: '<b>12:00</b> at night is <b>midnight</b>. It is <b>12:00 a.m.</b> A new day starts!' }
    ] },
  { id: 'h24', title: '24-hour time', level: 5, practice: 'convert', icon: 'bus', strip: true, digital24: true,
    tipTh: 'เวลาหลังเที่ยงวันให้ "บวก 12" (3:15 p.m. = 15:15) ถ้าจะกลับเป็นแบบ 12 ชั่วโมงให้ "ลบ 12" (19:40 = 7:40 p.m.) เด็กมักลบ 10 แทน 12 (19:40 → 9:40) ย้ำว่าเที่ยงคืนคือ 00:00 และเวลาตอนเช้าต้องเติม 0 ข้างหน้า เช่น 09:05',
    tipEn: 'After noon, add 12 (3:15 p.m. = 15:15). To go back, take away 12 (19:40 = 7:40 p.m.). Children often take away 10 instead (19:40 → 9:40). Midnight is 00:00, and morning times have a 0 in front: 09:05.',
    steps: [
      { t: 545, text: 'A 24-hour clock counts the hours from <b>0</b> to <b>23</b>. There is no a.m. or p.m.' },
      { t: 545, text: 'Morning times look almost the same: <b>9:05 a.m.</b> → <b><span class="wh">09</span>:<span class="wm">05</span></b>. Say <b>{h24_545}</b>.' },
      { t: 915, anim: 1600, text: 'Afternoon: <b>add 12</b>. <b>3:15 p.m.</b> → 3 + 12 = 15 → <b><span class="wh">15</span>:<span class="wm">15</span></b>.' },
      { t: 1180, anim: 1600, text: 'To go back, <b>take away 12</b>. <b><span class="wh">19</span>:<span class="wm">40</span></b> → 19 − 12 = 7 → <b>7:40 p.m.</b>' },
      { t: 720, anim: 1300, text: 'Noon (12 p.m.) is <b><span class="wh">12</span>:<span class="wm">00</span></b> in 24-hour time.' },
      { t: 0, anim: 1300, text: 'Midnight (12 a.m.) is <b><span class="wh">00</span>:<span class="wm">00</span></b> in 24-hour time.' }
    ] },
  { id: 'elapsed', title: 'Elapsed time', level: 5, practice: 'elapsed', icon: 'film', timeline: true,
    tipTh: 'อย่าให้เด็กเอาเวลามาลบกันตรง ๆ เพราะ 1 ชั่วโมงมี 60 นาที ไม่ใช่ 100 ให้ "นับต่อ" ไปถึงชั่วโมงเต็มก่อน แล้วนับเป็นชั่วโมง แล้วค่อยนับนาทีที่เหลือ เส้นเวลา (timeline) ในแอปช่วยให้เห็นภาพชัดขึ้น',
    tipEn: 'Do not subtract the digits: one hour is 60 minutes, not 100. Count on to the next whole hour first, then count the hours, then the minutes left. The paper timeline makes this easy to see.',
    steps: [
      { t: 915, text: 'The film starts at <b>3:15</b> and ends at <b>4:40</b>. How long is the film?', tl: [915, 1000, 0] },
      { t: 960, anim: 1800, text: 'Count on to the next hour: 3:15 → 4:00 is <b class="wm">45 minutes</b>.', tl: [915, 1000, 1] },
      { t: 1000, anim: 1600, text: 'Then 4:00 → 4:40 is <b class="wm">40 minutes</b>.', tl: [915, 1000, 2] },
      { t: 1000, text: '45 + 40 = 85 minutes. 60 minutes = 1 hour, so 85 minutes = <b>1 hour 25 minutes</b>.', tl: [915, 1000, 3] },
      { t: 870, text: 'A bus leaves at <b>2:30</b> and arrives at <b>5:10</b>. 2:30 → 3:00 → 4:00 → 5:00 → 5:10.', tl: [870, 1030, 0] },
      { t: 1030, anim: 2400, text: '30 min + 1 hour + 1 hour + 10 min = <b>2 hours 40 minutes</b>.', tl: [870, 1030, 3] }
    ] }
];
function fillTpl(s) {
  const o = wordOpts();
  return s.replace(/\{past\}/g, o.past).replace(/\{to\}/g, o.to)
    .replace(/\{half4\}/g, o.half === 'thirty' ? '<span class="wh">four</span> <span class="wm">thirty</span>' : '<span class="wm">half</span> past <span class="wh">four</span>')
    .replace(/\{h24_545\}/g, (o.ohNine ? 'oh nine' : 'nine') + ' oh five');
}

/* paper timeline: from s to e (minutes of day). stage: 0 empty, 1 first jump, 2 more, 3 all */
function timelineHTML(s, e, stage, opts) {
  opts = opts || {};
  const startH = Math.floor(s / 60), endH = Math.ceil(e / 60);
  const span = Math.max(60, (endH - startH) * 60);
  const x = (t) => ((t - startH * 60) / span * 100);
  const lab = (t) => opts.ampm ? TW.digital12(t) + ' ' + TW.ampm(t) : TW.digital12(t);
  let pts = [s];
  for (let hh = startH + 1; hh * 60 < e; hh++) pts.push(hh * 60);
  pts.push(e);
  pts = pts.filter((v, i, a) => a.indexOf(v) === i);
  let jumps = '';
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    let show = stage >= 3 || (stage === 1 && i === 0) || (stage === 2 && (i === 0 || i === n - 1 || i < n - 1));
    if (stage === 1) show = i === 0;
    if (stage === 2) show = i < n;
    if (stage === 0) show = false;
    if (!show) continue;
    const a = x(pts[i]), b = x(pts[i + 1]);
    const d = pts[i + 1] - pts[i];
    jumps += '<div class="tljump popin" style="left:' + a + '%;width:' + (b - a) + '%"><span>+' + (d === 60 ? '1 h' : d + ' min') + '</span></div>';
  }
  let ticks = '';
  for (let hh = startH; hh <= endH; hh++) ticks += '<span class="tltick" style="left:' + x(hh * 60) + '%"><i>' + TW.h12(hh) + ':00</i></span>';
  return '<div class="timeline"><div class="tlstrip">' + ticks +
    '<span class="tlpin start" style="left:' + x(s) + '%"><b>' + lab(s) + '</b>start</span>' +
    '<span class="tlpin end" style="left:' + x(e) + '%"><b>' + lab(e) + '</b>end</span>' +
    jumps + '</div>' + (stage >= 3 ? '<div class="tltotal">Total: <b>' + TW.dur(e - s) + '</b></div>' : '') + '</div>';
}

SCREENS.lessons = (root) => {
  root.innerHTML = '<div class="lessons"><div class="pagehead"><h2 class="ptitle">Lessons</h2><p>Short step-by-step lessons. Each one ends with a try-it step, practice and a mini test.</p></div><div class="lgrid">' +
    LESSONS.map((l, i) => '<button class="lcard paper" data-i="' + i + '"><span class="lnum">' + (i + 1) + '</span>' + ART.icon(l.icon) + '<b>' + l.title + '</b><small>Level ' + l.level + (S.prog.tests && S.prog.tests[l.id] ? ' · Test: ' + S.prog.tests[l.id].best + '/' + S.prog.tests[l.id].total : '') + '</small>' + (S.prog.seen['lesson_' + l.id] ? '<span class="done">Done</span>' : '') + '</button>').join('') + '</div></div>';
  $$('.lcard', root).forEach((b) => b.onclick = () => { SFX.play('tap'); go('lesson', { i: +b.dataset.i }); });
};

SCREENS.lesson = (root, p) => {
  const L = LESSONS[p.i || 0];
  $('#tbTitle').textContent = 'Lesson ' + ((p.i || 0) + 1) + ': ' + L.title;
  let step = 0;
  /* show daytime clocks in lessons that do not teach a.m./p.m. */
  if (!L.strip) L.steps.forEach((st) => { if (st.t != null && st.t < 360) st.t += 720; if (st.try != null && st.try < 360) st.try += 720; });
  const saved = { face: S.set.face, digital24: S.set.digital24, dayStrip: S.set.dayStrip };
  if (L.face) S.set.face = L.face;
  if (L.digital24) S.set.digital24 = true;
  if (L.strip) S.set.dayStrip = true;
  root.innerHTML = '<div class="lesson"><div class="lb"></div></div>';
  const B = clockBoard($('.lb', root), { t: L.steps[0].t || 0, interactive: false, help: '' });
  const ex = $('.extra', root);
  $('.side', root).insertBefore(ex, $('.digicard', root));
  ex.innerHTML = '<div class="card paper lstep"><div class="lsay"><div class="lchar"></div><div class="lsteptext"></div></div><div class="lpic"></div><div class="ltl"></div><div class="ltry"></div></div>' +
    '<div class="lnav"><button class="btn white" id="lBack">Back</button><div class="ldots">' + L.steps.map(() => '<i></i>').join('') + '</div><div class="lnavr"><button class="btn green hide" id="lTest">Mini test</button><button class="btn yellow" id="lNext">Next</button></div></div>';
  let tryDone = false;
  const show = (i) => {
    step = i; tryDone = false;
    const s = L.steps[i];
    B.clock.clearOverlay();
    $$('.ldots i', root).forEach((d, j) => d.classList.toggle('on', j <= i));
    $('#lBack', root).disabled = i === 0;
    $('#lNext', root).textContent = i === L.steps.length - 1 ? 'Practise now' : 'Next';
    $('#lTest', root).classList.toggle('hide', i !== L.steps.length - 1);
    $('.lsteptext', root).innerHTML = fillTpl(s.text);
    $('.lchar', root).innerHTML = ART.character(S.set.character, s.try != null ? 'think' : (i === 0 ? 'happy' : 'idle'));
    $('.lstep', root).classList.remove('stepin'); void $('.lstep', root).offsetWidth; $('.lstep', root).classList.add('stepin');
    $('.lpic', root).innerHTML = s.pic ? ART.icon(s.pic) : '';
    $('.ltl', root).innerHTML = s.tl ? timelineHTML(s.tl[0], s.tl[1], s.tl[2]) : '';
    $('.ltry', root).innerHTML = '';
    B.clock.hourG.classList.toggle('hl', s.hl === 'h');
    B.clock.minG.classList.toggle('hl', s.hl === 'm');
    B.clock.svg.classList.toggle('hlmode', !!s.hl);
    B.clock.set({ interactive: false });
    B.clock.o.locked = true;
    setHelper(root, '', 'idle'); $('.stagehelp', root).classList.add('hide');
    if (s.try != null) {
      B.clock.o.locked = false;
      B.clock.o.snap = L.level <= 3 ? 5 : 1;
      let start = (s.try + 300) % 720;
      if (!L.strip && start < 360) start += 720;
      B.clock.setTime(start); B.update(start, true);
      $('.ltry', root).innerHTML = '<div class="trytip"><b>How to:</b> drag the long <span class="wm">blue minute hand</span> first. Then check the short <span class="wh">red hour hand</span>.</div><button class="btn green big" id="tryCheck">Check my clock</button><span class="tryfb"></span>';
      $('.wordcard', root).classList.add('hide');
      $('#tryCheck', root).onclick = () => {
        const got = B.clock.getTime();
        const ok = (got % 720) === (s.try % 720) && (S.set.geared || B.clock.hourHandOK(s.try));
        const fb = $('.tryfb', root);
        if (ok) { fb.innerHTML = '<b class="okmark">Correct!</b>'; SFX.play('correct'); $('.lchar', root).innerHTML = ART.character(S.set.character, 'happy'); cheer('You did it!'); tryDone = true; B.clock.o.locked = true; $('.wordcard', root).classList.remove('hide'); B.update(got, true); confetti(24); }
        else { $('.lchar', root).innerHTML = ART.character(S.set.character, 'think'); fb.innerHTML = '<b class="nomark">Not yet.</b> Look at the ' + ((got % 60) !== (s.try % 60) ? '<b class="wm">minute hand</b>' : '<b class="wh">hour hand</b>') + ' again.'; SFX.play('wrong'); }
      };
      return;
    }
    $('.wordcard', root).classList.remove('hide');
    const after = () => { if (s.arc) B.clock.arc(s.arc[0], s.arc[1], s.arc[2], 0.55); };
    if (s.count5) {
      const hr = TW.hh(s.t); B.clock.setTime(hr * 60); B.update(hr * 60, true);
      (async () => { for (let k = 1; k <= 12 && step === i; k++) { await new Promise((r) => B.animateTo(hr * 60 + k * 5, { dur: 380, done: r, linear: true })); if (step !== i) return; B.clock.bubble(k * 5 % 60, String(k * 5), COL.min, 54); SFX.play(k % 2 ? 'tick' : 'tock'); } if (step === i) B.animateTo(s.t, { dur: 800 }); })();
    } else if (s.anim) { B.animateTo(s.t, { dur: typeof s.anim === 'number' ? s.anim : 1100, done: after, long: true }); }
    else { B.clock.setTime(s.t); B.update(s.t, true); after(); }
  };
  $('#lBack', root).onclick = () => { if (step > 0) { SFX.play('tap'); show(step - 1); } };
  $('#lNext', root).onclick = () => {
    SFX.play('tap');
    if (step < L.steps.length - 1) show(step + 1);
    else { S.prog.seen['lesson_' + L.id] = 1; save(); go('practice', { autostart: L.practice, level: L.level, lesson: L.id }); }
  };
  $('#lTest', root).onclick = () => { SFX.play('tap'); S.prog.seen['lesson_' + L.id] = 1; save(); go('quiz', { test: L.id }); };
  show(0);
  return {
    board: B,
    destroy() { Object.assign(S.set, saved); save(); },
    onOptions() { B.refresh(); show(step); }
  };
};
