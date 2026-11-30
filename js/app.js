/* =========================================================
   APP — hash router, theme toggle, nav, code-block buttons,
   and the "Checkmate!" celebration.
   Routes:  #/  #/languages  #/lang/:id  #/lesson/:id/:rank/:n
            #/exam/:id/:rank  #/playground[/:runner]  #/puzzle[/:n]
            #/profile  #/which  #/about   (anything else → Illegal move!)
   ========================================================= */
(function () {
  'use strict';
  var $ = CC.$, $$ = CC.$$;
  var view = document.getElementById('view');

  var ROUTES = {
    '': 'home', languages: 'languages', lang: 'lang', lesson: 'lesson', exam: 'exam',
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
      var on = a.dataset.nav === parts[0] || (a.dataset.nav === 'languages' && (parts[0] === 'lang' || parts[0] === 'lesson' || parts[0] === 'exam'));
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
      case 'languages': return 'All languages · ' + base;
      case 'lang': return (l ? l.name : 'Language') + ' · ' + base;
      case 'lesson': return (l ? l.name + ' lesson' : 'Lesson') + ' · ' + base;
      case 'exam': return (l ? l.name + ' ' : '') + 'Checkmate Exam · ' + base;
      case 'playground': return 'Playground · ' + base;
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

  window.addEventListener('hashchange', function () { CC.router(); });
  CC.router();
})();
