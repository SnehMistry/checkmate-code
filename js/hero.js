/* =========================================================
   HERO BOARD — pieces glide from the starting position into
   the middle of the board and turn into the letters
   C H E C K / M A T E / C O D E.
   ========================================================= */
(function () {
  'use strict';
  var BACK = ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜']; // solid glyphs, coloured with CSS
  var PAWN = '♟';
  // [targetRow, targetCol, letter, fromRow, fromCol]
  var MOVES = [
    [2, 1, 'C', 0, 6], [2, 2, 'H', 1, 0], [2, 3, 'E', 0, 3], [2, 4, 'C', 1, 7], [2, 5, 'K', 0, 2],
    [3, 2, 'M', 7, 1], [3, 3, 'A', 6, 3], [3, 4, 'T', 7, 5], [3, 5, 'E', 6, 6],
    [5, 2, 'C', 6, 0], [5, 3, 'O', 7, 3], [5, 4, 'D', 7, 6], [5, 5, 'E', 6, 7]
  ];

  function startPiece(r, c) {
    if (r === 0) return { g: BACK[c], white: false };
    if (r === 1) return { g: PAWN, white: false };
    if (r === 6) return { g: PAWN, white: true };
    if (r === 7) return { g: BACK[c], white: true };
    return null;
  }

  CC.mountHero = function (host) {
    host.innerHTML = '';
    var board = document.createElement('div');
    board.className = 'hero-board';
    board.setAttribute('role', 'img');
    board.setAttribute('aria-label', 'A chessboard where pieces glide into the middle and turn into the words Checkmate Code');
    var wordSquares = {};
    MOVES.forEach(function (m) { wordSquares[m[0] + ',' + m[1]] = m; });

    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = document.createElement('div');
        var light = (r + c) % 2 === 0;
        sq.className = 'sq ' + (light ? 'l' : 'd') + (wordSquares[r + ',' + c] ? ' word' : '');
        sq.dataset.rc = r + ',' + c;
        board.appendChild(sq);
      }
    }
    var movers = {};
    MOVES.forEach(function (m) { movers[m[3] + ',' + m[4]] = m; });

    var pieces = [];
    for (r = 0; r < 8; r++) {
      for (c = 0; c < 8; c++) {
        var p = startPiece(r, c);
        if (!p) continue;
        var el = document.createElement('span');
        el.className = 'hero-piece' + (p.white ? ' white' : '');
        el.textContent = p.g;
        el.style.left = (c * 12.5) + '%';
        el.style.top = (r * 12.5) + '%';
        el.setAttribute('aria-hidden', 'true');
        board.appendChild(el);
        var mv = movers[r + ',' + c];
        if (mv) pieces.push({ el: el, m: mv });
      }
    }
    var letters = MOVES.map(function (m) {
      var l = document.createElement('span');
      l.className = 'hero-letter' + ((m[0] + m[1]) % 2 ? ' on-dark' : '');
      l.textContent = m[2];
      l.style.left = (m[1] * 12.5) + '%';
      l.style.top = (m[0] * 12.5) + '%';
      l.setAttribute('aria-hidden', 'true');
      board.appendChild(l);
      return l;
    });

    var replay = document.createElement('button');
    replay.className = 'hero-replay';
    replay.type = 'button';
    replay.textContent = '↻ Replay';
    replay.setAttribute('aria-label', 'Replay the board animation');

    var coords = document.createElement('div');
    coords.className = 'hero-coords';
    coords.setAttribute('aria-hidden', 'true');
    'abcdefgh'.split('').forEach(function (ch) { var s = document.createElement('span'); s.textContent = ch; coords.appendChild(s); });

    host.appendChild(replay);
    host.appendChild(board);
    host.appendChild(coords);

    var timers = [];
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function reset() {
      clear();
      pieces.forEach(function (p) { p.el.style.transition = 'none'; p.el.style.transform = 'none'; p.el.style.opacity = '1'; });
      letters.forEach(function (l) { l.classList.remove('show'); });
      CC.$$('.sq.word', board).forEach(function (s) { s.classList.remove('lit'); });
      void board.offsetWidth; // reflow so the transition restarts
      pieces.forEach(function (p) { p.el.style.transition = ''; });
    }
    function finalState() {
      pieces.forEach(function (p) { p.el.style.opacity = '0'; });
      letters.forEach(function (l) { l.classList.add('show'); });
      CC.$$('.sq.word', board).forEach(function (s) { s.classList.add('lit'); });
    }
    function play() {
      reset();
      if (CC.reducedMotion()) { finalState(); return; }
      pieces.forEach(function (p, i) {
        var m = p.m;
        var dy = (m[0] - m[3]) * 100, dx = (m[1] - m[4]) * 100;
        timers.push(setTimeout(function () {
          p.el.style.transform = 'translate(' + dx + '%,' + dy + '%)';
        }, 400 + i * 170));
        timers.push(setTimeout(function () {
          p.el.style.opacity = '0';
          letters[i].classList.add('show');
          var sq = board.querySelector('[data-rc="' + m[0] + ',' + m[1] + '"]');
          if (sq) sq.classList.add('lit');
        }, 400 + i * 170 + 1150));
      });
    }
    replay.addEventListener('click', play);
    // small delay so fonts are ready and the motion is visible
    timers.push(setTimeout(play, 150));
    return { destroy: clear };
  };
})();
