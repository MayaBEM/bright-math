/* ===== PAPER ART (drawn in code) ===== */
const ART = (() => {
  const CH = {
    cat: { name: 'Tom', animal: 'cat', body: '#F59A3C', dark: '#D9752A', light: '#FFD9A8', inner: '#F7A7B0', cost: 0 },
    bear: { name: 'Ben', animal: 'bear', body: '#B97A4E', dark: '#8F5A36', light: '#EBC9A4', inner: '#E7A98A', cost: 0 },
    bunny: { name: 'Bella', animal: 'bunny', body: '#F4EEE6', dark: '#D8CFC2', light: '#FFFFFF', inner: '#F6A3B8', cost: 0 },
    owl: { name: 'Olly', animal: 'owl', body: '#3FA796', dark: '#2B7E70', light: '#BFE8D6', inner: '#F6C343', cost: 10 },
    fox: { name: 'Fifi', animal: 'fox', body: '#EE6B2F', dark: '#C24E1B', light: '#FFF4E6', inner: '#3A2A22', cost: 20 },
    penguin: { name: 'Pip', animal: 'penguin', body: '#2E4A6B', dark: '#1E3350', light: '#FFFFFF', inner: '#F6A623', cost: 32 }
  };
  function eyes(mood, y, gap, big) { return '<g class="eyes">' + eyes0(mood, y, gap, big) + '</g>'; }
  function eyes0(mood, y, gap, big) {
    const L = 60 - gap, R = 60 + gap, r = big ? 6 : 4.6;
    if (mood === 'happy') {
      return '<path d="M' + (L - 6) + ' ' + (y + 2) + ' Q' + L + ' ' + (y - 6) + ' ' + (L + 6) + ' ' + (y + 2) + '" stroke="#2E2622" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (R - 6) + ' ' + (y + 2) + ' Q' + R + ' ' + (y - 6) + ' ' + (R + 6) + ' ' + (y + 2) + '" stroke="#2E2622" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    }
    const dy = mood === 'think' ? -2 : 0, dx = mood === 'think' ? 2 : 0;
    let s = '';
    [L, R].forEach((x) => {
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 1.2) + '" fill="#2E2622"/>';
      s += '<circle cx="' + (x - 1.4 + dx) + '" cy="' + (y - 2 + dy) + '" r="' + (r * 0.38) + '" fill="#fff"/>';
    });
    if (mood === 'think') s += '<path d="M' + (R - 7) + ' ' + (y - 11) + ' L' + (R + 6) + ' ' + (y - 13) + '" stroke="#2E2622" stroke-width="2.4" stroke-linecap="round"/>';
    return s;
  }
  function mouth(mood, y) {
    if (mood === 'happy' || mood === 'wow') return '<path d="M52 ' + y + ' Q60 ' + (y + 11) + ' 68 ' + y + ' Z" fill="#8A2B2B"/><path d="M55 ' + (y + 4) + ' Q60 ' + (y + 9) + ' 65 ' + (y + 4) + '" fill="#F27A7A"/>';
    if (mood === 'think') return '<ellipse cx="62" cy="' + (y + 2) + '" rx="3.2" ry="2.6" fill="#8A2B2B"/>';
    return '<path d="M54 ' + y + ' Q57 ' + (y + 4) + ' 60 ' + y + ' Q63 ' + (y + 4) + ' 66 ' + y + '" stroke="#2E2622" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }
  function character(kind, mood) {
    const c = CH[kind] || CH.cat; mood = mood || 'idle';
    let s = '<svg viewBox="0 0 120 140" class="charsvg mood-' + mood + '">';
    s += '<ellipse cx="62" cy="134" rx="34" ry="5" fill="rgba(60,40,20,.22)"/>';
    // body
    const body = (fill) => '<path d="M34 132 Q30 100 42 90 L78 90 Q90 100 86 132 Z" fill="' + fill + '"/>';
    if (kind === 'penguin') {
      s += '<path d="M28 132 Q20 70 60 40 Q100 70 92 132 Z" fill="' + c.body + '"/>';
      s += '<path d="M38 132 Q34 86 60 70 Q86 86 82 132 Z" fill="#fff"/>';
      s += '<path d="M30 92 Q14 104 22 118 Q30 108 34 100Z" fill="' + c.dark + '"/><path d="M90 92 Q106 104 98 118 Q90 108 86 100Z" fill="' + c.dark + '"/>';
      s += '<path d="M44 132 l-8 4 h16z M76 132 l-8 4 h16z" fill="' + c.inner + '"/>';
      s += '<path d="M60 36 Q30 38 32 66 Q34 84 60 84 Q86 84 88 66 Q90 38 60 36Z" fill="' + c.body + '"/>';
      s += '<path d="M60 52 Q52 44 44 52 Q38 62 46 72 Q54 80 60 80 Q66 80 74 72 Q82 62 76 52 Q68 44 60 52Z" fill="#fff"/>';
      s += eyes(mood, 62, 10) + '<path d="M54 70 L66 70 L60 78Z" fill="' + c.inner + '"/>';
      s += '<ellipse cx="43" cy="72" rx="5" ry="3" fill="#F7A7B0" opacity=".8"/><ellipse cx="77" cy="72" rx="5" ry="3" fill="#F7A7B0" opacity=".8"/>';
      if (mood === 'happy' || mood === 'wow') s += '<path d="M56 79 Q60 83 64 79" stroke="#8A2B2B" stroke-width="2" fill="none"/>';
      return s + '</svg>';
    }
    if (kind === 'owl') {
      s += '<path d="M28 132 Q22 60 36 40 L42 22 L54 36 Q60 34 66 36 L78 22 L84 40 Q98 60 92 132 Z" fill="' + c.body + '"/>';
      s += '<path d="M40 132 Q38 96 60 88 Q82 96 80 132Z" fill="' + c.light + '"/>';
      for (let i = 0; i < 3; i++) s += '<path d="M' + (48 + i * 8) + ' ' + (104 + (i % 2) * 6) + ' q4 5 8 0" stroke="' + c.dark + '" stroke-width="2" fill="none"/>';
      s += '<path d="M28 80 Q12 100 26 122 Q34 104 36 92Z" fill="' + c.dark + '"/><path d="M92 80 Q108 100 94 122 Q86 104 84 92Z" fill="' + c.dark + '"/>';
      s += '<circle cx="46" cy="60" r="15" fill="#fff"/><circle cx="74" cy="60" r="15" fill="#fff"/>';
      s += '<circle cx="46" cy="60" r="15" fill="none" stroke="' + c.inner + '" stroke-width="3"/><circle cx="74" cy="60" r="15" fill="none" stroke="' + c.inner + '" stroke-width="3"/>';
      s += eyes(mood, 60, 14, true);
      s += '<path d="M55 70 L65 70 L60 80Z" fill="#F08A24"/>';
      s += '<path d="M44 132 l-6 4 h12z M76 132 l-6 4 h12z" fill="#F08A24"/>';
      return s + '</svg>';
    }
    // ears behind head
    if (kind === 'cat') {
      s += '<path d="M26 54 L30 14 L56 36Z" fill="' + c.body + '"/><path d="M94 54 L90 14 L64 36Z" fill="' + c.body + '"/>';
      s += '<path d="M32 44 L34 24 L48 36Z" fill="' + c.inner + '"/><path d="M88 44 L86 24 L72 36Z" fill="' + c.inner + '"/>';
    } else if (kind === 'fox') {
      s += '<path d="M22 56 L26 8 L58 34Z" fill="' + c.body + '"/><path d="M98 56 L94 8 L62 34Z" fill="' + c.body + '"/>';
      s += '<path d="M26 8 L28 26 L40 22Z" fill="' + c.inner + '"/><path d="M94 8 L92 26 L80 22Z" fill="' + c.inner + '"/>';
    } else if (kind === 'bear') {
      s += '<circle cx="30" cy="34" r="14" fill="' + c.body + '"/><circle cx="90" cy="34" r="14" fill="' + c.body + '"/>';
      s += '<circle cx="30" cy="34" r="7.5" fill="' + c.inner + '"/><circle cx="90" cy="34" r="7.5" fill="' + c.inner + '"/>';
    } else if (kind === 'bunny') {
      s += '<ellipse cx="44" cy="22" rx="11" ry="28" fill="' + c.body + '" transform="rotate(-10 44 22)"/><ellipse cx="78" cy="22" rx="11" ry="28" fill="' + c.body + '" transform="rotate(12 78 22)"/>';
      s += '<ellipse cx="44" cy="24" rx="5.5" ry="20" fill="' + c.inner + '" transform="rotate(-10 44 22)"/><ellipse cx="78" cy="24" rx="5.5" ry="20" fill="' + c.inner + '" transform="rotate(12 78 22)"/>';
    }
    if (kind === 'fox') s += '<path d="M84 124 Q112 120 108 96 Q100 112 84 112Z" fill="' + c.body + '"/><path d="M104 104 Q108 98 108 96 Q100 104 98 108Z" fill="#fff"/>';
    if (kind === 'cat') s += '<path d="M84 126 Q108 124 104 100" stroke="' + c.body + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
    s += body(c.body);
    s += '<path d="M46 132 Q44 104 60 100 Q76 104 74 132Z" fill="' + c.light + '"/>';
    s += '<ellipse cx="36" cy="106" rx="7" ry="11" fill="' + c.dark + '" transform="rotate(20 36 106)"/><ellipse cx="84" cy="106" rx="7" ry="11" fill="' + c.dark + '" transform="rotate(-20 84 106)"/>';
    // head
    s += '<ellipse cx="62" cy="66" rx="40" ry="32" fill="rgba(60,40,20,.15)"/>';
    s += '<ellipse cx="60" cy="63" rx="40" ry="32" fill="' + c.body + '"/>';
    if (kind === 'cat') s += '<path d="M52 33 L56 44 L60 33 L64 44 L68 33" stroke="' + c.dark + '" stroke-width="3" fill="none" stroke-linejoin="round"/>';
    if (kind === 'fox') s += '<path d="M22 66 Q40 92 60 86 Q80 92 98 66 Q84 76 72 70 L60 80 L48 70 Q36 76 22 66Z" fill="' + c.light + '"/>';
    if (kind === 'bear') s += '<ellipse cx="60" cy="76" rx="16" ry="12" fill="' + c.light + '"/>';
    if (kind === 'bunny') s += '<ellipse cx="60" cy="76" rx="13" ry="9" fill="#fff"/>';
    s += eyes(mood, 60, 14);
    s += '<ellipse cx="38" cy="74" rx="6" ry="3.6" fill="#F27A8A" opacity=".55"/><ellipse cx="82" cy="74" rx="6" ry="3.6" fill="#F27A8A" opacity=".55"/>';
    const noseC = kind === 'bunny' ? '#F27A9A' : '#3A2A22';
    s += '<path d="M56 70 Q60 67 64 70 Q60 75 56 70Z" fill="' + noseC + '"/>';
    s += mouth(mood, 78);
    if (kind === 'cat' || kind === 'bunny') s += '<path d="M28 70 L44 72 M28 78 L44 76 M92 70 L76 72 M92 78 L76 76" stroke="#6A5040" stroke-width="1.4" stroke-linecap="round"/>';
    return s + '</svg>';
  }

  /* ---------- activity pictures ---------- */
  const P = 'fill';
  const ICON = {
    wake: '<rect x="14" y="14" width="72" height="66" fill="#8ED0F2"/><circle cx="50" cy="66" r="20" fill="#FFC93C"/><path d="M14 64 Q34 52 50 64 Q68 54 86 64 V80 H14Z" fill="#7CC47A"/><rect x="14" y="14" width="72" height="66" fill="none" stroke="#9C6B3F" stroke-width="6"/><path d="M50 14 V80" stroke="#9C6B3F" stroke-width="4"/><path d="M8 10 H30 Q22 40 30 84 H8Z" fill="#F07F5A"/><path d="M92 10 H70 Q78 40 70 84 H92Z" fill="#F07F5A"/>',
    breakfast: '<path d="M14 50 H70 Q68 80 42 82 Q16 80 14 50Z" fill="#F6B93B"/><ellipse cx="42" cy="50" rx="28" ry="7" fill="#FFF3D6"/><circle cx="34" cy="49" r="3" fill="#D9752A"/><circle cx="44" cy="47" r="3" fill="#D9752A"/><circle cx="52" cy="50" r="3" fill="#D9752A"/><rect x="58" y="20" width="6" height="34" fill="#9AA5B1" transform="rotate(25 61 37)"/><rect x="70" y="54" width="20" height="26" fill="#E2577B"/><path d="M90 60 q8 0 8 8 q0 8 -8 8" stroke="#E2577B" stroke-width="4" fill="none"/><path d="M76 46 q-4 -6 0 -12 M84 46 q-4 -6 0 -12" stroke="#C9B8A8" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    teeth: '<rect x="18" y="56" width="64" height="12" fill="#3E9BD6" transform="rotate(-20 50 62)"/><rect x="60" y="34" width="22" height="16" fill="#fff" transform="rotate(-20 71 42)"/><path d="M62 30 v8 M68 28 v8 M74 26 v8 M80 24 v8" stroke="#9AD2F2" stroke-width="3" transform="rotate(-20 71 32)"/><rect x="22" y="76" width="44" height="12" fill="#F07F5A"/><rect x="66" y="78" width="8" height="8" fill="#fff"/><path d="M74 82 q8 -6 14 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    school: '<rect x="24" y="28" width="52" height="58" fill="#E0412F"/><path d="M34 28 Q34 12 50 12 Q66 12 66 28" stroke="#A82A1E" stroke-width="6" fill="none"/><rect x="30" y="52" width="40" height="26" fill="#F26A57"/><rect x="30" y="52" width="40" height="8" fill="#A82A1E"/><rect x="46" y="58" width="8" height="6" fill="#F2C744"/>',
    lunch: '<ellipse cx="50" cy="66" rx="40" ry="16" fill="#fff"/><ellipse cx="50" cy="64" rx="30" ry="10" fill="#E6EEF3"/><path d="M26 60 L50 36 L74 60Z" fill="#F6D28B"/><path d="M28 58 L50 40 L72 58" stroke="#7CC47A" stroke-width="5" fill="none"/><path d="M30 56 L50 44 L70 56" stroke="#E0412F" stroke-width="3" fill="none"/><path d="M26 60 L50 36 L74 60" stroke="#C9973F" stroke-width="2.5" fill="none"/>',
    play: '<path d="M52 12 L76 36 L52 66 L28 36Z" fill="#3E9BD6"/><path d="M52 12 L52 66 M28 36 H76" stroke="#fff" stroke-width="2.5"/><path d="M52 12 L76 36 L52 36Z" fill="#F6B93B"/><path d="M52 66 Q44 76 54 82 Q62 88 52 96" stroke="#5B4A3A" stroke-width="2" fill="none"/><path d="M48 76 l6 -3 l0 6z M52 88 l6 -3 l0 6z" fill="#E2577B"/>',
    homework: '<rect x="20" y="16" width="52" height="68" fill="#fff"/><path d="M28 30 H64 M28 40 H64 M28 50 H60 M28 60 H52" stroke="#9AD2F2" stroke-width="3"/><rect x="58" y="30" width="10" height="56" fill="#F6B93B" transform="rotate(30 63 58)"/><path d="M72 82 l-8 6 l1 -9z" fill="#3A2A22" transform="rotate(0)"/>',
    dinner: '<ellipse cx="50" cy="62" rx="36" ry="24" fill="#fff"/><ellipse cx="50" cy="60" rx="26" ry="16" fill="#F6D28B"/><path d="M34 58 q6 -8 12 0 q6 8 12 0 q6 -8 12 0" stroke="#F2C744" stroke-width="4" fill="none"/><circle cx="44" cy="56" r="4" fill="#C24E1B"/><circle cx="58" cy="62" r="4" fill="#C24E1B"/><rect x="8" y="34" width="5" height="52" fill="#9AA5B1"/><path d="M6 34 v12 M10.5 34 v12 M15 34 v12" stroke="#9AA5B1" stroke-width="2"/><rect x="88" y="34" width="5" height="52" fill="#9AA5B1"/>',
    bath: '<rect x="14" y="52" width="72" height="24" fill="#fff"/><rect x="14" y="52" width="72" height="6" fill="#9AD2F2"/><path d="M22 76 v8 M78 76 v8" stroke="#9AA5B1" stroke-width="5"/><circle cx="30" cy="46" r="9" fill="#EAF6FF"/><circle cx="44" cy="40" r="11" fill="#EAF6FF"/><circle cx="60" cy="44" r="8" fill="#EAF6FF"/><ellipse cx="72" cy="46" rx="9" ry="7" fill="#F6C343"/><circle cx="78" cy="38" r="5" fill="#F6C343"/><path d="M82 38 l5 1 l-5 2z" fill="#F08A24"/>',
    read: '<path d="M50 30 Q32 22 12 26 V78 Q32 74 50 82Z" fill="#FFF8E4"/><path d="M50 30 Q68 22 88 26 V78 Q68 74 50 82Z" fill="#fff"/><path d="M12 78 Q32 74 50 82 Q68 74 88 78 V84 Q68 80 50 88 Q32 80 12 84Z" fill="#4BAE7F"/><path d="M20 38 H42 M20 46 H42 M20 54 H40 M58 38 H80 M58 46 H80 M58 54 H76" stroke="#C9B8A8" stroke-width="2.5"/>',
    sleep: '<rect x="10" y="50" width="80" height="22" fill="#3E9BD6"/><rect x="10" y="40" width="10" height="44" fill="#9C6B3F"/><rect x="82" y="56" width="8" height="28" fill="#9C6B3F"/><rect x="20" y="44" width="20" height="10" fill="#fff"/><path d="M40 50 Q60 42 82 50 V60 H40Z" fill="#9AD2F2"/><path d="M70 14 a12 12 0 1 0 12 16 a10 10 0 1 1 -12 -16z" fill="#F6C343"/><path d="M50 22 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1z" fill="#F6C343"/>',
    film: '<rect x="14" y="40" width="72" height="44" fill="#2E2622"/><rect x="14" y="26" width="72" height="12" fill="#fff" transform="rotate(-10 14 38)"/><path d="M22 25 l8 10 M38 22 l8 10 M54 19 l8 10 M70 16 l8 10" stroke="#2E2622" stroke-width="5" transform="rotate(0)"/><rect x="22" y="50" width="56" height="4" fill="#fff"/><rect x="22" y="62" width="40" height="4" fill="#fff"/>',
    bus: '<rect x="10" y="28" width="80" height="48" fill="#F6B93B"/><rect x="16" y="36" width="16" height="14" fill="#BFE6FA"/><rect x="36" y="36" width="16" height="14" fill="#BFE6FA"/><rect x="56" y="36" width="16" height="14" fill="#BFE6FA"/><rect x="76" y="36" width="10" height="26" fill="#BFE6FA"/><rect x="10" y="58" width="66" height="5" fill="#E0412F"/><circle cx="28" cy="78" r="8" fill="#2E2622"/><circle cx="72" cy="78" r="8" fill="#2E2622"/><circle cx="28" cy="78" r="3" fill="#9AA5B1"/><circle cx="72" cy="78" r="3" fill="#9AA5B1"/>',
    cake: '<rect x="20" y="48" width="60" height="34" fill="#FFB38F"/><path d="M20 48 Q26 58 32 48 Q38 58 44 48 Q50 58 56 48 Q62 58 68 48 Q74 58 80 48 V44 H20Z" fill="#fff"/><rect x="20" y="66" width="60" height="5" fill="#E2577B"/><rect x="46" y="26" width="8" height="18" fill="#3E9BD6"/><path d="M50 14 q5 6 0 12 q-5 -6 0 -12z" fill="#F6C343"/>',
    swim: '<path d="M6 60 q11 -8 22 0 t22 0 t22 0 t22 0 V90 H6Z" fill="#3E9BD6"/><path d="M6 72 q11 -8 22 0 t22 0 t22 0 t22 0" stroke="#9AD2F2" stroke-width="4" fill="none"/><circle cx="50" cy="42" r="14" fill="#F59A3C"/><rect x="34" y="34" width="32" height="8" fill="#2C6FD1"/><circle cx="44" cy="38" r="5" fill="#BFE6FA"/><circle cx="56" cy="38" r="5" fill="#BFE6FA"/>',
    piano: '<rect x="8" y="34" width="84" height="44" fill="#fff"/><path d="M20 34 v44 M32 34 v44 M44 34 v44 M56 34 v44 M68 34 v44 M80 34 v44" stroke="#C9B8A8" stroke-width="1.5"/><rect x="16" y="34" width="8" height="26" fill="#2E2622"/><rect x="28" y="34" width="8" height="26" fill="#2E2622"/><rect x="52" y="34" width="8" height="26" fill="#2E2622"/><rect x="64" y="34" width="8" height="26" fill="#2E2622"/><rect x="76" y="34" width="8" height="26" fill="#2E2622"/><rect x="8" y="22" width="84" height="12" fill="#E0412F"/>',
    picnic: '<path d="M10 70 L50 52 L90 70 L50 88Z" fill="#E0412F"/><path d="M30 61 L70 79 M70 61 L30 79 M20 66 L60 84 M80 66 L40 84" stroke="#fff" stroke-width="3"/><rect x="40" y="36" width="24" height="18" fill="#C8975F"/><path d="M42 36 Q52 22 62 36" stroke="#9C6B3F" stroke-width="3" fill="none"/>',
    garden: '<rect x="10" y="62" width="80" height="24" fill="#9C6B3F"/><path d="M30 62 V40 M50 62 V32 M70 62 V42" stroke="#4BAE7F" stroke-width="4"/><circle cx="30" cy="36" r="8" fill="#E2577B"/><circle cx="50" cy="28" r="8" fill="#F6C343"/><circle cx="70" cy="38" r="8" fill="#F07F5A"/><circle cx="30" cy="36" r="3" fill="#fff"/><circle cx="50" cy="28" r="3" fill="#fff"/><circle cx="70" cy="38" r="3" fill="#fff"/>'
  };
  const ICON_BG = { wake: '#FFE7A8', breakfast: '#FFE0CC', teeth: '#D7F0FF', school: '#FFE0DA', lunch: '#E6F6DD', play: '#DDF3FF', homework: '#FFF1C9', dinner: '#FFE3D1', bath: '#DFF3F8', read: '#E9F7EA', sleep: '#22334D', film: '#FFE0E8', bus: '#E2F4FF', cake: '#FFEFF4', swim: '#E4F6FF', piano: '#FFF3D6', picnic: '#E8F7DC', garden: '#EAF7E4' };
  function icon(k, extra) {
    return '<svg viewBox="0 0 100 100" class="icon ' + (extra || '') + '"><rect width="100" height="100" fill="' + (ICON_BG[k] || '#FFF3D6') + '"/>' + (ICON[k] || '') + '</svg>';
  }

  /* ---------- reward stickers ---------- */
  const STICKERS = [
    { id: 'star', name: 'Gold Star', cost: 0, d: '<path d="M50 8 L61 36 L91 38 L68 58 L76 88 L50 71 L24 88 L32 58 L9 38 L39 36Z" fill="#F6C343"/>' },
    { id: 'heart', name: 'Heart', cost: 3, d: '<path d="M50 86 Q14 60 12 38 Q12 16 32 14 Q44 14 50 28 Q56 14 68 14 Q88 16 88 38 Q86 60 50 86Z" fill="#E2577B"/>' },
    { id: 'sun', name: 'Sunshine', cost: 5, d: '<g fill="#F6B93B">' + Array.from({ length: 10 }, (_, i) => '<path d="M50 4 L56 22 L44 22Z" transform="rotate(' + (i * 36) + ' 50 50)"/>').join('') + '</g><circle cx="50" cy="50" r="26" fill="#FFD84D"/>' },
    { id: 'moon', name: 'Moon', cost: 8, d: '<path d="M60 10 a40 40 0 1 0 30 58 a32 32 0 1 1 -30 -58z" fill="#F6E27A"/><circle cx="40" cy="60" r="4" fill="#E8C94A"/><circle cx="52" cy="76" r="3" fill="#E8C94A"/>' },
    { id: 'rainbow', name: 'Rainbow', cost: 11, d: '<path d="M8 74 A42 42 0 0 1 92 74" stroke="#E0412F" stroke-width="10" fill="none"/><path d="M18 74 A32 32 0 0 1 82 74" stroke="#F6B93B" stroke-width="10" fill="none"/><path d="M28 74 A22 22 0 0 1 72 74" stroke="#4BAE7F" stroke-width="10" fill="none"/><path d="M38 74 A12 12 0 0 1 62 74" stroke="#2C6FD1" stroke-width="10" fill="none"/>' },
    { id: 'flower', name: 'Flower', cost: 15, d: '<g fill="#F07F5A">' + Array.from({ length: 6 }, (_, i) => '<ellipse cx="50" cy="26" rx="13" ry="20" transform="rotate(' + (i * 60) + ' 50 50)"/>').join('') + '</g><circle cx="50" cy="50" r="13" fill="#F6C343"/>' },
    { id: 'cupcake', name: 'Cupcake', cost: 19, d: '<path d="M24 52 L76 52 L68 90 L32 90Z" fill="#3E9BD6"/><path d="M30 52 v38 M42 52 v38 M54 52 v38 M66 52 v38" stroke="#9AD2F2" stroke-width="3"/><path d="M20 54 Q18 30 50 22 Q82 30 80 54Z" fill="#FF9EB5"/><circle cx="50" cy="16" r="7" fill="#E0412F"/>' },
    { id: 'rocket', name: 'Rocket', cost: 24, d: '<path d="M50 6 Q72 26 68 66 H32 Q28 26 50 6Z" fill="#fff"/><circle cx="50" cy="38" r="9" fill="#3E9BD6"/><path d="M32 50 L18 72 L32 66Z M68 50 L82 72 L68 66Z" fill="#E0412F"/><path d="M38 66 L50 92 L62 66Z" fill="#F6B93B"/>' },
    { id: 'crown', name: 'Crown', cost: 30, d: '<path d="M12 74 L16 30 L34 50 L50 22 L66 50 L84 30 L88 74Z" fill="#F6C343"/><rect x="12" y="74" width="76" height="12" fill="#E8A92A"/><circle cx="50" cy="60" r="6" fill="#E2577B"/><circle cx="30" cy="64" r="4" fill="#3E9BD6"/><circle cx="70" cy="64" r="4" fill="#4BAE7F"/>' },
    { id: 'leaf', name: 'Leaf', cost: 36, d: '<path d="M14 86 Q10 20 86 14 Q88 80 14 86Z" fill="#4BAE7F"/><path d="M16 84 Q46 52 82 18" stroke="#2B7E50" stroke-width="3" fill="none"/>' },
    { id: 'balloon', name: 'Balloon', cost: 44, d: '<ellipse cx="50" cy="40" rx="28" ry="32" fill="#E0412F"/><path d="M46 72 L54 72 L50 78Z" fill="#E0412F"/><path d="M50 78 Q42 86 52 94" stroke="#5B4A3A" stroke-width="2" fill="none"/><ellipse cx="40" cy="28" rx="6" ry="9" fill="#F78D7F"/>' },
    { id: 'clock', name: 'Tiny Clock', cost: 55, d: '<circle cx="50" cy="52" r="38" fill="#FFD84D"/><circle cx="50" cy="52" r="30" fill="#FFF8E4"/><path d="M50 52 L50 30" stroke="#2C6FD1" stroke-width="5" stroke-linecap="round"/><path d="M50 52 L64 58" stroke="#E0412F" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="52" r="4" fill="#D9A21B"/>' }
  ];
  function sticker(id, locked) {
    const st = STICKERS.find((s) => s.id === id) || STICKERS[0];
    return '<svg viewBox="-6 -6 112 112" class="sticker' + (locked ? ' locked' : '') + '"><g class="stk-shadow" transform="translate(2 4)" opacity=".25">' + st.d.replace(/fill="[^"]+"/g, 'fill="#3A2716"').replace(/stroke="[^"]+"/g, 'stroke="#3A2716"') + '</g><g class="stk-border">' + st.d.replace(/fill="[^"]+"/g, 'fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"').replace(/stroke="(?!#fff)[^"]+"/g, 'stroke="#fff"') + '</g><g>' + st.d + '</g></svg>';
  }

  /* ---------- cuckoo clock house ---------- */
  function cuckooHouse(extraCls) {
    return '<svg viewBox="0 0 160 200" class="cuckoo ' + (extraCls || '') + '">' +
      '<path d="M80 6 L156 66 L4 66Z" fill="rgba(60,40,20,.2)" transform="translate(3 4)"/>' +
      '<rect x="22" y="58" width="116" height="106" fill="rgba(60,40,20,.2)" transform="translate(3 4)"/>' +
      '<rect x="22" y="58" width="116" height="106" fill="#C8975F"/><rect x="22" y="58" width="116" height="106" fill="url(#paperTex)" opacity=".5"/>' +
      '<path d="M80 6 L156 66 L4 66Z" fill="#E0412F"/><path d="M80 18 L140 64 L20 64Z" fill="#F26A57"/>' +
      '<path d="M40 48 L120 48 M30 56 L130 56" stroke="#A82A1E" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<rect x="62" y="30" width="36" height="34" fill="#3A2716"/>' +
      '<g class="cbird"><path d="M80 46 l-18 -6 l18 -4z" fill="none"/>' +
      '<ellipse cx="80" cy="48" rx="15" ry="11" fill="#F6B93B"/><circle cx="80" cy="38" r="9" fill="#F6B93B"/><path d="M88 36 L98 39 L88 42Z" fill="#E0412F"/><circle cx="82" cy="35" r="2" fill="#2E2622"/><path d="M68 46 Q60 40 64 52Z" fill="#E8A92A"/></g>' +
      '<rect class="cdoorL" x="62" y="30" width="18" height="34" fill="#9C6B3F"/><rect class="cdoorR" x="80" y="30" width="18" height="34" fill="#9C6B3F"/>' +
      '<circle cx="77" cy="48" r="1.6" fill="#F2C744"/><circle cx="83" cy="48" r="1.6" fill="#F2C744"/>' +
      '<path d="M30 76 h100" stroke="#9C6B3F" stroke-width="3"/>' +
      '<g class="cleaves"><path d="M24 160 q14 -16 28 0 q14 -16 28 0 q14 -16 28 0 q14 -16 28 0" fill="#4BAE7F"/></g>' +
      '<g class="pend"><path d="M80 164 V188" stroke="#9C6B3F" stroke-width="2"/><circle cx="80" cy="190" r="8" fill="#F2C744"/></g>' +
      '<path d="M56 164 V184 M104 164 V178" stroke="#6A4636" stroke-width="1.5"/><path d="M52 184 h8 l-1 12 h-6z M100 178 h8 l-1 12 h-6z" fill="#6A4636"/>' +
      '</svg>';
  }

  /* ---------- washi tape piece ---------- */
  function washi(color, pattern) {
    return '<span class="washi" style="--wc:' + color + '"></span>';
  }
  return { CH, character, icon, ICON, STICKERS, sticker, cuckooHouse, washi };
})();
