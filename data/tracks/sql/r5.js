/* SQL — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Security and best practices',
        b: R`
### SQL injection: the deadliest blunder
Never glue user input into SQL text:
~~~text
-- DANGER (Python):
sql = "SELECT * FROM players WHERE name = '" + user_input + "'"
-- If user_input is:  ' OR '1'='1
-- the query returns every player. Worse inputs can delete data.
~~~
Use **parameterised queries** (placeholders), which send data separately from code:
~~~text
cursor.execute("SELECT * FROM players WHERE name = ?", (user_input,))      -- Python sqlite3
db.query("SELECT * FROM players WHERE name = $1", [userInput])             -- Node pg
~~~

### More best practices
- **Least privilege**: the app's database user should only have the permissions it needs.
- Never store plain-text passwords; store slow hashes (bcrypt/Argon2) — and that is the application's job.
- List columns explicitly instead of «SELECT *» in application code.
- Use consistent naming (snake_case, plural or singular — pick one).
- Format queries readably: one clause per line, aligned keywords.
- Back up regularly and **test restoring** the backups.`,
        m: ['Building SQL by string concatenation with user input.', 'Using an admin account for the application.', 'SELECT * in production code (breaks when columns change).'],
        s: 'Prevent SQL injection with parameters, follow least privilege, avoid SELECT * in apps, name and format consistently, and test backups.',
        q: [
          { k: 'mc', q: 'What is the best defence against SQL injection?', o: ['Parameterised queries', 'Removing quotes from input', 'Hiding error messages', 'Using uppercase keywords'], a: 0, e: 'Placeholders separate code from data.' },
          { k: 'mc', q: '"Least privilege" means…', o: ['Give each account only the permissions it needs', 'Use the fewest tables', 'Index the least', 'Store less data'], a: 0, e: 'Limits the damage if credentials leak.' },
          { k: 'mc', q: 'Why avoid SELECT * in application code?', o: ['Columns can change and you fetch data you do not need', 'It is a syntax error', 'It is slower to type', 'It locks the table'], a: 0, e: 'Be explicit.' }
        ],
        p: { task: 'Explain in your own words what this input would do if glued into a query: «x\'; DROP TABLE players; --»' }
      },
      {
        t: 'Migrations, tooling and code review',
        b: R`
### Migrations
Schema changes should be **versioned scripts** in your repository, applied in order by a tool:
~~~text
migrations/
  001_create_players.sql
  002_create_games.sql
  003_add_title_to_players.sql
~~~
Tools: **Flyway**, **Liquibase**, **Alembic** (Python), **Prisma Migrate**/**Knex** (Node), **EF Core** (.NET), **sqlx**/**diesel** (Rust).

### Safe migrations on live systems
- Add columns as nullable (or with a default) first, backfill, then add NOT NULL.
- Create indexes concurrently (PostgreSQL: «CREATE INDEX CONCURRENTLY»).
- Never rename/drop a column in the same release that stops using it — "expand, then contract".

### Tooling
Linters/formatters such as **SQLFluff**, database IDEs such as **DBeaver** (free), and ORMs or query builders when they help — but learn real SQL so you can read what the ORM generates.

### Review checklist
- Correct joins (no accidental row multiplication)?
- Indexes for new query patterns?
- NULL handling?
- Transactions around multi-step changes?
- Migration reversible and safe on a big table?`,
        m: ['Editing the production schema by hand.', 'Long-locking migrations on big tables at peak time.', 'Trusting an ORM blindly (N+1 queries).'],
        s: 'Version schema changes as migrations, use expand-then-contract for live changes, lint SQL, and review joins, indexes, NULLs and transactions.',
        q: [
          { k: 'mc', q: 'What is a migration?', o: ['A versioned script that changes the schema', 'Moving a database to a new country', 'A backup', 'A query plan'], a: 0, e: 'Migrations make schema changes repeatable.' },
          { k: 'mc', q: '"Expand, then contract" means…', o: ['Add the new structure first, remove the old later', 'Grow then shrink the disk', 'Add indexes then drop them', 'Duplicate data forever'], a: 0, e: 'Keeps old and new code working during deploys.' },
          { k: 'mc', q: 'Which free tool lints and formats SQL?', o: ['SQLFluff', 'Black', 'ESLint', 'rustfmt'], a: 0, e: 'SQLFluff supports many dialects.' }
        ],
        p: {
          task: 'Write migration 004 that adds a nullable "fide_id" column to players and an index on it.',
          code: R`ALTER TABLE players ADD COLUMN fide_id INTEGER;
CREATE INDEX idx_players_fide_id ON players(fide_id);
SELECT name, fide_id FROM players LIMIT 3;`
        }
      },
      {
        t: 'Interview preparation',
        b: R`
Classic SQL interview questions:
- Second-highest value.
- Top N per group.
- Find duplicates.
- Running totals.
- INNER vs LEFT JOIN; WHERE vs HAVING; UNION vs UNION ALL.
- What is an index? A transaction? Normalisation?

### Second-highest rating
~~~sql
SELECT MAX(rating) AS second_best
FROM players
WHERE rating < (SELECT MAX(rating) FROM players);
~~~

### Top player per title (top N per group)
~~~sql
WITH ranked AS (
  SELECT name, title, rating,
         ROW_NUMBER() OVER (PARTITION BY title ORDER BY rating DESC) AS rn
  FROM players
  WHERE title IS NOT NULL
)
SELECT title, name, rating FROM ranked WHERE rn = 1;
~~~

### Find duplicates
~~~sql
SELECT opening, COUNT(*) AS n
FROM games
GROUP BY opening
HAVING COUNT(*) > 1;
~~~

Explain your thinking: "First I need one row per player, so I'll aggregate games, then join names…"`,
        m: ['Using LIMIT 1 OFFSET 1 for second-highest without handling ties.', 'Forgetting to explain the logical order of execution (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT).', 'Not checking edge cases like NULLs and ties.'],
        s: 'Practise second-highest, top-N-per-group, duplicates and running totals; know the logical execution order; explain your reasoning.',
        q: [
          { k: 'mc', q: 'What is the second-highest rating in our database?', o: ['2765', '2810', '2742', '2701'], a: 0, e: 'Boris Knightley has 2765.' },
          { k: 'mc', q: 'In logical execution order, which runs first?', o: ['FROM', 'SELECT', 'ORDER BY', 'LIMIT'], a: 0, e: 'FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.' },
          { k: 'mc', q: 'Why can\'t you use a SELECT alias in WHERE (in standard SQL)?', o: ['WHERE runs before SELECT', 'Aliases are only for tables', 'It is too slow', 'You can always'], a: 0, e: 'The alias does not exist yet when WHERE runs.' }
        ],
        p: {
          task: 'Find the player with the most games played (as White or Black).',
          code: R`WITH appearances AS (
  SELECT white_id AS player_id FROM games
  UNION ALL
  SELECT black_id FROM games
)
SELECT p.name, COUNT(*) AS games
FROM appearances a JOIN players p ON p.id = a.player_id
GROUP BY p.name
ORDER BY games DESC
LIMIT 1;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which query pattern returns the top row per group?', o: ['ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) = 1', 'GROUP BY with SELECT *', 'DISTINCT ON every column', 'LIMIT 1 alone'], a: 0, e: 'Rank within each partition, keep rank 1.' },
      { k: 'mc', q: 'Parameterised queries protect against…', o: ['SQL injection', 'Deadlocks', 'Slow joins', 'NULLs'], a: 0, e: 'Data is never executed as code.' }
    ]
  });
})();
