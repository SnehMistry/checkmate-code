/* =========================================================
   QUIZ ENGINE
   Question kinds:
     mc   — multiple choice            { k:'mc',   q, o:[...], a:index, e, code? }
     out  — predict the output         { k:'out',  code, o:[...], a:index, e }
     fill — fill in the blank (___)    { k:'fill', q, code, a:[accepted...], e }
     bug  — click the buggy line       { k:'bug',  q?, code, a:lineNumber, e, fix? }
   Feedback uses chess notation: "!!" brilliant, "??" blunder.
   ========================================================= */
(function () {
  'use strict';
  var KIND = { mc: 'Multiple choice', out: 'Predict the output', fill: 'Fill in the blank', bug: 'Find the bug' };
  var PRAISE = ['Brilliant move!', 'Grandmaster thinking!', 'Clean as a back-rank mate!', 'Excellent!', 'Precise play!'];
  var COMFORT = ['Blunder — but every master has made it.', 'Not quite. Study the position again.', 'Oops! A learning move.', 'Close, but the opponent found the refutation.'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function normalise(s) {
    return String(s).trim().replace(/\s+/g, ' ').replace(/\s*([(),;:{}\[\]=+<>.])\s*/g, '$1').replace(/;$/, '');
  }

  CC.Quiz = function (host, questions, opts) {
    opts = opts || {};
    var lang = opts.lang || 'generic';
    var rank = opts.rank || 0;
    var results = new Array(questions.length);
    var answered = 0, correct = 0;

    host.innerHTML = '';
    host.classList.add('quiz');

    var counter = null;
    if (opts.mode === 'exam') {
      counter = document.createElement('div');
      counter.className = 'exam-progress';
      counter.innerHTML = '<div class="flex-between"><strong>Checkmate Exam</strong><span class="muted" data-count>0 / ' + questions.length + ' answered</span></div><div class="progress-bar mt-1"><span style="width:0%"></span></div>';
      host.appendChild(counter);
    }

    questions.forEach(function (q, idx) {
      var card = document.createElement('section');
      card.className = 'q-card';
      card.setAttribute('aria-labelledby', 'qt-' + idx + '-' + (opts.uid || ''));
      var head = '<div class="q-head"><span class="q-kind">' + (KIND[q.k] || 'Question') + '</span><span class="muted">Move ' + (idx + 1) + ' of ' + questions.length + '</span></div>';
      var qtext = q.q || (q.k === 'out' ? 'What does this code print?' : q.k === 'bug' ? 'Which line contains the bug? Click it.' : '');
      var html = head + '<p class="q-text" id="qt-' + idx + '-' + (opts.uid || '') + '">' + CC.inline(qtext) + '</p>';

      if (q.k === 'bug') {
        var lines = q.code.split('\n');
        html += '<ol class="bug-lines" role="list">' + lines.map(function (l, i) {
          return '<li><button type="button" class="bug-line" data-line="' + (i + 1) + '" aria-label="Line ' + (i + 1) + ': ' + CC.esc(l.trim() || 'blank') + '"><span class="ln" aria-hidden="true">' + (i + 1) + '</span><span>' + (CC.highlight(l, q.lang || lang) || ' ') + '</span></button></li>';
        }).join('') + '</ol>';
      } else {
        if (q.code) html += CC.codeBlock(q.code, q.lang || lang, {});
        if (q.k === 'fill') {
          html += '<form class="fill-row" novalidate><label class="sr-only" for="fill-' + idx + '-' + (opts.uid || '') + '">Your answer for the blank</label>' +
            '<input type="text" id="fill-' + idx + '-' + (opts.uid || '') + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type what goes in the ___">' +
            '<button class="btn btn-gold" type="submit">Play move</button></form>';
        } else {
          var order = CC.shuffle(q.o.map(function (_, i) { return i; }));
          html += '<div class="q-options" role="group" aria-label="Answer choices">' + order.map(function (oi, n) {
            var txt = q.o[oi];
            var body = (q.k === 'out' || /\n/.test(txt)) ? '<code>' + CC.esc(txt) + '</code>' : CC.inline(txt);
            return '<button type="button" class="q-option" data-i="' + oi + '"><span class="file" aria-hidden="true">' + 'abcd'[n] + '</span><span>' + body + '</span></button>';
          }).join('') + '</div>';
        }
      }
      html += '<div class="fb-slot" aria-live="polite"></div>';
      card.innerHTML = html;
      host.appendChild(card);

      function finishQ(ok, chosenEl, correctEl) {
        if (results[idx] !== undefined) return;
        results[idx] = ok;
        answered++; if (ok) correct++;
        var delta = opts.noElo ? 0 : CC.eloUpdate(ok, rank);
        CC.$$('button, input', card).forEach(function (b) { if (!b.closest('.code-head')) b.disabled = true; });
        if (chosenEl) chosenEl.classList.add(ok ? 'correct' : 'wrong');
        if (!ok && correctEl) correctEl.classList.add('correct');
        var fb = document.createElement('div');
        fb.className = 'feedback ' + (ok ? 'good' : 'bad');
        var answerNote = '';
        if (!ok && q.k === 'fill') answerNote = ' Answer: «' + q.a[0] + '».';
        if (!ok && q.k === 'bug') answerNote = ' The bug is on line ' + q.a + '.';
        fb.innerHTML = '<span class="notation" aria-hidden="true">' + (ok ? '!!' : '??') + '</span><div><span class="fb-title">' +
          (ok ? pick(PRAISE) : pick(COMFORT)) + (delta ? ' <span class="elo-delta ' + (delta > 0 ? 'up' : 'down') + '">' + (delta > 0 ? '+' : '') + delta + ' ELO</span>' : '') +
          '</span><span class="sr-only">' + (ok ? 'Correct.' : 'Incorrect.') + '</span>' + CC.inline((q.e || '') + answerNote) +
          (q.fix ? '<div class="mt-1"><strong>Fix:</strong> <code>' + CC.esc(q.fix) + '</code></div>' : '') + '</div>';
        card.querySelector('.fb-slot').appendChild(fb);
        if (counter) {
          counter.querySelector('[data-count]').textContent = answered + ' / ' + questions.length + ' answered';
          counter.querySelector('.progress-bar span').style.width = (answered / questions.length * 100) + '%';
        }
        if (answered === questions.length) done();
      }

      if (q.k === 'bug') {
        CC.$$('.bug-line', card).forEach(function (b) {
          b.addEventListener('click', function () {
            var ln = +b.dataset.line;
            finishQ(ln === q.a, b, card.querySelector('.bug-line[data-line="' + q.a + '"]'));
          });
        });
      } else if (q.k === 'fill') {
        var form = card.querySelector('form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var inp = form.querySelector('input');
          if (!inp.value.trim()) { inp.focus(); return; }
          var val = normalise(inp.value);
          var ok = q.a.some(function (a) { return normalise(a) === val; });
          inp.classList.add(ok ? 'correct' : 'wrong');
          inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
          finishQ(ok, null, null);
        });
      } else {
        CC.$$('.q-option', card).forEach(function (b) {
          b.addEventListener('click', function () {
            var i = +b.dataset.i;
            finishQ(i === q.a, b, card.querySelector('.q-option[data-i="' + q.a + '"]'));
          });
        });
      }
    });

    var summary = document.createElement('div');
    summary.setAttribute('aria-live', 'polite');
    host.appendChild(summary);

    function done() {
      var pct = correct / questions.length;
      if (opts.onFinish) opts.onFinish(correct, questions.length, pct, summary);
    }
    return { results: results };
  };
})();
