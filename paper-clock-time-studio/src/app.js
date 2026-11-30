/* ===== APP SHELL: router, top bar, clock options, home ===== */
const SCREENS = {};
let CUR = null, CUR_NAME = '';
const TITLES = { home: '', teach: 'Teach', lessons: 'Lessons', lesson: 'Lesson', practice: 'Practice', quiz: 'Practice', games: 'Games', cuckoo: 'Cuckoo Clock Race', tom: 'What Time Is Tom?', bingo: 'Time Bingo', rewards: 'My Rewards', teacher: 'Teacher Mode' };

function go(name, params) {
  if (CUR && CUR.destroy) { try { CUR.destroy(); } catch (e) { console.error(e); } }
  closeModal();
  const main = $('#main');
  main.innerHTML = '';
  main.className = 'main scr-' + name;
  CUR_NAME = name;
  document.body.dataset.screen = name;
  $('#topbar').style.display = name === 'home' ? 'none' : '';
  $('#tbTitle').textContent = TITLES[name] || '';
  CUR = SCREENS[name](main, params || {}) || {};
  main.scrollTop = 0;
  $$('.lcard, .qcard, .gcard, .modecard, .lvl, .rchar, .rtheme, .rstk', main).forEach((c, i) => c.style.setProperty('--i', i));
}

function topbar() {
  const tb = $('#topbar');
  tb.innerHTML =
    '<button class="tblogo" id="tbHome" aria-label="Home"><img src="' + LOGO + '" alt="Bright EngMath"></button>' +
    '<div class="tbtitle"><span id="tbTitle"></span></div>' +
    '<div class="tbright">' +
    '<div class="stars" title="Stars"><svg viewBox="0 0 100 100"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#F6C343" stroke="#B9851C" stroke-width="4" stroke-linejoin="round"/></svg><span class="starCount">0</span></div>' +
    '<button class="btn small white" id="tbOpts"><svg viewBox="0 0 24 24" class="bi"><circle cx="12" cy="12" r="9" fill="#FFF8E4" stroke="currentColor" stroke-width="2.4"/><path d="M12 12V6.5" stroke="#2C6FD1" stroke-width="2.4" stroke-linecap="round"/><path d="M12 12l3.5 2" stroke="#E0412F" stroke-width="2.8" stroke-linecap="round"/></svg><span class="lbl">Clock options</span></button>' +
    '<button class="btn small icon white" id="tbMute" aria-label="Sound on or off"></button>' +
    '<button class="btn small icon white" id="tbFull" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="square"/></svg></button>' +
    '<button class="btn small yellow" id="tbHome2"><svg viewBox="0 0 24 24" class="bi"><path d="M3 11L12 3l9 8v10h-6v-6H9v6H3z" fill="currentColor"/></svg><span class="lbl">Home</span></button>' +
    '</div>';
  $('#tbHome').onclick = () => { SFX.play('tap'); go('home'); };
  $('#tbHome2').onclick = () => { SFX.play('tap'); go('home'); };
  $('#tbOpts').onclick = () => { SFX.play('tap'); openOptions(); };
  $('#tbFull').onclick = toggleFullscreen;
  $('#tbMute').onclick = () => { S.muted = !S.muted; SFX.setMuted(S.muted); save(); muteIcon(); if (!S.muted) SFX.play('tap'); };
  muteIcon(); updateStarBadge();
}
function muteIcon() {
  const on = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5q2 3.5 0 7M18.5 6q4 6 0 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
  const off = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="#B3202E" stroke-width="2.6" stroke-linecap="round"/></svg>';
  $$('#tbMute, #homeMute').forEach((b) => { b.innerHTML = S.muted ? off : on; b.classList.toggle('isoff', S.muted); });
}

