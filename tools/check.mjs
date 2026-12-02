// Course checker.
//   node tools/check.mjs                 → check every track (structure errors fail; standard gaps are listed)
//   node tools/check.mjs python go       → check only these, and require the full standard
//   add --run                            → also run code to verify "predict the output" answers
//                                          (Python, JavaScript, C, C++, Ruby, Perl, Swift, SQL — whatever is installed)
//   add --quiet                          → only print problems
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { loadAllTracks } from './build.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const RUN = args.includes('--run');
const QUIET = args.includes('--quiet');
const only = args.filter((a) => !a.startsWith('--'));

export const STANDARD = { ranks: 6, lessonsPerRank: 8, questionsPerLesson: 5, examOwn: 12, examTotal: 20, codeExamples: 2, mistakes: 2 };
const KINDS = ['mc', 'out', 'fill', 'bug'];

// catalog (for highlight names and ids)
const cctx = { CC: {} }; cctx.window = cctx; vm.createContext(cctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/catalog.js'), 'utf8'), cctx);
const CATALOG = cctx.CC.CATALOG;
const byId = Object.fromEntries(CATALOG.map((l) => [l.id, l]));

function fenceLangs(id) {
  const l = byId[id];
  const s = new Set([id, l && l.hl]);
  if (id === 'htmlcss') { s.add('html'); s.add('css'); }
  if (id === 'javascript') s.add('js');
  if (id === 'typescript') s.add('ts');
  return s;
}

function fences(md) {
  const out = [];
  const re = /^~~~([\w+#-]*)( norun)?[ \t]*\n([\s\S]*?)^~~~[ \t]*$/gm;
  let m;
  while ((m = re.exec(md))) out.push({ lang: m[1], norun: !!m[2], code: m[3] });
  return out;
}

function checkQuestion(q, where, E, W) {
  if (!q || !KINDS.includes(q.k)) return E(`${where}: unknown question kind ${q && q.k}`);
  if (!q.e) E(`${where}: missing explanation (e)`);
  if (q.k === 'mc' || q.k === 'out') {
    if (q.k === 'mc' && !q.q) E(`${where}: mc question has no text (q)`);
    if (q.k === 'out' && !q.code) E(`${where}: predict-the-output question has no code`);
    if (!Array.isArray(q.o) || q.o.length < 2) E(`${where}: needs 2+ options`);
    else {
      if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length)) E(`${where}: answer index a=${q.a} not in 0..${q.o.length - 1}`);
      if (new Set(q.o.map(String)).size !== q.o.length) E(`${where}: duplicate options ${JSON.stringify(q.o)}`);
      if (q.o.some((o) => typeof o !== 'string' || !o.length)) E(`${where}: every option must be a non-empty string`);
    }
  } else if (q.k === 'fill') {
    if (!q.code || !q.code.includes('___')) E(`${where}: fill-in code must contain ___`);
    if (!Array.isArray(q.a) || !q.a.length || q.a.some((x) => typeof x !== 'string' || !x.trim())) E(`${where}: fill answers must be a non-empty array of strings`);
    if (q.code && (q.code.match(/___/g) || []).length > 1) E(`${where}: fill-in code has more than one ___`);
  } else if (q.k === 'bug') {
    if (!q.code) return E(`${where}: bug question has no code`);
    const n = q.code.split('\n').length;
    if (!(Number.isInteger(q.a) && q.a >= 1 && q.a <= n)) E(`${where}: bug line a=${q.a} not in 1..${n}`);
    if (n < 2) W(`${where}: bug question with only one line is trivial`);
  }
}

function checkText(s, where, W) {
  const noFence = s.replace(/^~~~[\s\S]*?^~~~/gm, '').replace(/«[^»]*»/g, '');
  if (/^\s*\|.*\|\s*$/m.test(noFence)) W(`${where}: markdown table found (renderer has no tables) — use a list`);
  if (/(^|[^`])`[^`\n]+`(?!`)/.test(noFence)) W(`${where}: backtick inline code found — use «guillemets»`);
  if (((noFence.match(/\*\*/g) || []).length) % 2) W(`${where}: unbalanced ** bold markers`);
  if (s.includes('\0')) W(`${where}: NUL character`);
}

/* ---------- running code to verify outputs ---------- */
const have = (cmd) => spawnSync('sh', ['-c', `command -v ${cmd}`]).status === 0;
const TOOLS = { python: have('python3'), node: true, cc: have('clang') || have('gcc'), ruby: have('ruby'), perl: have('perl'), swift: have('swift') };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-check-'));
const norm = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');

let SQL_SEED = null;
function sqlSeed() {
  if (SQL_SEED) return SQL_SEED;
  const c = { CC: {} }; c.window = c; c.document = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/runners.js'), 'utf8'), c);
  return (SQL_SEED = c.CC.SQL_SEED);
}

function exec(cmd, argv, input, timeout = 15000) {
  const r = spawnSync(cmd, argv, { input: input || '', encoding: 'utf8', timeout });
  return { ok: r.status === 0 && !r.error, out: r.stdout || '', err: (r.stderr || '') + (r.error ? String(r.error) : '') };
}

function runSnippet(id, code) {
  // returns {out} or {skip: reason} or {fail: message}
  if (id === 'python' && TOOLS.python) {
    // The site's Python runner shows stdout and stderr together (logging, warnings), so merge them here too.
    const r = exec('python3', ['-c', 'import sys\nsys.stderr = sys.stdout\nexec(compile(sys.stdin.read(), "<exec>", "exec"), {"__name__": "__main__"})'], code);
    return r.ok ? { out: r.out } : { out: r.out, fail: (r.err.trim() || r.out.trim()).split('\n').pop() };
  }
  if (id === 'javascript') {
    const wrapped = `(async () => {\n${code}\n})().catch(e => { console.log('Uncaught ' + e); process.exitCode = 1; });`;
    const r = exec(process.execPath, ['-e', wrapped]);
    return r.ok ? { out: r.out } : { out: r.out, fail: (r.err || r.out).trim().split('\n').pop() };
  }
  if (id === 'typescript') {
    // Node 22.6+ strips type annotations natively (runtime behaviour only; this is not a type check).
    const f = path.join(TMP, 'snippet.mts');
    fs.writeFileSync(f, code + '\nexport {};\n');
    const r = exec(process.execPath, ['--no-warnings', f]);
    if (!r.ok && /ERR_UNSUPPORTED|strip-only|TypeScript syntax/i.test(r.err)) return { skip: 'uses TypeScript-only syntax Node cannot strip' };
    return r.ok ? { out: r.out } : { out: r.out, fail: (r.err || r.out).trim().split('\n').find((l) => /Error/.test(l)) || 'exit' };
  }
  if (id === 'sql' && TOOLS.python) {
    const py = 'import sqlite3,sys\nd=sqlite3.connect(":memory:")\nd.executescript(sys.argv[1])\nrows=None\nfor st in [s for s in sys.argv[2].split(";") if s.strip()]:\n  cur=d.execute(st)\n  if cur.description: rows=cur.fetchall()\nfor r in rows or []:\n  print(" ".join("NULL" if v is None else (str(int(v)) if isinstance(v,float) and v.is_integer() else str(v)) for v in r))';
    const r = exec('python3', ['-c', py, sqlSeed(), code]);
    return r.ok ? { out: r.out } : { fail: r.err.trim().split('\n').pop() };
  }
  if ((id === 'c' || id === 'cpp') && TOOLS.cc) {
    const isCpp = id === 'cpp';
    let src = code;
    if (!/\bmain\s*\(/.test(code)) {
      src = isCpp
        ? '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\n#include <memory>\n#include <numeric>\n#include <optional>\n#include <set>\n#include <unordered_map>\n#include <sstream>\n#include <array>\n#include <utility>\n#include <cmath>\nusing namespace std;\nint main() {\n' + code + '\nreturn 0;\n}\n'
        : '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n#include <math.h>\n#include <ctype.h>\n#include <stdint.h>\nint main(void) {\n' + code + '\nreturn 0;\n}\n';
    } else if (isCpp && !/#include/.test(code)) {
      src = '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n' + code;
    } else if (!isCpp && !/#include/.test(code)) {
      src = '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n' + code;
    }
    const f = path.join(TMP, isCpp ? 'a.cpp' : 'a.c'), bin = path.join(TMP, 'a.out');
    fs.writeFileSync(f, src);
    const compiler = isCpp ? 'clang++' : 'clang';
    const c = exec(compiler, isCpp ? ['-std=c++20', '-w', f, '-o', bin] : ['-std=c17', '-w', f, '-o', bin, '-lm']);
    if (!c.ok) return { skip: 'does not compile as a standalone snippet: ' + c.err.split('\n').find((l) => /error/.test(l)) };
    const r = exec(bin, []);
    return { out: r.out, fail: r.ok ? null : 'exit ' + r.err };
  }
  if (id === 'ruby' && TOOLS.ruby) { const r = exec('ruby', ['-e', code]); return r.ok ? { out: r.out } : { out: r.out, fail: r.err.trim().split('\n')[0] }; }
  // Scripts may end with a non-zero status on purpose (set -e demos), so only stdout is compared.
  // Note: macOS ships bash 3.2; questions must behave the same in bash 3.2 and 5.x.
  if (id === 'bash') { const r = exec('bash', ['-c', code]); return { out: r.out }; }
  if (id === 'perl' && TOOLS.perl) { const r = exec('perl', ['-e', code]); return r.ok ? { out: r.out } : { out: r.out, fail: r.err.trim().split('\n')[0] }; }
  if (id === 'swift' && TOOLS.swift) {
    const f = path.join(TMP, 'main.swift'); fs.writeFileSync(f, code);
    const r = exec('swift', [f], '', 60000);
    return r.ok ? { out: r.out } : { out: r.out, fail: r.err.trim().split('\n').find((l) => /error/.test(l)) || r.err.trim().split('\n')[0] };
  }
  return { skip: 'no local runner' };
}

function syntaxOnly(id, code) {
  if (id === 'python' && TOOLS.python) {
    const r = exec('python3', ['-c', 'import ast,sys; ast.parse(sys.stdin.read())'], code);
    return r.ok ? null : r.err.trim().split('\n').pop();
  }
  if (id === 'javascript') {
    try { new vm.Script('(async () => {\n' + code + '\n})', { filename: 'snippet.js' }); return null; } catch (e) { return String(e.message); }
  }
  return null;
}

/* ---------- main ---------- */
let all;
try { all = loadAllTracks(only); }
catch (e) { console.log(`\n✗ could not load a rank file: ${e.message}\n${(e.stack || '').split('\n').slice(1, 3).join('\n')}`); process.exit(1); }
const ids = only.length ? only : Object.keys(all);
let totalErrors = 0, totalGaps = 0;
const summary = [];

for (const id of ids) {
  const ranks = all[id];
  const errors = [], gaps = [], warns = [];
  const E = (m) => errors.push(m), G = (m) => gaps.push(m), W = (m) => warns.push(m);
  if (!ranks) { E(`no folder data/tracks/${id}`); }
  else {
    if (!byId[id]) E(`"${id}" is not in data/catalog.js`);
    if (ranks.length !== 6 || ranks.some((r) => !r)) E(`needs exactly 6 rank files r0.js … r5.js`);
    const okLang = fenceLangs(id);
    const titles = new Set();
    let lessons = 0, questions = 0, verified = 0, skipped = 0;
    ranks.forEach((rk, r) => {
      if (!rk) return;
      const rw = `r${r}`;
      if (!rk.title) E(`${rw}: rank has no title`);
      if (!Array.isArray(rk.lessons) || !rk.lessons.length) return E(`${rw}: no lessons`);
      if (rk.lessons.length < STANDARD.lessonsPerRank) G(`${rw}: ${rk.lessons.length}/${STANDARD.lessonsPerRank} lessons`);
      const kindsInRank = new Set();
      rk.lessons.forEach((l, i) => {
        lessons++;
        const lw = `${rw} L${i + 1}`;
        for (const k of ['t', 'b', 's']) if (!l[k] || typeof l[k] !== 'string') E(`${lw}: missing ${k}`);
        if (!l.p || !l.p.task) E(`${lw}: missing practice task p.task`);
        if (!Array.isArray(l.m) || l.m.length < STANDARD.mistakes) G(`${lw}: ${(l.m || []).length}/${STANDARD.mistakes} common mistakes`);
        if (titles.has(l.t)) E(`${lw}: duplicate lesson title "${l.t}"`);
        titles.add(l.t);
        const fs_ = fences(l.b || '');
        if ((((l.b || '').match(/^~~~/gm) || []).length) % 2) E(`${lw}: odd number of ~~~ fence lines`);
        const examples = fs_.filter((f) => okLang.has(f.lang)).length;
        if (examples < STANDARD.codeExamples) G(`${lw}: ${examples}/${STANDARD.codeExamples} code examples in ~~~${id}`);
        checkText(l.b || '', `${lw} body`, W);
        [l.s, ...(l.m || [])].forEach((t) => t && checkText(t, `${lw} text`, W));
        const qs = l.q || [];
        if (qs.length < STANDARD.questionsPerLesson) G(`${lw}: ${qs.length}/${STANDARD.questionsPerLesson} quiz questions`);
        const kinds = new Set(qs.map((q) => q.k));
        if (qs.length >= STANDARD.questionsPerLesson && kinds.size < 2) G(`${lw}: quiz uses only one question type`);
        qs.forEach((q, j) => { checkQuestion(q, `${lw} Q${j + 1}`, E, W); kindsInRank.add(q.k); });
        questions += qs.length;
        if (RUN) {
          for (const f of fs_) if (okLang.has(f.lang) && !f.norun) { const se = syntaxOnly(id, f.code); if (se) E(`${lw}: syntax error in ~~~${f.lang} example: ${se}`); }
          if (l.p && l.p.code) { const se = syntaxOnly(id, l.p.code); if (se) E(`${lw}: syntax error in practice code: ${se}`); }
        }
      });
      const exam = rk.exam || [];
      exam.forEach((q, j) => { checkQuestion(q, `${rw} exam Q${j + 1}`, E, W); kindsInRank.add(q.k); });
      questions += exam.length;
      if (exam.length < STANDARD.examOwn) G(`${rw}: exam has ${exam.length}/${STANDARD.examOwn} own questions`);
      const pool = exam.length + rk.lessons.reduce((n, l) => n + (l.q || []).length, 0);
      if (pool < STANDARD.examTotal) G(`${rw}: exam pool ${pool}/${STANDARD.examTotal}`);
      const missingKinds = KINDS.filter((k) => !kindsInRank.has(k));
      if (missingKinds.length) G(`${rw}: no ${missingKinds.join('/')} questions in this rank`);
      const qtexts = new Map();
      [...rk.lessons.flatMap((l) => l.q || []), ...exam].forEach((q) => {
        const key = q.k + '|' + (q.q || '') + '|' + (q.code || '');
        if (qtexts.has(key)) W(`${rw}: duplicate question "${(q.q || q.code || '').slice(0, 50)}"`);
        qtexts.set(key, 1);
      });
      if (RUN) {
        [...rk.lessons.flatMap((l, i) => (l.q || []).map((q, j) => [q, `${rw} L${i + 1} Q${j + 1}`])), ...exam.map((q, j) => [q, `${rw} exam Q${j + 1}`])]
          .filter(([q]) => q.k === 'out')
          .forEach(([q, w]) => {
            const res = runSnippet(id, q.code);
            if (res.skip) { skipped++; if (!/no local runner/.test(res.skip)) W(`${w}: not verified (${res.skip})`); return; }
            const got = norm(res.out), want = norm(q.o[q.a]);
            if (res.fail && !want.includes(res.fail.split(':')[0])) {
              if (got !== want) E(`${w}: code fails to run (${res.fail}); expected answer ${JSON.stringify(want)}`);
              else verified++;
              return;
            }
            if (got === want) verified++;
            else E(`${w}: predicted output is wrong. Real output ${JSON.stringify(got)}, answer key says ${JSON.stringify(want)}`);
            q.o.forEach((o, k) => { if (k !== q.a && norm(o) === got) E(`${w}: a wrong option is identical to the real output`); });
          });
      }
    });
    summary.push(`${id.padEnd(13)} ${String(lessons).padStart(3)} lessons ${String(questions).padStart(4)} questions` + (RUN ? `  outputs verified ${verified}${skipped ? `, unverifiable ${skipped}` : ''}` : '') + (errors.length ? `  ✗ ${errors.length} errors` : gaps.length ? `  … ${gaps.length} gaps` : '  ✓ meets standard'));
  }
  totalErrors += errors.length;
  totalGaps += gaps.length;
  if (errors.length) console.log(`\n✗ ${id} errors:\n  ` + errors.join('\n  '));
  if (gaps.length && (only.length || !QUIET)) console.log(`\n… ${id} below standard (${gaps.length}):\n  ` + gaps.slice(0, only.length ? 400 : 6).join('\n  ') + (gaps.length > 6 && !only.length ? `\n  … and ${gaps.length - 6} more` : ''));
  if (warns.length && only.length) console.log(`\n! ${id} warnings:\n  ` + warns.join('\n  '));
}

// catalog ↔ tracks consistency
const man = fs.existsSync(path.join(ROOT, 'data/tracks/manifest.js')) ? fs.readFileSync(path.join(ROOT, 'data/tracks/manifest.js'), 'utf8') : '';
if (!only.length) for (const id of Object.keys(all)) if (!man.includes(`"${id}"`)) { console.log(`\n✗ manifest is stale: run  node tools/build.mjs`); totalErrors++; break; }

console.log('\n' + summary.join('\n'));
const strict = only.length > 0;
console.log(`\n${totalErrors} errors, ${totalGaps} gaps below standard` + (strict ? (totalErrors + totalGaps ? '  → NOT DONE' : '  → DONE ✓') : ''));
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(totalErrors || (strict && totalGaps) ? 1 : 0);
