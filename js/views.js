/* =========================================================
   VIEWS — every page of the single-page app.
   Each view is a function (params, el) that fills `el`.
   ========================================================= */
(function () {
  'use strict';
  var esc = CC.esc, $ = CC.$, $$ = CC.$$, RANKS = CC.RANKS;
  var V = (CC.views = {});

  function loading(el, msg) {
    el.innerHTML = '<div class="wrap"><div class="loading" role="status"><span class="knight" aria-hidden="true">♞</span> ' + esc(msg || 'Setting up the board…') + '</div></div>';
  }
  function famName(id) { var f = CC.FAMILIES.filter(function (x) { return x.id === id; })[0]; return f ? f.name : id; }
  function diffDots(n) { return '<span class="diff" aria-label="Difficulty ' + n + ' out of 5">' + '●●●●●'.slice(0, n) + '<span class="muted">' + '○○○○○'.slice(0, 5 - n) + '</span></span>'; }
  function fullTracks() { return CC.CATALOG.filter(function (l) { return l.track; }); }

  /* =================== HOME =================== */
  V.home = function (p, el) {
    var s = CC.load();
    var resume = CC.resume();
    el.innerHTML =
      '<section class="hero checker-bg"><div class="wrap hero-grid">' +
        '<div>' +
          '<span class="eyebrow"><span aria-hidden="true">♟</span> A free chess academy for code</span>' +
          '<h1>Checkmate <span class="gold">Code</span></h1>' +
          '<p class="tagline">Every grandmaster was once a pawn.</p>' +
          '<p class="lede">Learn ' + CC.CATALOG.length + ' programming languages one move at a time. Climb from <strong>Pawn</strong> to <strong>King</strong> with lessons, quizzes, live coding and Checkmate Exams — no account, no cost, no ads.</p>' +
          (resume ? '<div class="mt-2">' + CC.continueCard(resume) + '</div>' : '') +
          '<div class="btn-row mt-2">' +
            (resume ? '' : '<a class="btn btn-gold btn-lg" href="#/learn">♙ Start learning</a>') +
            '<a class="btn" href="#/languages">Browse all languages</a>' +
            '<a class="btn btn-ghost" href="#/puzzle">Today\'s puzzle →</a>' +
          '</div>' +
          '<div class="hero-stats">' +
            '<div><strong>' + CC.CATALOG.length + '</strong><span>languages</span></div>' +
            '<div><strong>' + fullTracks().length + '</strong><span>full tracks</span></div>' +
            '<div><strong>6</strong><span>ranks</span></div>' +
            '<div><strong>' + s.rating + '</strong><span>your ELO</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="hero-board-wrap" id="hero-board"></div>' +
      '</div></section>' +

      '<div class="checker-divider" aria-hidden="true"></div>' +

      '<section class="section"><div class="wrap">' +
        '<div class="section-head"><div><span class="eyebrow">The road to King</span><h2>Six ranks. One promotion.</h2></div>' +
        '<p class="muted" style="max-width:46ch">Each rank ends with a <strong>Checkmate Exam</strong>. Score 80% or more to win the piece as a badge and unlock the next rank.</p></div>' +
        '<ol class="rank-ladder" role="list">' + RANKS.map(function (r, i) {
          return '<li class="rank-step"><span class="rank-num">Rank ' + (i + 1) + '</span><span class="glyph" aria-hidden="true">' + r.glyph + '</span><strong>' + r.name + '</strong><small>' + r.level + '<br>' + r.blurb + '</small></li>';
        }).join('') + '</ol>' +
      '</div></section>' +

      '<section class="section checker-bg"><div class="wrap">' +
        '<div class="section-head"><div><span class="eyebrow">Full tracks</span><h2>Choose your opening</h2></div><a class="btn btn-sm" href="#/languages">All ' + CC.CATALOG.length + ' languages →</a></div>' +
        '<div class="lang-board" id="home-board"></div>' +
      '</div></section>' +

      '<section class="section"><div class="wrap grid grid-3">' +
        feature('▶', 'Live coding', 'Run Python, JavaScript, SQL and HTML right in your browser. Python and SQL load only when you press Run.') +
        feature('!!', 'Chess-notation feedback', 'Brilliant answers earn a "!!". Blunders get a "??" and a friendly explanation.') +
        feature('♔', 'ELO rating', 'Start at 800. Every answer nudges your rating up or down, just like real chess.') +
        feature('♞', 'Daily puzzle', 'White to move: find and fix the bug in one move. Keep your streak alive.') +
        feature('♜', 'Find the bug & fill the blank', 'Four question types train reading, predicting and fixing code.') +
        feature('🔒', 'Private by design', 'No accounts. Progress stays in your browser — export it as a file any time.') +
      '</div></section>';

    CC._hero = CC.mountHero($('#hero-board', el));
    renderTiles($('#home-board', el), fullTracks());
  };
  function feature(g, t, d) {
    return '<div class="card feature"><span class="glyph" aria-hidden="true">' + g + '</span><h3>' + t + '</h3><p class="muted mb-0">' + d + '</p></div>';
  }
  /* =================== LANGUAGE TILES =================== */
  function tileHTML(l) {
    var fam = CC.FAMILIES.filter(function (f) { return f.id === l.family; })[0];
    return '<div class="tile" role="listitem"><a href="#/lang/' + l.id + '" aria-label="' + esc(l.name + ', ' + famName(l.family) + ', created ' + l.year + (l.track ? ', full track available' : '')) + '">' +
      '<div class="tile-inner">' +
        '<div class="tile-face front">' +
          '<div class="t-glyph"><span aria-hidden="true">' + (fam ? fam.glyph : '♙') + '</span>' + (l.track ? '<span class="t-track">TRACK</span>' : '') + '</div>' +
          '<div><div class="t-name">' + esc(l.name) + '</div><div class="t-meta">' + esc(famName(l.family)) + ' · ' + l.year + '</div></div>' +
        '</div>' +
        '<div class="tile-face back" aria-hidden="true">' +
          '<strong>' + esc(l.name) + '</strong>' +
          '<span>' + esc(l.paradigm.split('(')[0]) + '</span>' +
          '<span>Difficulty ' + '♟♟♟♟♟'.slice(0, l.difficulty) + '</span>' +
          '<span>Used for: ' + esc(l.uses.slice(0, 3).join(', ')) + '</span>' +
        '</div>' +
      '</div></a></div>';
  }
  function renderTiles(host, list) {
    host.setAttribute('role', 'list');
    host.innerHTML = list.length ? list.map(tileHTML).join('') : '';
    paintChecker(host);
  }
  // Colour tiles like a real chessboard, based on how many columns fit.
  function paintChecker(host) {
    var tiles = $$('.tile', host);
    if (!tiles.length) return;
    var cols = getComputedStyle(host).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    tiles.forEach(function (t, i) {
      var r = Math.floor(i / cols), c = i % cols;
      t.classList.toggle('l', (r + c) % 2 === 0);
      t.classList.toggle('d', (r + c) % 2 === 1);
    });
  }
  window.addEventListener('resize', function () { $$('.lang-board').forEach(paintChecker); });

  /* =================== LEARN (start / continue) =================== */
  var POPULAR = ['python', 'javascript', 'htmlcss', 'sql', 'java', 'csharp', 'cpp', 'typescript', 'go', 'rust', 'kotlin', 'swift', 'c', 'php', 'ruby', 'dart', 'r', 'lua', 'bash', 'scratch'];
  V.learn = function (p, el) {
    var resume = CC.resume();
    var started = CC.CATALOG.filter(function (l) { return l.track && (anyLessonDone(l.id) || CC.ranksPassed(l.id) > 0); })
      .map(function (l) { return { l: l, pr: CC.langProgress(l.id) }; });
    var popular = POPULAR.map(CC.findLang).filter(function (l) { return l && l.track; });
    if (popular.length < 8) popular = popular.concat(CC.CATALOG.filter(function (l) { return l.track && popular.indexOf(l) < 0; })).slice(0, 12);
    function courseCard(l) {
      var pr = CC.langProgress(l.id);
      return '<li><a class="course-card" href="#/lang/' + l.id + '">' +
        '<span class="course-name">' + esc(l.name) + '</span>' +
        '<span class="muted course-meta">' + CC.lessonCount(l.id) + ' lessons · ' + diffDots(l.difficulty) + '</span>' +
        (pr.done ? bar(pr.done, pr.total, l.name + ' progress') : '<span class="course-uses muted">' + esc(l.uses.slice(0, 3).join(' · ')) + '</span>') +
        '</a></li>';
    }
    el.innerHTML = '<div class="wrap">' +
      '<span class="eyebrow"><span aria-hidden="true">♙</span> Learn</span>' +
      '<h1 tabindex="-1">' + (resume ? 'Welcome back!' : 'Your first move') + '</h1>' +
      (resume
        ? CC.continueCard(resume)
        : '<p class="lede">New here? Pick a first language. <strong>Python</strong> is the friendliest start. Want to build websites? Start with <strong>HTML & CSS</strong>, then <strong>JavaScript</strong>.</p>' +
          '<div class="start-grid">' +
            startChoice('python', '♙', 'Python', 'Best first language. Short, readable, runs right here.') +
            startChoice('htmlcss', '♘', 'HTML & CSS', 'Make your own web page in minutes.') +
            startChoice('javascript', '♗', 'JavaScript', 'Make web pages move and react.') +
          '</div>' +
          '<p class="mt-2"><a class="btn" href="#/which">Not sure? Take the 1-minute “Which language?” quiz →</a></p>') +
      (started.length ? '<section class="mt-3"><h2>Your courses</h2><ol class="my-courses" role="list">' + started.map(function (x) {
          var st = CC.nextStep(x.l.id);
          return '<li class="card my-course"><div class="flex-between"><a href="#/lang/' + x.l.id + '"><strong>' + esc(x.l.name) + '</strong></a><span class="muted">' + x.pr.done + ' / ' + x.pr.total + ' lessons · ' + x.pr.ranks + ' / 6 ranks</span></div>' +
            bar(x.pr.done, x.pr.total, x.l.name + ' progress') +
            '<a class="btn btn-sm mt-1" href="' + st.href + '">' + (st.done ? 'Review' : st.exam ? RANKS[st.r].glyph + ' Take the ' + RANKS[st.r].name + ' exam' : 'Next: ' + RANKS[st.r].name + ' · Lesson ' + (st.i + 1)) + ' →</a></li>';
        }).join('') + '</ol></section>' : '') +
      '<section class="mt-3"><div class="section-head"><div><h2>Popular courses</h2></div><a class="btn btn-sm" href="#/languages">All ' + CC.CATALOG.length + ' languages →</a></div>' +
        '<ol class="course-grid" role="list">' + popular.map(courseCard).join('') + '</ol></section>' +
    '</div>';
    CC.focusHeading();
  };
  function startChoice(id, g, name, blurb) {
    var l = CC.findLang(id); if (!l) return '';
    return '<a class="start-choice card" href="#/lesson/' + id + '/0/0"><span class="sc-glyph" aria-hidden="true">' + g + '</span><strong>' + esc(name) + '</strong><span class="muted">' + esc(blurb) + '</span><span class="sc-go">Start lesson 1 →</span></a>';
  }

  /* =================== ALL LANGUAGES =================== */
  var filt = { q: '', fam: 'all', diff: 'all', use: 'all', track: 'all' };
  V.languages = function (p, el) {
    el.innerHTML = '<div class="wrap">' +
      '<span class="eyebrow">The board</span><h1>All languages</h1>' +
      '<p class="lede">' + CC.CATALOG.length + ' languages, each on its own square. Hover or focus a square to flip it. Squares marked <span class="pill pill-gold">TRACK</span> have a full Pawn-to-King course.</p>' +
      '<div class="family-chips" role="group" aria-label="Filter by family">' +
        '<button class="chip" data-fam="all" aria-pressed="true">All families</button>' +
        CC.FAMILIES.map(function (f) { return '<button class="chip" data-fam="' + f.id + '" aria-pressed="false">' + esc(f.name) + '</button>'; }).join('') +
      '</div>' +
      '<div class="filters">' +
        '<div class="field search"><label for="f-q">Search</label><input type="search" id="f-q" placeholder="Try “rust”, “1995” or “games”" value="' + esc(filt.q) + '"></div>' +
        '<div class="field"><label for="f-diff">Difficulty</label><select id="f-diff"><option value="all">Any</option><option value="easy">Gentle (1–2)</option><option value="mid">Medium (3)</option><option value="hard">Hard (4–5)</option></select></div>' +
        '<div class="field"><label for="f-use">Use case</label><select id="f-use"><option value="all">Any</option>' + CC.USES.map(function (u) { return '<option value="' + u + '">' + u[0].toUpperCase() + u.slice(1) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="f-track">Course</label><select id="f-track"><option value="all">All languages</option><option value="full">Full tracks only</option></select></div>' +
      '</div>' +
      '<p class="muted" id="f-count" aria-live="polite"></p>' +
      '<div class="lang-board" id="lang-board"></div>' +
      '<div class="empty" id="f-empty" hidden><span style="font-size:3rem" aria-hidden="true">♚</span><p>Stalemate! No language matches those filters.</p></div>' +
    '</div>';
    $('#f-diff', el).value = filt.diff; $('#f-use', el).value = filt.use; $('#f-track', el).value = filt.track;
    $$('.chip', el).forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.fam === filt.fam)); });

    function apply() {
      var q = filt.q.toLowerCase().trim();
      var list = CC.CATALOG.filter(function (l) {
        if (filt.fam !== 'all' && l.family !== filt.fam) return false;
        if (filt.diff === 'easy' && l.difficulty > 2) return false;
        if (filt.diff === 'mid' && l.difficulty !== 3) return false;
        if (filt.diff === 'hard' && l.difficulty < 4) return false;
        if (filt.use !== 'all' && l.uses.indexOf(filt.use) < 0) return false;
        if (filt.track === 'full' && !l.track) return false;
        if (q) {
          var hay = (l.name + ' ' + l.year + ' ' + l.creator + ' ' + l.paradigm + ' ' + l.uses.join(' ') + ' ' + famName(l.family) + ' ' + l.summary).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      renderTiles($('#lang-board', el), list);
      $('#lang-board', el).hidden = !list.length;
      $('#f-empty', el).hidden = !!list.length;
      $('#f-count', el).textContent = 'Showing ' + list.length + ' of ' + CC.CATALOG.length + ' languages';
    }
    $('#f-q', el).addEventListener('input', function (e) { filt.q = e.target.value; apply(); });
    $('#f-diff', el).addEventListener('change', function (e) { filt.diff = e.target.value; apply(); });
    $('#f-use', el).addEventListener('change', function (e) { filt.use = e.target.value; apply(); });
    $('#f-track', el).addEventListener('change', function (e) { filt.track = e.target.value; apply(); });
    $$('.chip', el).forEach(function (c) {
      c.addEventListener('click', function () {
        filt.fam = c.dataset.fam;
        $$('.chip', el).forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        apply();
      });
    });
    apply();
  };

  /* =================== SHARED BITS =================== */
  function crumbs(items) {
    return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol role="list">' + items.map(function (it, i) {
      var last = i === items.length - 1;
      return '<li>' + (last || !it[1] ? '<span' + (last ? ' aria-current="page"' : '') + '>' + esc(it[0]) + '</span>' : '<a href="' + it[1] + '">' + esc(it[0]) + '</a>') + '</li>';
    }).join('') + '</ol></nav>';
  }
  function bar(done, total, label) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="progress-bar" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-valuetext="' + done + ' of ' + total + '"><span style="width:' + pct + '%"></span></div>';
  }
  function doneInRank(id, r, n) { var c = 0; for (var i = 0; i < n; i++) if (CC.lessonDone(id, r, i)) c++; return c; }
  function langProgress(id) {
    var counts = CC.TRACKS[id] || [1], done = 0, total = 0;
    counts.forEach(function (n, r) { total += n; done += doneInRank(id, r, n); });
    return { done: done, total: total, ranks: CC.ranksPassed(id) };
  }
  CC.langProgress = langProgress;
  function continueCard(res, compact) {
    if (!res) return '';
    return '<a class="continue-card' + (compact ? ' compact' : '') + '" href="' + res.href + '">' +
      '<span class="cc-glyph" aria-hidden="true">' + CC.RANKS[res.step.r].glyph + '</span>' +
      '<span class="cc-text"><span class="cc-kicker">Continue where you left off</span><strong>' + esc(res.label) + '</strong></span>' +
      '<span class="cc-arrow" aria-hidden="true">→</span></a>';
  }
  CC.continueCard = continueCard;

  /* =================== LANGUAGE PAGE =================== */
  V.lang = function (p, el) {
    var lang = CC.findLang(p[0]);
    if (!lang) return V.notfound(p, el);
    loading(el, 'Setting up the ' + lang.name + ' board…');
    CC.loadMeta(lang.id).then(function (meta) {
      if (CC.currentRoute() !== 'lang/' + lang.id) return;
      var passed = CC.ranksPassed(lang.id);
      var runner = CC.RUNNER_FOR[lang.id];
      var prog = langProgress(lang.id);
      var step = CC.nextStep(lang.id);
      var started = prog.done > 0 || passed > 0;
      var startLabel = meta.starter ? '♙ Take the starter lesson'
        : step.done ? '♔ Track complete — review the roadmap'
        : started ? '♞ Continue: ' + RANKS[step.r].name + (step.exam ? ' Checkmate Exam' : ' · Lesson ' + (step.i + 1))
        : '♙ Start lesson 1';
      var html = '<div class="wrap">' +
        crumbs([['Languages', '#/languages'], [lang.name]]) +
        '<div class="lang-hero">' +
          '<div>' +
            '<span class="eyebrow">' + esc(famName(lang.family)) + (meta.starter ? ' · Profile' : ' · Full course') + '</span>' +
            '<h1>' + esc(lang.name) + '</h1>' +
            '<p class="lede">' + CC.inline(lang.name + ' ' + lang.summary) + '</p>' +
            (meta.starter ? '' :
              '<div class="lang-progress card">' +
                '<div class="flex-between"><strong>Your progress</strong><span class="muted">' + prog.done + ' / ' + prog.total + ' lessons · ' + passed + ' / 6 ranks won</span></div>' +
                bar(prog.done, prog.total, lang.name + ' course progress') +
              '</div>') +
            '<div class="btn-row mt-2">' +
              '<a class="btn btn-gold btn-lg" href="' + step.href + '">' + startLabel + '</a>' +
              '<a class="btn" href="' + esc(lang.tryUrl) + '" target="_blank" rel="noopener">Install / try: ' + esc(lang.tryName) + '<span class="sr-only"> (opens in a new tab)</span></a>' +
            '</div>' +
            '<details class="lang-facts mt-2"><summary>Facts about ' + esc(lang.name) + '</summary>' +
              '<p>' + CC.inline(lang.why) + '</p>' +
              '<dl class="facts">' +
                fact('Created', lang.year) + fact('Creator', esc(lang.creator)) + fact('Paradigm', esc(lang.paradigm)) +
                fact('Difficulty', diffDots(lang.difficulty)) + fact('Used for', esc(lang.uses.join(', '))) +
                fact('Runs here?', runner ? '<span style="color:var(--good)">Yes — live in your browser</span>' : 'Quizzes & exercises') +
              '</dl></details>' +
          '</div>' +
          '<div class="card card-wood"><h2 class="mt-0" style="font-size:1.25rem">Hello, World!</h2>' +
            CC.codeBlock(lang.hello, lang.id, { runner: runner, label: lang.name }) +
          '</div>' +
        '</div>' +
        '<hr class="board-rule">';

      if (meta.starter) {
        html += '<div class="card"><span class="eyebrow">♙ Full course coming soon</span><h2>The ' + esc(lang.name) + ' course is being written</h2>' +
          '<p>For now there is a starter lesson with a quiz. The full Pawn-to-King course (six ranks, Checkmate Exams) is on its way.</p>' +
          '<div class="btn-row"><a class="btn btn-gold" href="#/lesson/' + lang.id + '/0/0">Take the starter lesson</a><a class="btn" href="#/languages">Pick another language</a></div></div>';
      } else {
        html += '<div class="section-head"><div><span class="eyebrow">Rank roadmap</span><h2>From Pawn to King in ' + esc(lang.name) + '</h2></div>' +
          '<p class="muted">' + prog.total + ' lessons · 6 Checkmate Exams</p></div>' +
          '<div class="roadmap">' + pawnTrack(passed) + '<ol class="rank-list" role="list">' + meta.ranks.map(function (rk, r) { return rankCard(lang, rk, r, step); }).join('') + '</ol></div>';
      }
      html += '</div>';
      el.innerHTML = html;
      CC.focusHeading();
    }, function () { el.innerHTML = '<div class="wrap"><h1>Could not load this course</h1><p>Please check your connection and reload.</p></div>'; });
  };
  function fact(k, v) { return '<div class="fact"><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
  function anyLessonDone(id) { var s = CC.load(); return Object.keys(s.lessons).some(function (k) { return k.indexOf(id + '/') === 0; }); }
  function pawnTrack(passed) {
    var sq = '';
    for (var i = 8; i >= 1; i--) {
      var label = i === 8 ? 'promote' : i === 1 ? '' : RANKS[i - 2].name;
      sq += '<div class="pt-sq' + (i === 8 ? ' goal' : '') + '">' + (label ? esc(label) : '') + '</div>';
    }
    var promoted = passed >= 6;
    return '<div class="pawn-track" aria-label="Your pawn has advanced ' + passed + ' of 6 ranks' + (promoted ? ' and promoted to a queen!' : '') + '" role="img">' + sq +
      '<span class="pawn-walker' + (promoted ? ' promoted' : '') + '" aria-hidden="true" style="bottom:' + (12.5 * (1 + passed)) + '%">' + (promoted ? '♕' : '♙') + '</span></div>';
  }
  function rankCard(lang, rk, r, step) {
    var R = RANKS[r];
    var unlocked = CC.rankUnlocked(lang.id, r);
    var ex = CC.load().exams[lang.id + '/' + r];
    var n = rk.lessons.length;
    var done = doneInRank(lang.id, r, n);
    var state = ex && ex.passed ? 'won' : unlocked ? 'open' : 'locked';
    var stateLabel = state === 'won' ? '<span class="rc-badge won">✓ Won · ' + Math.round(ex.best * 100) + '%</span>'
      : state === 'open' ? '<span class="rc-badge open">' + done + ' / ' + n + ' lessons</span>'
      : '<span class="rc-badge locked"><span aria-hidden="true">🔒</span> Locked</span>';
    var isCurrent = !step.done && step.r === r;
    return '<li><details class="rank-card" data-state="' + state + '"' + (isCurrent ? ' open' : '') + '>' +
      '<summary>' +
        '<span class="rc-glyph" aria-hidden="true">' + R.glyph + '</span>' +
        '<span class="rc-main"><span class="rc-kicker">Rank ' + (r + 1) + ' · ' + R.name + '</span><span class="rc-title">' + esc(rk.title || R.level) + '</span>' +
          (state === 'locked' ? '<span class="rc-sub">Win the ' + RANKS[r - 1].name + ' Checkmate Exam to unlock</span>' : bar(done, n, R.name + ' rank progress')) +
        '</span>' +
        '<span class="rc-state">' + stateLabel + '</span>' +
      '</summary>' +
      '<div class="rc-body">' +
        '<ol class="lesson-links" role="list">' + rk.lessons.map(function (t, i) {
          var d = CC.lessonDone(lang.id, r, i);
          var here = isCurrent && !step.exam && step.i === i;
          return unlocked
            ? '<li><a href="#/lesson/' + lang.id + '/' + r + '/' + i + '"' + (here ? ' class="next-up"' : '') + '><span class="check' + (d ? ' done' : '') + '" aria-hidden="true">' + (d ? '✓' : (i + 1)) + '</span><span class="ll-title">' + esc(t) + '</span>' + (d ? '<span class="sr-only"> (completed)</span>' : '') + (here ? '<span class="pill pill-gold">Next</span>' : '') + '</a></li>'
            : '<li><span class="locked"><span class="check" aria-hidden="true">🔒</span><span class="ll-title">' + esc(t) + '</span><span class="sr-only"> (locked)</span></span></li>';
        }).join('') + '</ol>' +
        (unlocked
          ? '<a class="btn ' + (isCurrent && step.exam ? 'btn-gold' : '') + '" href="#/exam/' + lang.id + '/' + r + '">' + R.glyph + ' ' + (ex && ex.passed ? 'Retake' : 'Take') + ' the ' + R.name + ' Checkmate Exam</a>'
          : '<p class="muted mb-0"><span aria-hidden="true">🔒</span> Pass the ' + RANKS[r - 1].name + ' Checkmate Exam (80%+) to unlock this rank.</p>') +
      '</div></details></li>';
  }

  /* =================== LESSON =================== */
  V.lesson = function (p, el) {
    var lang = CC.findLang(p[0]);
    var r = +p[1] || 0, i = +p[2] || 0;
    if (!lang) return V.notfound(p, el);
    loading(el);
    Promise.all([CC.loadMeta(lang.id), CC.loadRank(lang.id, r)]).then(function (res) {
      var meta = res[0], rk = res[1];
      if (CC.currentRoute() !== 'lesson/' + lang.id + '/' + r + '/' + i) return;
      var ls = rk && rk.lessons[i];
      if (!ls) return V.notfound(p, el);
      var R = RANKS[r];
      var trail = [['Languages', '#/languages'], [lang.name, '#/lang/' + lang.id], [R.name, '#/lang/' + lang.id], ['Lesson ' + (i + 1)]];
      if (!CC.rankUnlocked(lang.id, r)) {
        el.innerHTML = '<div class="wrap-narrow center">' + crumbs(trail) + '<span style="font-size:4rem" aria-hidden="true">🔒</span><h1>This square is guarded</h1>' +
          '<p class="lede" style="margin-inline:auto">Win the ' + RANKS[r - 1].name + ' Checkmate Exam in ' + esc(lang.name) + ' to unlock the ' + R.name + ' rank.</p>' +
          '<div class="btn-row" style="justify-content:center"><a class="btn btn-gold" href="#/exam/' + lang.id + '/' + (r - 1) + '">Take the ' + RANKS[r - 1].name + ' exam</a><a class="btn" href="#/lang/' + lang.id + '">Back to the roadmap</a></div></div>';
        CC.focusHeading();
        return;
      }
      CC.markVisit(lang.id, r, i);
      var runner = CC.RUNNER_FOR[lang.id] || null;
      var hl = lang.id === 'htmlcss' ? 'html' : lang.id;
      var n = rk.lessons.length;
      var prevCount = r > 0 && meta.ranks[r - 1] ? meta.ranks[r - 1].lessons.length : 0;
      var prev = i > 0 ? '#/lesson/' + lang.id + '/' + r + '/' + (i - 1) : (r > 0 && CC.rankUnlocked(lang.id, r - 1) && prevCount ? '#/lesson/' + lang.id + '/' + (r - 1) + '/' + (prevCount - 1) : null);
      var prevLabel = i > 0 ? '← Previous lesson' : '← Last ' + RANKS[r - 1 < 0 ? 0 : r - 1].name + ' lesson';
      var next = i < n - 1 ? '#/lesson/' + lang.id + '/' + r + '/' + (i + 1) : (meta.starter ? '#/lang/' + lang.id : '#/exam/' + lang.id + '/' + r);
      var nextLabel = i < n - 1 ? 'Next lesson →' : (meta.starter ? 'Back to ' + lang.name + ' →' : R.glyph + ' Checkmate Exam →');

      var side = '<aside class="lesson-side card" aria-label="Lessons in this rank"><h2>' + R.glyph + ' ' + R.name + ' rank</h2>' +
        bar(doneInRank(lang.id, r, n), n, R.name + ' rank progress') +
        '<ol class="lesson-links mt-1" role="list">' +
        rk.lessons.map(function (x, j) {
          var d = CC.lessonDone(lang.id, r, j);
          return '<li><a href="#/lesson/' + lang.id + '/' + r + '/' + j + '"' + (j === i ? ' aria-current="page"' : '') + '><span class="check' + (d ? ' done' : '') + '" aria-hidden="true">' + (d ? '✓' : j + 1) + '</span><span class="ll-title">' + esc(x.t) + '</span>' + (d ? '<span class="sr-only"> (completed)</span>' : '') + '</a></li>';
        }).join('') + '</ol>' +
        (meta.starter ? '' : '<a class="btn btn-sm" href="#/exam/' + lang.id + '/' + r + '">' + R.glyph + ' Checkmate Exam</a>') +
        '<p class="mt-2 mb-0"><a href="#/lang/' + lang.id + '">← ' + esc(lang.name) + ' roadmap</a></p></aside>';

      var practice = ls.p ? '<div class="callout practice"><h3><span aria-hidden="true">♞</span> Your move (practice)</h3>' + CC.md(ls.p.task) +
        (ls.p.code ? CC.codeBlock(ls.p.code, hl, { runner: runner }) : '') +
        (runner ? '' : '<p class="muted mb-0"><small>' + esc(lang.name) + ' needs a compiler that is too big to run free in the browser, so practise with the quiz below — or paste the code into the official playground: <a href="' + esc(lang.tryUrl) + '" target="_blank" rel="noopener">' + esc(lang.tryName) + '<span class="sr-only"> (opens in a new tab)</span></a>.</small></p>') +
        '</div>' : '';

      var qn = (ls.q || []).length;
      el.innerHTML = '<div class="wrap"><div class="lesson-layout">' + side +
        '<article class="lesson-article">' +
          crumbs(trail) +
          '<span class="eyebrow"><span aria-hidden="true">' + R.glyph + '</span> ' + R.name + ' · Lesson ' + (i + 1) + ' of ' + n + '</span>' +
          '<h1 tabindex="-1">' + esc(ls.t) + '</h1>' +
          '<div class="btn-row lesson-top-actions"><button class="btn btn-sm" type="button" data-goto-quiz>♞ Jump to the quiz (' + qn + ' questions)</button></div>' +
          '<div class="prose">' + CC.md(ls.b, { lang: hl, runner: runner }) +
            (ls.m && ls.m.length ? '<div class="callout blunders"><h3><span aria-hidden="true">??</span> Common mistakes</h3><ul>' + ls.m.map(function (m) { return '<li>' + CC.inline(m) + '</li>'; }).join('') + '</ul></div>' : '') +
            (ls.s ? '<div class="callout summary"><h3><span aria-hidden="true">♔</span> Summary</h3><p class="mb-0">' + CC.inline(ls.s) + '</p></div>' : '') +
            practice +
          '</div>' +
          '<section class="quiz-section" aria-labelledby="quiz-h"><h2 class="mt-3" id="quiz-h" tabindex="-1">Quiz: test your move</h2>' +
          '<div id="lesson-quiz"></div></section>' +
          '<nav class="lesson-nav" aria-label="Lesson navigation">' +
            (prev ? '<a class="btn" href="' + prev + '">' + prevLabel + '</a>' : '<span class="btn btn-ghost" aria-disabled="true">First lesson</span>') +
            '<button class="btn" type="button" data-goto-quiz>Take the quiz</button>' +
            '<a class="btn btn-gold" href="' + next + '">' + nextLabel + '</a>' +
          '</nav>' +
        '</article></div></div>';
      CC.focusHeading();
      $$('[data-goto-quiz]', el).forEach(function (b) {
        b.addEventListener('click', function () {
          var h = $('#quiz-h', el);
          h.scrollIntoView({ behavior: CC.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
          try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
        });
      });

      var key = lang.id + '/' + r + '/' + i;
      CC.Quiz($('#lesson-quiz', el), ls.q || [], {
        lang: hl, rank: r, mode: 'lesson', uid: 'l',
        onFinish: function (c, total, pct, box) {
          var s = CC.load();
          var prevRec = s.lessons[key];
          s.lessons[key] = { done: true, score: Math.max(c, prevRec ? prevRec.score : 0), total: total, t: Date.now() };
          CC.save(s);
          box.innerHTML = '<div class="card score-board"><div class="big">' + c + ' / ' + total + '</div><p class="mt-1">' +
            (pct === 1 ? 'Flawless! A perfect game.' : pct >= 0.6 ? 'Strong play. Lesson complete!' : 'Lesson complete — review the mistakes above and try the quiz again later.') +
            '</p><div class="btn-row" style="justify-content:center"><a class="btn btn-gold" href="' + next + '">' + nextLabel + '</a><button class="btn" type="button" data-retry>Retry quiz</button></div></div>';
          $('[data-retry]', box).addEventListener('click', function () { CC.router(true); });
          var a = $('.lesson-side a[aria-current="page"] .check', el);
          if (a) { a.textContent = '✓'; a.classList.add('done'); }
        }
      });
    }, function () { el.innerHTML = '<div class="wrap"><h1>Could not load this lesson</h1><p>Please check your connection and reload.</p></div>'; });
  };

  /* =================== EXAM =================== */
  CC.EXAM_SIZE = 20;
  V.exam = function (p, el) {
    var lang = CC.findLang(p[0]);
    var r = +p[1] || 0;
    if (!lang) return V.notfound(p, el);
    if (!CC.hasTrack(lang.id)) return V.notfound(p, el);
    loading(el);
    CC.loadRank(lang.id, r).then(function (rk) {
      if (CC.currentRoute() !== 'exam/' + lang.id + '/' + r) return;
      if (!rk) return V.notfound(p, el);
      var R = RANKS[r];
      if (!CC.rankUnlocked(lang.id, r)) { location.hash = '#/lesson/' + lang.id + '/' + r + '/0'; return; }
      // The exam: every exam question (up to 20), topped up with lesson questions to 20.
      var own = CC.shuffle((rk.exam || []).slice()).slice(0, CC.EXAM_SIZE);
      var pool = [];
      rk.lessons.forEach(function (ls) { (ls.q || []).forEach(function (q) { pool.push(q); }); });
      var qs = CC.shuffle(own.concat(CC.shuffle(pool).slice(0, Math.max(0, CC.EXAM_SIZE - own.length))));
      var need = Math.ceil(qs.length * CC.PASS_MARK);
      el.innerHTML = '<div class="wrap-narrow">' +
        crumbs([['Languages', '#/languages'], [lang.name, '#/lang/' + lang.id], [R.name, '#/lang/' + lang.id], ['Checkmate Exam']]) +
        '<span class="eyebrow"><span aria-hidden="true">' + R.glyph + '</span> ' + esc(lang.name) + ' · ' + R.name + ' rank</span>' +
        '<h1 tabindex="-1">The ' + R.name + ' Checkmate Exam</h1>' +
        '<p class="lede">' + qs.length + ' moves. Get at least <strong>' + need + '</strong> right (80%) to win the ' + R.name + ' ' + R.glyph + ' and unlock ' + (RANKS[r + 1] ? 'the ' + RANKS[r + 1].name + ' rank' : 'the title of ' + esc(lang.name) + ' King') + '.</p>' +
        '<div id="exam-quiz"></div></div>';
      CC.focusHeading();
      CC.Quiz($('#exam-quiz', el), qs, {
        lang: lang.id === 'htmlcss' ? 'html' : lang.id, rank: r, mode: 'exam', uid: 'x',
        onFinish: function (c, n, pct, box) {
          var s = CC.load();
          var k = lang.id + '/' + r;
          var prevRec = s.exams[k] || { best: 0, passed: false };
          var passedNow = pct >= CC.PASS_MARK;
          s.exams[k] = { best: Math.max(prevRec.best, pct), passed: prevRec.passed || passedNow, t: Date.now() };
          CC.save(s);
          if (passedNow) {
            box.innerHTML = '<div class="card score-board"><div class="big">' + Math.round(pct * 100) + '%</div><h2 class="mt-1">Checkmate! You won the ' + R.name + '.</h2>' +
              '<div class="btn-row" style="justify-content:center">' + (RANKS[r + 1] ? '<a class="btn btn-gold" href="#/lesson/' + lang.id + '/' + (r + 1) + '/0">' + RANKS[r + 1].glyph + ' Start the ' + RANKS[r + 1].name + ' rank</a>' : '<a class="btn btn-gold" href="#/profile">♔ See your crown</a>') +
              '<a class="btn" href="#/lang/' + lang.id + '">Roadmap</a></div></div>';
            CC.celebrate(r, lang.name);
          } else {
            box.innerHTML = '<div class="card score-board"><div class="big">' + Math.round(pct * 100) + '%</div><h2 class="mt-1">Not mate yet</h2><p>You needed ' + need + ' of ' + n + '. Review the lessons, then try again — the questions get shuffled.</p>' +
              '<div class="btn-row" style="justify-content:center"><button class="btn btn-gold" type="button" data-retry>Rematch</button><a class="btn" href="#/lang/' + lang.id + '">Back to the roadmap</a></div></div>';
            $('[data-retry]', box).addEventListener('click', function () { CC.router(true); window.scrollTo(0, 0); });
          }
        }
      });
    }, function () { el.innerHTML = '<div class="wrap"><h1>Could not load this exam</h1><p>Please check your connection and reload.</p></div>'; });
  };

  /* =================== PLAYGROUND =================== */
  var SAMPLES = {
    python: '# Python runs here thanks to Pyodide (loaded only when you press Run).\nboard = ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"]\n\nfor i, piece in enumerate(board):\n    print(f"{\'abcdefgh\'[i]}8: {piece}")\n\nratings = {"Ada": 2810, "Boris": 2765}\nbest = max(ratings, key=ratings.get)\nprint("Top player:", best)',
    javascript: '// JavaScript runs in a Web Worker, so an infinite loop cannot freeze the page.\nconst knightMoves = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];\n\nfunction movesFrom(file, rank) {\n  return knightMoves\n    .map(([df, dr]) => [file + df, rank + dr])\n    .filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8)\n    .map(([f, r]) => "abcdefgh"[f] + (r + 1));\n}\n\nconsole.log("Knight on g1 can go to:", movesFrom(6, 0));',
    sql: '-- Tables available: players, games, openings\nSELECT name, country, rating\nFROM players\nWHERE rating >= 2600\nORDER BY rating DESC;',
    html: '<style>\n  body { font-family: Georgia, serif; background: #14110f; color: #f1e8d6; display: grid; place-items: center; min-height: 90vh; }\n  .board { display: grid; grid-template-columns: repeat(4, 60px); border: 8px solid #7a4d28; }\n  .board div { height: 60px; display: grid; place-items: center; font-size: 36px; }\n  .board div:nth-child(odd) { background: #e9d6b0; color: #1a120a; }\n  .board div:nth-child(even) { background: #8a5a33; color: #fffdf5; }\n</style>\n<h1>My mini board</h1>\n<div class="board">\n  <div>♜</div><div>♞</div><div>♝</div><div>♛</div>\n  <div>♟</div><div>♟</div><div>♟</div><div>♟</div>\n</div>'
  };
  V.playground = function (p, el) {
    var runner = CC.RUNNER_NAMES[p[0]] ? p[0] : (CC.getPref('cc-pg-lang', 'python'));
    if (!CC.RUNNER_NAMES[runner]) runner = 'python';
    var stashed = CC.unstash('playground');
    if (stashed && stashed.runner) runner = stashed.runner;
    var code = stashed && stashed.code ? stashed.code : CC.getPref('cc-pg-' + runner, SAMPLES[runner]);
    el.innerHTML = '<div class="wrap">' +
      '<span class="eyebrow">Analysis board</span><h1 tabindex="-1">Practice playground</h1>' +
      '<p class="lede">Write code and press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to run it. Nothing leaves your device.</p>' +
      '<div class="pg-toolbar">' +
        '<div class="field"><label for="pg-lang">Language</label><select id="pg-lang">' + Object.keys(CC.RUNNER_NAMES).map(function (k) { return '<option value="' + k + '"' + (k === runner ? ' selected' : '') + '>' + CC.RUNNER_NAMES[k] + '</option>'; }).join('') + '</select></div>' +
        '<button class="btn btn-gold" id="pg-run" type="button">▶ Run</button>' +
        '<button class="btn" id="pg-reset" type="button">Reset example</button>' +
        '<button class="btn btn-ghost" id="pg-share" type="button">Copy code</button>' +
      '</div>' +
      '<div class="pg-grid">' +
        '<div><label class="sr-only" for="pg-code">Code editor</label><div class="editor-wrap"><div class="editor-gutter" aria-hidden="true" id="pg-gutter">1</div>' +
          '<textarea id="pg-code" class="editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="pg-tabhint"></textarea></div>' +
          '<p class="pg-note" id="pg-tabhint">Tip: <kbd>Tab</kbd> indents. Press <kbd>Esc</kbd> then <kbd>Tab</kbd> to leave the editor.</p>' +
          '<div id="pg-stdin-wrap"><label for="pg-stdin" class="muted" style="font-size:.85rem;font-weight:700">Input for input() — one line per call</label><textarea id="pg-stdin" rows="2" style="font-family:var(--font-mono)"></textarea></div>' +
        '</div>' +
        '<div class="pg-output"><div class="code-head"><span>Output</span><button class="btn btn-sm" id="pg-clear" type="button">Clear</button></div><div class="run-output" id="pg-out" role="log" aria-live="polite" aria-label="Program output"><span class="sys">Press Run to see the result.</span></div></div>' +
      '</div>' +
      '<div class="card mt-3"><h2 style="font-size:1.25rem">Why only these four?</h2><p class="mb-0">JavaScript runs natively in every browser. Python runs through <a href="https://pyodide.org" target="_blank" rel="noopener">Pyodide<span class="sr-only"> (opens in a new tab)</span></a> and SQL through <a href="https://sql.js.org" target="_blank" rel="noopener">sql.js<span class="sr-only"> (opens in a new tab)</span></a> — both WebAssembly ports that load free from a CDN only when you need them. Languages like Java, C++, Rust or Go need large compilers or a server to run, which would cost money or slow the site down, so those tracks use predict-the-output, fill-in-the-blank and find-the-bug exercises instead (and link to each language\'s free official playground).</p></div>' +
    '</div>';
    CC.focusHeading();
    var ta = $('#pg-code', el), gut = $('#pg-gutter', el), out = $('#pg-out', el), sel = $('#pg-lang', el);
    ta.value = code;
    function gutter() { var n = ta.value.split('\n').length; var s = ''; for (var i = 1; i <= n; i++) s += i + '\n'; gut.textContent = s; gut.scrollTop = ta.scrollTop; }
    function stdinVis() { $('#pg-stdin-wrap', el).hidden = sel.value !== 'python'; }
    gutter(); stdinVis();
    ta.addEventListener('input', function () { gutter(); CC.setPref('cc-pg-' + sel.value, ta.value); });
    ta.addEventListener('scroll', function () { gut.scrollTop = ta.scrollTop; });
    var escaped = false;
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { escaped = true; return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); return; }
      if (e.key === 'Tab' && !escaped && !e.shiftKey) {
        e.preventDefault();
        var s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 4;
        gutter();
      }
      escaped = false;
    });
    sel.addEventListener('change', function () {
      CC.setPref('cc-pg-lang', sel.value);
      ta.value = CC.getPref('cc-pg-' + sel.value, SAMPLES[sel.value]);
      gutter(); stdinVis();
      out.innerHTML = '<span class="sys">Press Run to see the result.</span>';
    });
    function run() {
      var b = $('#pg-run', el);
      b.disabled = true; b.textContent = '… Thinking';
      CC.run(sel.value, ta.value, out, { stdin: $('#pg-stdin', el).value }).then(function () { b.disabled = false; b.textContent = '▶ Run'; });
    }
    $('#pg-run', el).addEventListener('click', run);
    $('#pg-reset', el).addEventListener('click', function () { ta.value = SAMPLES[sel.value]; CC.setPref('cc-pg-' + sel.value, ta.value); gutter(); });
    $('#pg-clear', el).addEventListener('click', function () { out.innerHTML = ''; });
    $('#pg-share', el).addEventListener('click', function () {
      copyText(ta.value).then(function () { CC.toast('Code copied to clipboard ♞'); });
    });
  };
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(function () { return fallbackCopy(t); });
    return Promise.resolve(fallbackCopy(t));
  }
  function fallbackCopy(t) {
    var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); } catch (e) {}
    a.remove();
  }
  CC.copyText = copyText;

  /* =================== DAILY PUZZLE =================== */
  function dayIndex(d) {
    var start = Date.UTC(2026, 0, 1);
    var now = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((now - start) / 86400000);
  }
  function puzzleStreak(s) {
    var d = new Date(), n = 0;
    if (!(s.puzzles[CC.todayKey(d)] || {}).solved) d.setDate(d.getDate() - 1); // today not solved yet: streak can still be alive from yesterday
    while ((s.puzzles[CC.todayKey(d)] || {}).solved) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  CC.puzzleStreak = puzzleStreak;
  V.puzzle = function (p, el) {
    var practice = p[0] !== undefined && p[0] !== '';
    var N = CC.PUZZLES.length;
    var idx = practice ? ((+p[0] % N) + N) % N : ((dayIndex(new Date()) % N) + N) % N;
    var pz = CC.PUZZLES[idx];
    var lang = CC.findLang(pz.lang);
    var s = CC.load();
    var today = CC.todayKey();
    var rec = practice ? null : s.puzzles[today];
    var lines = pz.code.split('\n');
    var stage = 'find', tries = 0, chosen = null;

    el.innerHTML = '<div class="wrap">' +
      '<span class="eyebrow">' + (practice ? 'Puzzle #' + (idx + 1) + ' (practice)' : 'Daily puzzle · ' + today) + '</span>' +
      '<h1 tabindex="-1">' + esc(pz.title) + '</h1>' +
      '<div class="puzzle-layout">' +
        '<div>' +
          '<p class="to-move"><span class="dot" aria-hidden="true"></span> White to move: fix the bug in 1 move.</p>' +
          '<p class="muted">' + esc(lang ? lang.name : pz.lang) + ' · ' + RANKS[pz.rank].glyph + ' ' + RANKS[pz.rank].name + ' level · Goal: ' + esc(pz.goal) + '</p>' +
          '<div class="puzzle-board" role="group" aria-label="Code board: choose the line with the bug">' + lines.map(function (l, i) {
            return '<button type="button" class="pz-line" data-line="' + (i + 1) + '" aria-label="Line ' + (i + 1) + ': ' + esc(l.trim() || 'blank') + '"><span class="ln" aria-hidden="true">' + (i + 1) + '</span><span>' + esc(l) + '</span></button>';
          }).join('') + '</div>' +
          '<div id="pz-step" class="mt-2" aria-live="polite"></div>' +
        '</div>' +
        '<aside class="card card-wood">' +
          '<h2 style="font-size:1.2rem">Puzzle streak</h2><div class="streak" id="pz-streak">' + puzzleStreak(s) + ' <span aria-hidden="true">♞</span><span class="sr-only"> days</span></div>' +
          '<p class="muted">Solve the daily puzzle each day to grow your streak. A first-try solve earns the most ELO.</p>' +
          '<h3 style="font-size:1rem">How to play</h3><ol class="muted" style="padding-left:1.2rem"><li>Click the line (square) where the bug hides.</li><li>Choose the move that fixes it.</li></ol>' +
          '<div class="btn-row"><a class="btn btn-sm" href="#/puzzle/' + ((idx + 1) % N) + '">Practice another →</a>' + (practice ? '<a class="btn btn-sm btn-ghost" href="#/puzzle">Today\'s puzzle</a>' : '') + '</div>' +
        '</aside>' +
      '</div></div>';
    CC.focusHeading();
    var step = $('#pz-step', el);
    var btns = $$('.pz-line', el);

    if (rec && rec.solved) {
      btns.forEach(function (b) { b.disabled = true; if (+b.dataset.line === pz.bug) b.classList.add('correct'); });
      step.innerHTML = '<div class="feedback good"><span class="notation" aria-hidden="true">!!</span><div><span class="fb-title">Already solved today' + (rec.tries === 1 ? ' — on the first try!' : '.') + '</span>' + CC.inline(pz.e) + '<p class="mb-0 mt-1">Fixed line: <code>' + esc(pz.fixes[pz.a]) + '</code></p><p class="mb-0 mt-1">Come back tomorrow for a new one, or try a practice puzzle.</p></div></div>';
      return;
    }
    step.innerHTML = '<p class="muted">Select the line with the mistake.</p>';
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (stage !== 'find') return;
        var ln = +b.dataset.line;
        tries++;
        if (ln !== pz.bug) {
          b.classList.add('wrong');
          step.innerHTML = '<div class="feedback bad"><span class="notation" aria-hidden="true">?!</span><div><span class="fb-title">Dubious move.</span>Line ' + ln + ' looks fine. Look again — compare each line with the goal.</div></div>';
          return;
        }
        stage = 'fix';
        btns.forEach(function (x) { x.classList.remove('wrong'); x.disabled = x !== b; });
        b.classList.add('selected');
        var order = CC.shuffle(pz.fixes.map(function (_, i) { return i; }));
        step.innerHTML = '<p><strong>Good eye! Line ' + ln + ' is the culprit.</strong> Now choose the fix:</p><div class="q-options" role="group" aria-label="Choose the fix">' + order.map(function (oi, n) {
          return '<button type="button" class="q-option" data-i="' + oi + '"><span class="file" aria-hidden="true">' + 'abc'[n] + '</span><code>' + esc(pz.fixes[oi]) + '</code></button>';
        }).join('') + '</div>';
        $$('.q-option', step).forEach(function (o) {
          o.addEventListener('click', function () {
            var ok = +o.dataset.i === pz.a;
            if (!ok) { tries++; o.classList.add('wrong'); o.disabled = true; CC.toast('?? Blunder — try another fix.'); return; }
            o.classList.add('correct');
            $$('.q-option', step).forEach(function (x) { x.disabled = true; });
            b.classList.remove('selected'); b.classList.add('correct');
            b.querySelector('span:last-child').textContent = pz.fixes[pz.a];
            var delta = 0;
            if (!practice) {
              var st = CC.load();
              st.puzzles[today] = { solved: true, tries: tries, idx: idx };
              CC.save(st);
              // first-try solves earn a full win; extra tries count as a weaker result
              delta = tries <= 2 ? CC.eloUpdate(true, pz.rank) : 0;
              $('#pz-streak', el).innerHTML = puzzleStreak(CC.load()) + ' <span aria-hidden="true">♞</span><span class="sr-only"> days</span>';
            }
            var perfect = tries <= 2;
            step.insertAdjacentHTML('beforeend', '<div class="feedback good"><span class="notation" aria-hidden="true">' + (perfect ? '!!' : '!') + '</span><div><span class="fb-title">' + (perfect ? 'Brilliant — solved in one move!' : 'Solved!') +
              (delta ? ' <span class="elo-delta up">+' + delta + ' ELO</span>' : '') + '</span>' + CC.inline(pz.e) + '</div></div>');
          });
        });
      });
    });
  };

  /* =================== PROFILE =================== */
  V.profile = function (p, el) {
    var s = CC.load();
    var lessonsDone = Object.keys(s.lessons).filter(function (k) { return s.lessons[k].done; }).length;
    var examsWon = Object.keys(s.exams).filter(function (k) { return s.exams[k].passed; }).length;
    var acc = s.answered ? Math.round(s.correct / s.answered * 100) : 0;
    var streak = puzzleStreak(s);
    var puzzlesSolved = Object.keys(s.puzzles).filter(function (k) { return s.puzzles[k].solved; }).length;
    var started = fullTracks().filter(function (l) { return anyLessonDone(l.id) || CC.ranksPassed(l.id) > 0; });

    var special = [
      { g: '♞', n: 'First Move', d: 'Finish any lesson', ok: lessonsDone >= 1 },
      { g: '♝', n: 'Opening Theory', d: 'Finish 10 lessons', ok: lessonsDone >= 10 },
      { g: '♜', n: 'Middlegame', d: 'Finish 50 lessons', ok: lessonsDone >= 50 },
      { g: '♛', n: 'Polyglot', d: 'Win a rank in 3 languages', ok: fullTracks().filter(function (l) { return CC.ranksPassed(l.id) > 0; }).length >= 3 },
      { g: '♚', n: 'Grandmaster', d: 'Win all 6 ranks in a track', ok: fullTracks().some(function (l) { return CC.ranksPassed(l.id) >= 6; }) },
      { g: '♟', n: 'Puzzle Solver', d: 'Solve a daily puzzle', ok: puzzlesSolved >= 1 },
      { g: '🔥', n: 'Hot Streak', d: '7-day puzzle streak', ok: streak >= 7 },
      { g: '★', n: 'Class A', d: 'Reach 1600 ELO', ok: (s.peak || s.rating) >= 1600 }
    ];

    el.innerHTML = '<div class="wrap">' +
      '<span class="eyebrow">Player card</span><h1 tabindex="-1">My profile</h1>' +
      (CC.resume() ? '<div class="mb-2">' + CC.continueCard(CC.resume()) + '</div>' : '<p><a class="btn btn-gold btn-lg" href="#/learn">♙ Start your first lesson</a></p>') +
      (CC.storageOK ? '' : '<div class="callout blunders"><strong>Heads up:</strong> your browser is blocking storage, so progress will be lost when you close this tab. Use “Export progress” to keep a copy.</div>') +
      '<div class="stat-row">' +
        stat(s.rating, 'ELO rating', '<span class="title-badge">' + CC.title(s.rating) + '</span>') +
        stat(s.peak || s.rating, 'Peak rating') +
        stat(acc + '%', 'Accuracy', s.answered + ' answers') +
        stat(lessonsDone, 'Lessons done') +
        stat(examsWon, 'Ranks won') +
        stat(streak, 'Puzzle streak', puzzlesSolved + ' solved') +
      '</div>' +
      '<section class="card mt-3"><h2 style="font-size:1.3rem">Rating history</h2>' + sparkline(s.history) + '</section>' +
      '<section class="mt-3"><h2>Badges</h2><div class="badge-grid">' + special.map(function (b) {
        return '<div class="badge' + (b.ok ? '' : ' locked') + '"><span class="glyph" aria-hidden="true">' + b.g + '</span><strong>' + b.n + '</strong><small>' + b.d + '</small><span class="sr-only">' + (b.ok ? 'earned' : 'not yet earned') + '</span></div>';
      }).join('') + '</div></section>' +
      '<section class="mt-3"><h2>Pieces won</h2>' +
        (started.length ? '<div class="track-progress card">' + started.map(function (l) {
          var n = CC.ranksPassed(l.id);
          return '<div class="tp-row"><a href="#/lang/' + l.id + '"><strong>' + esc(l.name) + '</strong></a><div class="mini-ranks" aria-label="' + n + ' of 6 ranks won">' + RANKS.map(function (R, i) { return '<span class="' + (i < n ? 'done' : '') + '" title="' + R.name + '" aria-hidden="true">' + R.glyph + '</span>'; }).join('') + '</div><span class="muted">' + n + '/6</span></div>';
        }).join('') + '</div>' : '<p class="muted">No pieces yet. <a href="#/languages">Pick a language</a> and win your first Pawn!</p>') +
      '</section>' +
      (s.recommend ? '<section class="mt-3 card"><h2 style="font-size:1.2rem">Your recommended language</h2><p class="mb-0">Last time you took the quiz we suggested <a href="#/lang/' + esc(s.recommend) + '">' + esc((CC.findLang(s.recommend) || {}).name || s.recommend) + '</a>. <a href="#/which">Retake the quiz</a>.</p></section>' : '') +
      '<section class="mt-3 card"><h2 style="font-size:1.3rem">Save, move or reset</h2>' +
        '<p class="muted">Your progress lives only in this browser. Export it to a file to back it up or move it to another device.</p>' +
        '<div class="btn-row"><button class="btn btn-gold" id="pf-export" type="button">⬇ Export progress (JSON)</button>' +
        '<label class="btn" for="pf-import" style="cursor:pointer">⬆ Import progress</label><input type="file" id="pf-import" accept="application/json,.json" class="sr-only">' +
        '<button class="btn btn-ghost" id="pf-reset" type="button" style="color:var(--bad)">Resign (reset all)</button></div>' +
        '<p id="pf-msg" class="mt-1" aria-live="polite"></p>' +
      '</section></div>';
    CC.focusHeading();

    $('#pf-export', el).addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(CC.load(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'checkmate-code-progress-' + CC.todayKey() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      CC.toast('Progress exported ♔');
    });
    $('#pf-import', el).addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try { CC.importProgress(JSON.parse(rd.result)); CC.toast('Progress imported ♞'); CC.router(true); }
        catch (err) { $('#pf-msg', el).textContent = '?? ' + err.message; }
      };
      rd.readAsText(f);
    });
    $('#pf-reset', el).addEventListener('click', function () {
      if (confirm('Resign the game? This erases your rating, lessons, badges and puzzle streak in this browser. (Export first if you want a backup.)')) {
        CC.resetProgress(); CC.toast('Board reset. New game!'); CC.router(true);
      }
    });
  };
  function stat(v, k, sub) { return '<div class="stat"><div class="k">' + k + '</div><div class="v">' + v + '</div>' + (sub ? '<div class="muted" style="font-size:.85rem">' + sub + '</div>' : '') + '</div>'; }
  function sparkline(h) {
    h = (h || []).slice(-80);
    if (h.length < 2) return '<p class="muted">Answer some quiz questions to draw your rating curve.</p>';
    var W = 600, H = 140, pad = 24;
    var rs = h.map(function (x) { return x.r; });
    var min = Math.min.apply(null, rs.concat([800])) - 20, max = Math.max.apply(null, rs.concat([800])) + 20;
    function X(i) { return pad + i * (W - pad * 2) / (h.length - 1); }
    function Y(r) { return H - pad - (r - min) * (H - pad * 2) / (max - min); }
    var d = h.map(function (x, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x.r).toFixed(1); }).join(' ');
    var area = d + ' L' + X(h.length - 1).toFixed(1) + ' ' + (H - pad) + ' L' + X(0).toFixed(1) + ' ' + (H - pad) + ' Z';
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Rating went from ' + rs[0] + ' to ' + rs[rs.length - 1] + ' over your last ' + h.length + ' rated moves">' +
      '<line class="base" x1="' + pad + '" x2="' + (W - pad) + '" y1="' + Y(800) + '" y2="' + Y(800) + '"/><text x="' + (W - pad) + '" y="' + (Y(800) - 4) + '" text-anchor="end">800</text>' +
      '<path class="area" d="' + area + '"/><path class="line" d="' + d + '"/></svg>';
  }

  /* =================== WHICH LANGUAGE? =================== */
  var WQ = [
    { q: 'What do you dream of building?', o: [
      ['Websites and web apps', { javascript: 3, htmlcss: 3, typescript: 2 }],
      ['Phone apps', { kotlin: 3, swift: 3, dart: 2 }],
      ['Video games', { csharp: 3, cpp: 2, lua: 2, gdscript: 2 }],
      ['AI, data and science', { python: 4, sql: 2, r: 2, julia: 1 }],
      ['Robots, operating systems, super-fast tools', { c: 3, rust: 3, cpp: 2, go: 1 }],
      ['Business software and servers', { java: 3, csharp: 2, go: 2, sql: 2 }]
    ]},
    { q: 'How much have you coded before?', o: [
      ['Never — I am a brand-new pawn', { python: 3, htmlcss: 2, javascript: 1 }],
      ['A little (Scratch, a tutorial or two)', { python: 2, javascript: 2 }],
      ['I am comfortable in one language', { typescript: 2, go: 2, kotlin: 2, csharp: 1 }],
      ['I am experienced and want a challenge', { rust: 3, cpp: 2, haskell: 2 }]
    ]},
    { q: 'Which feels most fun?', o: [
      ['Seeing something colourful on screen right away', { htmlcss: 3, javascript: 2 }],
      ['Solving logic puzzles', { python: 2, sql: 2, haskell: 1 }],
      ['Understanding how the computer really works', { c: 3, rust: 2, cpp: 1 }],
      ['Organising lots of information', { sql: 3, python: 1, java: 1 }]
    ]},
    { q: 'What is your main goal?', o: [
      ['A job at a big company', { java: 2, csharp: 2, typescript: 2, python: 1 }],
      ['Start my own project or startup', { typescript: 2, python: 2, go: 1 }],
      ['School, science or research', { python: 3, r: 2, julia: 1 }],
      ['Just for fun', { python: 1, javascript: 2, lua: 1 }]
    ]},
    { q: 'How do you feel about strict rules?', o: [
      ['Love them — catch my mistakes early!', { rust: 2, typescript: 2, kotlin: 2, java: 1 }],
      ['Keep it relaxed and flexible', { python: 2, javascript: 2 }],
      ['Somewhere in the middle', { go: 2, csharp: 2 }]
    ]},
    { q: 'What do you mostly use?', o: [
      ['An Android phone', { kotlin: 2 }],
      ['An iPhone or Mac', { swift: 2 }],
      ['Any computer with a web browser', { javascript: 1, python: 1, htmlcss: 1 }],
      ['A Windows PC', { csharp: 2 }]
    ]}
  ];
  var REASONS = {
    python: 'Readable like English, huge for AI and data, and you can run it live on this site.',
    javascript: 'It runs in every browser, so anything you build can be shared with a link.',
    htmlcss: 'The fastest way to see results — every web page starts here.',
    typescript: 'JavaScript with a safety net: types catch your blunders before they happen.',
    java: 'A favourite of big companies and the classic road into professional software.',
    csharp: 'Powers Unity games and Windows/business apps with a clean, modern design.',
    kotlin: 'The modern, friendly language Google recommends for Android apps.',
    swift: 'Apple\'s language for iPhone and Mac apps — fast, safe and fun.',
    go: 'Simple, fast and built for cloud servers; you can learn the whole language quickly.',
    rust: 'Blazing speed with a compiler that guards you like a fortress.',
    c: 'Shows you how computers really work — the foundation under almost everything.',
    cpp: 'The language of game engines and high-performance software.',
    sql: 'Every app stores data; SQL is how you ask it questions.',
    r: 'Built for statistics and beautiful charts.',
    julia: 'Python-like code with C-like speed for science.',
    lua: 'Tiny and easy — and used to script games like Roblox (Luau).',
    gdscript: 'Python-like scripting built into the free Godot game engine.',
    dart: 'Powers Flutter: one codebase for phone, web and desktop apps.',
    haskell: 'A mind-expanding puzzle box of pure functional programming.'
  };
  V.which = function (p, el) {
    var scores = {}, step = 0;
    function render() {
      if (step >= WQ.length) return result();
      var q = WQ[step];
      el.innerHTML = '<div class="wrap-narrow">' +
        '<span class="eyebrow">Choose your opening</span><h1 tabindex="-1">Which language should I learn?</h1>' +
        '<div class="progress-bar mb-2" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="' + WQ.length + '" aria-valuenow="' + step + '"><span style="width:' + (step / WQ.length * 100) + '%"></span></div>' +
        '<p class="wq-step">Question ' + (step + 1) + ' of ' + WQ.length + '</p>' +
        '<h2 id="wq-q">' + esc(q.q) + '</h2>' +
        '<div role="group" aria-labelledby="wq-q">' + q.o.map(function (o, i) { return '<button class="wq-option" type="button" data-i="' + i + '"><span aria-hidden="true">' + ['♙', '♘', '♗', '♖', '♕', '♔'][i] + '</span> ' + esc(o[0]) + '</button>'; }).join('') + '</div>' +
        (step ? '<button class="btn btn-ghost btn-sm mt-1" type="button" id="wq-restart">↺ Start over</button>' : '') +
      '</div>';
      CC.focusHeading();
      $$('.wq-option', el).forEach(function (b) {
        b.addEventListener('click', function () {
          var w = q.o[+b.dataset.i][1];
          for (var k in w) scores[k] = (scores[k] || 0) + w[k];
          step++; render();
        });
      });
      var rs = $('#wq-restart', el);
      if (rs) rs.addEventListener('click', function () { scores = {}; step = 0; render(); });
    }
    function result() {
      var ranked = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; }).slice(0, 3);
      var s = CC.load(); s.recommend = ranked[0]; CC.save(s);
      var medals = ['♕', '♖', '♗'];
      el.innerHTML = '<div class="wrap-narrow">' +
        '<span class="eyebrow">Your opening repertoire</span><h1 tabindex="-1">We recommend: ' + esc(CC.findLang(ranked[0]).name) + '</h1>' +
        '<p class="lede">Based on your answers, here are your best first moves. There is no wrong choice — the ideas you learn carry over to every language.</p>' +
        ranked.map(function (id, i) {
          var l = CC.findLang(id);
          return '<div class="card rec-card mb-2' + (i === 0 ? ' card-wood' : '') + '"><span class="rec-medal" aria-hidden="true">' + medals[i] + '</span><div><h2 style="font-size:1.35rem" class="mb-0">' + (i + 1) + '. ' + esc(l.name) + (l.track ? ' <span class="pill pill-gold">Full track</span>' : '') + '</h2>' +
            '<p class="mt-1">' + esc(REASONS[id] || l.why) + '</p><a class="btn btn-sm ' + (i === 0 ? 'btn-gold' : '') + '" href="#/lang/' + id + '">Open ' + esc(l.name) + ' →</a></div></div>';
        }).join('') +
        '<button class="btn btn-ghost" type="button" id="wq-again">↺ Retake the quiz</button></div>';
      CC.focusHeading();
      $('#wq-again', el).addEventListener('click', function () { scores = {}; step = 0; render(); });
    }
    render();
  };

  /* =================== ABOUT =================== */
  V.about = function (p, el) {
    el.innerHTML = '<div class="wrap-narrow prose">' +
      '<span class="eyebrow">About the club</span><h1 tabindex="-1">About Checkmate Code</h1>' +
      '<p class="lede">Checkmate Code is a free, open academy for learning programming languages, dressed up as a chess club. Every lesson is a move; every rank is a piece you earn.</p>' +
      '<h2>How it works</h2><ul>' +
        '<li><strong>' + CC.CATALOG.length + ' language profiles</strong> covering web, systems, scripting, functional, mobile, data, enterprise, query, specialty and historic languages.</li>' +
        '<li><strong>' + fullTracks().length + ' full courses</strong> with six ranks from Pawn to King. Every lesson has examples, common mistakes, a summary and a quiz, and every rank ends in a 20-question Checkmate Exam.</li>' +
        '<li><strong>Live coding</strong> for Python (Pyodide), JavaScript (Web Workers), SQL (sql.js) and HTML/CSS (sandboxed preview).</li>' +
        '<li><strong>ELO rating</strong>: you start at 800. Each answer is a game against a question rated by its rank (Pawn questions are 800, King questions are 1800). Beat a tough question and you gain more.</li>' +
      '</ul>' +
      '<h2>Your privacy</h2><p>There are no accounts, cookies, trackers or servers. Your progress is saved in your own browser (localStorage). You can export it, import it, or reset it from <a href="#/profile">your profile</a>.</p>' +
      '<h2>Contribute a lesson</h2><p>Each course lives in <code>data/tracks/&lt;language&gt;/</code>, with one file per rank (<code>r0.js</code> to <code>r5.js</code>). Edit a lesson there, then run <code>node tools/build.mjs</code> to refresh the lesson titles and search index, and <code>node tools/check.mjs &lt;language&gt; --run</code> to check it. The site itself has no build step. To add a puzzle, add an object to <code>data/puzzles.js</code>.</p>' +
      '<h2>Credits</h2><ul><li>Python in the browser: <a href="https://pyodide.org" target="_blank" rel="noopener">Pyodide</a> (MPL-2.0), loaded from jsDelivr.</li><li>SQL in the browser: <a href="https://sql.js.org" target="_blank" rel="noopener">sql.js</a> (MIT), loaded from jsDelivr.</li><li>Fonts: Playfair Display, Manrope and JetBrains Mono from Google Fonts (SIL Open Font License).</li><li>Chess pieces are Unicode characters; the board art is pure CSS.</li><li>All lessons, quizzes and puzzles were written for this site. Players in the SQL practice database are fictional.</li></ul>' +
      '<p class="tagline mt-3">Every grandmaster was once a pawn.</p></div>';
    CC.focusHeading();
  };

  /* =================== 404 =================== */
  V.notfound = function (p, el) {
    el.innerHTML = '<div class="wrap-narrow illegal">' +
      '<span class="glyph-big" aria-hidden="true">♞</span>' +
      '<h1 tabindex="-1">Illegal move!</h1>' +
      '<p class="lede" style="margin-inline:auto">That square does not exist on our board. Even knights can\'t jump there.</p>' +
      '<p class="muted"><code>' + esc(location.hash || location.pathname) + '</code></p>' +
      '<div class="btn-row" style="justify-content:center"><a class="btn btn-gold" href="#/">Return to the starting position</a><a class="btn" href="#/languages">Browse languages</a></div></div>';
    CC.focusHeading();
  };
})();