/* ---------- CLOCK OPTIONS DRAWER ---------- */
function openOptions(fromTeacher) {
  if (S.set.lockOptions && !fromTeacher) { askPin(() => openOptions(true)); return; }
  const box = modal('<h2 class="mtitle">Clock options</h2><div id="optBody"></div>', { cls: 'wide optmodal' });
  renderOptions($('#optBody', box), () => { if (CUR && CUR.onOptions) CUR.onOptions(); });
}
function renderOptions(root, onChange) {
  const st = S.set;
  const un = unlockedList();
  const seg = (key, items) => '<div class="seg" data-key="' + key + '">' + items.map(([v, l]) => '<button class="segb' + (String(st[key]) === String(v) ? ' on' : '') + '" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
  let s = '<div class="optgrid">';
  s += '<section class="optsec"><h3>Clock face</h3><div class="faces">' + FACES.map((f) => '<button class="facebtn' + (st.face === f.id ? ' on' : '') + '" data-face="' + f.id + '"><span class="fprev" data-fp="' + f.id + '"></span><span>' + f.name + '</span></button>').join('') + '</div></section>';
  s += '<section class="optsec"><h3>Paper design</h3><div class="themes">' + THEMES.map((t) => {
    const ok = un.themes.includes(t.id);
    return '<button class="themebtn' + (st.theme === t.id ? ' on' : '') + (ok ? '' : ' locked') + '" data-theme="' + t.id + '" ' + (ok ? '' : 'disabled') + '><span class="tsw" style="background:' + t.ring + ';border-color:' + t.scallop + '"><i style="background:' + t.face + '"></i></span><span>' + t.name + (ok ? '' : '<em>' + t.cost + ' stars</em>') + '</span></button>';
  }).join('') + '</div></section>';
  s += '<section class="optsec"><h3>Hands and marks</h3>' +
    '<div class="optrow"><span>Hands</span>' + seg('hourOnly', [['false', 'Both hands'], ['true', 'Hour hand only']]) + '</div>' +
    '<div class="optrow"><span>Moving hands</span>' + seg('geared', [['true', 'Geared'], ['false', 'Free']]) + '</div>' +
    '<div class="optrow"><span>Minute marks</span>' + seg('marks', [['true', 'On'], ['false', 'Off']]) + '</div>' +
    '<div class="optrow"><span>Minute numbers</span>' + seg('minuteNums', [['true', 'On'], ['false', 'Off']]) + '</div>' +
    '<p class="hint">Geared: moving the minute hand moves the hour hand too, like a real clock. Free: each hand moves on its own.</p></section>';
  s += '<section class="optsec"><h3>Show</h3>' +
    '<div class="optrow"><span>Clock</span>' + seg('display', [['analog', 'Analog'], ['digital', 'Digital'], ['both', 'Both']]) + '</div>' +
    '<div class="optrow"><span>Digital</span>' + seg('digital24', [['false', '12-hour'], ['true', '24-hour']]) + '</div>' +
    '<div class="optrow"><span>Day and night strip</span>' + seg('dayStrip', [['true', 'On'], ['false', 'Off']]) + '</div></section>';
  s += '<section class="optsec span2"><h3>Ways to say the time</h3><div class="stylechecks">' + TW.STYLES.map((x) => '<label class="chk"><input type="checkbox" data-style="' + x.id + '"' + (st.styles.includes(x.id) ? ' checked' : '') + '><span class="box"></span><span><b>' + x.name + '</b><em>' + x.ex + '</em></span></label>').join('') + '</div></section>';
  s += '<section class="optsec span2"><h3>British or American English</h3>' +
    '<div class="presets"><button class="btn small white" data-preset="uk">British (quarter past, twenty-five to, half past two)</button><button class="btn small white" data-preset="us">American (quarter after, twenty-five of, two thirty)</button></div>' +
    '<div class="optrow"><span>:15</span>' + seg('past', [['past', 'quarter past'], ['after', 'quarter after']]) + '</div>' +
    '<div class="optrow"><span>:35</span>' + seg('to', [['to', 'twenty-five to'], ['of', 'twenty-five of']]) + '</div>' +
    '<div class="optrow"><span>:30</span>' + seg('half', [['half past', 'half past two'], ['thirty', 'two thirty']]) + '</div>' +
    '<div class="optrow"><span>24-hour 09:05</span>' + seg('ohNine', [['false', 'nine oh five'], ['true', 'oh nine oh five']]) + '</div></section>';
  s += '</div>';
  root.innerHTML = s;
  $$('.fprev', root).forEach((sp) => { new PaperClock(sp, clockOpts({ face: sp.dataset.fp, mini: true, minuteNums: false })).setTime(130); });
  const changed = () => { save(); onChange && onChange(); };
  $$('.seg', root).forEach((sg) => sg.addEventListener('click', (e) => {
    const b = e.target.closest('.segb'); if (!b) return;
    const key = sg.dataset.key; let v = b.dataset.v;
    if (v === 'true') v = true; else if (v === 'false') v = false;
    st[key] = v; $$('.segb', sg).forEach((x) => x.classList.toggle('on', x === b)); SFX.play('tap'); changed();
  }));
  $$('.facebtn', root).forEach((b) => b.onclick = () => { st.face = b.dataset.face; $$('.facebtn', root).forEach((x) => x.classList.toggle('on', x === b)); SFX.play('tap'); changed(); });
  $$('.themebtn', root).forEach((b) => b.onclick = () => { if (b.disabled) return; st.theme = b.dataset.theme; $$('.themebtn', root).forEach((x) => x.classList.toggle('on', x === b)); $$('.fprev', root).forEach((sp) => { sp.innerHTML = ''; new PaperClock(sp, clockOpts({ face: sp.dataset.fp, mini: true, minuteNums: false })).setTime(130); }); SFX.play('tap'); changed(); });
  $$('.stylechecks input', root).forEach((c) => c.onchange = () => {
    const list = $$('.stylechecks input', root).filter((x) => x.checked).map((x) => x.dataset.style);
    if (!list.length) { c.checked = true; toast('Keep at least one way to say the time.'); return; }
    st.styles = list; SFX.play('tap'); changed();
  });
  $$('[data-preset]', root).forEach((b) => b.onclick = () => {
    const us = b.dataset.preset === 'us';
    st.past = us ? 'after' : 'past'; st.to = us ? 'of' : 'to'; st.half = us ? 'thirty' : 'half past';
    SFX.play('tap'); changed(); renderOptions(root, onChange);
  });
}

/* ---------- HOME ---------- */
const MODE_ICONS = {
  teach: '<svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="60" fill="#4BAE7F"/><rect x="8" y="14" width="84" height="60" fill="url(#paperTex)" opacity=".5"/><circle cx="50" cy="44" r="22" fill="#FFF8E4"/><path d="M50 44V28" stroke="#2C6FD1" stroke-width="5" stroke-linecap="round"/><path d="M50 44l10 6" stroke="#E0412F" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="44" r="3.5" fill="#D9A21B"/><path d="M30 74 l-8 18 M70 74 l8 18" stroke="#9C6B3F" stroke-width="5"/></svg>',
  lessons: '<svg viewBox="0 0 100 100"><path d="M50 22 Q30 12 8 16 V80 Q30 76 50 86Z" fill="#FFF8E4"/><path d="M50 22 Q70 12 92 16 V80 Q70 76 50 86Z" fill="#fff"/><path d="M8 80 Q30 76 50 86 Q70 76 92 80 V88 Q70 84 50 94 Q30 84 8 88Z" fill="#E0412F"/><circle cx="29" cy="46" r="13" fill="#FFD84D"/><path d="M29 46V37" stroke="#2C6FD1" stroke-width="3" stroke-linecap="round"/><path d="M29 46h7" stroke="#E0412F" stroke-width="3.6" stroke-linecap="round"/><path d="M60 34h22M60 44h22M60 54h18M60 64h20" stroke="#C9B8A8" stroke-width="3"/></svg>',
  practice: '<svg viewBox="0 0 100 100"><rect x="14" y="10" width="62" height="80" fill="#fff"/><path d="M24 30h40M24 44h40M24 58h30" stroke="#9AD2F2" stroke-width="4"/><path d="M24 70l6 6 12-14" stroke="#2E9B4A" stroke-width="5" fill="none"/><rect x="66" y="20" width="12" height="62" fill="#F6B93B" transform="rotate(24 72 51)"/><path d="M80 82l-7 9 0-11z" fill="#3A2A22"/></svg>',
  games: '<svg viewBox="0 0 100 100"><path d="M50 6 L92 38 L8 38Z" fill="#E0412F"/><rect x="18" y="36" width="64" height="56" fill="#C8975F"/><rect x="36" y="18" width="28" height="24" fill="#3A2716"/><ellipse cx="50" cy="34" rx="12" ry="8" fill="#F6B93B"/><circle cx="50" cy="26" r="7" fill="#F6B93B"/><path d="M56 25l8 2-8 2z" fill="#E0412F"/><circle cx="51" cy="24" r="1.6" fill="#2E2622"/><circle cx="50" cy="66" r="16" fill="#FFF8E4"/><path d="M50 66V55M50 66l7 4" stroke="#2E2622" stroke-width="3" stroke-linecap="round"/></svg>',
  rewards: '<svg viewBox="0 0 100 100"><rect x="10" y="18" width="80" height="70" fill="#FF9EB5"/><rect x="18" y="26" width="64" height="54" fill="#FFF2F5"/><path d="M38 34 L43 46 L56 47 L46 55 L49 68 L38 61 L27 68 L30 55 L20 47 L33 46Z" fill="#F6C343" stroke="#fff" stroke-width="3"/><path d="M68 70 Q56 60 56 52 Q56 44 63 44 Q67 44 68 49 Q69 44 73 44 Q80 44 80 52 Q80 60 68 70Z" fill="#E2577B" stroke="#fff" stroke-width="3"/><rect x="34" y="12" width="32" height="12" fill="#9AD2F2" opacity=".85" transform="rotate(-4 50 18)"/></svg>'
};
SCREENS.home = (root) => {
  root.innerHTML =
    '<div class="home">' +
    '<div class="homeL">' +
    '<img class="homelogo" src="' + LOGO + '" alt="Bright EngMath">' +
    '<div class="titlecard paper"><span class="washi w1"></span><span class="washi w2"></span><h1><span class="t1">Paper Clock</span><span class="t2">Time Studio</span></h1><p>Tell the time with paper clocks, lessons, practice and games.</p><div class="chips"><span class="chip c1">Kindergarten to Grade 5</span><span class="chip c2">ESL friendly</span><span class="chip c3">12 and 24-hour</span></div></div>' +
    '<div class="homemenu">' +
    [['teach', 'Teach', 'Big clock for the class', 'green'], ['lessons', 'Lessons', 'Step by step', 'red'], ['practice', 'Practice', '8 kinds of questions', 'blue'], ['games', 'Games', 'Cuckoo race, bingo and more', 'orange'], ['rewards', 'Rewards', 'Stickers and designs', 'pink']]
      .map(([k, l, sub, c]) => '<button class="modecard ' + c + '" data-go="' + k + '"><span class="mic">' + MODE_ICONS[k] + '</span><span class="mtx"><b>' + l + '</b><small>' + sub + '</small></span></button>').join('') +
    '</div>' +
    '<div class="homebtns"><button class="btn white" id="homeTeacher"><svg viewBox="0 0 24 24" class="bi"><rect x="5" y="10" width="14" height="11" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>Teacher</button><button class="btn white" id="homeFull"><svg viewBox="0 0 24 24" class="bi"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>Full screen</button><button class="btn white icon" id="homeMute" aria-label="Sound on or off"></button><div class="stars big"><svg viewBox="0 0 100 100"><path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#F6C343" stroke="#B9851C" stroke-width="4" stroke-linejoin="round"/></svg><span class="starCount">0</span></div></div>' +
    '</div>' +
    '<div class="homeR">' +
    '<div class="herosky">' + skyHTML() + '</div>' +
    '<div class="heroclock"><div class="hgear g1"></div><div class="hgear g2"></div><div class="hcuckoo">' + ART.cuckooHouse() + '</div><div class="hclock"></div></div>' +
    '<div class="herodigi"></div>' +
    '<div class="herochars"><div class="hc c1">' + ART.character('cat', 'happy') + '</div><div class="hc c2">' + ART.character('bear', 'idle') + '</div><div class="hc c3">' + ART.character('bunny', 'happy') + '</div></div>' +
    '</div></div>';
  $('.hgear.g1', root).appendChild(gearSVG(40, 10, '#FFD23F'));
  $('.hgear.g2', root).appendChild(gearSVG(26, 8, '#4DB8FF'));
  const clock = new PaperClock($('.hclock', root), clockOpts({ hourOnly: false, label: 'Clock showing the time now' }));
  const now = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  let last = -1;
  const tickNow = () => {
    const t = now();
    if (t !== last) {
      clock.setTime(t, { animate: last >= 0, dur: 500 }); last = t;
      $('.herodigi', root).innerHTML = digitalHTML(t, S.set.digital24);
      updateSky(root, t);
      $('.hgear.g1 svg', root).style.transform = 'rotate(' + (t * 6) + 'deg)';
      $('.hgear.g2 svg', root).style.transform = 'rotate(' + (-t * 9.2) + 'deg)';
    }
  };
  tickNow();
  const iv = setInterval(tickNow, 2000);
  const popC = () => { const c = $('.hcuckoo .cuckoo', root); if (!c) return; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); };
  const iv2 = setInterval(popC, 9000); setTimeout(popC, 1400);
  $$('.modecard', root).forEach((b) => b.onclick = () => { SFX.play('tap'); go(b.dataset.go); });
  $('#homeTeacher').onclick = () => { SFX.play('tap'); askPin(() => go('teacher')); };
  $('#homeFull').onclick = toggleFullscreen;
  $('#homeMute').onclick = () => { S.muted = !S.muted; SFX.setMuted(S.muted); save(); muteIcon(); if (!S.muted) SFX.play('tap'); };
  muteIcon(); updateStarBadge();
  $('.hcuckoo', root).onclick = () => { const c = $('.hcuckoo .cuckoo', root); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); SFX.play('cuckoo'); };
  $$('.hc', root).forEach((c) => c.onclick = () => { c.classList.remove('jump'); void c.offsetWidth; c.classList.add('jump'); SFX.play('pop'); });
  return { destroy() { clearInterval(iv); clearInterval(iv2); }, onOptions() { clock.set(clockOpts()); clock.setTime(now()); } };
};

/* ---------- START ---------- */
function makePaperTexture() {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d'); const img = x.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * 70;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = Math.random() < 0.5 ? 26 : 12;
    }
    x.putImageData(img, 0, 0);
    for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(90,70,50,' + (0.05 + Math.random() * 0.06) + ')'; x.lineWidth = 0.6; x.beginPath(); const a = Math.random() * 96, b = Math.random() * 96; x.moveTo(a, b); x.lineTo(a + Math.random() * 14 - 7, b + Math.random() * 14 - 7); x.stroke(); }
    const url = c.toDataURL('image/png');
    document.documentElement.style.setProperty('--paper', 'url(' + url + ')');
    const defs = document.getElementById('svgdefs');
    defs.innerHTML = '<defs><pattern id="paperTex" patternUnits="userSpaceOnUse" width="48" height="48"><image href="' + url + '" width="48" height="48"/></pattern></defs>';
  } catch (e) {}
}
function start() {
  load();
  SFX.setMuted(S.muted);
  makePaperTexture();
  topbar();
  const wantFirst = location.hash.replace('#', '');
  go(SCREENS[wantFirst] && wantFirst !== 'teacher' ? wantFirst : 'home');
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}
window.addEventListener('DOMContentLoaded', start);
