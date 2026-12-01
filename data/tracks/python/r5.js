/* Python — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('python', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
Professional Python code is readable, consistent and checked by tools.

### Style: PEP 8
PEP 8 is Python's style guide: 4-space indents, «snake_case» names, «CapWords» classes, lines around 79–99 characters. Let a formatter do it for you: **Black** or **Ruff**.

### Type hints
~~~python
def average(ratings: list[int]) -> float:
    return sum(ratings) / len(ratings) if ratings else 0.0

print(average([1500, 1700]))
~~~
Tools like **mypy** or **pyright** check hints before you run anything.

Hints can describe the shape of data too. A «TypedDict» says which keys a dict has, and «X | None» means "an X or None":

~~~python
from typing import TypedDict

class Player(TypedDict):
    name: str
    rating: int

def top_player(players: list[Player]) -> Player | None:
    """Return the highest-rated player, or None for an empty list."""
    return max(players, key=lambda p: p["rating"], default=None)

print(top_player([{"name": "Ada", "rating": 1850}, {"name": "Boris", "rating": 1720}]))
print(top_player([]))   # None
~~~

### Virtual environments
Each project gets its own isolated packages:
~~~bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install requests pytest
pip freeze > requirements.txt
~~~

### The professional toolkit
- **Ruff** — lightning-fast linter and formatter.
- **pytest** — tests; **coverage.py** — what tests touch.
- **pre-commit** — run checks automatically before each commit.
- **pyproject.toml** — one config file for the project and its tools.
- Docstrings and a clear README.`,
        m: ['Installing packages globally instead of in a virtual environment.', 'Ignoring linter warnings until there are hundreds.', 'Type hints that lie — keep them accurate or they mislead.'],
        s: 'Follow PEP 8 with a formatter, add type hints checked by mypy, isolate dependencies with venv, and automate checks.',
        q: [
          { k: 'mc', q: 'What is PEP 8?', o: ['Python\'s official style guide', 'A package manager', 'A web framework', 'Python version 8'], a: 0, e: 'PEP 8 describes how Python code should be formatted.' },
          { k: 'fill', q: 'Create a virtual environment in a folder named .venv.', code: 'python -m ___ .venv', a: ['venv'], e: 'The built-in «venv» module creates virtual environments.' },
          { k: 'mc', q: 'What does a type hint like «-> float» do at runtime by default?', o: ['Nothing — it is checked by tools, not enforced', 'Converts the result to float', 'Raises an error if not float', 'Speeds up the function'], a: 0, e: 'Python does not enforce hints at runtime; checkers like mypy use them.' },
          { k: 'mc', q: 'Following PEP 8, which is a good class name?', o: ['«EloCalculator»', '«elo_calculator»', '«ELO_CALCULATOR»', '«eloCalculator»'], a: 0, e: 'Classes use CapWords; functions and variables use snake_case; constants use UPPER_CASE.' },
          {
            k: 'bug',
            code: R`def average(ratings: list[int]) -> float:
    return sum(ratings) / len(ratings)

print(average([]))`,
            a: 2,
            e: 'The type hint is fine, but an empty list causes a ZeroDivisionError. Handle the edge case.',
            fix: '    return sum(ratings) / len(ratings) if ratings else 0.0'
          }
        ],
        p: {
          task: 'Add type hints and a docstring to this function, then think about which edge cases need tests.',
          code: R`def best_player(ratings: dict[str, int]) -> str | None:
    """Return the name with the highest rating, or None if empty."""
    if not ratings:
        return None
    return max(ratings, key=ratings.get)

print(best_player({"Ada": 2810, "Boris": 2765}))
print(best_player({}))`
        }
      },
      {
        t: 'Continuous integration and automated checks',
        b: R`
**Continuous integration (CI)** means every change is checked automatically — tests, linting, formatting and type checks — before it is merged. It is like having an arbiter who inspects every move, every time, without getting tired.

### The checks a Python project usually runs
~~~bash
ruff check .            # lint: likely bugs, unused imports, bad patterns
ruff format --check .   # formatting (Black-compatible); fails if files need reformatting
mypy src                # static type checking
pytest --cov=chess_tools   # tests plus coverage (needs the pytest-cov plugin)
~~~

A linter catches real mistakes, not just style:

~~~python
import os            # Ruff reports F401: "os" imported but unused

def rating_change(score, expected, k=20):
    return round(k * (score - expected))

print(rating_change(1, 0.5))   # 10
~~~

### GitHub Actions
On GitHub, a workflow file in «.github/workflows/» tells CI what to run. This one tests three Python versions on every push and pull request (a **matrix**):

~~~text
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: ["3.11", "3.12", "3.13"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${"${"}{ matrix.python-version }}
      - run: python -m pip install -e ".[dev]"
      - run: ruff check .
      - run: ruff format --check .
      - run: pytest
~~~

GitLab CI, CircleCI and others work the same way with their own file formats.

### Catch problems before they leave your machine
**pre-commit** runs chosen checks every time you «git commit». Its config lives in «.pre-commit-config.yaml»; run «pre-commit install» once per clone.

### Documentation that is tested: doctest
Examples in a docstring can be run as tests by the standard «doctest» module, so your docs can never go stale:

~~~python
import doctest

def material(pieces):
    """Return the total value of a string of pieces.

    >>> material("QR")
    14
    >>> material("")
    0
    """
    values = {"P": 1, "N": 3, "B": 3, "R": 5, "Q": 9}
    return sum(values.get(p, 0) for p in pieces)

runner = doctest.DocTestRunner()
for test in doctest.DocTestFinder().find(material, globs={"material": material}):
    runner.run(test)
print(runner.summarize(verbose=False))   # TestResults(failed=0, attempted=2)
~~~

### Rules for healthy CI
- Keep it **fast** (minutes, not hours) so people wait for it.
- Keep it **green**. A red build on the main branch is everyone's top priority.
- Make the CI commands the same ones developers run locally.
- Protect the main branch: merging requires passing checks and a review.`,
        m: ['Letting a broken ("red") main branch stay broken, so people start ignoring CI.', 'Running different commands locally and in CI, so "it works on my machine" but fails in the pipeline.', 'Skipping flaky tests instead of fixing them — flaky tests destroy trust in CI.'],
        s: 'CI runs linting (Ruff), formatting checks, type checks (mypy) and tests (pytest, with coverage) on every change — for example with GitHub Actions and a Python-version matrix. pre-commit catches problems before commits, and doctest keeps examples honest.',
        q: [
          { k: 'mc', q: 'What does CI do when someone opens a pull request?', o: ['Automatically runs checks such as tests and linters on the change', 'Merges it straight away', 'Deletes the branch', 'Emails the code to everyone'], a: 0, e: 'Continuous integration verifies every change automatically.' },
          { k: 'mc', q: 'Why use a version matrix in a CI workflow?', o: ['To test the code on several Python versions at once', 'To make the tests random', 'To store passwords', 'To format code'], a: 0, e: 'A matrix runs the same job for each listed value, such as each Python version.' },
          { k: 'fill', q: 'Fill the Ruff subcommand that lints the project.', code: 'ruff ___ .', a: ['check'], e: '«ruff check» lints; «ruff format» formats.' },
          {
            k: 'out',
            code: R`def rating_change(score, expected, k=20):
    return round(k * (score - expected))

print(rating_change(0, 0.75), rating_change(1, 0.25))`,
            o: ['-15 15', '15 -15', '-15.0 15.0', '0 1'],
            a: 0,
            e: '20 × (0 − 0.75) = −15 and 20 × (1 − 0.25) = 15; «round» returns ints.'
          },
          {
            k: 'bug',
            code: R`def double(n):
    """
    >>> double(4)
    6
    """
    return n * 2`,
            a: 4,
            e: 'The documented example is wrong: «double(4)» is 8, so doctest would fail.',
            fix: '    8'
          }
        ],
        p: {
          task: 'Write a GitHub Actions workflow for your own project that installs it, runs «ruff check .» and «pytest» on Python 3.12, and add a doctest to one of your functions.',
          code: R`def is_promotion(move: str) -> bool:
    """True if a move string promotes a pawn.

    >>> is_promotion("e8=Q")
    True
    >>> is_promotion("e4")
    False
    """
    return "=" in move

import doctest
runner = doctest.DocTestRunner()
for t in doctest.DocTestFinder().find(is_promotion, globs={"is_promotion": is_promotion}):
    runner.run(t)
print(runner.summarize(verbose=False))`
        }
      },
      {
        t: 'Code review and shipping a project',
        b: R`
Shipping is a team sport. A typical professional flow:

1. Create a branch: «git switch -c feature/elo-history».
2. Make small commits with clear messages: «Add rating history chart».
3. Open a **pull request (PR)**. Automated checks (**CI**) run tests and linters.
4. Teammates **review**: correctness, readability, tests, security, naming.
5. Merge, then deploy.

### Reviewing well
- Review the *idea* first, then the details.
- Be kind and specific: "Could we use a set here? It makes the lookup O(1)."
- Ask questions instead of giving orders.
- Approve when it is better than before — not only when it is perfect.

Here is the kind of change a good review produces:

~~~python
# Before review
def f(l):
    r = []
    for i in range(len(l)):
        if l[i] not in r:
            r.append(l[i])
    return r

# After review: a clear name, a docstring, type hints, and O(n) instead of O(n²).
# dict.fromkeys keeps the first-seen order.
def unique_moves(moves: list[str]) -> list[str]:
    """Return moves without duplicates, keeping first-seen order."""
    return list(dict.fromkeys(moves))

print(f(["e4", "e5", "e4"]), unique_moves(["e4", "e5", "e4"]))   # ['e4', 'e5'] ['e4', 'e5']
~~~

### Packaging
A minimal «pyproject.toml»:
~~~text
[project]
name = "chess-elo"
version = "0.1.0"
dependencies = ["requests>=2.31"]

[project.scripts]
chess-elo = "chess_elo.cli:main"
~~~

### Logging, not printing
~~~python
import logging
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("elo")
log.info("Rating updated to %d", 1520)
log.warning("Suspicious jump in rating")
~~~

### Ship a real project
Build something small but complete: a command-line ELO calculator, a PGN game analyser, or a Flask/FastAPI web app. Add tests, a README, and CI. A finished small project beats an unfinished big one.`,
        m: ['Giant pull requests that nobody can review properly.', 'Commit messages like «fix stuff».', 'Using «print» for diagnostics in production instead of «logging».'],
        s: 'Work in branches, keep PRs small, let CI run tests, review kindly and specifically, package with pyproject.toml, and log with «logging».',
        q: [
          { k: 'mc', q: 'What is CI?', o: ['Automated checks that run on every change', 'A code editor', 'A type of database', 'A Python keyword'], a: 0, e: 'Continuous Integration runs tests and linters automatically.' },
          { k: 'mc', q: 'Which review comment is most helpful?', o: ['"This loop is O(n²); a dict lookup would make it O(n). Want me to pair on it?"', '"Bad code."', '"I would never do it this way."', '"LGTM" without reading'], a: 0, e: 'Specific, kind and actionable feedback helps most.' },
          {
            k: 'out',
            code: R`import logging
logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")
logging.info("a")
logging.warning("b")`,
            o: ['WARNING b', 'INFO a\nWARNING b', 'a\nb', 'Nothing'],
            a: 0,
            e: 'With level WARNING, INFO messages are filtered out. (Logging prints to stderr.)'
          },
          { k: 'fill', q: 'Fill the option that creates a new branch and switches to it.', code: 'git switch ___ feature/elo-history', a: ['-c', '--create'], e: '«git switch -c name» creates the branch and checks it out.' },
          { k: 'out', code: 'print(list(dict.fromkeys("banana")))', o: ["['b', 'a', 'n']", "['a', 'b', 'n']", "['b', 'a', 'n', 'a', 'n', 'a']", "{'b', 'a', 'n'}"], a: 0, e: 'Dict keys are unique and keep insertion order, so duplicates vanish but the first-seen order stays.' }
        ],
        p: { task: 'Plan a mini project: write down its name, three features, the test you will write first, and how you will share it (GitHub + README).' }
      },
      {
        t: 'Security for Python developers',
        b: R`
Security is about one habit: **never trust input** — from users, files, networks or even other services — and never leak secrets.

### SQL injection: always use placeholders
Building SQL with string formatting lets an attacker change your query. Let the database driver insert values with «?» placeholders instead:

~~~python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE players (name TEXT, rating INT)")
db.executemany("INSERT INTO players VALUES (?, ?)", [("Ada", 1850), ("Boris", 1720)])

user_input = "Ada' OR '1'='1"
# DANGEROUS: f"... WHERE name = '{user_input}'" would match every row.
rows = db.execute("SELECT * FROM players WHERE name = ?", (user_input,)).fetchall()
print(rows)    # []  (the input is treated as plain data, not SQL)
print(db.execute("SELECT rating FROM players WHERE name = ?", ("Ada",)).fetchone())   # (1850,)
~~~

### Never run untrusted text as code
«eval()» and «exec()» run any expression, including ones that delete files. «pickle» can also run code while loading, so never unpickle data from strangers. To read Python-style literals safely, use «ast.literal_eval»; for data exchange, use JSON.

~~~python
import ast

text = "[1, 2, 3]"
print(ast.literal_eval(text))     # [1, 2, 3]  (only literals; it never runs code)
# eval(text) would also run something like "__import__('os').remove('notes.txt')"
~~~

### Secrets, tokens and passwords
- Use the «secrets» module (not «random») for tokens, reset links and API keys.
- Never store passwords in plain text. Store a slow, salted hash (for example with «hashlib.pbkdf2_hmac», or a library such as argon2-cffi or bcrypt).
- Compare secrets with «hmac.compare_digest», which takes the same time whether or not they match.
- Keep keys out of the code: read them from environment variables or a secrets manager, and never commit a «.env» file.

~~~python
import hashlib, hmac, secrets

token = secrets.token_hex(16)               # 32 unpredictable hex characters
print(len(token))                           # 32

salt = secrets.token_bytes(16)
stored = hashlib.pbkdf2_hmac("sha256", b"correct horse", salt, 200_000)
attempt = hashlib.pbkdf2_hmac("sha256", b"correct horse", salt, 200_000)
print(hmac.compare_digest(stored, attempt))   # True
~~~

### More good habits
- Run shell commands with «subprocess.run([...])» and a list of arguments, not «shell=True» with user text.
- Check dependencies for known vulnerabilities with **pip-audit**, and scan your code with **Bandit**.
- Pin and review dependencies; typo-named packages on PyPI ("typosquatting") have carried malware.
- Validate file paths so users cannot escape a folder with «../».`,
        m: ['Formatting user input into SQL with f-strings instead of using placeholders.', 'Using «random» for security tokens; its output is predictable. Use «secrets».', 'Committing API keys or passwords to Git — once pushed, assume they are leaked and rotate them.'],
        s: 'Never trust input: use SQL placeholders, never «eval» or unpickle untrusted data, use «secrets» for tokens, hash passwords with salt, keep keys out of code, avoid «shell=True», and audit dependencies with pip-audit and Bandit.',
        q: [
          { k: 'mc', q: 'What is the safe way to put user input into an SQL query?', o: ['Pass it as a parameter with a placeholder such as «?»', 'Use an f-string', 'Remove the quotes from the input', 'Convert it to upper case'], a: 0, e: 'Placeholders make the driver treat the value strictly as data.' },
          { k: 'mc', q: 'Which module should generate a password-reset token?', o: ['secrets', 'random', 'math', 'string'], a: 0, e: '«secrets» uses a cryptographically secure source of randomness.' },
          {
            k: 'out',
            code: R`import ast
print(ast.literal_eval("{'a': 1}")["a"] + 1)`,
            o: ['2', '1', "{'a': 1}1", 'Error'],
            a: 0,
            e: '«literal_eval» safely turns the text into a real dict, and 1 + 1 = 2.'
          },
          { k: 'fill', q: 'Fill the function that returns a random hex token from 16 random bytes.', code: 'token = secrets.___(16)', a: ['token_hex'], e: '«secrets.token_hex(n)» returns 2n hex characters.' },
          { k: 'mc', q: 'What does pip-audit do?', o: ['Checks installed dependencies for known security vulnerabilities', 'Formats code', 'Uploads packages', 'Measures test coverage'], a: 0, e: 'pip-audit compares your dependencies against vulnerability databases.' },
          {
            k: 'bug',
            code: R`import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (name TEXT)")
name = "x' OR '1'='1"
rows = db.execute(f"SELECT * FROM users WHERE name = '{name}'").fetchall()`,
            a: 5,
            e: 'Formatting the input into the SQL allows injection. Pass it as a parameter.',
            fix: 'rows = db.execute("SELECT * FROM users WHERE name = ?", (name,)).fetchall()'
          }
        ],
        p: {
          task: 'Write «check_password(password, salt, stored_hash)» that hashes the attempt the same way and compares it safely. Test it with a right and a wrong password.',
          code: R`import hashlib, hmac, secrets

def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000)

def check_password(password, salt, stored_hash):
    return hmac.compare_digest(hash_password(password, salt), stored_hash)

salt = secrets.token_bytes(16)
stored = hash_password("en passant", salt)
print(check_password("en passant", salt, stored))   # True
print(check_password("castling", salt, stored))     # False`
        }
      },
      {
        t: 'Packaging, publishing and deployment',
        b: R`
Shipping means other people (or servers) can install and run your code with one command.

### Give your project a command-line entry point
The standard «argparse» module turns command-line words into typed arguments. Passing a list to «parse_args» is handy for trying it out and for tests:

~~~python
# src/chess_elo/cli.py
import argparse

def main(argv=None):
    parser = argparse.ArgumentParser(prog="chess-elo", description="Elo calculator")
    parser.add_argument("rating", type=int)
    parser.add_argument("opponent", type=int)
    parser.add_argument("--k", type=int, default=20)
    args = parser.parse_args(argv)
    expected = 1 / (1 + 10 ** ((args.opponent - args.rating) / 400))
    print(f"Expected score: {expected:.2f}, a win gains {round(args.k * (1 - expected))}")

main(["1600", "1800"])   # a real CLI calls main() and reads sys.argv
# Expected score: 0.24, a win gains 15
~~~

With «[project.scripts] chess-elo = "chess_elo.cli:main"» in «pyproject.toml», installing the package creates a «chess-elo» command.

### Build and publish
~~~bash
python -m pip install build twine
python -m build                 # creates dist/*.whl (a wheel) and dist/*.tar.gz (an sdist)
twine upload --repository testpypi dist/*   # practise on TestPyPI first
twine upload dist/*             # publish to PyPI: now anyone can pip install it
~~~

A **wheel** is a ready-built package that installs quickly; an **sdist** is the source archive. Use **semantic versioning**: MAJOR.MINOR.PATCH — bump MAJOR for breaking changes, MINOR for new features, PATCH for fixes.

### Deploying services
For web apps and workers, a common approach is a **container image** built with Docker:

~~~text
FROM python:3.12-slim
WORKDIR /app
COPY pyproject.toml .
COPY src ./src
RUN pip install --no-cache-dir .
CMD ["chess-elo", "1500", "1500"]
~~~

Web apps are served by a production server such as Gunicorn or Uvicorn, not the development server. Keep configuration in **environment variables** so the same image runs in testing and production:

~~~python
import os

debug = os.environ.get("CHESS_DEBUG", "0") == "1"
port = int(os.environ.get("CHESS_PORT", "8000"))   # environment values are always strings
print(debug, port)                                 # False 8000 (unless they are set)
~~~`,
        m: ['Publishing straight to PyPI without trying TestPyPI first — a version number can never be reused.', 'Forgetting that environment variables are strings: «"8000" + 1» is a TypeError.', 'Shipping without pinned or locked dependency versions for applications, so a new release of a library breaks production.'],
        s: 'Add a CLI with «argparse» and «[project.scripts]», build wheels and sdists with «python -m build», publish with twine (TestPyPI first), version with SemVer, and deploy services in containers configured by environment variables.',
        q: [
          { k: 'mc', q: 'What is a wheel («.whl»)?', o: ['A built package format that installs quickly with pip', 'A Python web framework', 'A testing tool', 'A kind of virtual environment'], a: 0, e: 'Wheels are pre-built distributions; sdists are source archives.' },
          { k: 'fill', q: 'Fill the module that builds your package into dist/.', code: 'python -m ___', a: ['build'], e: '«python -m build» uses the PyPA «build» tool to create a wheel and an sdist.' },
          {
            k: 'out',
            code: R`import argparse
p = argparse.ArgumentParser()
p.add_argument("n", type=int)
p.add_argument("--times", type=int, default=2)
args = p.parse_args(["5", "--times", "3"])
print(args.n * args.times)`,
            o: ['15', '10', '555', '53'],
            a: 0,
            e: '«type=int» converts both values, so 5 × 3 = 15.'
          },
          { k: 'mc', q: 'Under semantic versioning, going from 1.4.2 to 2.0.0 signals…', o: ['A breaking change', 'A small bug fix', 'A new optional feature', 'Nothing in particular'], a: 0, e: 'A MAJOR bump warns users that something incompatible changed.' },
          {
            k: 'bug',
            code: R`import os
port = os.environ.get("PORT", "8000")
next_port = port + 1
print(next_port)`,
            a: 2,
            e: 'Environment values are strings, so adding 1 raises TypeError. Convert when reading.',
            fix: 'port = int(os.environ.get("PORT", "8000"))'
          }
        ],
        p: {
          task: 'Add an «--opponent-list» option to the CLI that accepts several ratings (hint: «nargs="+"») and prints the expected score against each.',
          code: R`import argparse

def main(argv=None):
    parser = argparse.ArgumentParser(prog="chess-elo")
    parser.add_argument("rating", type=int)
    parser.add_argument("--opponent-list", type=int, nargs="+", default=[])
    args = parser.parse_args(argv)
    for opp in args.opponent_list:
        expected = 1 / (1 + 10 ** ((opp - args.rating) / 400))
        print(f"vs {opp}: {expected:.2f}")

main(["1600", "--opponent-list", "1400", "1600", "1800"])`
        }
      },
      {
        t: 'The Python ecosystem and community',
        b: R`
Knowing Python well means knowing its world, not just its syntax.

### How Python evolves
- Changes are proposed in **PEPs** (Python Enhancement Proposals). PEP 8 is the style guide; PEP 20 is "The Zen of Python".
- A new feature release (3.12, 3.13, …) arrives every year, usually in October, and each gets about five years of bug and security fixes.
- The **Python Software Foundation (PSF)** looks after the language, PyPI and the PyCon US conference. The language is designed in the open by a **Steering Council** and core developers.

~~~python
import this   # prints "The Zen of Python", by Tim Peters
~~~

~~~python
import sys

print(sys.version_info.major)              # 3
print(sys.version_info >= (3, 8))          # True on any supported Python
~~~

### Libraries you should recognise
- **Web**: Django (batteries included), Flask (small and flexible), FastAPI (type-hint driven APIs).
- **Data**: NumPy, pandas, Polars, Matplotlib, Jupyter notebooks.
- **Machine learning**: scikit-learn, PyTorch.
- **HTTP and scraping**: requests, httpx, Beautiful Soup.
- **Command-line tools**: Click, Typer, Rich.
- **Testing**: pytest, Hypothesis (property-based testing).
- **Chess!** python-chess (installed as «chess») handles boards, legal moves, PGN files and talking to engines:

~~~python norun
# pip install chess
import chess

board = chess.Board()
board.push_san("e4")
board.push_san("e5")
print(board.legal_moves.count())   # 29
print(board.fen())
~~~

### Getting involved
- Ask and answer questions on discuss.python.org and Stack Overflow.
- Go to a PyCon, a regional conference or a local Python meetup — many have beginner tracks and sprints.
- Contribute to open source: start with documentation fixes or issues labelled "good first issue".
- Read other people's code. Good libraries are the best textbooks.`,
        m: ['Using an end-of-life Python version that no longer gets security fixes.', 'Reaching for a heavy framework when the standard library already solves the problem.', 'Waiting to be an "expert" before contributing — small documentation fixes are welcome contributions.'],
        s: 'Python changes through PEPs, ships a feature release every year, and is stewarded by the PSF and the Steering Council. Know the major libraries for web, data, ML, CLI and testing, and take part through forums, conferences and open source.',
        q: [
          { k: 'mc', q: 'What is a PEP?', o: ['A Python Enhancement Proposal describing a change or standard', 'A package installer', 'A Python editor', 'A type of error'], a: 0, e: 'PEPs are design documents; PEP 8 is the style guide.' },
          { k: 'mc', q: 'How often does Python get a new feature release (like 3.12 → 3.13)?', o: ['About once a year', 'Every month', 'Every ten years', 'Only when Python 4 arrives'], a: 0, e: 'Since Python 3.9 (2020) the release cycle has been annual (PEP 602).' },
          { k: 'out', code: R`import sys
print(sys.version_info.major)`, o: ['3', '2', '12', '3.12'], a: 0, e: '«major» is the first part of the version number: 3.' },
          { k: 'fill', q: 'Fill the module name that prints The Zen of Python.', code: 'import ___', a: ['this'], e: '«import this» is a long-standing Easter egg containing PEP 20.' },
          { k: 'mc', q: 'Which library is mainly used for data frames (tables of data)?', o: ['pandas', 'Flask', 'pytest', 'Click'], a: 0, e: 'pandas (and the newer Polars) provide data frames.' },
          {
            k: 'bug',
            code: R`import sys
if sys.version_info < (3, 10):
    raise SystemExit("Python 3.10+ required")
print("Using Python " + sys.version_info.major + "." + sys.version_info.minor)`,
            a: 4,
            e: 'The version parts are ints, so joining them to strings with «+» raises a TypeError.',
            fix: 'print(f"Using Python {sys.version_info.major}.{sys.version_info.minor}")'
          }
        ],
        p: { task: 'Pick one library from this lesson you have never used. Read its documentation home page, install it in a fresh virtual environment, and write a ten-line script that does something useful with it. Then find one "good first issue" in its repository and read the discussion.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Technical interviews test problem solving *and* communication. Use this game plan:

1. **Clarify** — repeat the problem, ask about edge cases (empty input? duplicates?).
2. **Example** — work one by hand.
3. **Brute force first**, state its Big-O.
4. **Optimise** — usually with a hash map, two pointers, sorting or a sliding window.
5. **Code**, talking as you go.
6. **Test** with your example and edge cases.

### Classic: Two Sum in O(n)
~~~python
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return None

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
~~~

### Two more patterns: two pointers and a sliding window
~~~python
def is_palindrome(s):
    left, right = 0, len(s) - 1          # two pointers moving inwards
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True

def best_window(scores, k):
    window = sum(scores[:k])             # sum of the first k items
    best = window
    for i in range(k, len(scores)):
        window += scores[i] - scores[i - k]   # slide: add the new, drop the old
        best = max(best, window)
    return best

print(is_palindrome("level"), is_palindrome("rook"))   # True False
print(best_window([1, 0, 1, 1, 1, 0], 3))              # 3
~~~
Both run in O(n) time, where the naive versions are often O(n²).

### Python questions you may hear
- Difference between a list and a tuple? (mutable vs immutable)
- What are «*args» and «**kwargs»? (extra positional / keyword arguments)
- «is» vs «==»? (same object vs equal value)
- What is a generator? A decorator? The GIL?
- How are dicts implemented? (hash tables, O(1) average lookups)

### Behavioural questions
Use **STAR**: Situation, Task, Action, Result. Prepare stories about a bug you fixed, a disagreement you resolved, and something you learned fast.`,
        m: ['Jumping into code before understanding the problem.', 'Staying silent — interviewers want to hear your thinking.', 'Forgetting edge cases such as empty lists or negative numbers.'],
        s: 'Clarify, give examples, start with brute force, optimise (often with a dict), code while talking, and test edge cases.',
        q: [
          {
            k: 'out',
            code: R`a = [1, 2]
b = a
c = [1, 2]
print(a is b, a is c, a == c)`,
            o: ['True False True', 'True True True', 'False False True', 'True False False'],
            a: 0,
            e: '«b» is the same object as «a»; «c» is an equal but separate list.'
          },
          { k: 'mc', q: 'What does «**kwargs» collect?', o: ['Extra keyword arguments into a dict', 'Extra positional arguments into a tuple', 'Exponents', 'Global variables'], a: 0, e: '«**kwargs» gathers named arguments into a dictionary.' },
          { k: 'mc', q: 'In STAR, what does the R stand for?', o: ['Result', 'Reason', 'Review', 'Risk'], a: 0, e: 'Situation, Task, Action, Result.' },
          {
            k: 'fill',
            q: 'Fill the built-in that gives both index and value in Two Sum.',
            code: R`for i, n in ___(nums):
    if target - n in seen:
        return [seen[target - n], i]
    seen[n] = i`,
            a: ['enumerate'],
            e: '«enumerate» yields (index, value) pairs.'
          },
          {
            k: 'bug',
            code: R`def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        seen[n] = i
        if target - n in seen:
            return [seen[target - n], i]`,
            a: 5,
            e: 'Because the number is stored before the check, «two_sum([3, 5], 6)» pairs 3 with itself and returns [0, 0]. The check must exclude the same index (or store after checking).',
            fix: '        if target - n in seen and seen[target - n] != i:'
          }
        ],
        p: {
          task: 'Solve: return the first character in a string that does not repeat (or None). Aim for O(n).',
          code: R`from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None

print(first_unique("checkmate"))  # h
print(first_unique("aabb"))       # None`
        }
      },
      {
        t: 'Capstone project: a chess move checker',
        b: R`
Time to put the whole course together. Your capstone is a **command-line chess move checker**: give it a position and a square, and it lists the legal destinations for the piece there. It is small enough to finish and rich enough to show off everything you have learned.

### The plan
1. **Core model** — squares, a board stored as a dict, and parsing the piece-placement part of a FEN string (the standard one-line description of a position).
2. **Move generation** — knights first (simple), then sliding pieces (rook, bishop, queen), then kings and pawns.
3. **Tests** — pytest tests for every piece, with edge cases: corners, blocked paths, captures.
4. **CLI** — «python -m chess_checker "FEN" e4» with «argparse».
5. **Quality** — type hints, Ruff, mypy, a README and a GitHub Actions workflow.
6. **Stretch goals** — detecting check, castling and en passant; reading PGN games; a small FastAPI web front end; comparing your results with python-chess in tests.

### Milestone 1: knights
~~~python
FILES = "abcdefgh"

def parse_square(sq: str) -> tuple[int, int]:
    """'e4' -> (4, 3): file index and rank index, both 0-7."""
    return FILES.index(sq[0]), int(sq[1]) - 1

def knight_targets(sq: str) -> list[str]:
    f, r = parse_square(sq)
    jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    return sorted(FILES[f + df] + str(r + dr + 1)
                  for df, dr in jumps
                  if 0 <= f + df < 8 and 0 <= r + dr < 8)

print(knight_targets("g1"))         # ['e2', 'f3', 'h3']
print(len(knight_targets("d4")))    # 8
~~~

### Milestone 2: a board and sliding pieces
~~~python
FILES = "abcdefgh"

def parse_placement(placement: str) -> dict[str, str]:
    """Turn the board part of a FEN string into {square: piece}."""
    board = {}
    for i, row in enumerate(placement.split("/")):
        rank, file = 8 - i, 0
        for ch in row:
            if ch.isdigit():
                file += int(ch)          # a digit means that many empty squares
            else:
                board[FILES[file] + str(rank)] = ch
                file += 1
    return board

def rook_targets(board: dict[str, str], sq: str) -> list[str]:
    f, r = FILES.index(sq[0]), int(sq[1]) - 1
    white = board[sq].isupper()
    targets = []
    for df, dr in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
        x, y = f + df, r + dr
        while 0 <= x < 8 and 0 <= y < 8:
            target = FILES[x] + str(y + 1)
            piece = board.get(target)
            if piece is None:
                targets.append(target)
            else:
                if piece.isupper() != white:
                    targets.append(target)   # capture an enemy piece
                break                        # blocked either way
            x, y = x + df, y + dr
    return sorted(targets)

board = parse_placement("8/8/8/3p4/8/8/3R4/3K4")
print(rook_targets(board, "d2"))
# ['a2', 'b2', 'c2', 'd3', 'd4', 'd5', 'e2', 'f2', 'g2', 'h2']
~~~

Notice the design: pure functions with no printing or I/O inside, so they are trivial to test. The bishop is the same loop with diagonal directions, and the queen combines both — a chance to refactor shared code into one «slide(board, sq, directions)» helper.

### What "done" looks like
A public repository with a README (what it does, how to install, an example), green CI, tests for every piece, and a short write-up of one hard bug you fixed. That is a project you can talk about confidently in an interview.`,
        m: ['Starting with the hardest rules (castling, en passant) instead of a small working core.', 'Mixing printing and input into the move logic, which makes it hard to test.', 'Never finishing: set a clear "version 1" scope and ship it before adding stretch goals.'],
        s: 'Build a chess move checker step by step: parse squares and FEN, generate knight then sliding-piece moves with pure, tested functions, add a CLI, type hints, linting and CI, then extend with stretch goals.',
        q: [
          { k: 'mc', q: 'What is the best first milestone for a capstone project?', o: ['A small, working core feature with tests', 'The full user interface', 'Every stretch goal at once', 'Choosing a logo'], a: 0, e: 'A small working core gives you something to test and build on.' },
          {
            k: 'out',
            code: R`row = "3p4"
squares = 0
for ch in row:
    squares += int(ch) if ch.isdigit() else 1
print(squares)`,
            o: ['8', '3', '7', '9'],
            a: 0,
            e: 'In FEN, digits are runs of empty squares: 3 + 1 (the pawn) + 4 = 8 squares.'
          },
          { k: 'out', code: 'print("abcdefgh".index("e"), int("4") - 1)', o: ['4 3', '5 4', '4 4', '5 3'], a: 0, e: 'The file «e» is at index 4; rank 4 becomes index 3 when counting from 0.' },
          { k: 'fill', q: 'Fill the string method that tests whether a FEN character is a number of empty squares.', code: 'if ch.___():', a: ['isdigit', 'isnumeric', 'isdecimal'], e: '«isdigit()» is true for characters such as «"3"».' },
          {
            k: 'bug',
            code: R`def on_board(file, rank):
    return 0 <= file <= 8 and 0 <= rank < 8

print(on_board(8, 0))   # expected False`,
            a: 2,
            e: 'Indexes run from 0 to 7, so «<= 8» wrongly accepts a ninth file.',
            fix: '    return 0 <= file < 8 and 0 <= rank < 8'
          },
          { k: 'mc', q: 'Why compare your move generator with python-chess in tests?', o: ['It is a well-tested reference, so differences reveal your bugs', 'It makes your code run faster', 'It is required to use Python', 'It replaces writing your own code'], a: 0, e: 'Using a trusted reference implementation as a test oracle catches subtle mistakes.' }
        ],
        p: {
          task: 'Add «bishop_targets» by reusing the rook loop with diagonal directions, then refactor both into one «slide(board, sq, directions)» helper.',
          code: R`FILES = "abcdefgh"

def slide(board, sq, directions):
    f, r = FILES.index(sq[0]), int(sq[1]) - 1
    white = board[sq].isupper()
    out = []
    for df, dr in directions:
        x, y = f + df, r + dr
        while 0 <= x < 8 and 0 <= y < 8:
            t = FILES[x] + str(y + 1)
            p = board.get(t)
            if p is None:
                out.append(t)
            else:
                if p.isupper() != white:
                    out.append(t)
                break
            x, y = x + df, y + dr
    return sorted(out)

board = {"c1": "B", "e3": "p"}
print(slide(board, "c1", [(1, 1), (-1, 1), (1, -1), (-1, -1)]))   # ['a3', 'b2', 'd2', 'e3']`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool would you use to check type hints?', o: ['mypy', 'pip', 'venv', 'timeit'], a: 0, e: 'mypy is a static type checker.' },
      { k: 'mc', q: 'A good first step in a coding interview is…', o: ['Clarify the problem and edge cases', 'Start typing immediately', 'Ask for the answer', 'Optimise before solving'], a: 0, e: 'Understanding the problem prevents solving the wrong one.' },
      { k: 'mc', q: 'What does a code formatter such as Black or «ruff format» do?', o: ['Rewrites code layout into one consistent style automatically', 'Finds security holes', 'Runs your tests', 'Publishes your package'], a: 0, e: 'Formatters end style debates by applying one layout everywhere.' },
      {
        k: 'out',
        code: R`def f(x: int) -> str:
    return x * 2

print(f(4))`,
        o: ['8', '44', 'TypeError', "'8'"],
        a: 0,
        e: 'Type hints are not enforced at runtime, so the function simply returns the int 8. A type checker like mypy would flag it.'
      },
      { k: 'mc', q: 'When does pre-commit run its checks?', o: ['Each time you make a Git commit (after «pre-commit install»)', 'Only on the CI server', 'Once a year', 'When you open your editor'], a: 0, e: 'It installs a Git hook that runs before each commit.' },
      { k: 'fill', q: 'Fill the pytest-cov option that measures coverage of a package.', code: 'pytest --___=chess_tools', a: ['cov'], e: 'The pytest-cov plugin adds «--cov».' },
      { k: 'mc', q: 'What is the ideal size for a pull request?', o: ['Small and focused on one change', 'As large as possible to save time', 'Exactly 1000 lines', 'Size does not matter'], a: 0, e: 'Small PRs are reviewed faster and more carefully.' },
      {
        k: 'out',
        code: R`import logging
logging.basicConfig(level=logging.INFO, format="%(name)s|%(levelname)s|%(message)s", force=True)
logging.getLogger("api").info("started")`,
        o: ['api|INFO|started', 'INFO|api|started', 'started', 'root|INFO|started'],
        a: 0,
        e: 'The format string places the logger name, level and message separated by «|».'
      },
      { k: 'mc', q: 'Why must you never call «eval()» on user input?', o: ['It runs any Python expression, so an attacker could execute code', 'It is too slow', 'It only works on numbers', 'It is deprecated'], a: 0, e: 'Use «ast.literal_eval» or JSON to parse data safely.' },
      {
        k: 'bug',
        code: R`import secrets

def reset_token():
    return "".join(random.choice("0123456789abcdef") for _ in range(32))`,
        a: 4,
        e: '«random» is not imported (NameError) — and it is predictable, so it must not be used for tokens anyway. Use «secrets».',
        fix: '    return secrets.token_hex(16)'
      },
      { k: 'mc', q: 'What does twine do?', o: ['Uploads built distributions to PyPI (or TestPyPI)', 'Builds Docker images', 'Formats code', 'Creates virtual environments'], a: 0, e: '«twine upload dist/*» publishes your wheel and sdist.' },
      { k: 'out', code: R`import os
print(os.environ.get("CHECKMATE_SURELY_UNSET_VAR", "default"))`, o: ['default', 'None', 'KeyError', 'CHECKMATE_SURELY_UNSET_VAR'], a: 0, e: '«get» returns the fallback when the variable is not set.' },
      { k: 'mc', q: 'Which of these is a Python web framework?', o: ['FastAPI', 'NumPy', 'pytest', 'Matplotlib'], a: 0, e: 'FastAPI builds web APIs; the others are for numbers, tests and charts.' },
      {
        k: 'out',
        code: R`def f(*args, **kwargs):
    return len(args), sorted(kwargs)

print(f(1, 2, x=3, a=4))`,
        o: ["(2, ['a', 'x'])", "(4, ['a', 'x'])", "(2, ['x', 'a'])", "([1, 2], {'x': 3, 'a': 4})"],
        a: 0,
        e: '«args» holds the two positional values; sorting the kwargs dict gives its keys in order.'
      },
      { k: 'fill', q: 'Fill the operator so both coordinates must be on the board.', code: 'if 0 <= x < 8 ___ 0 <= y < 8:', a: ['and'], e: 'Both conditions must hold, so use «and».' }
    ]
  });
})();
