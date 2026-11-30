/* =========================================================
   LIVE CODE RUNNERS — all free, all in the browser.
   javascript : a Web Worker (can be stopped if it loops forever)
   python     : Pyodide in a Web Worker, loaded from jsDelivr ONLY when first used
   sql        : sql.js (SQLite compiled to WebAssembly), loaded only when first used
   html       : a sandboxed <iframe>
   ========================================================= */
(function () {
  'use strict';
  var PYODIDE_VERSION = '0.26.4';
  var PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VERSION + '/full/';
  var SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';

  CC.RUNNER_FOR = { python: 'python', javascript: 'javascript', sql: 'sql', htmlcss: 'html' };
  CC.RUNNER_NAMES = { python: 'Python', javascript: 'JavaScript', sql: 'SQL', html: 'HTML & CSS' };

  /* ---------- output helpers ---------- */
  function Out(el) {
    this.el = el;
    el.innerHTML = '';
  }
  Out.prototype.write = function (text, cls) {
    var s = document.createElement('span');
    if (cls) s.className = cls;
    s.textContent = text;
    this.el.appendChild(s);
    this.el.scrollTop = this.el.scrollHeight;
  };
  Out.prototype.line = function (text, cls) { this.write(text + '\n', cls); };
  Out.prototype.html = function (h) { var d = document.createElement('div'); d.innerHTML = h; this.el.appendChild(d); };

  /* ---------- JavaScript (Web Worker) ---------- */
  var JS_WORKER = [
    'function fmt(v, depth) {',
    '  depth = depth || 0;',
    '  if (typeof v === "string") return depth ? JSON.stringify(v) : v;',
    '  if (typeof v === "function") return "[Function " + (v.name || "anonymous") + "]";',
    '  if (typeof v === "undefined") return "undefined";',
    '  if (typeof v === "bigint") return v + "n";',
    '  if (typeof v === "symbol") return v.toString();',
    '  if (v === null || typeof v !== "object") return String(v);',
    '  if (v instanceof Error) return v.name + ": " + v.message;',
    '  if (depth > 3) return Array.isArray(v) ? "[Array]" : "[Object]";',
    '  if (Array.isArray(v)) return "[ " + v.map(function (x) { return fmt(x, depth + 1); }).join(", ") + " ]";',
    '  if (v instanceof Map) return "Map(" + v.size + ") { " + Array.from(v).map(function (e) { return fmt(e[0], depth + 1) + " => " + fmt(e[1], depth + 1); }).join(", ") + " }";',
    '  if (v instanceof Set) return "Set(" + v.size + ") { " + Array.from(v).map(function (x) { return fmt(x, depth + 1); }).join(", ") + " }";',
    '  var keys = Object.keys(v);',
    '  var name = v.constructor && v.constructor.name && v.constructor.name !== "Object" ? v.constructor.name + " " : "";',
    '  if (!keys.length) return name + "{}";',
    '  return name + "{ " + keys.map(function (k) { return k + ": " + fmt(v[k], depth + 1); }).join(", ") + " }";',
    '}',
    'function send(kind, args) { postMessage({ type: kind, s: Array.prototype.map.call(args, function (a) { return fmt(a); }).join(" ") }); }',
    'console.log = function () { send("out", arguments); };',
    'console.info = console.log; console.debug = console.log;',
    'console.warn = function () { send("warn", arguments); };',
    'console.error = function () { send("err", arguments); };',
    'console.table = function (t) { send("out", [t]); };',
    'self.addEventListener("unhandledrejection", function (e) { postMessage({ type: "err", s: "Uncaught (in promise) " + fmt(e.reason) }); });',
    'onmessage = function (e) {',
    '  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;',
    '  try {',
    '    var fn = new AsyncFunction(e.data);',
    '    fn().then(function () { setTimeout(function () { postMessage({ type: "done" }); }, 30); },',
    '      function (err) { postMessage({ type: "err", s: (err && err.name ? err.name + ": " + err.message : String(err)) }); postMessage({ type: "done" }); });',
    '  } catch (err) { postMessage({ type: "err", s: err.name + ": " + err.message }); postMessage({ type: "done" }); }',
    '};'
  ].join('\n');

  function runJS(code, out) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(new Blob([JS_WORKER], { type: 'text/javascript' }));
      var w = new Worker(url);
      var finished = false, printed = false;
      function finish(msg) {
        if (finished) return;
        finished = true;
        if (msg) out.line(msg, 'sys');
        // keep the worker alive briefly so short setTimeout callbacks can still print
        setTimeout(function () { w.terminate(); URL.revokeObjectURL(url); }, 1500);
        resolve();
      }
      var timer = setTimeout(function () { w.terminate(); finish('⏱ Stopped after 5 seconds (infinite loop?).'); }, 5000);
      w.onmessage = function (e) {
        var d = e.data;
        if (d.type === 'done') { clearTimeout(timer); if (!printed) out.line('(no output)', 'sys'); finish(); return; }
        printed = true;
        out.line(d.s, d.type === 'err' ? 'err' : d.type === 'warn' ? 'sys' : '');
      };
      w.onerror = function (e) { clearTimeout(timer); out.line(e.message || 'Error', 'err'); e.preventDefault(); finish(); };
      w.postMessage(code);
    });
  }

  /* ---------- Python (Pyodide in a Web Worker) ---------- */
  var PY_WORKER = [
    'importScripts("' + PYODIDE_URL + 'pyodide.js");',
    'var py = null;',
    'var ready = loadPyodide({ indexURL: "' + PYODIDE_URL + '" }).then(function (p) { py = p; postMessage({ type: "ready" }); })',
    '  .catch(function (e) { postMessage({ type: "fatal", s: String(e) }); });',
    'onmessage = async function (e) {',
    '  await ready;',
    '  if (!py) return;',
    '  var lines = (e.data.stdin || "").split("\\n");',
    '  py.setStdout({ batched: function (s) { postMessage({ type: "out", s: s }); } });',
    '  py.setStderr({ batched: function (s) { postMessage({ type: "err", s: s }); } });',
    '  py.setStdin({ stdin: function () { return lines.length ? lines.shift() : undefined; } });',
    '  try {',
    '    await py.loadPackagesFromImports(e.data.code);',
    '    var ns = py.toPy({});',
    '    await py.runPythonAsync(e.data.code, { globals: ns });',
    '    ns.destroy();',
    '  } catch (err) {',
    '    var msg = String(err.message || err);',
    '    var idx = msg.indexOf("File \\"<exec>\\"");',
    '    postMessage({ type: "err", s: idx >= 0 ? "Traceback (most recent call last):\\n  " + msg.slice(idx) : msg });',
    '  }',
    '  postMessage({ type: "done" });',
    '};'
  ].join('\n');
  var pyWorker = null, pyReady = null;

  function getPython(out) {
    if (pyReady) return pyReady;
    out.line('♞ Loading Python (Pyodide, ~10 MB, first time only)…', 'sys');
    pyReady = new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' }));
      pyWorker = new Worker(url);
      pyWorker.onmessage = function (e) {
        if (e.data.type === 'ready') resolve(pyWorker);
        if (e.data.type === 'fatal') { pyReady = null; reject(new Error(e.data.s)); }
      };
      pyWorker.onerror = function (e) { pyReady = null; e.preventDefault(); reject(new Error('Could not start Python. Are you offline?')); };
    });
    return pyReady;
  }

  function runPython(code, out, opts) {
    return getPython(out).then(function (w) {
      return new Promise(function (resolve) {
        var printed = false, done = false;
        var timer = setTimeout(function () {
          if (done) return;
          done = true;
          w.terminate(); pyWorker = null; pyReady = null;
          out.line('⏱ Stopped after 15 seconds (infinite loop?). Python will reload next run.', 'sys');
          resolve();
        }, 15000);
        w.onmessage = function (e) {
          var d = e.data;
          if (done) return;
          if (d.type === 'done') { done = true; clearTimeout(timer); if (!printed) out.line('(no output)', 'sys'); resolve(); return; }
          if (d.type === 'out' || d.type === 'err') { printed = true; out.line(d.s, d.type === 'err' ? 'err' : ''); }
        };
        if (out.el.querySelector('.sys')) out.el.innerHTML = '';
        w.postMessage({ code: code, stdin: (opts && opts.stdin) || '' });
      });
    }, function (err) {
      out.line('Python could not load: ' + err.message, 'err');
    });
  }

  /* ---------- SQL (sql.js) ---------- */
  CC.SQL_SEED = [
    'CREATE TABLE players (id INTEGER PRIMARY KEY, name TEXT NOT NULL, country TEXT, rating INTEGER, born INTEGER, title TEXT);',
    "INSERT INTO players VALUES",
    "(1,'Ada Rookwell','NO',2810,1990,'GM'),(2,'Boris Knightley','US',2765,1987,'GM'),(3,'Chen Bishopson','CN',2742,1995,'GM'),",
    "(4,'Dara Pawnell','IN',2701,2002,'GM'),(5,'Elena Castillo','ES',2655,1999,'IM'),(6,'Farid Queensby','IR',2588,2004,'IM'),",
    "(7,'Greta Gambit','DE',2410,2006,'FM'),(8,'Hugo Endgame','FR',2350,1978,'FM'),(9,'Ines Fianchetto','BR',1980,2010,NULL),",
    "(10,'Jonas Zugzwang',NULL,1720,2012,NULL);",
    'CREATE TABLE games (id INTEGER PRIMARY KEY, white_id INTEGER REFERENCES players(id), black_id INTEGER REFERENCES players(id), result TEXT, opening TEXT, moves INTEGER, played_on TEXT);',
    "INSERT INTO games VALUES",
    "(1,1,2,'1-0','Ruy Lopez',41,'2026-01-14'),(2,3,1,'1/2-1/2','Sicilian Defence',63,'2026-01-15'),(3,2,4,'0-1','Queen''s Gambit',38,'2026-01-16'),",
    "(4,4,5,'1-0','Sicilian Defence',52,'2026-02-02'),(5,5,6,'1/2-1/2','French Defence',30,'2026-02-03'),(6,6,7,'1-0','King''s Indian',45,'2026-02-04'),",
    "(7,7,8,'0-1','Caro-Kann',71,'2026-03-10'),(8,8,9,'1-0','Italian Game',27,'2026-03-11'),(9,9,10,'1-0','Scandinavian',33,'2026-03-12'),",
    "(10,1,3,'1-0','Queen''s Gambit',56,'2026-04-01'),(11,2,1,'0-1','Sicilian Defence',49,'2026-04-02'),(12,10,9,'1/2-1/2','Italian Game',80,'2026-04-03');",
    "CREATE TABLE openings (name TEXT PRIMARY KEY, eco TEXT, first_moves TEXT);",
    "INSERT INTO openings VALUES ('Ruy Lopez','C60','1.e4 e5 2.Nf3 Nc6 3.Bb5'),('Sicilian Defence','B20','1.e4 c5'),('Queen''s Gambit','D06','1.d4 d5 2.c4'),",
    "('French Defence','C00','1.e4 e6'),('King''s Indian','E60','1.d4 Nf6 2.c4 g6'),('Caro-Kann','B10','1.e4 c6'),('Italian Game','C50','1.e4 e5 2.Nf3 Nc6 3.Bc4'),",
    "('Scandinavian','B01','1.e4 d5'),('English Opening','A10','1.c4');"
  ].join('\n');

  var sqlReady = null;
  function getSQL(out) {
    if (sqlReady) return sqlReady;
    out.line('♜ Loading SQLite (sql.js, first time only)…', 'sys');
    sqlReady = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SQLJS_URL + 'sql-wasm.js';
      s.onload = function () {
        window.initSqlJs({ locateFile: function (f) { return SQLJS_URL + f; } }).then(resolve, reject);
      };
      s.onerror = function () { sqlReady = null; reject(new Error('Could not download sql.js. Are you offline?')); };
      document.head.appendChild(s);
    });
    return sqlReady;
  }
  function table(res) {
    var h = '<table><thead><tr>' + res.columns.map(function (c) { return '<th scope="col">' + CC.esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    res.values.forEach(function (row) {
      h += '<tr>' + row.map(function (v) { return '<td>' + (v === null ? '<span class="sys">NULL</span>' : CC.esc(v)) + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table><div class="sys">' + res.values.length + ' row' + (res.values.length === 1 ? '' : 's') + '</div>';
  }
  function runSQL(code, out) {
    return getSQL(out).then(function (SQL) {
      out.el.innerHTML = '';
      var db = new SQL.Database();
      try {
        db.run(CC.SQL_SEED);
        var results = db.exec(code);
        if (!results.length) out.line('✓ Statement ran. (No rows returned — use SELECT to see data.)', 'sys');
        results.forEach(function (r) { out.html(table(r)); });
      } catch (err) {
        out.line('Error: ' + err.message, 'err');
      } finally { db.close(); }
    }, function (err) { out.line(err.message, 'err'); });
  }

  /* ---------- HTML/CSS (sandboxed iframe) ---------- */
  function runHTML(code, out) {
    out.el.innerHTML = '';
    var f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.setAttribute('title', 'Live preview of your HTML');
    var doc = /<html[\s>]/i.test(code) ? code : '<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:12px}</style></head><body>' + code + '</body></html>';
    f.srcdoc = doc;
    out.el.appendChild(f);
    return Promise.resolve();
  }

  /* ---------- public API ---------- */
  CC.run = function (runner, code, outEl, opts) {
    var out = new Out(outEl);
    try {
      if (runner === 'javascript') return runJS(code, out);
      if (runner === 'python') return runPython(code, out, opts);
      if (runner === 'sql') return runSQL(code, out);
      if (runner === 'html') return runHTML(code, out);
    } catch (e) { out.line(String(e), 'err'); }
    out.line('This language cannot run in the browser yet.', 'sys');
    return Promise.resolve();
  };
})();
