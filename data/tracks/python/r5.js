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
          { k: 'mc', q: 'What does a type hint like «-> float» do at runtime by default?', o: ['Nothing — it is checked by tools, not enforced', 'Converts the result to float', 'Raises an error if not float', 'Speeds up the function'], a: 0, e: 'Python does not enforce hints at runtime; checkers like mypy use them.' }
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
          }
        ],
        p: { task: 'Plan a mini project: write down its name, three features, the test you will write first, and how you will share it (GitHub + README).' }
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
          { k: 'mc', q: 'In STAR, what does the R stand for?', o: ['Result', 'Reason', 'Review', 'Risk'], a: 0, e: 'Situation, Task, Action, Result.' }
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
      }
    ],
    exam: [
      { k: 'mc', q: 'Which tool would you use to check type hints?', o: ['mypy', 'pip', 'venv', 'timeit'], a: 0, e: 'mypy is a static type checker.' },
      { k: 'mc', q: 'A good first step in a coding interview is…', o: ['Clarify the problem and edge cases', 'Start typing immediately', 'Ask for the answer', 'Optimise before solving'], a: 0, e: 'Understanding the problem prevents solving the wrong one.' }
    ]
  });
})();
