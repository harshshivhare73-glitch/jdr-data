/* JDR "भाग्य चक्र / Daily Horoscope" box (v3 2026-12-08: full-name → one rashi; works inside the theme side panel). Hosted at https://harshshivhare73-glitch.github.io/jdr-data/bhagya.js
   Data: bhagya/YYYY-MM-DD.json (IST date). Shows nothing if today's file is missing.
   Hindi mode = only Hindi text; English mode = only English text. Light colours only. */
(function (root) {
  'use strict';
  var BASE = 'https://harshshivhare73-glitch.github.io/jdr-data/bhagya/';
  var IDS = ['mesh','vrishabh','mithun','kark','simha','kanya','tula','vrishchik','dhanu','makar','kumbh','meen'];
  var NAME_HI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'];
  var NAME_EN = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  var ROM = ['Mesh','Vrishabh','Mithun','Kark','Singh','Kanya','Tula','Vrishchik','Dhanu','Makar','Kumbh','Meen'];
  // v3 (2026-12-08): full name → first syllable (नामाक्षर) → EXACTLY ONE rashi (traditional avakahada table).
  // Keys = consonant + matra ('' = inherent a is stored as 'ा'), a bare consonant (any vowel), or a vowel letter.
  var LET_HI = [
    'चू चे चो ला ली लू ले लो अ आ', 'इ ई उ ऊ ए ओ वा वी वू वे वो', 'का की कू कु घ ङ छ के को हा',
    'ही हू हे हो डा डी डू डे डो', 'मा मी मू मे मो टा टी टू टे', 'टो पा पी पू ष ण ठ पे पो',
    'रा री रू रे रो ता ती तू ते', 'तो ना नी नू ने नो या यी यू', 'ये यो भा भी भू धा फा ढा भे',
    'भो जा जी खी खू खे खो गा गी', 'गू गे गो सा सी सू से सो दा', 'दी दू थ झ ञ दे दो चा ची'];
  var MAP = {};
  LET_HI.forEach(function (s, i) { s.split(' ').forEach(function (k) { if (!(k in MAP)) MAP[k] = i; }); });
  // consonants read as another one in the table: ब = व, श = स, क्ष = क, ज्ञ = ज (first consonant of a conjunct is used anyway)
  var CONS_ALIAS = { 'ब': 'व', 'श': 'स' };
  var VOW_LETTER = { 'अ': 'अ', 'आ': 'आ', 'इ': 'इ', 'ई': 'ई', 'उ': 'उ', 'ऊ': 'ऊ', 'ए': 'ए', 'ऐ': 'ए', 'ओ': 'ओ', 'औ': 'ओ', 'ऋ': 'री', 'ॠ': 'री', 'अं': 'अ' };
  var MATRAS = 'ािीुूृेैोौॅॉ';
  var MATRA_NORM = { 'ृ': 'ि', 'ै': 'े', 'ौ': 'ो', 'ॅ': 'े', 'ॉ': 'ो' };
  var VPOS = { 'ा': 0, '': 0, 'ि': 1, 'ी': 1, 'ु': 2, 'ू': 2, 'े': 3, 'ो': 4 };
  function isCons(c) { var x = c ? c.charCodeAt(0) : 0; return x >= 0x0915 && x <= 0x0939; }
  var NUKTA = { 'क़': 'क', 'ख़': 'ख', 'ग़': 'ग', 'ज़': 'ज', 'ड़': 'ड', 'ढ़': 'ढ', 'फ़': 'फ', 'य़': 'य', 'ऩ': 'न', 'ऱ': 'र', 'ऴ': 'ळ' };
  var TITLES = /^(श्री|श्रीमती|श्रीमान|सुश्री|कुमारी|कु\.?|डॉ\.?|डा\.?|स्व\.?|पं\.?|पंडित|मौलाना|mr|mrs|ms|miss|dr|shri|sri|shree|smt|kumari|km|late|pt)\.?$/i;

  /** Devanagari word → {key cons, matra, vowel, ak (akshar as written)} */
  function hiSyl(word) {
    var w = String(word || '').replace(/[\u200c\u200d]/g, '');
    w = w.replace(/[\u0958-\u095f]/g, function (c) { return NUKTA[c] || c; }).replace(/(.)\u093c/g, function (m, c) { return c; });
    var c = w.charAt(0);
    if (!c) return null;
    if (VOW_LETTER[c]) return { vowel: VOW_LETTER[c], ak: c };
    if (!isCons(c)) return null;
    var i = 1;
    while (w.charAt(i) === '\u094d' && isCons(w.charAt(i + 1))) i += 2; // conjunct: first consonant + the cluster's vowel
    var m = w.charAt(i), matra = (m && MATRAS.indexOf(m) >= 0) ? (MATRA_NORM[m] || m) : '';
    if (c === 'ळ') c = 'ल';
    return { cons: CONS_ALIAS[c] || c, matra: matra, ak: w.slice(0, i + (matra ? 1 : 0)) };
  }
  function keyToRashi(k) {
    if (!k) return -1;
    if (k.vowel) return k.vowel in MAP ? MAP[k.vowel] : -1;
    var c = k.cons, m = k.matra, v = m || 'ा';
    var tries = [c + v];
    if (m === 'ि') tries.push(c + 'ी'); if (m === 'ी') tries.push(c + 'ि');
    if (m === 'ु') tries.push(c + 'ू'); if (m === 'ू') tries.push(c + 'ु');
    tries.push(c); // bare consonant in the table = any vowel
    for (var t = 0; t < tries.length; t++) if (tries[t] in MAP) return MAP[tries[t]];
    // same consonant, nearest vowel (e.g. खा → खी, जो → जी): always one answer
    var want = VPOS[m] || 0, best = -1, bd = 99;
    Object.keys(MAP).forEach(function (key) {
      if (key.charAt(0) !== c || key.length < 2) return;
      var p = VPOS[key.charAt(1)]; if (p == null) return;
      var dd = Math.abs(p - want); if (dd < bd) { bd = dd; best = MAP[key]; }
    });
    return best;
  }

  // Latin (English typing) → Devanagari first syllable. Common Indian-name readings: t→त, d→द, th→थ, sh→श, n→न.
  var EN_CONS = [['chh', 'छ'], ['ksh', 'क्ष'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
    ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'], ['f', 'फ'], ['b', 'ब'], ['m', 'म'], ['y', 'य'],
    ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['z', 'ज'], ['q', 'क'], ['x', 'क']];
  function enCons(w, i) { for (var j = 0; j < EN_CONS.length; j++) if (w.substr(i, EN_CONS[j][0].length) === EN_CONS[j][0]) return EN_CONS[j]; return null; }
  function isV(ch) { return 'aeiou'.indexOf(ch) >= 0; }
  // vowel at position i → [matra, letter, length]
  function enVowel(w, i) {
    var r = w.slice(i);
    if (/^aa/.test(r)) return ['ा', 'आ', 2];
    if (/^a[iy]/.test(r) && !isV(r.charAt(2))) return ['ै', 'ऐ', 2];
    if (/^a[uw]/.test(r)) return ['ौ', 'औ', 2];
    if (/^a/.test(r)) return ['', 'अ', 1];
    if (/^(ee|ii|ea)/.test(r)) return ['ी', 'ई', 2];
    if (/^i/.test(r)) return ['ि', 'इ', 1];
    if (/^oo/.test(r)) return ['ू', 'ऊ', 2];
    if (/^ou/.test(r)) return ['ौ', 'औ', 2];
    if (/^o/.test(r)) return ['ो', 'ओ', 1];
    if (/^u/.test(r)) return ['ु', 'उ', 1];
    if (/^e[ie]?/.test(r)) { var l = /^e[ie]/.test(r) ? 2 : 1; return [l === 2 && r.charAt(1) === 'e' ? 'ी' : 'े', l === 2 && r.charAt(1) === 'e' ? 'ई' : 'ए', l]; }
    return null;
  }
  function enSyl(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, ''); if (!w) return null;
    var orig = String(word).replace(/[^A-Za-z]/g, '');
    if (isV(w.charAt(0))) { var v0 = enVowel(w, 0); var hk = hiSyl(v0[1]); hk.ak = v0[1]; hk.rom = orig.slice(0, v0[2]); return hk; }
    var i = 0, deva = '', first = null, n = 0;
    while (i < w.length && n < 3) {
      var c = enCons(w, i); if (!c) break;
      if (n > 0 && c[0] === 'h') break;
      deva += (n ? '\u094d' : '') + c[1]; if (!first) first = c[1];
      i += c[0].length; n++;
      if (i >= w.length || isV(w.charAt(i))) break;
      if (w.charAt(i) === 'y' && i + 1 < w.length && !isV(w.charAt(i + 1))) { i++; return finish(first, deva, 'ि', orig.slice(0, i)); } // "Dy-" read as दि
    }
    if (!first) return null;
    var v = i < w.length ? enVowel(w, i) : null;
    var matra = v ? v[0] : '';
    return finish(first, deva, matra, orig.slice(0, i + (v ? v[2] : 0)));
  }
  function finish(first, deva, matra, rom) {
    var k = hiSyl(deva + matra); if (!k) return null;
    k.ak = (deva + matra); k.rom = rom; return k;
  }
  // romanised akshar for a Devanagari-typed name in English mode
  var ROMC = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h' };
  var ROMV = { '': 'a', 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॅ': 'e', 'ॉ': 'o',
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri' };
  function romAk(ak) {
    var out = '', last = '';
    for (var i = 0; i < ak.length; i++) { var ch = ak.charAt(i); if (ROMC[ch]) { out += ROMC[ch]; last = 'c'; } else if (ch === '\u094d') { last = 'v'; } else if (ROMV[ch] != null) { out += ROMV[ch]; last = 'm'; } }
    if (last === 'c') out += 'a';
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  /** full name (Hindi or English typing) → { i: rashi index 0..11 or -1, ak: akshar (Devanagari), rom: akshar (Latin), word } */
  function nameInfo(name) {
    var words = String(name || '').trim().split(/[\s,]+/).filter(Boolean);
    while (words.length > 1 && TITLES.test(words[0])) words.shift();
    var word = words[0] || ''; if (!word) return { i: -1, ak: '', rom: '', word: '' };
    var k = /[\u0900-\u097f]/.test(word.charAt(0)) ? hiSyl(word) : enSyl(word);
    var i = keyToRashi(k);
    return { i: i, ak: k ? k.ak : '', rom: k ? (k.rom ? k.rom.charAt(0).toUpperCase() + k.rom.slice(1).toLowerCase() : romAk(k.ak)) : '', word: word };
  }
  /** kept for older callers: always [] or [one index] */
  function nameToRashi(name) { var r = nameInfo(name).i; return r >= 0 ? [r] : []; }

  function istDate(now) { var d = new Date((now || Date.now()) + 330 * 60000); return d.toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function siteEN() { try { var R_=document.documentElement;if(R_&&R_.classList&&R_.classList.contains('jdr-js'))return R_.classList.contains('jdr-en');if (/translate\.goog$/.test(location.hostname)) return true; if (/(^|[?&])jdr_lang=en/.test(location.search)) return true; if (/(^|;\s*)googtrans=\/hi\/en/.test(document.cookie)) return true; if (/(^|;\s*)jdr_lang=en/.test(document.cookie)) return true; } catch (e) {} return /^en/i.test((typeof document !== 'undefined' && document.documentElement.lang) || ''); }

  var T = {
    hi: { title: 'भाग्य चक्र', sub: 'आज का राशिफल', search: 'अपना पूरा नाम लिखें', pick: 'अपनी राशि चुनें', none: 'नाम पहचान में नहीं आया। नीचे अपनी राशि चुनें।', nameL: 'नाम', rashiW: 'राशि', change: 'गलत लगे तो नीचे अपनी राशि चुनें।', priv: 'नाम से राशि यहीं निकलती है, नाम कहीं भेजा या रखा नहीं जाता।', letters: 'नाम के अक्षर', day: 'आज का दिन', avoid: 'किससे बचें', upay: 'उपाय', colour: 'शुभ रंग', number: 'शुभ अंक', luck: 'भाग्य साथ' },
    en: { title: 'Daily Horoscope', sub: "Today's horoscope", search: 'Type your full name', pick: 'Choose your sign', none: 'Could not read the name. Choose your sign below.', nameL: 'Name', rashiW: '', change: 'Not right? Choose your sign below.', priv: 'The sign is worked out here on your phone; your name is not sent or saved.', letters: 'Name letters', day: 'Your day', avoid: 'What to avoid', upay: 'Remedy', colour: 'Lucky colour', number: 'Lucky number', luck: 'Luck' }
  };
  function L(o, key, en) { return o[key + (en ? '_en' : '_hi')]; }

  function starStr(n) { var s = ''; for (var i = 0; i < 5; i++) s += i < n ? '\u2605' : '\u2606'; return s; }

  function renderCard(data, idx, en) {
    var t = en ? T.en : T.hi, r = data.rashis[idx];
    if (!r) return '';
    var areas = r.areas.map(function (a) { return '<li><span>' + esc(en ? a.en : a.hi) + '</span><b aria-label="' + a.stars + '/5">' + starStr(a.stars) + '</b></li>'; }).join('');
    return '<div class="jb-card">' +
      '<div class="jb-head"><strong>' + esc(en ? r.en : r.hi) + '</strong><small>' + esc(t.letters) + ': ' + esc(en ? r.letters_en : r.letters_hi) + '</small></div>' +
      '<div class="jb-luck"><span>' + esc(t.luck) + ': ' + (+r.score) + '%</span><i style="width:' + (+r.score) + '%"></i></div>' +
      '<p><b>' + esc(t.day) + ':</b> ' + esc(L(r, 'day', en)) + '</p>' +
      '<p><b>' + esc(t.avoid) + ':</b> ' + esc(L(r, 'avoid', en)) + '</p>' +
      '<p><b>' + esc(t.upay) + ':</b> ' + esc(L(r, 'upay', en)) + '</p>' +
      '<ul class="jb-areas">' + areas + '</ul>' +
      '<p class="jb-lucky">' + esc(t.colour) + ': ' + esc(L(r, 'colour', en)) + ' · ' + esc(t.number) + ': ' + (+r.number) + '</p>' +
      '</div>';
  }

  function renderBox(data, sel, en) {
    var t = en ? T.en : T.hi, names = en ? NAME_EN : NAME_HI;
    var chips = names.map(function (n, i) {
      return '<button type="button" class="jb-chip' + (i === sel ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + (i === sel) + '"><span aria-hidden="true">' + esc(n.charAt(0)) + '</span><em>' + esc(n) + '</em></button>';
    }).join('');
    return '<div class="jb-top"><h3>' + esc(t.title) + '</h3><small>' + esc(t.sub) + ' · ' + esc(L(data.panchang, 'line', en)) + '</small></div>' +
      '<input class="jb-q" type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="60" placeholder="' + esc(t.search) + '" aria-label="' + esc(t.search) + '">' +
      '<div class="jb-hint" aria-live="polite"></div><p class="jb-priv">' + esc(t.priv) + '</p>' +
      '<div class="jb-chips" role="group" aria-label="' + esc(t.pick) + '">' + chips + '</div>' +
      '<div class="jb-out">' + (sel >= 0 ? renderCard(data, sel, en) : '') + '</div>' +
      '<p class="jb-disc">' + esc(L(data, 'disclaimer', en)) + ' ' + esc(L(data, 'score_note', en)) + '</p>';
  }

  var CSS = '#jdr-bhagya{box-sizing:border-box;min-height:420px;margin:14px 0;padding:14px;border:1px solid #E2E8F0;border-radius:14px;background:#FFFBF2;color:#1f2937;font-size:15px;line-height:1.5}' +
    '#jdr-bhagya *{box-sizing:border-box}#jdr-bhagya.jb-ready{min-height:0}#jdr-bhagya h3{margin:0;font-size:1.15rem;color:#7c2d12}' +
    '#jdr-bhagya .jb-top small{display:block;color:#6b7280;font-size:.8rem}' +
    '#jdr-bhagya .jb-q{width:100%;margin:10px 0 4px;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:1rem;background:#fff;color:#111}' +
    '#jdr-bhagya .jb-hint{font-size:.9rem;color:#7c2d12;min-height:1.3em;margin:2px 0}#jdr-bhagya .jb-hint small{display:block;color:#6b7280;font-size:.78rem}#jdr-bhagya .jb-priv{margin:0 0 4px;font-size:.72rem;color:#6b7280}' +
    '#jdr-bhagya{max-width:100%;overflow-x:hidden}#jdr-bhagya .jb-chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:6px 0;width:100%}' +
    '#jdr-bhagya.jb-c4 .jb-chips{grid-template-columns:repeat(4,minmax(0,1fr))}#jdr-bhagya.jb-c6 .jb-chips{grid-template-columns:repeat(6,minmax(0,1fr))}' +
    '#jdr-bhagya .jb-chip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;min-height:58px;padding:5px 3px;border:1px solid #fcd34d;border-radius:14px;background:#fff;color:#1f2937;font-size:.82rem;line-height:1.15;text-align:center;cursor:pointer;touch-action:manipulation;font-family:inherit}' +
    '#jdr-bhagya .jb-chip em{font-style:normal;display:block;max-width:100%;overflow-wrap:anywhere;word-break:break-word;hyphens:auto}' +
    '#jdr-bhagya .jb-sk{height:388px;border-radius:10px;background:linear-gradient(90deg,#fdf6e3,#fffbf2,#fdf6e3)}' +
    '#jdr-bhagya .jb-chip span{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#fde68a;color:#7c2d12;font-weight:700;flex:none}' +
    '#jdr-bhagya .jb-chip.on{background:#7c2d12;color:#fff;border-color:#7c2d12}#jdr-bhagya .jb-chip.on span{background:#fff}' +
    '#jdr-bhagya .jb-card{margin-top:8px;padding:12px;border-radius:12px;background:#fff;border:1px solid #f3e8d2}#jdr-bhagya .jb-card p{margin:.4em 0}' +
    '#jdr-bhagya .jb-head strong{font-size:1.1rem;color:#7c2d12;margin-right:8px}#jdr-bhagya .jb-head small{color:#6b7280}' +
    '#jdr-bhagya .jb-luck{position:relative;margin:8px 0;height:26px;border-radius:13px;background:#fef3c7;overflow:hidden}' +
    '#jdr-bhagya .jb-luck i{position:absolute;left:0;top:0;bottom:0;background:#f59e0b;opacity:.55}#jdr-bhagya .jb-luck span{position:relative;z-index:1;padding:0 10px;line-height:26px;font-weight:700;font-size:.9rem}' +
    '#jdr-bhagya .jb-areas{list-style:none;margin:6px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:4px 12px}' +
    '#jdr-bhagya .jb-areas li{display:flex;justify-content:space-between;font-size:.9rem}#jdr-bhagya .jb-areas b{color:#d97706;font-weight:400;letter-spacing:1px}' +
    '#jdr-bhagya .jb-lucky{font-size:.9rem;color:#374151}#jdr-bhagya .jb-disc{margin:8px 0 0;font-size:.72rem;color:#6b7280}';

  function getCookie() { try { var m = document.cookie.match(/(?:^|;\s*)jdr_rashi=([a-z]+)/); return m ? IDS.indexOf(m[1]) : -1; } catch (e) { return -1; } }
  function setCookie(i) { try { document.cookie = 'jdr_rashi=' + IDS[i] + ';path=/;max-age=31536000;SameSite=Lax'; } catch (e) {} }

  function mount(box, data) {
    var en = siteEN(), sel = getCookie();
    function draw(keepQ) {
      var q = box.querySelector('.jb-q'), val = q ? q.value : '';
      box.innerHTML = renderBox(data, sel, en);
      if (keepQ) box.querySelector('.jb-q').value = val;
    }
    draw(false);
    box.classList.add('jb-ready');
    function cols() { var w = box.clientWidth || 0; box.classList.toggle('jb-c6', w >= 640); box.classList.toggle('jb-c4', w >= 430 && w < 640); }
    cols(); try { window.addEventListener('resize', cols); } catch (e) {}
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.jb-chip') : null; if (!b) return;
      sel = +b.getAttribute('data-i'); setCookie(sel);
      box.querySelectorAll('.jb-chip').forEach(function (c, i) { c.classList.toggle('on', i === sel); c.setAttribute('aria-pressed', String(i === sel)); });
      box.querySelector('.jb-out').innerHTML = renderCard(data, sel, en);
    });
    function pick(i) {
      sel = i; setCookie(sel);
      box.querySelectorAll('.jb-chip').forEach(function (c, j) { c.classList.toggle('on', j === sel); c.setAttribute('aria-pressed', String(j === sel)); });
      box.querySelector('.jb-out').innerHTML = renderCard(data, sel, en);
    }
    function nameLine(info) {
      var t = en ? T.en : T.hi, q = '\u201c' + info.word + '\u201d';
      if (en) return t.nameL + ' ' + q + ' (' + info.rom + ') \u2192 ' + NAME_EN[info.i] + ' (' + ROM[info.i] + ')';
      return t.nameL + ' ' + q + ' (' + info.ak + ') \u2192 ' + NAME_HI[info.i] + ' ' + t.rashiW;
    }
    box.addEventListener('input', function (e) {
      if (!e.target.classList.contains('jb-q')) return;
      var t = en ? T.en : T.hi, hint = box.querySelector('.jb-hint'), v = e.target.value;
      if (!v.trim()) { hint.textContent = ''; return; }
      var info = nameInfo(v);
      if (info.i >= 0) {
        pick(info.i);
        hint.innerHTML = '<b>' + esc(nameLine(info)) + '</b> <small>' + esc(t.change) + '</small>';
      } else hint.textContent = t.none;
    });
    box.addEventListener('keydown', function (e) {
      if (!e.target.classList || !e.target.classList.contains('jb-q') || e.key !== 'Enter') return;
      e.preventDefault(); try { e.target.blur(); var o = box.querySelector('.jb-out'); if (o && o.scrollIntoView) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (x) {}
    });
  }

  function kill(box) { if (box.closest && box.closest('#jdr-qp')) { box.setAttribute('data-jb-fail', '1'); box.innerHTML = ''; return; } var w = document.getElementById('jdr-bhagya-wrap'); var n = (w && w.contains(box)) ? w : box; if (n.parentNode) n.parentNode.removeChild(n); }
  function load(box) {
    if (box.getAttribute('data-jb-load')) return; box.setAttribute('data-jb-load', '1');
    var url = BASE + istDate() + '.json';
    var done = false, tries = 0, timer = setTimeout(function () { if (!done) { done = true; kill(box); } }, 30000);
    var get = function () { tries++;
      fetch(url + (tries > 1 ? '?r=' + Date.now() : ''), { cache: tries > 1 ? 'reload' : 'default' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        if (done) return;
        if (!d || !d.rashis || d.rashis.length !== 12 || d.date !== istDate()) throw 0;
        done = true; clearTimeout(timer); mount(box, d);
      }).catch(function () { if (done) return; if (tries < 3) { setTimeout(get, 1500); return; } done = true; clearTimeout(timer); kill(box); });
    };
    get();
  }

  function init() {
    var box = document.getElementById('jdr-bhagya'); if (!box || box.getAttribute('data-jb')) return;
    box.setAttribute('data-jb', '1');
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    // Placeholder child at once: the theme's loader removes a still-EMPTY box after 10 s, which killed
    // the box whenever it was below the fold (lazy load had not started yet).
    if (!box.firstChild) box.innerHTML = '<div class="jb-sk" aria-hidden="true"></div>';
    var go = function () { load(box); };
    var wide = false; try { wide = window.matchMedia && window.matchMedia('(min-width:1024px)').matches; } catch (e) {}
    var inPanel = !!(box.closest && box.closest('#jdr-qp'));
    if (inPanel) { go(); }
    else if (wide || !('IntersectionObserver' in window)) {
      if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 1200 }); else setTimeout(go, 300);
    } else {
      var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' });
      io.observe(box);
      setTimeout(go, 6000); // fallback: never leave the box waiting forever
    }
  }

  var api = { init: init, nameInfo: nameInfo, nameToRashi: nameToRashi, istDate: istDate, esc: esc, renderBox: renderBox, renderCard: renderCard, siteEN: siteEN, IDS: IDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.JDRBhagya = api;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})(typeof window !== 'undefined' ? window : this);
