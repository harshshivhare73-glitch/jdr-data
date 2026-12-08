/* JDR "भाग्य चक्र / Daily Horoscope" box. Hosted at https://harshshivhare73-glitch.github.io/jdr-data/bhagya.js
   Data: bhagya/YYYY-MM-DD.json (IST date). Shows nothing if today's file is missing.
   Hindi mode = only Hindi text; English mode = only English text. Light colours only. */
(function (root) {
  'use strict';
  var BASE = 'https://harshshivhare73-glitch.github.io/jdr-data/bhagya/';
  var IDS = ['mesh','vrishabh','mithun','kark','simha','kanya','tula','vrishchik','dhanu','makar','kumbh','meen'];
  var NAME_HI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'];
  var NAME_EN = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  // Traditional name letters (avakahada). Hindi keys = consonant+matra (or bare letter / vowel).
  var LET_HI = [
    'चू चे चो ला ली लू ले लो अ आ', 'ई उ ए ओ वा वी वू वे वो इ ऊ', 'का की कु घ ङ छ के को हा',
    'ही हू हे हो डा डी डू डे डो', 'मा मी मू मे मो टा टी टू टे', 'टो पा पी पू ष ण ठ पे पो',
    'रा री रू रे रो ता ती तू ते', 'तो ना नी नू ने नो या यी यू', 'ये यो भा भी भू धा फा ढा भे',
    'भो जा जी खी खू खे खो गा गी', 'गू गे गो सा सी सू से सो दा', 'दी दू थ झ ञ दे दो चा ची'];
  // English keys = consonant group + normalised vowel (a,i,u,e,o).
  var LET_EN = [
    'chu che cho la li lu le lo a', 'i u e o va vi vu ve vo', 'ka ki ku gha chha ke ko ha',
    'hi hu he ho da di du de do', 'ma mi mu me mo ta ti tu te', 'to pa pi pu sha na tha pe po',
    'ra ri ru re ro ta ti tu te', 'to na ni nu ne no ya yi yu', 'ye yo bha bhi bhu dha pha dha bhe',
    'bho ja ji khi khu khe kho ga gi', 'gu ge go sa si su se so da', 'di du tha jha de do cha chi'];

  function addTo(map, key, idx) { (map[key] = map[key] || []); if (map[key].indexOf(idx) < 0) map[key].push(idx); }
  var MAP_HI = {}, MAP_EN = {};
  LET_HI.forEach(function (s, i) { s.split(' ').forEach(function (k) { addTo(MAP_HI, k, i); }); });
  LET_EN.forEach(function (s, i) { s.split(' ').forEach(function (k) { addTo(MAP_EN, k, i); }); });

  var MATRA = 'ािीुूृेैोौ';
  var MATRA_NORM = { 'ृ': 'ि', 'ै': 'े', 'ौ': 'ो' };
  var CONS_ALIAS = { 'श': 'स', 'ङ': 'ङ' }; // श is traditionally read with स (Kumbh)
  function isCons(c) { var x = c.charCodeAt(0); return x >= 0x0915 && x <= 0x0939; }

  function hindiKey(word) {
    var w = word.replace(/[\u200c\u200d\s]/g, '').replace(/\u093c/g, ''); // drop nukta
    if (!w) return null;
    var c = w.charAt(0);
    if ('अआइईउऊएऐओऔऋ'.indexOf(c) >= 0) {
      var vmap = { 'ऐ': 'ए', 'औ': 'ओ', 'ऋ': 'रि' };
      return { cons: vmap[c] || c, matra: '', vowel: true };
    }
    if (!isCons(c)) return null;
    var i = 1;
    while (w.charAt(i) === '\u094d' && isCons(w.charAt(i + 1) || '')) i += 2; // conjunct: keep first consonant, use cluster vowel
    var m = w.charAt(i);
    var matra = MATRA.indexOf(m) >= 0 && m ? (MATRA_NORM[m] || m) : '';
    return { cons: CONS_ALIAS[c] || c, matra: matra, vowel: false };
  }

  function lookupHi(word) {
    var k = hindiKey(word); if (!k) return [];
    if (k.vowel) return MAP_HI[k.cons] ? MAP_HI[k.cons].slice() : (k.cons === 'रि' ? MAP_HI['री'].slice() : []);
    var tries = [k.cons + k.matra];
    if (!k.matra) tries.push(k.cons + 'ा', k.cons);
    if (k.matra === 'ि') tries.push(k.cons + 'ी');
    if (k.matra === 'ु') tries.push(k.cons + 'ू');
    if (k.matra === 'ू') tries.push(k.cons + 'ु');
    if (k.matra === 'ी') tries.push(k.cons + 'ि');
    for (var t = 0; t < tries.length; t++) if (MAP_HI[tries[t]]) return MAP_HI[tries[t]].slice();
    var out = [];
    Object.keys(MAP_HI).forEach(function (key) { if (key.charAt(0) === k.cons) MAP_HI[key].forEach(function (i) { if (out.indexOf(i) < 0) out.push(i); }); });
    return out;
  }

  var EN_CONS = ['chh','ksh','kh','gh','ch','jh','th','dh','ph','bh','sh','k','g','c','j','t','d','n','p','f','b','m','y','r','l','v','w','s','h','z','q','x'];
  var EN_CONS_ALIAS = { c: 'k', q: 'k', f: 'ph', w: 'v', z: 'j', x: 'k', ksh: 'k' };
  function englishKey(word) {
    var w = (word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return null;
    var cons = '', i = 0;
    for (var j = 0; j < EN_CONS.length; j++) if (w.indexOf(EN_CONS[j]) === 0) { cons = EN_CONS[j]; break; }
    i = cons.length;
    if (cons) { while (i < w.length && 'rylwv'.indexOf(w.charAt(i)) >= 0 && i + 1 < w.length && 'aeiou'.indexOf(w.charAt(i + 1)) >= 0 && i === cons.length) i++; }
    var rest = w.slice(i), v = '';
    if (/^(aa|a)/.test(rest)) v = /^(ai|ay)/.test(rest) ? 'e' : (/^(au|aw)/.test(rest) ? 'o' : 'a');
    else if (/^(ee|ii|i|y)/.test(rest)) v = 'i';
    else if (/^(oo|u)/.test(rest)) v = 'u';
    else if (/^e/.test(rest)) v = 'e';
    else if (/^o/.test(rest)) v = /^oo/.test(rest) ? 'u' : 'o';
    return { cons: EN_CONS_ALIAS[cons] || cons, v: v };
  }
  function lookupEn(word) {
    var k = englishKey(word); if (!k) return [];
    if (!k.cons) return k.v ? (MAP_EN[k.v] || []).slice() : [];
    if (k.cons === 'sh') { // श (read as स, Kumbh) or ष (Kanya): let the reader choose
      var a = (MAP_EN['s' + (k.v || 'a')] || []).concat(MAP_EN['sha'] || []);
      return a.filter(function (x, i) { return a.indexOf(x) === i; });
    }
    var tries = [k.cons + (k.v || 'a')];
    if (k.v === 'i') tries.push(k.cons + 'e'); if (k.v === 'e') tries.push(k.cons + 'i');
    if (k.v === 'u') tries.push(k.cons + 'o'); if (k.v === 'o') tries.push(k.cons + 'u');
    for (var t = 0; t < tries.length; t++) if (MAP_EN[tries[t]]) return MAP_EN[tries[t]].slice();
    var out = [];
    Object.keys(MAP_EN).forEach(function (key) {
      var m = key.match(/^[^aeiou]+/); if (m && m[0] === k.cons) MAP_EN[key].forEach(function (i) { if (out.indexOf(i) < 0) out.push(i); });
    });
    return out;
  }
  /** name or initial (Hindi or English typing) → array of rashi indexes (0..11); [] if unknown. */
  function nameToRashi(name) {
    var s = String(name || '').trim(); if (!s) return [];
    var first = s.split(/\s+/)[0];
    return /[\u0900-\u097f]/.test(first) ? lookupHi(first) : lookupEn(first);
  }

  function istDate(now) { var d = new Date((now || Date.now()) + 330 * 60000); return d.toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function siteEN() { try { var R_=document.documentElement;if(R_&&R_.classList&&R_.classList.contains('jdr-js'))return R_.classList.contains('jdr-en');if (/translate\.goog$/.test(location.hostname)) return true; if (/(^|[?&])jdr_lang=en/.test(location.search)) return true; if (/(^|;\s*)googtrans=\/hi\/en/.test(document.cookie)) return true; if (/(^|;\s*)jdr_lang=en/.test(document.cookie)) return true; } catch (e) {} return /^en/i.test((typeof document !== 'undefined' && document.documentElement.lang) || ''); }

  var T = {
    hi: { title: 'भाग्य चक्र', sub: 'आज का राशिफल', search: 'अपने नाम का पहला अक्षर लिखें', pick: 'अपनी राशि चुनें', many: 'इनमें से अपनी राशि चुनें:', none: 'राशि नहीं मिली। ऊपर से अपनी राशि चुनें।', letters: 'नाम के अक्षर', day: 'आज का दिन', avoid: 'किससे बचें', upay: 'उपाय', colour: 'शुभ रंग', number: 'शुभ अंक', luck: 'भाग्य साथ' },
    en: { title: 'Daily Horoscope', sub: "Today's horoscope", search: 'Type the first letter of your name', pick: 'Choose your sign', many: 'Choose your sign from these:', none: 'No sign found. Choose your sign above.', letters: 'Name letters', day: 'Your day', avoid: 'What to avoid', upay: 'Remedy', colour: 'Lucky colour', number: 'Lucky number', luck: 'Luck' }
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
      '<input class="jb-q" type="search" autocomplete="off" placeholder="' + esc(t.search) + '" aria-label="' + esc(t.search) + '">' +
      '<div class="jb-hint" aria-live="polite"></div>' +
      '<div class="jb-chips" role="group" aria-label="' + esc(t.pick) + '">' + chips + '</div>' +
      '<div class="jb-out">' + (sel >= 0 ? renderCard(data, sel, en) : '') + '</div>' +
      '<p class="jb-disc">' + esc(L(data, 'disclaimer', en)) + ' ' + esc(L(data, 'score_note', en)) + '</p>';
  }

  var CSS = '#jdr-bhagya{box-sizing:border-box;min-height:420px;margin:14px 0;padding:14px;border:1px solid #E2E8F0;border-radius:14px;background:#FFFBF2;color:#1f2937;font-size:15px;line-height:1.5}' +
    '#jdr-bhagya *{box-sizing:border-box}#jdr-bhagya.jb-ready{min-height:0}#jdr-bhagya h3{margin:0;font-size:1.15rem;color:#7c2d12}' +
    '#jdr-bhagya .jb-top small{display:block;color:#6b7280;font-size:.8rem}' +
    '#jdr-bhagya .jb-q{width:100%;margin:10px 0 4px;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:1rem;background:#fff;color:#111}' +
    '#jdr-bhagya .jb-hint{font-size:.85rem;color:#92400e;min-height:1.2em}' +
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
    box.addEventListener('input', function (e) {
      if (!e.target.classList.contains('jb-q')) return;
      var t = en ? T.en : T.hi, hint = box.querySelector('.jb-hint'), v = e.target.value;
      if (!v.trim()) { hint.textContent = ''; return; }
      var res = nameToRashi(v), names = en ? NAME_EN : NAME_HI;
      if (res.length === 1) {
        sel = res[0]; setCookie(sel); hint.textContent = '';
        box.querySelectorAll('.jb-chip').forEach(function (c, i) { c.classList.toggle('on', i === sel); c.setAttribute('aria-pressed', String(i === sel)); });
        box.querySelector('.jb-out').innerHTML = renderCard(data, sel, en);
      } else if (res.length > 1) {
        hint.textContent = t.many + ' ' + res.map(function (i) { return names[i]; }).join(' / ');
        box.querySelectorAll('.jb-chip').forEach(function (c, i) { c.classList.toggle('on', res.indexOf(i) >= 0); });
      } else hint.textContent = t.none;
    });
  }

  function kill(box) { var w = document.getElementById('jdr-bhagya-wrap'); var n = (w && w.contains(box)) ? w : box; if (n.parentNode) n.parentNode.removeChild(n); }
  function load(box) {
    if (box.getAttribute('data-jb-load')) return; box.setAttribute('data-jb-load', '1');
    var url = BASE + istDate() + '.json';
    var done = false, timer = setTimeout(function () { if (!done) { done = true; kill(box); } }, 8000);
    fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (done) return; done = true; clearTimeout(timer);
      if (!d || !d.rashis || d.rashis.length !== 12 || d.date !== istDate()) throw 0;
      mount(box, d);
    }).catch(function () { if (!done) { done = true; clearTimeout(timer); } kill(box); });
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
    if (wide || !('IntersectionObserver' in window)) {
      if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 1200 }); else setTimeout(go, 300);
    } else {
      var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' });
      io.observe(box);
      setTimeout(go, 6000); // fallback: never leave the box waiting forever
    }
  }

  var api = { nameToRashi: nameToRashi, istDate: istDate, esc: esc, renderBox: renderBox, renderCard: renderCard, siteEN: siteEN, IDS: IDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.JDRBhagya = api;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
})(typeof window !== 'undefined' ? window : this);
