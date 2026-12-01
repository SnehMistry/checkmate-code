/* =========================================================
   CHECKMATE CODE — core helpers
   Storage (safe localStorage), HTML escaping, mini-markdown,
   syntax highlighter, ELO maths, rank definitions, track loader.
   ========================================================= */
(function () {
  'use strict';
  var CC = (window.CC = window.CC || {});

  /* ---------------- Ranks ---------------- */
  CC.RANKS = [
    { key: 'pawn',   name: 'Pawn',   glyph: '♙', solid: '♟', level: 'Absolute beginner', elo: 800,  blurb: 'What code is, variables, printing' },
    { key: 'knight', name: 'Knight', glyph: '♘', solid: '♞', level: 'Basics',            elo: 1000, blurb: 'Conditions, loops, functions' },
    { key: 'bishop', name: 'Bishop', glyph: '♗', solid: '♝', level: 'Intermediate',      elo: 1200, blurb: 'Data structures, errors, files' },
    { key: 'rook',   name: 'Rook',   glyph: '♖', solid: '♜', level: 'Advanced',          elo: 1400, blurb: 'Paradigms, modules, testing, algorithms' },
    { key: 'queen',  name: 'Queen',  glyph: '♕', solid: '♛', level: 'Expert',            elo: 1600, blurb: 'Performance, concurrency, architecture' },
    { key: 'king',   name: 'King',   glyph: '♔', solid: '♚', level: 'Professional',      elo: 1800, blurb: 'Tooling, review, shipping, interviews' }
  ];
  CC.PASS_MARK = 0.8;

  /* ---------------- Safe storage ---------------- */
  var KEY = 'cc-progress-v1';
  var memoryFallback = null; // used when localStorage is blocked

  function freshState() {
    return {
      v: 1,
      rating: 800,
      peak: 800,
      history: [{ t: Date.now(), r: 800 }],
      answered: 0,
      correct: 0,
      lessons: {},   // "python/0/1": { done: true, score: 3, total: 3, t }
      exams: {},     // "python/0":   { best: 0.9, passed: true, t }
      puzzles: {},   // "2026-11-30": { solved: true, tries: 1 }
      recommend: null,
      started: Date.now()
    };
  }
  CC.storageOK = (function () {
    try { var k = '__cc_test__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; }
    catch (e) { return false; }
  })();
  CC.load = function () {
    if (memoryFallback) return memoryFallback;
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    var base = freshState();
    if (!s || typeof s !== 'object') s = base;
    for (var k in base) if (!(k in s)) s[k] = base[k];
    memoryFallback = s;
    return s;
  };
  CC.save = function (s, silent) {
    memoryFallback = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked — keep in memory */ }
    if (!silent) CC.emit('progress');
  };
  CC.resetProgress = function () {
    memoryFallback = freshState();
    try { localStorage.removeItem(KEY); } catch (e) {}
    CC.save(memoryFallback);
  };
  CC.importProgress = function (obj) {
    if (!obj || typeof obj !== 'object' || typeof obj.rating !== 'number' || typeof obj.lessons !== 'object') {
      throw new Error('That file does not look like a Checkmate Code progress export.');
    }
    var base = freshState();
    for (var k in base) if (!(k in obj)) obj[k] = base[k];
    CC.save(obj);
  };
  CC.getPref = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  CC.setPref = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  // Session-ish scratch (e.g. "open this code in the playground")
  var scratch = {};
  CC.stash = function (k, v) { scratch[k] = v; try { sessionStorage.setItem('cc-' + k, JSON.stringify(v)); } catch (e) {} };
  CC.unstash = function (k) {
    var v = scratch[k]; delete scratch[k];
    try { var s = sessionStorage.getItem('cc-' + k); if (s) { sessionStorage.removeItem('cc-' + k); v = JSON.parse(s); } } catch (e) {}
    return v;
  };

  /* ---------------- Tiny event bus ---------------- */
  var handlers = {};
  CC.on = function (n, f) { (handlers[n] = handlers[n] || []).push(f); };
  CC.emit = function (n, d) { (handlers[n] || []).forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); };

  /* ---------------- DOM helpers ---------------- */
  CC.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  CC.$ = function (sel, root) { return (root || document).querySelector(sel); };
  CC.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  CC.reducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  CC.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(CC._toastT);
    CC._toastT = setTimeout(function () { t.classList.remove('show'); }, 3200);
  };
  CC.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  CC.todayKey = function (d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  /* ---------------- Syntax highlighter ---------------- */
  var KW = {
    python: 'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self print len range int str float list dict set tuple bool open super isinstance enumerate zip sorted map filter sum min max any all type',
    javascript: 'await break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield async console document window Promise Math JSON Array Object String Number Map Set',
    typescript: 'abstract any as async await boolean break case catch class const constructor continue declare default do else enum export extends false finally for from function get if implements import in infer instanceof interface keyof let module namespace never new null number object of private protected public readonly return set static string super switch symbol this throw true try type typeof undefined unknown var void while console Promise Record Partial Readonly Array Map Set',
    java: 'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new null package private protected public record return short static super switch synchronized this throw throws transient try var void volatile while true false String System List ArrayList Map HashMap Override',
    c: 'auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false NULL size_t FILE printf malloc free',
    cpp: 'alignas auto bool break case catch char class const constexpr continue default delete do double else enum explicit export extern false float for friend if inline int long mutable namespace new noexcept nullptr operator override private protected public return short signed sizeof static static_cast struct switch template this throw true try typedef typename union unsigned using virtual void volatile while std cout cin endl string vector map unique_ptr shared_ptr make_unique size_t',
    csharp: 'abstract as async await base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit false finally float for foreach get if implicit in init int interface internal is lock long namespace new null object operator out override params private protected public readonly record ref return sealed set short static string struct switch this throw true try typeof uint ulong using var virtual void while yield Console List Task Dictionary',
    go: 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var true false nil int int64 float64 string bool byte rune error make new len cap append panic recover fmt',
    rust: 'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while i32 i64 u8 u32 u64 usize f64 bool char str String Vec Option Some None Result Ok Err Box println format vec',
    kotlin: 'as break class continue do else false for fun if in interface is null object package return super this throw true try typealias val var when while by catch constructor data enum finally get import init lateinit open override private protected public sealed set suspend companion internal Int String Double Boolean List listOf mutableListOf map mapOf println',
    sql: 'select from where and or not insert into values update set delete create table drop alter add primary key foreign references join inner left right full outer on as group by order having limit offset distinct count sum avg min max case when then else end null is in between like union all exists index view with recursive begin commit rollback transaction integer text real int varchar default unique check over partition row_number rank asc desc coalesce explain query plan conflict do nothing',
    php: 'echo function return if else elseif foreach as while for class public private new null true false array',
    ruby: 'def end if elsif else unless while until do class module return yield puts require true false nil self each',
    generic: 'if else elif for while do return function fun fn def class struct let var val const import from module end begin true false null nil new print println main void int string bool public static'
  };
  var KWSETS = {};
  function kwset(lang) {
    if (!KWSETS[lang]) {
      var src = KW[lang] || KW.generic;
      var set = {};
      src.split(' ').forEach(function (w) { set[lang === 'sql' ? w.toLowerCase() : w] = 1; });
      KWSETS[lang] = set;
    }
    return KWSETS[lang];
  }
  var ALIAS = { js: 'javascript', ts: 'typescript', py: 'python', 'c++': 'cpp', 'c#': 'csharp', cs: 'csharp', kt: 'kotlin', rs: 'rust', golang: 'go', html: 'html', css: 'css', htmlcss: 'html', shell: 'bash', sh: 'bash' };
  // comment syntax per language family
  var HASH = { python: 1, ruby: 1, bash: 1, r: 1, perl: 1, powershell: 1, tcl: 1, awk: 1, julia: 1, elixir: 1, nim: 1, crystal: 1, raku: 1, gdscript: 1, coffeescript: 1, yaml: 1, toml: 1, mojo: 1 };
  var DASH = { sql: 1, haskell: 1, lua: 1, ada: 1, elm: 1, vhdl: 1, applescript: 1 };
  var SEMI = { lisp: 1, scheme: 1, clojure: 1, racket: 1, asm: 1 };
  var PCT = { erlang: 1, matlab: 1, prolog: 1, latex: 1 };

  function wrap(cls, text) { return '<span class="tok-' + cls + '">' + CC.esc(text) + '</span>'; }

  function highlightHTML(code) {
    var re = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w-]*)|(\s[a-zA-Z_:][\w:.-]*)(?==)|("[^"]*"|'[^']*')|(\/?>)/g;
    var out = '', last = 0, m;
    // Inside <style> / <script> blocks we fall back to css/js highlighting.
    var blocks = /(<style[^>]*>)([\s\S]*?)(<\/style>)|(<script[^>]*>)([\s\S]*?)(<\/script>)/gi;
    var res = '', pos = 0, b;
    function plainHTML(s) {
      var o = ''; last = 0; re.lastIndex = 0;
      while ((m = re.exec(s))) {
        o += CC.esc(s.slice(last, m.index));
        if (m[1]) o += wrap('com', m[1]);
        else if (m[2]) o += wrap('tag', m[2]);
        else if (m[3]) o += wrap('attr', m[3]);
        else if (m[4]) o += wrap('str', m[4]);
        else if (m[5]) o += wrap('tag', m[5]);
        last = re.lastIndex;
      }
      return o + CC.esc(s.slice(last));
    }
    while ((b = blocks.exec(code))) {
      res += plainHTML(code.slice(pos, b.index));
      if (b[1]) res += plainHTML(b[1]) + highlightCode(b[2], 'css') + plainHTML(b[3]);
      else res += plainHTML(b[4]) + highlightCode(b[5], 'javascript') + plainHTML(b[6]);
      pos = blocks.lastIndex;
    }
    return res + plainHTML(code.slice(pos));
  }

  function highlightCSS(code) {
    var re = /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(@[\w-]+)|(#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|rem|em|%|vh|vw|fr|s|ms|deg|ch)?)|([\w-]+)(?=\s*:)|([.#:]{1,2}[\w-]+|[a-z][\w-]*(?=[^{}]*\{))/g;
    var out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += CC.esc(code.slice(last, m.index));
      if (m[1]) out += wrap('com', m[1]);
      else if (m[2]) out += wrap('str', m[2]);
      else if (m[3]) out += wrap('kw', m[3]);
      else if (m[4]) out += wrap('num', m[4]);
      else if (m[5]) out += wrap('attr', m[5]);
      else if (m[6]) out += wrap('tag', m[6]);
      last = re.lastIndex;
    }
    return out + CC.esc(code.slice(last));
  }

  function highlightCode(code, lang) {
    lang = ALIAS[lang] || lang || 'generic';
    if (lang === 'html' || lang === 'xml') return highlightHTML(code);
    if (lang === 'css') return highlightCSS(code);
    if (lang === 'text' || lang === 'output' || lang === 'none') return CC.esc(code);
    var com;
    if (HASH[lang]) com = '#[^\\n]*';
    else if (DASH[lang]) com = '--[^\\n]*';
    else if (SEMI[lang]) com = ';[^\\n]*';
    else if (PCT[lang]) com = '%[^\\n]*';
    else com = '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
    if (lang === 'sql') com = '--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
    var str = lang === 'python'
      ? '"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|[fbr]?"(?:\\\\.|[^"\\\\\\n])*"|[fbr]?\'(?:\\\\.|[^\'\\\\\\n])*\''
      : '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`';
    if (lang === 'rust') str = '"(?:\\\\.|[^"\\\\])*"|b?\'(?:\\\\.|[^\'\\\\])\''; // lifetimes like 'a are not strings
    var re = new RegExp('(' + com + ')|(' + str + ')|(\\b\\d[\\d_]*\\.?\\d*(?:[eE][+-]?\\d+)?[a-zA-Z]*\\b)|([A-Za-z_$@][\\w$]*!?)(\\s*\\()?', 'g');
    var kws = kwset(lang);
    var out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += CC.esc(code.slice(last, m.index));
      if (m[1]) out += wrap('com', m[1]);
      else if (m[2]) out += wrap('str', m[2]);
      else if (m[3]) out += wrap('num', m[3]);
      else if (m[4]) {
        var w = m[4], key = lang === 'sql' ? w.toLowerCase() : w;
        if (kws[key]) out += wrap('kw', w);
        else if (m[5]) out += wrap('fn', w);
        else out += CC.esc(w);
        if (m[5]) out += CC.esc(m[5]);
      }
      last = re.lastIndex;
    }
    return out + CC.esc(code.slice(last));
  }
  CC.highlight = function (code, lang) {
    try { return highlightCode(String(code), String(lang || 'generic').toLowerCase()); }
    catch (e) { return CC.esc(code); }
  };

  /* ---------------- Mini markdown ----------------
     Paragraphs (blank lines), ### headings, - lists, 1. lists,
     ~~~lang fenced code, «inline code», **bold**, *italic*, [text](url)
  */
  function inline(s) {
    var parts = [];
    s = s.replace(/«([^»]+)»/g, function (_, c) { parts.push('<code>' + CC.esc(c) + '</code>'); return '\u0000' + (parts.length - 1) + '\u0000'; });
    s = CC.esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|#\/[^)\s]*)\)/g, function (_, t, u) {
        var ext = /^https?:/.test(u);
        return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + t + (ext ? '<span class="sr-only"> (opens in a new tab)</span>' : '') + '</a>';
      });
    return s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return parts[+i]; });
  }
  CC.inline = inline;

  CC.md = function (src, opts) {
    opts = opts || {};
    var lines = String(src || '').replace(/\r/g, '').split('\n');
    // strip common indentation
    var ind = Infinity;
    lines.forEach(function (l) { if (l.trim()) ind = Math.min(ind, l.match(/^ */)[0].length); });
    if (ind === Infinity) ind = 0;
    lines = lines.map(function (l) { return l.slice(ind); });
    var html = '', i = 0, para = [], list = null;
    function flushPara() { if (para.length) { html += '<p>' + inline(para.join(' ')) + '</p>'; para = []; } }
    function flushList() { if (list) { html += '<' + list.type + '>' + list.items.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</' + list.type + '>'; list = null; } }
    while (i < lines.length) {
      var l = lines[i];
      var fence = l.match(/^~~~\s*([\w+#-]*)\s*(\w*)/);
      if (fence) {
        flushPara(); flushList();
        var buf = []; i++;
        while (i < lines.length && !/^~~~\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        html += CC.codeBlock(buf.join('\n'), fence[1] || opts.lang || 'generic', { runner: fence[2] === 'norun' ? null : opts.runner, label: fence[1] });
        continue;
      }
      var h = l.match(/^(#{2,4})\s+(.*)/);
      if (h) { flushPara(); flushList(); var lv = Math.min(4, h[1].length + 1); html += '<h' + lv + '>' + inline(h[2]) + '</h' + lv + '>'; i++; continue; }
      var li = l.match(/^\s*[-*]\s+(.*)/), oli = l.match(/^\s*\d+\.\s+(.*)/);
      if (li || oli) {
        flushPara();
        var type = li ? 'ul' : 'ol';
        if (list && list.type !== type) flushList();
        if (!list) list = { type: type, items: [] };
        list.items.push((li || oli)[1]);
        i++; continue;
      }
      if (!l.trim()) { flushPara(); flushList(); i++; continue; }
      if (list && /^\s{2,}\S/.test(l)) { list.items[list.items.length - 1] += ' ' + l.trim(); i++; continue; }
      flushList();
      para.push(l.trim());
      i++;
    }
    flushPara(); flushList();
    return html;
  };

  /* Code block markup. Runnable blocks get Run / Playground buttons (wired in views.js). */
  var LABEL = { javascript: 'JavaScript', js: 'JavaScript', typescript: 'TypeScript', ts: 'TypeScript', python: 'Python', py: 'Python', cpp: 'C++', csharp: 'C#', html: 'HTML', css: 'CSS', sql: 'SQL', go: 'Go', rust: 'Rust', kotlin: 'Kotlin', java: 'Java', c: 'C', text: 'Output', output: 'Output', bash: 'Shell' };
  CC.codeBlock = function (code, lang, o) {
    o = o || {};
    code = String(code).replace(/^\n+|\s+$/g, '');
    var id = 'cb' + Math.random().toString(36).slice(2, 9);
    var RUNS = { python: ['python', 'py'], javascript: ['javascript', 'js'], sql: ['sql'], html: ['html'] };
    var runnable = !!(o.runner && RUNS[o.runner] && RUNS[o.runner].indexOf(lang) !== -1);
    // A fence may name a catalog language (~~~swift): highlight with its mode and show its proper name.
    var cat = CC.findLang && CC.findLang(lang);
    var label = LABEL[lang] || (cat && cat.name) || o.label || lang || 'code';
    var hlMode = cat && !LABEL[lang] ? (cat.hl || 'generic') : lang;
    return '<div class="code-block" data-code-id="' + id + '"' + (runnable ? ' data-runner="' + o.runner + '"' : '') + '>' +
      '<div class="code-head"><span>' + CC.esc(label) + '</span>' +
      '<span class="btn-row">' +
      '<button class="btn btn-sm" data-act="copy" aria-label="Copy code">Copy</button>' +
      (runnable ? '<button class="btn btn-sm" data-act="open" aria-label="Open this code in the playground">Playground</button><button class="btn btn-sm btn-gold" data-act="run" aria-label="Run this code">▶ Run</button>' : '') +
      '</span></div>' +
      '<pre class="code" tabindex="0"><code>' + CC.highlight(code, hlMode) + '</code></pre>' +
      '<textarea hidden aria-hidden="true">' + CC.esc(code) + '</textarea>' +
      '</div>';
  };

  /* ---------------- ELO ----------------
     Each question has a "difficulty rating" by rank (Pawn 800 … King 1800).
     Expected score E = 1 / (1 + 10^((Rq - Ruser)/400)); new = old + K*(S - E).
  */
  CC.K = 16;
  CC.eloUpdate = function (correct, rankIndex) {
    var s = CC.load();
    var rq = (CC.RANKS[rankIndex] || CC.RANKS[0]).elo;
    var E = 1 / (1 + Math.pow(10, (rq - s.rating) / 400));
    var delta = Math.round(CC.K * ((correct ? 1 : 0) - E));
    if (correct && delta < 1) delta = 1;          // a correct answer never costs points
    if (!correct && delta > -1) delta = -1;
    s.rating = Math.max(100, s.rating + delta);
    s.peak = Math.max(s.peak || 800, s.rating);
    s.answered++; if (correct) s.correct++;
    s.history.push({ t: Date.now(), r: s.rating });
    if (s.history.length > 400) s.history = s.history.slice(-400);
    CC.save(s);
    return delta;
  };
  CC.title = function (r) {
    if (r >= 2400) return 'Grandmaster';
    if (r >= 2200) return 'International Master';
    if (r >= 2000) return 'Candidate Master';
    if (r >= 1800) return 'Expert';
    if (r >= 1600) return 'Class A';
    if (r >= 1400) return 'Class B';
    if (r >= 1200) return 'Class C';
    if (r >= 1000) return 'Class D';
    return 'Novice';
  };

  /* ---------------- Tracks ----------------
     A full track lives in data/tracks/<id>/:
       meta.js   — rank titles + lesson titles (small; loaded when the language page opens)
       r0.js … r5.js — one file per rank with the lessons and exam (loaded when a lesson/exam opens)
     data/tracks/manifest.js (loaded on every page) sets CC.TRACKS = { id: [lessons per rank] }.
     Languages without a full track get a one-lesson starter track built in memory.
  */
  CC.TRACKS = CC.TRACKS || {};
  CC.metas = {};
  CC.ranks = {};            // "python/0" -> rank data
  var waiting = {};
  function settle(key, val) { (waiting[key] || []).forEach(function (f) { f(val); }); delete waiting[key]; }
  CC.registerMeta = function (id, meta) { CC.metas[id] = meta; settle('meta:' + id, meta); };
  CC.registerRank = function (id, r, data) { CC.ranks[id + '/' + r] = data; settle('rank:' + id + '/' + r, data); };
  CC.hasTrack = function (id) { return !!CC.TRACKS[id]; };
  CC.findLang = function (id) {
    return (CC.CATALOG || []).filter(function (l) { return l.id === id; })[0] || null;
  };
  function loadScript(src, key) {
    return new Promise(function (resolve, reject) {
      (waiting[key] = waiting[key] || []).push(resolve);
      if (document.querySelector('script[data-key="' + key + '"]')) return;
      var s = document.createElement('script');
      s.src = src;
      s.setAttribute('data-key', key);
      s.onerror = function () { s.remove(); delete waiting[key]; reject(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureStarter(lang) {
    if (CC.metas[lang.id]) return;
    var st = CC.makeStarterTrack(lang);
    CC.ranks[lang.id + '/0'] = st.ranks[0];
    CC.metas[lang.id] = { starter: true, ranks: [{ title: 'Starter lesson', lessons: st.ranks[0].lessons.map(function (l) { return l.t; }) }] };
  }
  /* Titles for the roadmap. Resolves to { ranks: [{ title, lessons: [titles] }], starter? } */
  CC.loadMeta = function (id) {
    var lang = CC.findLang(id);
    if (!lang) return Promise.reject(new Error('unknown language'));
    if (!CC.hasTrack(id)) ensureStarter(lang);
    if (CC.metas[id]) return Promise.resolve(CC.metas[id]);
    return loadScript('data/tracks/' + id + '/meta.js', 'meta:' + id);
  };
  /* Full content of one rank: { title, lessons: [...], exam: [...] } */
  CC.loadRank = function (id, r) {
    var lang = CC.findLang(id);
    if (!lang) return Promise.reject(new Error('unknown language'));
    if (!CC.hasTrack(id)) ensureStarter(lang);
    var key = id + '/' + r;
    if (CC.ranks[key]) return Promise.resolve(CC.ranks[key]);
    if (!CC.hasTrack(id)) return Promise.resolve(null);
    return loadScript('data/tracks/' + id + '/r' + r + '.js', 'rank:' + key);
  };
  CC.lessonCount = function (id) {
    return (CC.TRACKS[id] || [1]).reduce(function (a, b) { return a + b; }, 0);
  };
  /* Lazy search index (lesson titles only). */
  CC.loadSearchIndex = function () {
    if (CC.SEARCH_INDEX) return Promise.resolve(CC.SEARCH_INDEX);
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'data/search-index.js';
      s.onload = function () { resolve(CC.SEARCH_INDEX || {}); };
      s.onerror = function () { reject(new Error('Could not load search index')); };
      document.head.appendChild(s);
    });
  };

  /* Languages without a full track get one auto-built starter lesson + quiz. */
  CC.makeStarterTrack = function (lang) {
    var others = CC.shuffle((CC.CATALOG || []).filter(function (l) { return l.id !== lang.id; }));
    function opts(correct, pick) {
      var seen = {}; seen[correct] = 1;
      var o = [correct];
      for (var i = 0; i < others.length && o.length < 4; i++) {
        var v = pick(others[i]);
        if (v && !seen[v]) { seen[v] = 1; o.push(v); }
      }
      var sh = CC.shuffle(o);
      return { o: sh, a: sh.indexOf(correct) };
    }
    var y = opts(String(lang.year), function (l) { return String(l.year); });
    var c = opts(lang.creator, function (l) { return l.creator; });
    var p = opts(lang.paradigm, function (l) { return l.paradigm; });
    return {
      id: lang.id, name: lang.name, lang: lang.hl || 'generic', runner: null, starter: true,
      ranks: [{
        lessons: [{
          t: 'Hello, ' + lang.name + '!',
          b: '**' + lang.name + '** ' + lang.summary + '\n\n' +
             'Every journey starts with one move. In programming, that first move is almost always a program that prints «Hello, World!». Here is what it looks like in ' + lang.name + ':\n\n' +
             '~~~' + (lang.hl || 'generic') + '\n' + lang.hello + '\n~~~\n\n' +
             '### What makes ' + lang.name + ' special\n\n' + lang.why + '\n\n' +
             '### Where to try it\n\nYou can install or try ' + lang.name + ' here: [' + lang.tryName + '](' + lang.tryUrl + ').',
          m: lang.mistakes || ['Copying code without understanding each line: change one thing at a time and see what happens.', 'Skipping the official documentation. It is free and usually the best guide.'],
          s: lang.name + ' (' + lang.year + ') was created by ' + lang.creator + '. It is mainly used for: ' + lang.uses.join(', ') + '.',
          q: [
            { k: 'mc', q: 'In which year did ' + lang.name + ' first appear?', o: y.o, a: y.a, e: lang.name + ' first appeared in ' + lang.year + '.' },
            { k: 'mc', q: 'Who created ' + lang.name + '?', o: c.o, a: c.a, e: lang.name + ' was created by ' + lang.creator + '.' },
            { k: 'mc', q: 'Which best describes the paradigm (style) of ' + lang.name + '?', o: p.o, a: p.a, e: lang.name + ' is ' + lang.paradigm + '.' }
          ],
          p: { task: 'Install ' + lang.name + ' (or open an online playground), run the Hello World program, then change it to print your own name.' }
        }]
      }]
    };
  };

  /* ---------------- Progress queries ---------------- */
  CC.rankUnlocked = function (langId, r) {
    if (r === 0) return true;
    var ex = CC.load().exams[langId + '/' + (r - 1)];
    return !!(ex && ex.passed);
  };
  CC.ranksPassed = function (langId) {
    var s = CC.load(), n = 0;
    for (var r = 0; r < 6; r++) { var e = s.exams[langId + '/' + r]; if (e && e.passed) n++; else break; }
    return n;
  };
  /* The next thing to do in a language: first unfinished lesson of an unlocked rank, else that rank's exam. */
  CC.nextStep = function (id) {
    var counts = CC.TRACKS[id] || [1];
    var s = CC.load();
    for (var r = 0; r < counts.length; r++) {
      if (!CC.rankUnlocked(id, r)) break;
      for (var i = 0; i < counts[r]; i++) if (!CC.lessonDone(id, r, i)) return { href: '#/lesson/' + id + '/' + r + '/' + i, r: r, i: i, exam: false };
      if (!CC.hasTrack(id)) return { href: '#/lesson/' + id + '/0/0', r: 0, i: 0, exam: false, done: true };
      var ex = s.exams[id + '/' + r];
      if (!ex || !ex.passed) return { href: '#/exam/' + id + '/' + r, r: r, i: 0, exam: true };
    }
    return { href: '#/lang/' + id, r: 5, i: 0, exam: false, done: true };
  };
  CC.nextLessonHref = function (id) { return CC.nextStep(id).href; };
  /* "Continue where you left off": the language touched most recently. */
  CC.resume = function () {
    var s = CC.load();
    var id = s.last && s.last.id, t = s.last ? s.last.t || 0 : 0;
    Object.keys(s.lessons).forEach(function (k) { var v = s.lessons[k]; if ((v.t || 0) > t) { t = v.t || 0; id = k.split('/')[0]; } });
    Object.keys(s.exams).forEach(function (k) { var v = s.exams[k]; if ((v.t || 0) > t) { t = v.t || 0; id = k.split('/')[0]; } });
    var lang = id && CC.findLang(id);
    if (!lang) return null;
    var step = CC.nextStep(id);
    var label = lang.name + ' · ' + CC.RANKS[step.r].name + (step.done ? ' · roadmap' : step.exam ? ' · Checkmate Exam' : ' · Lesson ' + (step.i + 1));
    return { id: id, lang: lang, href: step.href, label: label, step: step };
  };
  CC.markVisit = function (id, r, i) {
    var s = CC.load();
    s.last = { id: id, r: r, i: i, t: Date.now() };
    CC.save(s, true);
  };
  CC.lessonDone = function (langId, r, i) {
    var x = CC.load().lessons[langId + '/' + r + '/' + i];
    return !!(x && x.done);
  };
})();
