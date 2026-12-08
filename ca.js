/* JDR "करेंट अफेयर्स" v1.1 (2026-12-08). v1.1: own हिंदी | English switch (remembered, no reload, rest of the site unchanged);
   English static page no longer hidden by the theme's ".post-body [lang=en]" rule; quiz score NaN fix; wrong-answer line no repeat.
   Daily exam current affairs (SSC / Bank / State / UPSC).
   Data: ca/index.json + ca/YYYY-MM-DD.json on GitHub Pages. Two places:
   - #jdr-ca  inside the left-bar panel #jdr-qp (theme v7_6_14): today's cards + category chips + quiz + previous days
   - #jdr-ca-root  on a Blogger static page (2-line loader): the same, plus a month-wise archive
   Hindi mode = fully Hindi, English mode = fully English. Loading: 30 s timeout, 3 tries; on failure inside the panel
   the box gets data-jca-fail="1" so the theme shows "Try again". */
(function () {
  var BASE = 'https://harshshivhare73-glitch.github.io/jdr-data/ca/';
  var CATS = [
    ['national', 'राष्ट्रीय', 'National'], ['international', 'अंतरराष्ट्रीय', 'International'], ['states', 'राज्य', 'States'],
    ['economy', 'अर्थव्यवस्था', 'Economy'], ['banking', 'बैंकिंग व वित्त', 'Banking & Finance'], ['schemes', 'योजनाएँ', 'Schemes'],
    ['appointments', 'नियुक्तियाँ', 'Appointments'], ['awards', 'पुरस्कार व सम्मान', 'Awards & Honours'], ['sports', 'खेल', 'Sports'],
    ['defence', 'रक्षा', 'Defence'], ['scitech', 'विज्ञान व तकनीक', 'Science & Tech'], ['environment', 'पर्यावरण', 'Environment'],
    ['ranks', 'रैंक व सूचकांक', 'Ranks & Indices'], ['agreements', 'समझौते व सम्मेलन', 'Agreements & Summits'],
    ['days', 'महत्वपूर्ण दिवस', 'Important Days'], ['obituaries', 'निधन', 'Obituaries'], ['books', 'पुस्तकें व लेखक', 'Books & Authors']
  ];
  var TG = { SSC: ['SSC', 'SSC'], Bank: ['बैंक', 'Bank'], State: ['राज्य परीक्षा', 'State exams'], UPSC: ['UPSC/PCS', 'UPSC/PCS'] };
  var MH = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  var ME = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var T = {
    hi: { all: 'सभी', news: 'आज की बातें', quiz: 'क्विज़ खेलें', gk: 'परीक्षा के लिए याद रखें', src: 'स्रोत', prev: '‹ पिछला दिन', next: 'अगला दिन ›',
      pick: 'तारीख चुनें', full: 'पूरा पेज खोलें', score: 'आपके सही जवाब', of: 'में से', again: 'फिर से खेलें', right: 'सही!', wrong: 'गलत। सही जवाब:',
      none: 'इस दिन की जानकारी अभी नहीं है।', items: 'बातें', arch: 'पुराने दिन — महीने के हिसाब से', note: 'हर बात सरकारी स्रोत (जैसे PIB) या भरोसेमंद ख़बर से जाँचकर अपने शब्दों में लिखी गई है।',
      one: 'एक ही स्रोत', qn: 'प्रश्न', lsw: 'भाषा चुनें', title: 'करेंट अफेयर्स — आज की बातें और क्विज़', ptitle: 'करेंट अफेयर्स', close: 'बंद करें', load: 'खुल रहा है…', fail: 'अभी नहीं खुल पाया। इंटरनेट देखें और पेज फिर से खोलें।', for: 'किस परीक्षा के लिए' },
    en: { all: 'All', news: 'Today\u2019s facts', quiz: 'Take the quiz', gk: 'Remember for the exam', src: 'Source', prev: '‹ Previous day', next: 'Next day ›',
      pick: 'Choose a date', full: 'Open full page', score: 'Your correct answers', of: 'of', again: 'Play again', right: 'Correct!', wrong: 'Wrong. Correct answer:',
      none: 'No current affairs for this day yet.', items: 'facts', arch: 'Earlier days — month by month', note: 'Every fact is checked against an official source (such as PIB) or reliable news and written in our own words.',
      one: 'single source', qn: 'Question', lsw: 'Choose language', title: 'Current Affairs — daily facts and quiz', ptitle: 'Current Affairs', close: 'Close', load: 'Opening…', fail: 'Could not open right now. Check your internet and reload the page.', for: 'Useful for' }
  };
  var MSG = [['खुल रहा है…', 'Opening…'], ['आज की जानकारी अभी नहीं खुल पाई। इंटरनेट देखें और फिर से कोशिश करें।', 'Today\u2019s details could not open right now. Check your internet and try again.'], ['फिर से कोशिश करें', 'Try again']];
  var CSS = '.jca{font-size:15px;line-height:1.5;color:#1f2937;box-sizing:border-box}.jca *{box-sizing:border-box}' +
    '.jca-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 8px}.jca-date{font-weight:700;color:#7c2d12;font-size:1.05rem;flex:1 1 100%}' +
    '.jca-nav{min-height:40px;padding:6px 10px;border:1px solid #e5e7eb;border-radius:20px;background:#fff;color:#1f2937;font:inherit;font-size:.9rem;cursor:pointer}' +
    '.jca-nav[disabled]{opacity:.4;cursor:default}.jca-sel{min-height:40px;max-width:100%;padding:6px 8px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;color:#1f2937;font:inherit;font-size:.9rem}' +
    '.jca-tabs{display:flex;gap:6px;margin:6px 0 8px}.jca-tab{flex:1 1 0;min-height:44px;border:2px solid #d97706;border-radius:10px;background:#fff;color:#7c2d12;font:inherit;font-weight:700;cursor:pointer}' +
    '.jca-tab[aria-selected=true]{background:#d97706;color:#fff}' +
    '.jca-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}' +
    '.jca-chip{flex:none;min-height:36px;padding:4px 12px;border:1px solid #f1e4c8;border-radius:18px;background:#fffbf2;color:#7c2d12;font:inherit;font-size:.85rem;cursor:pointer;white-space:nowrap}' +
    '.jca-chip[aria-pressed=true]{background:#7c2d12;border-color:#7c2d12;color:#fff}' +
    '.jca-card{border:1px solid #eee3cc;border-radius:12px;padding:10px 12px;margin:0 0 10px;background:#fff}' +
    '.jca-cat{display:inline-block;font-size:.75rem;font-weight:700;color:#9a3412;background:#ffedd5;border-radius:10px;padding:1px 8px;margin-bottom:4px}' +
    '.jca-h{margin:2px 0 6px;font-size:1rem;font-weight:700;line-height:1.45;color:#111827}.jca-pts{margin:0 0 6px;padding-left:20px}.jca-pts li{margin:2px 0}' +
    '.jca-gk{margin:6px 0;padding:6px 8px;border-left:4px solid #16a34a;background:#f0fdf4;border-radius:0 8px 8px 0;font-size:.9rem}.jca-gk b{color:#166534}' +
    '.jca-meta{font-size:.75rem;color:#6b7280;overflow-wrap:anywhere}.jca-meta a{color:#6b7280}.jca-tag{display:inline-block;margin:0 4px 2px 0;padding:0 6px;border:1px solid #e5e7eb;border-radius:8px}' +
    '.jca-q{border:1px solid #eee3cc;border-radius:12px;padding:10px 12px;margin:0 0 10px;background:#fff}.jca-qt{font-weight:700;margin:0 0 8px}' +
    '.jca-o{display:block;width:100%;min-height:44px;text-align:left;margin:0 0 6px;padding:8px 10px;border:1px solid #d1d5db;border-radius:10px;background:#fff;color:#1f2937;font:inherit;cursor:pointer}' +
    '.jca-o[disabled]{cursor:default}.jca-o.ok{background:#dcfce7;border-color:#16a34a;color:#14532d}.jca-o.no{background:#fee2e2;border-color:#dc2626;color:#7f1d1d}' +
    '.jca-x{font-size:.9rem;margin:4px 0 0;color:#374151}.jca-sc{position:sticky;bottom:0;margin:8px 0;padding:10px;border-radius:12px;background:#7c2d12;color:#fff;font-weight:700;text-align:center}' +
    '.jca-btn{display:inline-block;min-height:42px;margin:6px 6px 0 0;padding:8px 14px;border:0;border-radius:10px;background:#d97706;color:#fff;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}' +
    '.jca-note{font-size:.75rem;color:#6b7280;margin:10px 0}.jca-arch h3{margin:14px 0 6px;font-size:1rem;color:#7c2d12}.jca-arch ul{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}' +
    '.jca-arch a{display:inline-block;min-height:36px;padding:6px 10px;border:1px solid #e5e7eb;border-radius:8px;color:#1f2937;text-decoration:none;font-size:.85rem}.jca-arch a.cur{background:#7c2d12;color:#fff;border-color:#7c2d12}' +
    '.jca-ld{color:#7c2d12;font-weight:700;margin:12px 0}#jdr-ca-root{min-height:240px}' +
    '.post-body #jdr-ca-root{display:block!important}.post-body #jdr-ca-root .jca-lsw{display:flex!important}' +
    '.jca-lsw{display:flex;justify-content:flex-end;gap:0;margin:4px 0 6px}.jca-lsw button{min-height:44px;min-width:76px;padding:6px 14px;border:2px solid #7c2d12;background:#fff;color:#7c2d12;font:inherit;font-size:.95rem;font-weight:700;cursor:pointer}' +
    '.jca-lsw button:first-child{border-radius:22px 0 0 22px}.jca-lsw button:last-child{border-radius:0 22px 22px 0;border-left:0}.jca-lsw button[aria-pressed=true]{background:#7c2d12;color:#fff}' +
    '.jca-lsw button:focus-visible{outline:3px solid #d97706;outline-offset:2px}';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { u = String(u || ''); return /^https:\/\//.test(u) ? u : ''; }
  function siteEN() { try { var R_ = document.documentElement; if (R_ && R_.classList && R_.classList.contains('jdr-js')) return R_.classList.contains('jdr-en'); if (/translate\.goog$/.test(location.hostname)) return true; if (/(^|[?&])jdr_lang=en/.test(location.search)) return true; if (/(^|;\s*)jdr_lang=en/.test(document.cookie)) return true; } catch (e) {} return /^en/i.test(document.documentElement.lang || ''); }
  function todayIST() { return new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); }
  function getPref() { var v = ''; try { v = window.localStorage.getItem('jdr-ca-lang') || ''; } catch (e) {}
    if (v !== 'hi' && v !== 'en') { var m = /(^|;\s*)jdr_ca_lang=(hi|en)/.exec(document.cookie || ''); v = m ? m[2] : ''; } return v === 'hi' || v === 'en' ? v : ''; }
  function setPref(v) { try { window.localStorage.setItem('jdr-ca-lang', v); } catch (e) {} try { document.cookie = 'jdr_ca_lang=' + v + '; Max-Age=31536000; Path=/; SameSite=Lax'; } catch (e) {} }
  function caLang() { return getPref() || (siteEN() ? 'en' : 'hi'); }
  function catName(k, L) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === k) return CATS[i][L === 'en' ? 2 : 1]; return k; }
  function dateLabel(iso, L) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!p) return iso; var m = +p[2] - 1; return L === 'en' ? (+p[3]) + ' ' + ME[m] + ' ' + p[1] : (+p[3]) + ' ' + MH[m] + ' ' + p[1]; }
  function monthLabel(ym, L) { var p = ym.split('-'); return (L === 'en' ? ME : MH)[+p[1] - 1] + ' ' + p[0]; }
  function getJSON(url, cb) { // 30 s overall, up to 3 tries
    var done = false, tries = 0, timer = setTimeout(function () { if (!done) { done = true; cb(null); } }, 30000);
    function go() { tries++;
      fetch(url + (tries > 1 ? (url.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now() : ''), { cache: tries > 1 ? 'reload' : 'default' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { if (done) return; done = true; clearTimeout(timer); cb(d); })
        ['catch'](function () { if (done) return; if (tries < 3) { setTimeout(go, 1500); return; } done = true; clearTimeout(timer); cb(null); });
    }
    go();
  }
  function addCSS() { if (document.getElementById('jca-css')) return; var s = document.createElement('style'); s.id = 'jca-css'; s.textContent = CSS; document.head.appendChild(s); }

  function App(box, page) {
    var SL = siteEN() ? 'en' : 'hi', L = caLang(), t = T[L], inPB = !!(box.closest && box.closest('.post-body')), st = { idx: null, day: null, date: null, cat: 'all', tab: 'news', ans: {} }, cache = {};
    box.classList.add('jca'); box.classList.add('notranslate'); box.setAttribute('translate', 'no');
    function setLangAttr() { // never lang="en" inside .post-body: the theme hides ".post-body [lang=en]" (that hid the whole English page)
      if (inPB) { if (L === 'hi') box.setAttribute('lang', 'hi'); else box.removeAttribute('lang'); } else box.setAttribute('lang', L); }
    setLangAttr();
    function switchTo(v, fromOther) { if (v !== 'hi' && v !== 'en') return; if (!fromOther) setPref(v); if (v === L) { chrome(); return; }
      L = v; t = T[L]; setLangAttr(); if (st.idx && st.day) render(); else if (page && !st.idx) box.innerHTML = '<p class="jca-ld">' + esc(t.load) + '</p>'; chrome();
      if (!fromOther) { try { document.dispatchEvent(new CustomEvent('jdr-ca-lang', { detail: { lang: v, src: box } })); } catch (e) {} } }
    document.addEventListener('jdr-ca-lang', function (e) { if (e.detail && e.detail.src !== box) switchTo(e.detail.lang, true); });
    // surroundings follow the CA language: panel title, close button, panel status lines (panel); page heading (page)
    var qp = !page && box.closest ? box.closest('#jdr-qp') : null, busy = false;
    function setTxt(el, v) { if (el && el.textContent !== v) el.textContent = v; }
    function chrome() { if (busy) return; busy = true; try {
      if (qp) {
        var wr = document.getElementById('jdr-ca-wrap'), ttl = document.getElementById('jdr-qp-t'), xb = qp.querySelector('.jdr-qp-x'), msg = qp.querySelector('.jdr-qp-msg');
        var isCA = !qp.hidden && wr && !wr.hidden && qp.contains(wr), cl = isCA ? T[L].close : T[SL].close;
        if (ttl && isCA && (ttl.textContent === T.hi.title || ttl.textContent === T.en.title)) setTxt(ttl, T[L].title);
        if (xb && (xb.getAttribute('aria-label') === T.hi.close || xb.getAttribute('aria-label') === T.en.close)) { if (xb.getAttribute('aria-label') !== cl) xb.setAttribute('aria-label', cl); if (xb.getAttribute('title') !== cl) xb.setAttribute('title', cl); }
        if (msg && isCA) { var tw = document.createTreeWalker(msg, 4, null), n; while ((n = tw.nextNode())) { var v = n.nodeValue.trim();
          for (var i = 0; i < MSG.length; i++) if (v === MSG[i][0] || v === MSG[i][1]) { var w2 = MSG[i][L === 'en' ? 1 : 0]; if (v !== w2) n.nodeValue = n.nodeValue.replace(v, w2); } } }
      }
      if (page) { var h = document.querySelector('.jdr-article-title'); if (h && (h.textContent.trim() === T.hi.ptitle || h.textContent.trim() === T.en.ptitle)) setTxt(h, T[L].ptitle); }
    } catch (e) {} busy = false; }
    if (qp && window.MutationObserver) { try { var mo = new MutationObserver(function () { chrome(); });
      mo.observe(qp, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) {} }
    function lsw() { return '<div class="jca-lsw" role="group" aria-label="' + esc(t.lsw) + '">' +
      '<button type="button" data-lang="hi" aria-pressed="' + (L === 'hi') + '">हिंदी</button>' +
      '<button type="button" data-lang="en" aria-pressed="' + (L === 'en') + '">English</button></div>'; }
    function fail() { if (!page) { box.setAttribute('data-jca-fail', '1'); box.innerHTML = ''; box.classList.remove('jca-on'); } else box.innerHTML = '<p class="jca-ld">' + esc(t.fail) + '</p>'; }
    function dates() { return (st.idx && st.idx.dates || []).map(function (x) { return x.d; }); }
    function loadDay(d, first) {
      st.date = d; st.cat = 'all'; st.ans = {};
      if (cache[d]) { st.day = cache[d]; render(); return; }
      if (!first) box.innerHTML = '<p class="jca-ld">' + esc(t.load) + '</p>';
      getJSON(BASE + d + '.json?v=' + (st.idx.u || ''), function (j) {
        if (st.date !== d) return;
        if (!j || !j.items) { if (first) { fail(); return; } st.day = { date: d, items: [], quiz: [] }; render(); return; }
        cache[d] = j; st.day = j; render();
        if (page && history.replaceState) { try { history.replaceState(null, '', '#ca=' + d); } catch (e) {} }
      });
    }
    function txt(o, k) { return L === 'en' ? (o[k + '_en'] || o.en) : (o[k + '_hi'] || o.hi); }
    function cards() {
      var items = st.day.items || [], cnt = {}, h = '';
      items.forEach(function (it) { cnt[it.cat] = (cnt[it.cat] || 0) + 1; });
      if (!items.length) return '<p>' + esc(t.none) + '</p>';
      h += '<div class="jca-chips" role="group">' + '<button type="button" class="jca-chip" data-cat="all" aria-pressed="' + (st.cat === 'all') + '">' + esc(t.all) + ' (' + items.length + ')</button>';
      CATS.forEach(function (c) { if (cnt[c[0]]) h += '<button type="button" class="jca-chip" data-cat="' + c[0] + '" aria-pressed="' + (st.cat === c[0]) + '">' + esc(catName(c[0], L)) + ' (' + cnt[c[0]] + ')</button>'; });
      h += '</div>';
      items.forEach(function (it) {
        if (st.cat !== 'all' && it.cat !== st.cat) return;
        var pts = (L === 'en' ? it.pts_en : it.pts_hi) || [], gk = L === 'en' ? it.gk_en : it.gk_hi;
        h += '<article class="jca-card"><span class="jca-cat">' + esc(catName(it.cat, L)) + '</span><h3 class="jca-h">' + esc(L === 'en' ? it.en : it.hi) + '</h3>';
        if (pts.length) h += '<ul class="jca-pts">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
        if (gk) h += '<div class="jca-gk"><b>' + esc(t.gk) + ':</b> ' + esc(gk) + '</div>';
        h += '<div class="jca-meta">';
        if (it.tags && it.tags.length) h += esc(t['for']) + ': ' + it.tags.map(function (g) { return '<span class="jca-tag">' + esc(TG[g] ? TG[g][L === 'en' ? 1 : 0] : g) + '</span>'; }).join('');
        var ss = (it.src || []).filter(function (s) { return safeUrl(s.u); });
        if (ss.length) h += ' · ' + esc(t.src) + ': ' + ss.map(function (s) { return '<a href="' + esc(safeUrl(s.u)) + '" target="_blank" rel="noopener nofollow">' + esc(s.n || 'link') + '</a>'; }).join(', ');
        if (it.one_src) h += ' · ' + esc(t.one);
        h += '</div></article>';
      });
      return h;
    }
    function quiz() {
      var q = st.day.quiz || [], h = '', got = 0, seen = 0;
      if (!q.length) return '<p>' + esc(t.none) + '</p>';
      q.forEach(function (x, i) {
        var a = st.ans[i], o = L === 'en' ? x.o_en : x.o_hi;
        h += '<div class="jca-q"><p class="jca-qt">' + (i + 1) + '. ' + esc(L === 'en' ? x.q_en : x.q_hi) + '</p>';
        o.forEach(function (op, j) {
          var cl = a == null ? '' : (j === x.a ? ' ok' : (j === a ? ' no' : ''));
          h += '<button type="button" class="jca-o' + cl + '" data-q="' + i + '" data-o="' + j + '"' + (a != null ? ' disabled' : '') + '>' + (L === 'en' ? 'ABCD' : 'कखगघ').charAt(j) + ') ' + esc(op) + '</button>';
        });
        if (a != null) { seen++; if (a === x.a) got++;
          var ex = String((L === 'en' ? x.x_en : x.x_hi) || '').trim(), an = String(o[x.a] || '').trim(), lt = (L === 'en' ? 'ABCD' : 'कखगघ').charAt(x.a) + ')';
          // v1.1: if the explanation already starts with the answer, don't print the answer twice ("महाराष्ट्र महाराष्ट्र ने …")
          var dup = an && ex.toLowerCase().indexOf(an.toLowerCase()) === 0;
          h += '<p class="jca-x"><b>' + esc(a === x.a ? t.right : t.wrong + ' ' + lt + (dup ? '' : ' ' + an + (L === 'en' ? '.' : '।'))) + '</b> ' + esc(ex) + '</p>'; }
        h += '</div>';
      });
      h += '<div class="jca-sc" role="status">' + esc(t.score) + ': ' + got + ' / ' + q.length + '</div>';
      if (seen === q.length) h += '<button type="button" class="jca-btn" data-again="1">' + esc(t.again) + '</button>';
      return h;
    }
    function arch() {
      var by = {}, order = [];
      dates().forEach(function (d) { var m = d.slice(0, 7); if (!by[m]) { by[m] = []; order.push(m); } by[m].push(d); });
      var h = '<div class="jca-arch"><h3>' + esc(t.arch) + '</h3>';
      order.forEach(function (m) { h += '<h3>' + esc(monthLabel(m, L)) + '</h3><ul>' + by[m].map(function (d) { return '<li><a href="#ca=' + d + '" data-d="' + d + '"' + (d === st.date ? ' class="cur" aria-current="date"' : '') + '>' + esc(dateLabel(d, L)) + '</a></li>'; }).join('') + '</ul>'; });
      return h + '</div>';
    }
    function render() {
      var ds = dates(), i = ds.indexOf(st.date), h = lsw();
      h += '<div class="jca-top"><div class="jca-date">' + esc(dateLabel(st.date, L)) + ' · ' + ((st.day.items || []).length) + ' ' + esc(t.items) + '</div>';
      h += '<button type="button" class="jca-nav" data-go="' + (ds[i + 1] || '') + '"' + (ds[i + 1] ? '' : ' disabled') + '>' + esc(t.prev) + '</button>';
      h += '<button type="button" class="jca-nav" data-go="' + (ds[i - 1] || '') + '"' + (i > 0 ? '' : ' disabled') + '>' + esc(t.next) + '</button>';
      h += '<select class="jca-sel" aria-label="' + esc(t.pick) + '">' + ds.map(function (d) { return '<option value="' + d + '"' + (d === st.date ? ' selected' : '') + '>' + esc(dateLabel(d, L)) + '</option>'; }).join('') + '</select></div>';
      h += '<div class="jca-tabs" role="tablist"><button type="button" role="tab" class="jca-tab" data-tab="news" aria-selected="' + (st.tab === 'news') + '">' + esc(t.news) + '</button>' +
        '<button type="button" role="tab" class="jca-tab" data-tab="quiz" aria-selected="' + (st.tab === 'quiz') + '">' + esc(t.quiz) + '</button></div>';
      h += '<div class="jca-body">' + (st.tab === 'quiz' ? quiz() : cards()) + '</div>';
      if (!page && st.idx.page && safeUrl(st.idx.page)) h += '<a class="jca-btn" href="' + esc(safeUrl(st.idx.page)) + '#ca=' + st.date + '">' + esc(t.full) + '</a>';
      if (page) h += arch();
      h += '<p class="jca-note">' + esc(t.note) + '</p>';
      box.innerHTML = h; box.classList.add('jca-on'); box.removeAttribute('data-jca-fail'); chrome();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button,a[data-d]') : null; if (!b || !box.contains(b)) return;
      if (b.hasAttribute('data-lang')) { e.preventDefault(); switchTo(b.getAttribute('data-lang')); try { b.parentNode && box.querySelector('[data-lang="' + L + '"]').focus({ preventScroll: true }); } catch (x) {} return; }
      if (b.hasAttribute('data-go')) { var g = b.getAttribute('data-go'); if (g) loadDay(g); return; }
      if (b.hasAttribute('data-tab')) { st.tab = b.getAttribute('data-tab'); render(); return; }
      if (b.hasAttribute('data-cat')) { st.cat = b.getAttribute('data-cat'); render(); return; }
      if (b.hasAttribute('data-again')) { st.ans = {}; render(); return; }
      if (b.hasAttribute('data-q')) { st.ans[+b.getAttribute('data-q')] = +b.getAttribute('data-o'); var y = box.closest('.jdr-qp-body') || null, sy = y ? y.scrollTop : window.pageYOffset; render(); if (y) y.scrollTop = sy; else window.scrollTo(0, sy); return; }
      if (b.hasAttribute('data-d')) { e.preventDefault(); loadDay(b.getAttribute('data-d')); try { box.scrollIntoView({ block: 'start' }); } catch (x) {} }
    });
    box.addEventListener('change', function (e) { if (e.target.classList && e.target.classList.contains('jca-sel')) loadDay(e.target.value); });
    if (page) box.innerHTML = '<p class="jca-ld">' + esc(t.load) + '</p>';
    getJSON(BASE + 'index.json?v=' + todayIST(), function (ix) {
      if (!ix || !ix.dates || !ix.dates.length) { fail(); return; }
      st.idx = ix; var ds = dates(), want = '', m = /#ca=(\d{4}-\d{2}-\d{2})/.exec(location.hash || '');
      if (m && ds.indexOf(m[1]) >= 0) want = m[1]; else if (ds.indexOf(todayIST()) >= 0) want = todayIST(); else want = ds[0];
      loadDay(want, true);
    });
  }
  function init() {
    addCSS();
    var b = document.getElementById('jdr-ca'); if (b && !b.getAttribute('data-jca')) { b.setAttribute('data-jca', '1'); App(b, false); }
    var p = document.getElementById('jdr-ca-root'); if (p && !p.getAttribute('data-jca')) { p.setAttribute('data-jca', '1'); App(p, true); }
  }
  // Static page in English mode: wrap the root in the theme's own-English block (.jdr-en-version) at once, before the
  // theme's language code runs, so the page stays on blogspot.com (no translate.goog fallback) — same trick as rank.js.
  function enWrap() {
    var p = document.getElementById('jdr-ca-root'); if (!p || !siteEN() || (p.parentNode && p.parentNode.classList && p.parentNode.classList.contains('jdr-en-version'))) return;
    var ep = document.createElement('div'); ep.className = 'jdr-en-version notranslate'; ep.setAttribute('translate', 'no');
    ep.setAttribute('data-en-title', 'Current Affairs'); p.parentNode.insertBefore(ep, p); ep.appendChild(p);
  }
  if (typeof window !== 'undefined') {
    window.__jdrCA = { init: init, CATS: CATS, dateLabel: dateLabel };
    try { enWrap(); } catch (e) {}
    init(); // the loader script sits right after its div, and the panel box is in the template above <main>
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  }
})();
