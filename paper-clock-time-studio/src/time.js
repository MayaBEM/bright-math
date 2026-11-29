/* ===== TIME LANGUAGE CORE =====
   t = minute of the day, 0..1439
   Words are built as token lists: {s:text, c:'h'|'m'|'p'|''}
   h = hour colour, m = minute colour, p = part-of-day colour */
const TW = (() => {
  const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
  function num(n) {
    if (n < 20) return ONES[n];
    const t = Math.floor(n / 10), o = n % 10;
    return TENS[t] + (o ? '-' + ONES[o] : '');
  }
  const H = (s) => ({ s, c: 'h' });
  const M = (s) => ({ s, c: 'm' });
  const P = (s) => ({ s, c: 'p' });
  const T = (s) => ({ s, c: '' });
  const norm = (t) => ((t % 1440) + 1440) % 1440;
  const hh = (t) => Math.floor(norm(t) / 60);
  const mm = (t) => norm(t) % 60;
  const h12 = (h) => (h % 12) || 12;
  const pad = (n) => (n < 10 ? '0' : '') + n;

  const DEFAULT_OPTS = { past: 'past', to: 'to', half: 'half past', ohNine: false };

  function isAM(t) { return hh(t) < 12; }
  function ampm(t) { return isAM(t) ? 'a.m.' : 'p.m.'; }
  function digital12(t) { return h12(hh(t)) + ':' + pad(mm(t)); }
  function digital24(t) { return pad(hh(t)) + ':' + pad(mm(t)); }

  /* part of the day, used in words and on the day strip */
  function period(t) {
    t = norm(t);
    if (t === 0) return 'midnight';
    if (t === 720) return 'noon';
    if (t < 720) return 'morning';
    if (t < 1080) return 'afternoon';
    if (t < 1260) return 'evening';
    return 'night';
  }
  function periodPhrase(t) {
    const p = period(t);
    return { morning: 'in the morning', afternoon: 'in the afternoon', evening: 'in the evening', night: 'at night' }[p] || '';
  }
  /* band on the day strip (finer than the phrase) */
  function band(t) {
    t = norm(t);
    if (t < 300) return 'early morning';
    if (t < 720) return 'morning';
    if (t < 1080) return 'afternoon';
    if (t < 1260) return 'evening';
    return 'night';
  }

  /* ---- core phrases (token lists without "It's") ---- */
  function oclockTokens(h) { return [H(num(h12(h))), T(' o\'clock')]; }

  function pastToTokens(t, o) {
    o = Object.assign({}, DEFAULT_OPTS, o || {});
    const h = hh(t), m = mm(t);
    const cur = num(h12(h)), next = num(h12(h + 1));
    if (m === 0) return oclockTokens(h);
    if (m === 30) {
      if (o.half === 'thirty') return [H(cur), T(' '), M('thirty')];
      return [M('half'), T(' past '), H(cur)];
    }
    if (m === 15) return [M('quarter'), T(' ' + o.past + ' '), H(cur)];
    if (m === 45) return [M('quarter'), T(' ' + o.to + ' '), H(next)];
    if (m < 30) {
      const w = num(m) + (m % 5 ? (m === 1 ? ' minute' : ' minutes') : '');
      return [M(w), T(' ' + o.past + ' '), H(cur)];
    }
    const r = 60 - m;
    const w = num(r) + (r % 5 ? (r === 1 ? ' minute' : ' minutes') : '');
    return [M(w), T(' ' + o.to + ' '), H(next)];
  }

  function digitalTokens(t) {
    const h = hh(t), m = mm(t);
    if (m === 0) return oclockTokens(h);
    return [H(num(h12(h))), T(' '), M(m < 10 ? 'oh ' + num(m) : num(m))];
  }

  function h24HourWord(h, ohNine) {
    if (h === 0) return ohNine ? 'zero zero' : 'zero';
    if (h < 10) return ohNine ? 'oh ' + num(h) : num(h);
    return num(h);
  }
  function h24Tokens(t, o) {
    o = Object.assign({}, DEFAULT_OPTS, o || {});
    const h = hh(t), m = mm(t);
    if (m === 0) {
      /* "nine hundred" would sound like 900, so on the hour always say "oh nine hundred" */
      const hw = h === 0 ? 'zero' : (h < 10 ? 'oh ' + num(h) : num(h));
      return [H(hw), T(' '), M('hundred')];
    }
    return [H(h24HourWord(h, o.ohNine)), T(' '), M(m < 10 ? 'oh ' + num(m) : num(m))];
  }
  function militaryTokens(t) {
    const h = hh(t), m = mm(t);
    const hw = h === 0 ? 'zero' : (h < 10 ? 'oh ' + num(h) : num(h));
    if (m === 0) return [H(hw), T(' '), M('hundred'), T(' hours')];
    return [H(hw), T(' '), M(m < 10 ? 'oh ' + num(m) : num(m)), T(' hours')];
  }

  /* about / nearly / just after + part of the day */
  function specialTokens(t, o) {
    t = norm(t);
    const m = mm(t);
    if (t === 0) return [T('It\'s '), P('midnight'), T('.')];
    if (t === 720) return [T('It\'s '), P('noon'), T('. It\'s '), P('midday'), T('.')];
    const nearHour = (tt) => {
      tt = norm(tt);
      if (tt === 0) return [P('midnight')];
      if (tt === 720) return [P('noon')];
      return oclockTokens(hh(tt)).concat([T(' '), P(periodPhrase(tt))]);
    };
    if (m === 0) return [T('It\'s ')].concat(nearHour(t), [T('.')]);
    if (m <= 7) return [T('It\'s just after ')].concat(nearHour(t - m), [T('.')]);
    if (m >= 53) return [T('It\'s nearly ')].concat(nearHour(t + 60 - m), [T('.')]);
    if (m % 5 === 0) return [T('It\'s ')].concat(pastToTokens(t, o), [T(' '), P(periodPhrase(t)), T('.')]);
    const r = Math.round(m / 5) * 5;
    const tr = t - m + r;
    return [T('It\'s about ')].concat(pastToTokens(tr, o), [T(' '), P(periodPhrase(tr)), T('.')]);
  }

  const S = (tokens) => [T('It\'s ')].concat(tokens, [T('.')]);

  /* Every way of saying the time. Each returns an array of lines; each line is a token list. */
  const STYLES = [
    { id: 'oclock', name: 'O\'clock', ex: 'It\'s two o\'clock.' },
    { id: 'pastto', name: 'Past and to', ex: 'It\'s ten past two.' },
    { id: 'digital', name: 'Digital reading', ex: 'It\'s two ten.' },
    { id: 'ampm', name: '12-hour with a.m./p.m.', ex: 'It\'s 2:10 p.m.' },
    { id: 'h24', name: '24-hour', ex: '14:10 is fourteen ten.' },
    { id: 'military', name: 'Military hours', ex: 'fourteen hundred hours' },
    { id: 'special', name: 'Special words', ex: 'noon, midnight, about, nearly' }
  ];

  function lines(style, t, o) {
    t = norm(t);
    o = Object.assign({}, DEFAULT_OPTS, o || {});
    const h = hh(t), m = mm(t);
    switch (style) {
      case 'oclock': {
        if (m === 0) return [S(oclockTokens(h))];
        if (m <= 7) return [[T('It\'s just after ')].concat(oclockTokens(h), [T('.')])];
        if (m >= 53) return [[T('It\'s nearly ')].concat(oclockTokens(h + 1), [T('.')])];
        return [[T('It\'s between '), H(num(h12(h))), T(' and '), H(num(h12(h + 1))), T(' o\'clock.')]];
      }
      case 'pastto': return [S(pastToTokens(t, o))];
      case 'digital': return [S(digitalTokens(t))];
      case 'ampm': {
        const d = h12(h), dig = [H(String(d)), T(':'), M(pad(m)), T(' '), P(ampm(t))];
        const l1 = [T('It\'s ')].concat(dig);
        if (t === 720) return [l1, [T('It\'s twelve o\'clock '), P('noon'), T('.')]];
        if (t === 0) return [l1, [T('It\'s twelve o\'clock '), P('midnight'), T('.')]];
        return [l1, S(pastToTokens(t, o).concat([T(' '), P(periodPhrase(t))]))];
      }
      case 'h24': {
        const dig = [H(pad(h)), T(':'), M(pad(m))];
        return [dig.concat([T(' is ')], h24Tokens(t, o), [T('.')])];
      }
      case 'military': {
        const dig = [H(pad(h)), M(pad(m))];
        return [dig.concat([T(' is ')], militaryTokens(t), [T('.')])];
      }
      case 'special': return [specialTokens(t, o)];
    }
    return [];
  }

  function text(tokens) { return tokens.map((k) => k.s).join(''); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function html(tokens) {
    return tokens.map((k) => k.c ? '<span class="w' + k.c + '">' + esc(k.s) + '</span>' : esc(k.s)).join('');
  }

  /* short answer forms without "It's" and full stop (for answer cards and checking) */
  function say(style, t, o) {
    t = norm(t);
    switch (style) {
      case 'pastto': return text(pastToTokens(t, o));
      case 'digital': return text(digitalTokens(t));
      case 'oclock': return text(oclockTokens(hh(t)));
      case 'h24': return text(h24Tokens(t, o));
      case 'military': return text(militaryTokens(t));
      case 'ampm': return digital12(t) + ' ' + ampm(t);
    }
    return text(pastToTokens(t, o));
  }
  function sayTokens(style, t, o) {
    switch (style) {
      case 'digital': return digitalTokens(t);
      case 'h24': return h24Tokens(t, o);
      case 'military': return militaryTokens(t);
      default: return pastToTokens(t, o);
    }
  }

  /* duration text: 85 -> "1 hour 25 minutes" */
  function dur(mins) {
    const h = Math.floor(mins / 60), m = mins % 60;
    const parts = [];
    if (h) parts.push(h + (h === 1 ? ' hour' : ' hours'));
    if (m || !h) parts.push(m + (m === 1 ? ' minute' : ' minutes'));
    return parts.join(' ');
  }

  /* parse a typed time: "2:10", "14:10", "2.10", "2:10 pm", "1410" */
  function parse(str) {
    if (!str) return null;
    let s = String(str).toLowerCase().replace(/\s+/g, ' ').trim();
    let mer = null;
    const mm2 = s.match(/\b(a\.?\s?m\.?|p\.?\s?m\.?)$/);
    if (mm2) { mer = mm2[1][0]; s = s.slice(0, mm2.index).trim(); }
    let h, m;
    let r = s.match(/^(\d{1,2})\s*[:.h]\s*(\d{2})$/);
    if (r) { h = +r[1]; m = +r[2]; }
    else if ((r = s.match(/^(\d{3,4})$/))) { const v = r[1].padStart(4, '0'); h = +v.slice(0, 2); m = +v.slice(2); }
    else if ((r = s.match(/^(\d{1,2})$/))) { h = +r[1]; m = 0; }
    else return null;
    if (m > 59 || h > 24) return null;
    if (h === 24) { if (m) return null; h = 0; }
    if (mer) {
      if (h < 1 || h > 12) return null;
      if (mer === 'a') h = h % 12; else h = (h % 12) + 12;
      return { t: h * 60 + m, has24: true };
    }
    return { t: h * 60 + m, has24: h > 12 || h === 0 || /^0/.test(s) };
  }

  return { num, norm, hh, mm, h12, pad, isAM, ampm, digital12, digital24, period, periodPhrase, band,
    pastToTokens, digitalTokens, h24Tokens, militaryTokens, specialTokens, oclockTokens,
    STYLES, lines, text, html, esc, say, sayTokens, dur, parse, DEFAULT_OPTS };
})();
if (typeof module !== 'undefined') module.exports = TW;
