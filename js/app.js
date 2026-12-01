/* =========================================================
   APP — hash router, theme toggle, nav, code-block buttons,
   and the "Checkmate!" celebration.
   Routes:  #/  #/learn  #/languages  #/lang/:id  #/lesson/:id/:rank/:n
            #/exam/:id/:rank  #/playground[/:runner]  #/puzzle[/:n]
            #/profile  #/which  #/about   (anything else → Illegal move!)
   ========================================================= */
(function () {
  'use strict';
  var $ = CC.$, $$ = CC.$$;
  var view = document.getElementById('view');

  // Which languages have a full track comes from data/tracks/manifest.js.
  CC.CATALOG.forEach(function (l) { l.track = CC.hasTrack(l.id); });

  var ROUTES = {
    '': 'home', learn: 'learn', languages: 'languages', lang: 'lang', lesson: 'lesson', exam: 'exam',
    playground: 'playground', puzzle: 'puzzle', profile: 'profile', which: 'which', about: 'about'
  };

  CC.currentRoute = function () { return (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].replace(/\/$/, ''); };

  var lastPath = null;
  CC.router = function (force) {
    var path = CC.currentRoute();
    if (!force && path === lastPath) return;
    lastPath = path;
    var parts = path.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var name = ROUTES.hasOwnProperty(parts[0]) ? ROUTES[parts[0]] : 'notfound';
    var params = parts.slice(1);
    if (CC._hero) { CC._hero.destroy(); CC._hero = null; }

    // nav state
    $$('.site-nav a[data-nav]').forEach(function (a) {
      var on = a.dataset.nav === parts[0] || (a.dataset.nav === 'languages' && parts[0] === 'lang') ||
        (a.dataset.nav === 'learn' && (parts[0] === 'lesson' || parts[0] === 'exam' || parts[0] === 'which'));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    closeNav();

    // "piece glide" page transition
    view.classList.remove('glide-in');
    void view.offsetWidth;
    if (!CC.reducedMotion()) view.classList.add('glide-in');

    try { CC.views[name](params, view); }
    catch (e) { console.error(e); CC.views.notfound(params, view); }
    document.title = titleFor(name, params);
    if (!force) window.scrollTo(0, 0);
  };

  function titleFor(name, p) {
    var base = 'Checkmate Code';
    var l = p[0] && CC.findLang(p[0]);
    switch (name) {
      case 'home': return base + ' — Every grandmaster was once a pawn';
      case 'learn': return 'Learn · ' + base;
      case 'languages': return 'All languages · ' + base;
      case 'lang': return (l ? l.name : 'Language') + ' · ' + base;
      case 'lesson': return (l ? l.name + ' lesson' : 'Lesson') + ' · ' + base;
      case 'exam': return (l ? l.name + ' ' : '') + 'Checkmate Exam · ' + base;
      case 'playground': return 'Practice playground · ' + base;
      case 'puzzle': return 'Daily Puzzle · ' + base;
      case 'profile': return 'My profile · ' + base;
      case 'which': return 'Which language should I learn? · ' + base;
      case 'about': return 'About · ' + base;
      default: return 'Illegal move! · ' + base;
    }
  }

  // Move keyboard/screen-reader focus to the new page heading.
  CC.focusHeading = function () {
    var h = view.querySelector('h1');
    if (!h) return;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    if (CC._firstRender) { CC._firstRender = false; return; } // don't steal focus on first load
    try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
  };
  CC._firstRender = true;

  /* ---------- theme ---------- */
  var tt = document.getElementById('theme-toggle');
  function syncThemeLabel() {
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    tt.setAttribute('aria-label', light ? 'Switch to dark chess-club theme' : 'Switch to light ivory theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#f5eddc' : '#14110f');
  }
  tt.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    CC.setPref('cc-theme', next);
    syncThemeLabel();
  });
  if (!CC.getPref('cc-theme', null) && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
  syncThemeLabel();

  /* ---------- mobile nav ---------- */
  var navBtn = $('.nav-toggle'), nav = $('#site-nav');
  function closeNav() { nav.classList.remove('open'); navBtn.setAttribute('aria-expanded', 'false'); navBtn.setAttribute('aria-label', 'Open menu'); }
  navBtn.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); navBtn.focus(); } });

  /* ---------- ELO in the header ---------- */
  function syncElo() { var e = document.getElementById('nav-elo'); if (e) e.textContent = CC.load().rating; }
  CC.on('progress', syncElo);
  syncElo();

  /* ---------- code block buttons (delegated) ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.code-block [data-act]');
    if (!btn) return;
    var block = btn.closest('.code-block');
    var code = block.querySelector('textarea').value;
    var act = btn.dataset.act;
    if (act === 'copy') {
      CC.copyText(code).then(function () { btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = 'Copy'; }, 1400); });
    } else if (act === 'open') {
      CC.stash('playground', { runner: block.dataset.runner, code: code });
      location.hash = '#/playground/' + block.dataset.runner;
    } else if (act === 'run') {
      var out = block.querySelector('.run-output');
      if (!out) {
        out = document.createElement('div');
        out.className = 'run-output';
        out.setAttribute('role', 'log');
        out.setAttribute('aria-live', 'polite');
        out.setAttribute('aria-label', 'Output');
        block.appendChild(out);
      }
      btn.disabled = true;
      CC.run(block.dataset.runner, code, out).then(function () { btn.disabled = false; });
    }
  });

  /* ---------- Checkmate celebration ---------- */
  CC.celebrate = function (rankIndex, langName) {
    var R = CC.RANKS[rankIndex];
    var wrap = document.createElement('div');
    wrap.className = 'celebrate';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'cm-title');
    wrap.innerHTML = '<div class="celebrate-card"><span class="king" aria-hidden="true">♚</span>' +
      '<h2 id="cm-title">Checkmate!</h2>' +
      '<span class="award" aria-hidden="true">' + R.solid + '</span>' +
      '<p>You won the <strong>' + R.name + '</strong> in ' + CC.esc(langName) + (rankIndex === 5 ? ' — you are now a King. Long may you reign!' : '. Your pawn advances one rank.') + '</p>' +
      '<button class="btn btn-gold" type="button">Continue</button></div>';
    if (!CC.reducedMotion()) {
      var glyphs = ['♛', '♜', '♝', '♞', '♟', '♚'];
      for (var i = 0; i < 36; i++) {
        var c = document.createElement('span');
        c.className = 'confetti';
        c.setAttribute('aria-hidden', 'true');
        c.textContent = glyphs[i % glyphs.length];
        c.style.left = Math.random() * 100 + 'vw';
        c.style.animationDuration = (2.4 + Math.random() * 2.6) + 's';
        c.style.animationDelay = (Math.random() * 1.2) + 's';
        c.style.fontSize = (1 + Math.random() * 1.4) + 'rem';
        wrap.appendChild(c);
      }
    }
    var prevFocus = document.activeElement;
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); }
    function onKey(e) { if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') close(); else { e.preventDefault(); wrap.querySelector('button').focus(); } } }
    wrap.querySelector('button').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(wrap);
    wrap.querySelector('button').focus();
  };

  /* ---------- search (languages + lesson titles) ---------- */
  var overlay = $('#search'), input = $('#search-input'), results = $('#search-results'), status = $('#search-status');
  var openBtn = $('#search-open'), lastFocus = null, sel = -1;
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function hilite(text, words) {
    var out = CC.esc(text);
    words.forEach(function (w) {
      if (!w) return;
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function item(href, ico, title, sub, words) {
    return '<a role="option" aria-selected="false" href="' + href + '"><span class="sr-ico" aria-hidden="true">' + ico + '</span><span>' + hilite(title, words) + (sub ? '<small>' + CC.esc(sub) + '</small>' : '') + '</span></a>';
  }
  function renderSearch() {
    var q = norm(input.value.trim());
    var words = q.split(/\s+/).filter(Boolean);
    var html = '';
    if (!words.length) {
      var res = CC.resume();
      html += '<div class="sr-group">Quick moves</div>' +
        (res ? item(res.href, '♞', 'Continue where you left off', res.label, []) : '') +
        item('#/which', '?', 'Which language should I learn?', 'A 6-question quiz picks one for you', []) +
        item('#/languages', '♜', 'All ' + CC.CATALOG.length + ' languages', 'Browse and filter the board', []) +
        item('#/puzzle', '♟', 'Today\'s puzzle', 'Fix the bug in one move', []);
      results.innerHTML = html; options().forEach(function (a, i) { a.id = 'sr-opt-' + i; }); status.textContent = 'Type to search ' + CC.CATALOG.length + ' languages and every lesson title.';
      sel = -1; input.setAttribute('aria-expanded', 'true');
      return;
    }
    var langs = CC.CATALOG.map(function (l) {
      var n = norm(l.name), id = l.id;
      var score = (n === q || id === q) ? 0 : (n.indexOf(q) === 0 || id.indexOf(q) === 0) ? 1 : words.every(function (w) { return n.indexOf(w) >= 0; }) ? 2 :
        words.every(function (w) { return norm(l.name + ' ' + l.family + ' ' + l.uses.join(' ') + ' ' + l.paradigm).indexOf(w) >= 0; }) ? 3 : 9;
      return { l: l, score: score };
    }).filter(function (x) { return x.score < 9; }).sort(function (a, b) { return a.score - b.score || (b.l.track - a.l.track) || a.l.name.localeCompare(b.l.name); }).slice(0, 6);
    if (langs.length) html += '<div class="sr-group">Languages</div>' + langs.map(function (x) {
      return item('#/lang/' + x.l.id, x.l.track ? '♜' : '♙', x.l.name, (x.l.track ? 'Full course · ' + CC.lessonCount(x.l.id) + ' lessons' : 'Profile + starter lesson') + ' · ' + x.l.year, words);
    }).join('');
    var lessons = [];
    var idx = CC.SEARCH_INDEX;
    if (idx) {
      // If the query names a language ("python loops"), only search that language's lessons.
      var langWord = null;
      Object.keys(idx).forEach(function (id) { var l = CC.findLang(id); if (l && words.length > 1 && words.indexOf(norm(l.name)) >= 0) langWord = id; });
      var rest = langWord ? words.filter(function (w) { return w !== norm(CC.findLang(langWord).name); }) : words;
      Object.keys(idx).forEach(function (id) {
        if (langWord && id !== langWord) return;
        var l = CC.findLang(id); if (!l) return;
        idx[id].forEach(function (titles, r) {
          titles.forEach(function (t, i) {
            var nt = norm(t);
            if (rest.every(function (w) { return nt.indexOf(w) >= 0; })) lessons.push({ id: id, r: r, i: i, t: t, l: l, starts: nt.indexOf(rest[0]) === 0 });
          });
        });
      });
      lessons.sort(function (a, b) { return (b.starts - a.starts) || (CC.findLang(a.id).difficulty - CC.findLang(b.id).difficulty) || a.r - b.r || a.i - b.i; });
      var total = lessons.length;
      lessons = lessons.slice(0, 30);
      if (lessons.length) html += '<div class="sr-group">Lessons' + (total > 30 ? ' (top 30 of ' + total + ')' : '') + '</div>' + lessons.map(function (x) {
        return item('#/lesson/' + x.id + '/' + x.r + '/' + x.i, CC.RANKS[x.r].glyph, x.t, x.l.name + ' › ' + CC.RANKS[x.r].name + ' › Lesson ' + (x.i + 1), rest);
      }).join('');
      status.textContent = (langs.length + lessons.length) ? langs.length + ' languages and ' + total + ' lessons found. Use ↑ ↓ and Enter.' : '';
    } else {
      status.textContent = 'Loading lesson titles…';
    }
    if (!langs.length && !lessons.length && idx) html = '<p class="muted" style="padding:1rem">No match. Try a language name, or a topic like “loops”, “functions” or “testing”.</p>';
    results.innerHTML = html;
    options().forEach(function (a, i) { a.id = 'sr-opt-' + i; });
    input.removeAttribute('aria-activedescendant');
    sel = -1;
  }
  function options() { return $$('a[role="option"]', results); }
  function select(n) {
    var o = options(); if (!o.length) return;
    sel = (n + o.length) % o.length;
    o.forEach(function (a, i) { a.setAttribute('aria-selected', String(i === sel)); });
    input.setAttribute('aria-activedescendant', o[sel].id);
    o[sel].scrollIntoView({ block: 'nearest' });
  }
  CC.openSearch = function () {
    if (!overlay.hidden) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    input.value = '';
    renderSearch();
    input.focus();
    CC.loadSearchIndex().then(renderSearch, function () { status.textContent = 'Lesson search is unavailable offline — languages still work.'; });
  };
  function closeSearch() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
    input.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  openBtn.addEventListener('click', CC.openSearch);
  $('#search-close').addEventListener('click', closeSearch);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
  results.addEventListener('click', function (e) { if (e.target.closest('a')) { overlay.hidden = true; document.body.style.overflow = ''; } });
  input.addEventListener('input', renderSearch);
  overlay.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); select(sel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(sel - 1); }
    else if (e.key === 'Enter' && e.target === input) {
      var o = options(); var a = o[sel >= 0 ? sel : 0];
      if (a) { e.preventDefault(); closeSearch(); location.hash = a.getAttribute('href'); }
    } else if (e.key === 'Tab') {
      // keep focus inside the dialog
      var f = [input].concat(options(), [$('#search-close')]);
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) { e.preventDefault(); CC.openSearch(); }
  });

  window.addEventListener('hashchange', function () { CC.router(); });
  CC.router();
})();
