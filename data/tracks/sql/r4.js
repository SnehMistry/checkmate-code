/* SQL — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Indexes and query plans',
        b: R`
An **index** is like the index at the back of a book: instead of reading every page (a **full table scan**), the database jumps straight to the right rows.

~~~sql
CREATE INDEX idx_games_opening ON games(opening);
EXPLAIN QUERY PLAN
SELECT * FROM games WHERE opening = 'Sicilian Defence';
~~~
The plan now says «SEARCH games USING INDEX idx_games_opening» instead of «SCAN games».

### When indexes help
- Columns used in WHERE, JOIN ON and ORDER BY.
- Foreign keys (PostgreSQL and SQLite do not index them automatically; MySQL's InnoDB does).
- **Composite indexes** «(a, b)» help queries filtering on «a», or «a» and «b» — but not «b» alone.

### The cost
Indexes take space and slow down INSERT/UPDATE/DELETE, because every index must be updated too. Do not index everything.

### Make queries "sargable"
~~~sql
-- Can use an index on played_on:
SELECT * FROM games WHERE played_on >= '2026-03-01';
-- Usually cannot (function wraps the column):
SELECT * FROM games WHERE strftime('%Y', played_on) = '2026';
~~~
Use «EXPLAIN» (SQLite: «EXPLAIN QUERY PLAN», PostgreSQL: «EXPLAIN ANALYZE») to see what the database really does.`,
        m: ['Indexing every column.', 'Wrapping indexed columns in functions inside WHERE.', 'Composite index column order that does not match your queries.'],
        s: 'Indexes turn scans into searches; read query plans with EXPLAIN; index columns used in filters and joins; avoid functions on indexed columns.',
        q: [
          { k: 'mc', q: 'An index on (country, rating) helps which query most?', o: ['WHERE country = \'US\' AND rating > 2000', 'WHERE rating > 2000 only', 'WHERE name = \'Ada\'', 'SELECT COUNT(*)'], a: 0, e: 'The leading column must be used.' },
          { k: 'mc', q: 'What is a downside of indexes?', o: ['Slower writes and extra storage', 'Slower reads', 'They delete data', 'They break joins'], a: 0, e: 'Every write updates each index.' },
          { k: 'fill', q: 'See how SQLite will run a query.', code: '___ QUERY PLAN SELECT * FROM games WHERE id = 3;', a: ['EXPLAIN', 'explain'], e: 'EXPLAIN QUERY PLAN.' },
          {
            k: 'out',
            code: R`CREATE INDEX idx_players_country ON players(country);
SELECT COUNT(*) FROM players WHERE country = 'US';`,
            o: ['1', '0', '10', 'Error: index in use'],
            a: 0,
            e: 'An index changes how fast rows are found, never which rows are returned. Only Boris is from the US.'
          },
          {
            k: 'bug',
            code: R`-- speed up lookups of games by opening
CREATE UNIQUE INDEX idx_games_opening
ON games(opening);`,
            a: 2,
            e: 'A UNIQUE index forbids repeated values, but several games share an opening, so creating it fails. A plain index is what is needed.',
            fix: 'CREATE INDEX idx_games_opening'
          },
          { k: 'mc', q: 'In a query plan, what does «SCAN players» mean?', o: ['Every row of the table is read', 'An index is used to jump to rows', 'The table is being backed up', 'The query has an error'], a: 0, e: 'SCAN is a full table read; SEARCH means an index narrows it down.' }
        ],
        p: {
          task: 'Compare the plan for a query on players.rating before and after creating an index.',
          code: R`EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;
CREATE INDEX idx_players_rating ON players(rating);
EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;`
        }
      },
      {
        t: 'Composite, covering and partial indexes',
        b: R`
### How an index is built
Most indexes are **B-trees**: sorted, balanced trees where each step down narrows the search, much as you find a word in a dictionary. Because the entries are sorted, an index helps with «=», ranges («<», «BETWEEN») and ORDER BY on the same columns.

### Composite indexes and the leftmost prefix
An index on «(country, rating)» is sorted by country first, then by rating within each country — like a phone book sorted by surname, then first name. It helps:
- «WHERE country = 'US'»
- «WHERE country = 'US' AND rating > 2700»

It cannot help «WHERE rating > 2700» alone, just as a phone book cannot find everyone called "Ada". Put the column you test with «=» first, and the range column after it.

### Covering indexes
If an index contains **every** column a query needs, the database answers from the index alone and never touches the table:

~~~sql
CREATE INDEX idx_country_rating ON players(country, rating);

EXPLAIN QUERY PLAN SELECT rating FROM players WHERE country = 'US';   -- COVERING INDEX
EXPLAIN QUERY PLAN SELECT name   FROM players WHERE country = 'US';   -- index, then table
~~~

The first plan says «USING COVERING INDEX»; the second needs the table to fetch «name». PostgreSQL can add extra columns just for covering with «INCLUDE (name)».

### Partial indexes
Index only the rows you search often. Smaller index, faster writes:

~~~sql
CREATE INDEX idx_titled_rating ON players(rating) WHERE title IS NOT NULL;

EXPLAIN QUERY PLAN
SELECT name FROM players WHERE title IS NOT NULL AND rating > 2600;
~~~

### Expression indexes
If you must search on an expression, index the expression itself:

~~~sql
CREATE INDEX idx_lower_name ON players(lower(name));
EXPLAIN QUERY PLAN SELECT id FROM players WHERE lower(name) = 'ada rookwell';
~~~

### Unique indexes
«CREATE UNIQUE INDEX» both speeds up lookups and enforces uniqueness. A UNIQUE constraint is usually implemented this way.`,
        m: ['Putting the range column first in a composite index, so the equality column cannot narrow the search.', 'Creating separate single-column indexes and expecting them to act like one composite index.', 'Forgetting that a partial index is only used when the query\'s WHERE matches the index\'s condition.'],
        s: 'B-tree indexes are sorted. A composite index helps queries that use its leftmost columns; a covering index answers from the index alone; partial and expression indexes target exactly what you search.',
        q: [
          { k: 'mc', q: 'An index on «(opening, played_on)» exists. Which WHERE clause can it NOT help?', o: ['played_on > \'2026-03-01\'', 'opening = \'Ruy Lopez\'', 'opening = \'Ruy Lopez\' AND played_on > \'2026-03-01\'', 'opening IN (\'Ruy Lopez\', \'Caro-Kann\')'], a: 0, e: 'Without the leading column, the sorted order of the index is no use.' },
          { k: 'mc', q: 'What is a covering index?', o: ['An index that holds every column the query needs', 'An index on every column of a table', 'An index that covers several tables', 'A backup of an index'], a: 0, e: 'The database can answer without reading the table itself.' },
          {
            k: 'out',
            code: R`CREATE INDEX idx_titled ON players(rating) WHERE title IS NOT NULL;
SELECT COUNT(*) FROM players WHERE rating > 1500;`,
            o: ['10', '8', '2', '0'],
            a: 0,
            e: 'A partial index never filters results; this query cannot use it (no title condition) and simply counts all 10 players.'
          },
          { k: 'fill', q: 'Index only the decisive games.', code: "CREATE INDEX idx_decisive ON games(played_on) ___ result <> '1/2-1/2';", a: ['WHERE', 'where'], e: 'A WHERE clause on CREATE INDEX makes it a partial index.' },
          {
            k: 'bug',
            code: R`-- searches use: WHERE lower(name) = 'ada rookwell'
CREATE INDEX idx_name
ON players(name);
SELECT id FROM players WHERE lower(name) = 'ada rookwell';`,
            a: 3,
            e: 'The query searches on lower(name), so an index on plain name cannot be used. Index the same expression.',
            fix: 'ON players(lower(name));'
          },
          { k: 'mc', q: 'What data structure do most database indexes use?', o: ['A B-tree', 'A linked list', 'A stack', 'An unsorted array'], a: 0, e: 'B-trees keep keys sorted and balanced, so lookups take few steps.' }
        ],
        p: {
          task: 'Create an index that lets SQLite answer «SELECT played_on, moves FROM games WHERE opening = ?» from the index alone, and confirm it with EXPLAIN QUERY PLAN.',
          code: R`CREATE INDEX idx_games_cover ON games(opening, played_on, moves);
EXPLAIN QUERY PLAN
SELECT played_on, moves FROM games WHERE opening = 'Sicilian Defence';`
        }
      },
      {
        t: 'Optimising slow queries',
        b: R`
Optimising is detective work. Follow the same method every time:

1. **Measure.** Find which query is slow and how slow. PostgreSQL's «pg_stat_statements» and «EXPLAIN ANALYZE», MySQL's slow query log, and the «.timer on» command in the sqlite3 shell all help.
2. **Read the plan.** Look for full scans on big tables, huge row estimates and sorts that spill to disk.
3. **Change one thing**, then measure again.

~~~sql norun
-- PostgreSQL: runs the query and shows the real time of every step
EXPLAIN ANALYZE
SELECT * FROM games WHERE opening = 'Sicilian Defence';
~~~

### Common fixes
- **Add or adjust an index** for the WHERE, JOIN and ORDER BY columns.
- **Keep the column bare** in WHERE: «played_on >= '2026-01-01'», not «strftime('%Y', played_on) = '2026'».
- **A leading wildcard** such as «LIKE '%Defence'» cannot use an ordinary index — every row must be checked. Consider full-text search for word searches.
- **Select only the columns you need.** Fewer bytes, and maybe a covering index.
- **Test for existence with EXISTS**, which can stop at the first match, rather than counting every match with «COUNT(*) > 0».
- **Keep statistics fresh.** The planner guesses row counts from statistics; run «ANALYZE» after big data changes.

### Keyset pagination
«OFFSET 100000» still reads and throws away 100,000 rows. **Keyset** (or *seek*) pagination remembers where the last page ended and continues from there, which an index can jump to directly:

~~~sql
-- first page
SELECT id, opening, played_on FROM games
ORDER BY played_on, id
LIMIT 4;

-- next page: continue after the last row we saw (2026-02-02, id 4)
SELECT id, opening, played_on FROM games
WHERE (played_on, id) > ('2026-02-02', 4)
ORDER BY played_on, id
LIMIT 4;
~~~

(Row-value comparisons like «(a, b) > (x, y)» work in SQLite 3.15+, PostgreSQL and MySQL.)

### The N+1 problem
An app loads 50 games, then runs one more query per game to fetch the player's name: 51 round trips. One JOIN does the same work in a single query. ORMs make this mistake easy, so watch the query log.`,
        m: ['Guessing at the cause instead of measuring and reading the plan.', 'Using large OFFSET values for deep pages instead of keyset pagination.', 'Running one query per row (N+1) instead of a join.'],
        s: 'Measure, read the plan, change one thing, measure again. Index the right columns, keep them bare in WHERE, select only what you need, use EXISTS, refresh statistics, page with keysets and avoid N+1 queries.',
        q: [
          {
            k: 'out',
            code: R`SELECT id FROM games
WHERE (played_on, id) > ('2026-03-11', 8)
ORDER BY played_on, id
LIMIT 2;`,
            o: ['9\n10', '8\n9', '10\n11', '9'],
            a: 0,
            e: 'Keyset pagination continues after game 8 (played 2026-03-11): the next two by date are games 9 and 10.'
          },
          {
            k: 'out',
            code: R`SELECT EXISTS (SELECT 1 FROM games WHERE moves > 75);`,
            o: ['1', '0', '12', '80'],
            a: 0,
            e: 'Game 12 lasted 80 moves, so at least one row exists. EXISTS returns 1 (true) and can stop at the first match.'
          },
          { k: 'mc', q: 'Why is «LIMIT 20 OFFSET 100000» slow on a big table?', o: ['The database still reads and discards the first 100,000 rows', 'OFFSET disables all indexes', 'LIMIT is applied before ORDER BY', 'It locks the table'], a: 0, e: 'Keyset pagination avoids the wasted work.' },
          { k: 'mc', q: 'What is the N+1 query problem?', o: ['One query for a list, then one extra query per item', 'A query with N+1 joins', 'An index with one column too many', 'A transaction retried N+1 times'], a: 0, e: 'Replace the per-item queries with a single join or IN query.' },
          { k: 'fill', q: 'Refresh the planner\'s statistics after loading lots of data.', code: '___;', a: ['ANALYZE', 'analyze'], e: 'ANALYZE gathers statistics in SQLite and PostgreSQL alike.' },
          {
            k: 'bug',
            code: R`-- games from March 2026, using the index on played_on
SELECT id, opening
FROM games
WHERE strftime('%Y-%m', played_on) = '2026-03';`,
            a: 4,
            e: 'Wrapping played_on in a function hides it from the index, so every row is scanned. A range on the bare column gives the same rows and can use the index.',
            fix: "WHERE played_on >= '2026-03-01' AND played_on < '2026-04-01';"
          }
        ],
        p: {
          task: 'Rewrite this N+1 pattern as one query: "for each game, look up the White player\'s name". Then check its plan.',
          code: R`EXPLAIN QUERY PLAN
SELECT g.id, p.name AS white
FROM games g
JOIN players p ON p.id = g.white_id;

SELECT g.id, p.name AS white
FROM games g
JOIN players p ON p.id = g.white_id
ORDER BY g.id;`
        }
      },
      {
        t: 'Transactions, isolation and concurrency',
        b: R`
Many users change data at once. Databases guarantee **ACID**:
- **Atomicity** — all or nothing.
- **Consistency** — constraints always hold.
- **Isolation** — concurrent transactions do not see each other's half-finished work.
- **Durability** — committed data survives crashes.

### Isolation levels (weakest to strongest)
1. Read uncommitted — can see dirty (uncommitted) data.
2. Read committed — default in PostgreSQL; no dirty reads.
3. Repeatable read — the same row reads the same within a transaction.
4. Serializable — as if transactions ran one at a time.

### The lost update problem
Two clerks read Ada's rating (2810), both add points, both write — one update is lost. Fixes:
~~~sql
-- 1. Do the maths in the database (atomic):
UPDATE players SET rating = rating + 8 WHERE id = 1;

-- 2. Optimistic locking with a version column:
-- UPDATE players SET rating = 2818, version = version + 1
-- WHERE id = 1 AND version = 7;   -- 0 rows updated = someone else won the race

-- 3. Pessimistic locking (PostgreSQL/MySQL):
-- SELECT rating FROM players WHERE id = 1 FOR UPDATE;
~~~

### Deadlocks
Two transactions each wait for a lock the other holds. Databases detect this and abort one; your app should **retry**. Access tables in a consistent order to reduce deadlocks.

### Optimistic locking, step by step
You can try it here. SQLite's «changes()» returns how many rows the last statement changed — your app's database driver reports the same number:

~~~sql
ALTER TABLE players ADD COLUMN version INTEGER DEFAULT 1;

-- Clerk A read version 1 and saves first:
UPDATE players SET rating = 2818, version = version + 1 WHERE id = 1 AND version = 1;
SELECT changes() AS clerk_a_rows;     -- 1: success

-- Clerk B also read version 1, saves second:
UPDATE players SET rating = 2830, version = version + 1 WHERE id = 1 AND version = 1;
SELECT changes() AS clerk_b_rows;     -- 0: conflict, reload and try again

SELECT rating, version FROM players WHERE id = 1;
~~~`,
        m: ['Read-modify-write in application code without locking.', 'Very long transactions holding locks.', 'Not retrying on deadlock or serialization errors.'],
        s: 'ACID guarantees, isolation levels, atomic updates, optimistic/pessimistic locking and retries handle concurrency safely.',
        q: [
          { k: 'mc', q: 'Which ACID property means "all or nothing"?', o: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], a: 0, e: 'Atomic = indivisible.' },
          { k: 'mc', q: 'Which isolation level behaves as if transactions ran one at a time?', o: ['Serializable', 'Read committed', 'Read uncommitted', 'Repeatable read'], a: 0, e: 'The strongest level.' },
          { k: 'mc', q: 'Optimistic locking detects conflicts by…', o: ['Checking a version column in the UPDATE\'s WHERE', 'Locking the whole table', 'Using DISTINCT', 'Deleting rows'], a: 0, e: 'If no row matches, someone else changed it.' },
          {
            k: 'out',
            code: R`ALTER TABLE players ADD COLUMN version INTEGER DEFAULT 1;
UPDATE players SET rating = 2600, version = version + 1 WHERE id = 6 AND version = 1;
UPDATE players SET rating = 2700, version = version + 1 WHERE id = 6 AND version = 1;
SELECT rating, version FROM players WHERE id = 6;`,
            o: ['2600 2', '2700 3', '2700 2', '2588 1'],
            a: 0,
            e: 'The first update matches and bumps the version to 2. The second still expects version 1, so it changes nothing.'
          },
          { k: 'fill', q: 'Lock the row you are about to change (PostgreSQL/MySQL).', code: 'SELECT rating FROM players WHERE id = 1 FOR ___;', a: ['UPDATE', 'update'], e: 'SELECT … FOR UPDATE holds a row lock until the transaction ends.' },
          {
            k: 'bug',
            code: R`-- optimistic save of a new rating
UPDATE players
SET rating = 2818
WHERE id = 1 AND version = 7;`,
            a: 3,
            e: 'The version is never increased, so a second writer who also read version 7 will still match and silently overwrite this change.',
            fix: 'SET rating = 2818, version = version + 1'
          }
        ],
        p: {
          task: 'Run a transfer of 10 rating points from Boris to Ada inside a transaction, then roll it back and confirm nothing changed.',
          code: R`BEGIN;
UPDATE players SET rating = rating - 10 WHERE id = 2;
UPDATE players SET rating = rating + 10 WHERE id = 1;
ROLLBACK;
SELECT name, rating FROM players WHERE id IN (1, 2);`
        }
      },
      {
        t: 'Window frames: moving averages and top N',
        b: R`
A window function looks at a **frame** of rows around the current one. You can control that frame exactly.

### ROWS BETWEEN: a moving average
The average of each game and the two before it (by date):

~~~sql
SELECT id, played_on, moves,
       ROUND(AVG(moves) OVER (
         ORDER BY played_on
         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ), 1) AS moving_avg_3
FROM games
ORDER BY played_on;
~~~

Frame boundaries: «UNBOUNDED PRECEDING», «n PRECEDING», «CURRENT ROW», «n FOLLOWING», «UNBOUNDED FOLLOWING».

### The default frame surprise
With ORDER BY and no frame, the default is «RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW». RANGE treats rows with the **same** ORDER BY value as one step, so ties get the same running total. Use «ROWS» when you want one step per row. The same default explains why «LAST_VALUE» often returns the current row: the frame stops there. Write «ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING» to see the whole partition.

### Top N per group
Window functions cannot go in WHERE, because WHERE runs first. Compute the rank in a CTE, then filter:

~~~sql
WITH ranked AS (
  SELECT title, name, rating,
         ROW_NUMBER() OVER (PARTITION BY title ORDER BY rating DESC) AS rn
  FROM players
  WHERE title IS NOT NULL
)
SELECT title, name, rating
FROM ranked
WHERE rn <= 2
ORDER BY title, rn;
~~~

### More tools
- «NTILE(4)» splits rows into four nearly equal buckets (quartiles).
- «PERCENT_RANK()» and «CUME_DIST()» give relative positions from 0 to 1.
- A named «WINDOW w AS (…)» clause avoids repeating the same OVER definition.

~~~sql
SELECT name, rating,
       NTILE(2) OVER w   AS half,
       RANK()   OVER w   AS place
FROM players
WINDOW w AS (ORDER BY rating DESC)
ORDER BY rating DESC;
~~~`,
        m: ['Relying on the default RANGE frame when there are ties in the ORDER BY column.', 'Expecting LAST_VALUE to return the last row of the partition without widening the frame.', 'Putting a window function in WHERE instead of filtering in an outer query.'],
        s: 'Frames (ROWS/RANGE BETWEEN …) control which rows a window function sees. The default frame stops at the current row and groups ties. Filter window results in an outer query, and name repeated windows with WINDOW.',
        q: [
          {
            k: 'out',
            code: R`SELECT result, COUNT(*) OVER (ORDER BY result)
FROM games
WHERE id IN (1, 3, 7)
ORDER BY result;`,
            o: ['0-1 2\n0-1 2\n1-0 3', '0-1 1\n0-1 2\n1-0 3', '0-1 3\n0-1 3\n1-0 3', '0-1 2\n1-0 1'],
            a: 0,
            e: 'The default RANGE frame treats the two «0-1» rows as one step, so both see a count of 2.'
          },
          {
            k: 'out',
            code: R`WITH ranked AS (
  SELECT title, name, ROW_NUMBER() OVER (PARTITION BY title ORDER BY rating DESC) AS rn
  FROM players
  WHERE title IS NOT NULL
)
SELECT title, name FROM ranked WHERE rn = 1 ORDER BY title;`,
            o: ['FM Greta Gambit\nGM Ada Rookwell\nIM Elena Castillo', 'GM Ada Rookwell', 'FM Hugo Endgame\nGM Dara Pawnell\nIM Farid Queensby', 'FM Greta Gambit\nIM Elena Castillo'],
            a: 0,
            e: 'The top-rated player in each title partition gets row number 1.'
          },
          { k: 'mc', q: 'What does «ROWS BETWEEN 2 PRECEDING AND CURRENT ROW» include?', o: ['The current row and the two rows before it', 'Only the two previous rows', 'Every row so far', 'The current row and the two after it'], a: 0, e: 'A three-row sliding window ending at the current row.' },
          { k: 'mc', q: 'Why can you not write «WHERE ROW_NUMBER() OVER (…) <= 3»?', o: ['WHERE runs before window functions are calculated', 'ROW_NUMBER only works in ORDER BY', 'Window functions return text', 'It works in every database'], a: 0, e: 'Compute the window in a CTE or subquery, then filter it outside.' },
          { k: 'fill', q: 'Make the frame cover the whole partition.', code: 'LAST_VALUE(name) OVER (ORDER BY rating ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED ___)', a: ['FOLLOWING', 'following'], e: 'UNBOUNDED FOLLOWING extends the frame to the last row.' },
          {
            k: 'bug',
            code: R`-- 3-game moving average of moves
SELECT id, AVG(moves) OVER (
  ORDER BY played_on
  ROWS BETWEEN 3 PRECEDING AND CURRENT ROW
) AS moving_avg
FROM games;`,
            a: 4,
            e: '3 PRECEDING plus the current row is a 4-game window. A 3-game average needs 2 PRECEDING.',
            fix: '  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW'
          }
        ],
        p: {
          task: 'For each game in date order, show the moves, the running total of moves and the longest game so far.',
          code: R`SELECT id, played_on, moves,
       SUM(moves) OVER w AS running_total,
       MAX(moves) OVER w AS longest_so_far
FROM games
WINDOW w AS (ORDER BY played_on ROWS UNBOUNDED PRECEDING)
ORDER BY played_on;`
        }
      },
      {
        t: 'Advanced patterns: recursion, upsert and pivots',
        b: R`
### Recursive CTEs
Generate sequences or walk hierarchies:
~~~sql
WITH RECURSIVE ranks(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM ranks WHERE n < 8
)
SELECT group_concat('a' || n, ' ') AS a_file FROM ranks;
~~~

### Upsert: insert or update
~~~sql
CREATE TABLE ratings_cache (player_id INTEGER PRIMARY KEY, rating INTEGER);
INSERT INTO ratings_cache VALUES (1, 2810);
INSERT INTO ratings_cache (player_id, rating) VALUES (1, 2825)
  ON CONFLICT (player_id) DO UPDATE SET rating = excluded.rating;
SELECT * FROM ratings_cache;
~~~
(PostgreSQL and SQLite use «ON CONFLICT»; MySQL uses «ON DUPLICATE KEY UPDATE»; others use «MERGE».)

### Pivot with conditional aggregation
~~~sql
SELECT opening,
       SUM(result = '1-0')     AS white_wins,
       SUM(result = '0-1')     AS black_wins,
       SUM(result = '1/2-1/2') AS draws
FROM games
GROUP BY opening
ORDER BY opening;
~~~
(In SQLite a comparison is 1 or 0, so SUM counts matches. Portable SQL: «SUM(CASE WHEN … THEN 1 ELSE 0 END)».)

### Architecture patterns
Use views for reporting, materialised views (PostgreSQL) for expensive summaries, and read replicas for heavy read traffic.`,
        m: ['Recursive CTEs without a stopping condition.', 'Read-then-insert races instead of an atomic upsert.', 'Relying on database-specific tricks in code meant to be portable.'],
        s: 'Recursive CTEs generate and traverse, upserts insert-or-update atomically, and conditional aggregation pivots rows into columns.',
        q: [
          { k: 'mc', q: 'What does «excluded.rating» refer to in an upsert?', o: ['The value you tried to insert', 'The old value', 'A deleted row', 'A default'], a: 0, e: 'excluded is the proposed row.' },
          { k: 'mc', q: 'What must every recursive CTE have?', o: ['A condition that eventually stops the recursion', 'An index', 'A JOIN', 'A LIMIT 1'], a: 0, e: 'Otherwise it loops forever (or until a limit).' },
          { k: 'mc', q: 'How many white wins were there in the Sicilian Defence games?', o: ['1', '0', '2', '3'], a: 0, e: 'Game 4 (1-0); game 2 was a draw and game 11 was 0-1.' },
          {
            k: 'out',
            code: R`CREATE TABLE cache (player_id INTEGER PRIMARY KEY, rating INTEGER);
INSERT INTO cache VALUES (1, 2810);
INSERT INTO cache VALUES (1, 2825) ON CONFLICT (player_id) DO UPDATE SET rating = excluded.rating;
INSERT INTO cache VALUES (2, 2765) ON CONFLICT (player_id) DO UPDATE SET rating = excluded.rating;
SELECT player_id, rating FROM cache ORDER BY player_id;`,
            o: ['1 2825\n2 2765', '1 2810\n2 2765', '1 2825', '1 2810\n1 2825\n2 2765'],
            a: 0,
            e: 'Player 1 already existed, so the upsert updated the rating. Player 2 was new, so it was inserted.'
          },
          {
            k: 'out',
            code: R`SELECT SUM(result = '1-0'), SUM(result = '0-1'), SUM(result = '1/2-1/2')
FROM games
WHERE opening = 'Italian Game';`,
            o: ['1 0 1', '2 0 0', '1 1 0', '0 0 2'],
            a: 0,
            e: 'Game 8 was a White win and game 12 a draw.'
          },
          {
            k: 'bug',
            code: R`WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x + 1 FROM n
)
SELECT x FROM n LIMIT 8;`,
            a: 4,
            e: 'The recursive step has no stopping condition. The outer LIMIT happens to stop SQLite, but other databases (and any query without the LIMIT) would loop forever. Stop inside the CTE.',
            fix: '  SELECT x + 1 FROM n WHERE x < 8'
          }
        ],
        p: {
          task: 'Use a recursive CTE to list all 64 squares (a1 … h8).',
          code: R`WITH RECURSIVE f(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM f WHERE i < 7),
               r(j) AS (SELECT 1 UNION ALL SELECT j + 1 FROM r WHERE j < 8)
SELECT COUNT(*) AS squares, group_concat(substr('abcdefgh', i + 1, 1) || j, ' ') AS list
FROM f, r;`
        }
      },
      {
        t: 'Recursive CTEs: walking trees and filling gaps',
        b: R`
A recursive CTE has two parts joined by «UNION ALL»:
1. The **anchor** — the starting rows.
2. The **recursive step** — a query that refers to the CTE itself and produces the next rows from the previous ones.

The database repeats step 2 until it produces no new rows.

### Walking a tree
Club members mentor one another. Each row points to the player's mentor — a classic **hierarchy** (like an organisation chart):

~~~sql
CREATE TABLE mentors (student_id INTEGER PRIMARY KEY, mentor_id INTEGER);
INSERT INTO mentors VALUES (3, 1), (4, 1), (6, 3), (7, 4), (9, 7), (10, 9);

WITH RECURSIVE tree(id, depth, path) AS (
  SELECT 1, 0, 'Ada Rookwell'                          -- anchor: the root
  UNION ALL
  SELECT m.student_id, t.depth + 1, t.path || ' > ' || p.name
  FROM mentors m
  JOIN tree t    ON m.mentor_id = t.id                 -- children of rows found so far
  JOIN players p ON p.id = m.student_id
)
SELECT depth, path FROM tree ORDER BY path;
~~~

Walking **up** the tree works the same way: start at a student and repeatedly join to their mentor.

### Filling gaps in dates
Reports often need a row for every day, even days with no games. Generate the days, then LEFT JOIN the real data:

~~~sql
WITH RECURSIVE days(d) AS (
  SELECT '2026-03-08'
  UNION ALL
  SELECT date(d, '+1 day') FROM days WHERE d < '2026-03-14'
)
SELECT d AS day, COUNT(g.id) AS games
FROM days
LEFT JOIN games g ON g.played_on = d
GROUP BY d
ORDER BY d;
~~~

### Guarding against cycles
If the data contains a loop (A mentors B, B mentors A), a recursive CTE with UNION ALL never ends. Protect yourself with a depth limit («WHERE depth < 20»), or with UNION, which drops rows already seen. PostgreSQL 14+ also has a «CYCLE» clause.

PostgreSQL uses the same «WITH RECURSIVE»; SQL Server writes just «WITH» but supports recursion too.`,
        m: ['Forgetting the stopping condition, or forgetting that cyclic data needs one.', 'Joining the recursive step to the base table instead of to the CTE itself.', 'Using recursion where a simple join or window function would do.'],
        s: 'A recursive CTE has an anchor and a recursive step joined by UNION ALL. Use it to walk hierarchies, generate series such as calendars, and always guard against cycles.',
        q: [
          {
            k: 'out',
            code: R`WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x * 2 FROM n WHERE x < 64
)
SELECT group_concat(x, ' ') FROM n;`,
            o: ['1 2 4 8 16 32 64', '1 2 4 8 16 32', '2 4 8 16 32 64 128', '1 2 3 4 5 6 7'],
            a: 0,
            e: 'The step doubles x while x < 64. When x reaches 64 the condition fails, so 64 is the last row.'
          },
          {
            k: 'out',
            code: R`CREATE TABLE mentors (student_id INTEGER PRIMARY KEY, mentor_id INTEGER);
INSERT INTO mentors VALUES (3, 1), (4, 1), (6, 3), (7, 4), (9, 7), (10, 9);
WITH RECURSIVE up(id, steps) AS (
  SELECT 10, 0
  UNION ALL
  SELECT m.mentor_id, up.steps + 1 FROM mentors m JOIN up ON m.student_id = up.id
)
SELECT MAX(steps) FROM up;`,
            o: ['4', '5', '3', '6'],
            a: 0,
            e: 'Jonas (10) → Ines (9) → Greta (7) → Dara (4) → Ada (1): four steps to the top.'
          },
          { k: 'mc', q: 'What are the two parts of a recursive CTE?', o: ['An anchor query and a recursive step, joined by UNION ALL', 'A SELECT and a DELETE', 'Two separate tables', 'A trigger and a view'], a: 0, e: 'The anchor seeds the result; the step builds new rows from the previous ones.' },
          { k: 'mc', q: 'Why LEFT JOIN a generated list of days to the games table?', o: ['So days with no games still appear with a count of 0', 'To make the query faster', 'Because recursive CTEs cannot use INNER JOIN', 'To remove duplicate games'], a: 0, e: 'The calendar supplies every day; LEFT JOIN keeps those with no match.' },
          { k: 'fill', q: 'Start a recursive CTE.', code: 'WITH ___ n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 5) SELECT x FROM n;', a: ['RECURSIVE', 'recursive'], e: 'SQLite and PostgreSQL require WITH RECURSIVE for self-referencing CTEs.' },
          {
            k: 'bug',
            code: R`WITH RECURSIVE tree(id, depth) AS (
  SELECT 1, 0
  UNION ALL
  SELECT m.student_id, depth + 1 FROM mentors m JOIN tree t ON m.student_id = t.id
)
SELECT id FROM tree;`,
            a: 4,
            e: 'To find children, join each mentor_id to rows already in the tree. Matching student_id to t.id finds nothing new (or the same row again).',
            fix: '  SELECT m.student_id, depth + 1 FROM mentors m JOIN tree t ON m.mentor_id = t.id'
          }
        ],
        p: {
          task: 'List every day in January 2026 that had at least one game, plus the empty days in between, from the 13th to the 17th.',
          code: R`WITH RECURSIVE days(d) AS (
  SELECT '2026-01-13'
  UNION ALL
  SELECT date(d, '+1 day') FROM days WHERE d < '2026-01-17'
)
SELECT d, COUNT(g.id) AS games
FROM days LEFT JOIN games g ON g.played_on = d
GROUP BY d
ORDER BY d;`
        }
      },
      {
        t: 'JSON and semi-structured data',
        b: R`
Not all data fits neat columns. Settings, API responses and event logs are often **JSON**. Modern databases can store JSON and query inside it.

### Reading JSON in SQLite
SQLite keeps JSON as text and offers functions to work with it:

~~~sql
SELECT json_extract('{"player": "Ada", "clock": {"white": 300, "black": 287}}', '$.clock.black') AS black_seconds,
       json_extract('["e4", "e5", "Nf3"]', '$[2]')  AS third_move,
       json_array_length('["e4", "e5", "Nf3"]')    AS moves;
~~~

Paths start at «$»: «.key» goes into an object and «[n]» into an array (counting from 0). SQLite 3.38+ and PostgreSQL also offer the «->» and «->>» operators.

### Building JSON
Turn rows into JSON for an API:

~~~sql
SELECT json_object('name', name, 'rating', rating) AS player_json
FROM players
WHERE title = 'IM'
ORDER BY rating DESC;

SELECT json_group_array(name) AS gm_names
FROM (SELECT name FROM players WHERE title = 'GM' ORDER BY rating DESC);
~~~

### Turning JSON into rows
«json_each» is a **table-valued function**: it turns an array into rows you can query:

~~~sql
SELECT key AS ply, value AS move
FROM json_each('["e4", "c5", "Nf3", "d6"]')
ORDER BY key;
~~~

### PostgreSQL's jsonb
PostgreSQL has a binary «jsonb» type that can be indexed:

~~~sql norun
-- PostgreSQL
CREATE TABLE events (id serial PRIMARY KEY, data jsonb);
CREATE INDEX ON events USING GIN (data);
SELECT data->>'player' FROM events WHERE data @> '{"type": "resign"}';
~~~

### When to use JSON
Use it for truly flexible or rarely queried data. If you filter, join or constrain on a field all the time, give it a real column: you get types, constraints, foreign keys and simpler indexes.`,
        m: ['Storing everything in one JSON column and losing types, constraints and easy joins.', 'Counting JSON array positions from 1 — they start at 0.', 'Forgetting that JSON keys are case-sensitive: «$.Player» is not «$.player».'],
        s: 'SQLite\'s json_extract, json_object, json_group_array and json_each (and PostgreSQL\'s jsonb) let you read, build and unpack JSON in SQL. Use JSON for flexible extras; keep core fields as real columns.',
        q: [
          {
            k: 'out',
            code: R`SELECT json_extract('{"a": {"b": [10, 20, 30]}}', '$.a.b[1]');`,
            o: ['20', '10', '30', '[10, 20, 30]'],
            a: 0,
            e: 'Array positions start at 0, so [1] is the second element.'
          },
          {
            k: 'out',
            code: R`SELECT json_object('name', name, 'rating', rating)
FROM players
WHERE id = 8;`,
            o: ['{"name":"Hugo Endgame","rating":2350}', '{"name":"Hugo Endgame","rating":"2350"}', 'Hugo Endgame 2350', "{'name': 'Hugo Endgame', 'rating': 2350}"],
            a: 0,
            e: 'json_object builds compact JSON; the integer stays a number, the text gets double quotes.'
          },
          { k: 'mc', q: 'What does json_each do?', o: ['Turns each element of a JSON array or object into a row', 'Validates every JSON column', 'Adds a key to each object', 'Converts a table to JSON'], a: 0, e: 'It is a table-valued function you use in FROM.' },
          { k: 'mc', q: 'When should a JSON field become a real column?', o: ['When you filter, join or constrain on it often', 'Never — JSON is always better', 'Only when it holds text', 'When the JSON is longer than 100 characters'], a: 0, e: 'Real columns give types, constraints and simple indexes.' },
          { k: 'fill', q: 'Collect the names into one JSON array.', code: "SELECT ___(name) FROM players WHERE title = 'FM';", a: ['json_group_array', 'JSON_GROUP_ARRAY'], e: 'json_group_array aggregates values into a JSON array.' },
          {
            k: 'bug',
            code: R`-- the first move of the game
SELECT json_extract('["e4", "e5", "Nf3"]', '$[1]') AS first_move;`,
            a: 2,
            e: 'JSON arrays count from 0, so $[1] returns «e5», the second move.',
            fix: "SELECT json_extract('[\"e4\", \"e5\", \"Nf3\"]', '$[0]') AS first_move;"
          }
        ],
        p: {
          task: 'Build one JSON object per opening with its name and ECO code, then unpack a JSON list of moves into numbered rows.',
          code: R`SELECT json_object('opening', name, 'eco', eco) AS doc
FROM openings
ORDER BY eco;

SELECT key + 1 AS move_no, value AS move
FROM json_each('["d4", "Nf6", "c4", "g6"]')
ORDER BY key;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword prefix shows the execution plan in PostgreSQL with real timings?', o: ['EXPLAIN ANALYZE', 'DESCRIBE', 'SHOW PLAN', 'TRACE'], a: 0, e: 'EXPLAIN ANALYZE runs the query and reports timings.' },
      { k: 'mc', q: 'Two transactions waiting on each other\'s locks is a…', o: ['Deadlock', 'Dirty read', 'Phantom read', 'Cartesian product'], a: 0, e: 'The database aborts one; retry it.' },
      { k: 'mc', q: 'Which index best serves «WHERE country = ? AND rating > ?»?', o: ['(country, rating)', '(rating, country)', '(rating) only', '(name)'], a: 0, e: 'Equality column first, range column second.' },
      { k: 'mc', q: 'What is keyset pagination?', o: ['Continuing after the last row seen, using a WHERE on the sort key', 'Using OFFSET with a large number', 'Splitting a table into pages on disk', 'Paging with a primary key lookup per row'], a: 0, e: 'It avoids reading and discarding all the earlier rows.' },
      { k: 'mc', q: 'Which isolation problem lets a transaction see another\'s uncommitted changes?', o: ['Dirty read', 'Lost update', 'Deadlock', 'Phantom read'], a: 0, e: 'Only the Read uncommitted level allows dirty reads.' },
      {
        k: 'out',
        code: R`SELECT id, moves, SUM(moves) OVER (ORDER BY played_on ROWS BETWEEN 1 PRECEDING AND CURRENT ROW)
FROM games
WHERE id <= 3
ORDER BY id;`,
        o: ['1 41 41\n2 63 104\n3 38 101', '1 41 41\n2 63 104\n3 38 142', '1 41 104\n2 63 101\n3 38 38', '1 41 41\n2 63 63\n3 38 38'],
        a: 0,
        e: 'Each sum covers the current game and the one before: 41, 41 + 63, 63 + 38.'
      },
      {
        k: 'out',
        code: R`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 5)
SELECT SUM(x) FROM n;`,
        o: ['15', '10', '5', '21'],
        a: 0,
        e: 'The CTE produces 1 to 5, and 1 + 2 + 3 + 4 + 5 = 15.'
      },
      {
        k: 'out',
        code: R`SELECT value FROM json_each('["Nf3", "d5", "g3"]') WHERE key = 2;`,
        o: ['g3', 'd5', 'Nf3', '2'],
        a: 0,
        e: 'Keys of a JSON array are its positions from 0, so key 2 is the third element.'
      },
      {
        k: 'out',
        code: R`CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER);
INSERT INTO stock VALUES ('board', 5);
INSERT INTO stock VALUES ('board', 3) ON CONFLICT (item) DO UPDATE SET qty = qty + excluded.qty;
SELECT qty FROM stock;`,
        o: ['8', '3', '5', 'Error'],
        a: 0,
        e: '«qty» is the existing 5 and «excluded.qty» is the 3 we tried to insert: 5 + 3.'
      },
      { k: 'fill', q: 'Build an index on an expression so this search can use it.', code: "CREATE INDEX idx_upper ON players(___(name)); SELECT id FROM players WHERE upper(name) = 'ADA ROOKWELL';", a: ['upper', 'UPPER'], e: 'The index expression must match the expression in WHERE.' },
      { k: 'fill', q: 'Name a window once and reuse it.', code: 'SELECT RANK() OVER w, NTILE(2) OVER w FROM players ___ w AS (ORDER BY rating DESC);', a: ['WINDOW', 'window'], e: 'The WINDOW clause defines named windows.' },
      {
        k: 'bug',
        code: R`-- the top three players, best first
WITH ranked AS (
  SELECT name, RANK() OVER (ORDER BY rating DESC) AS r
  FROM players
)
SELECT name FROM ranked WHERE r <= 3
ORDER BY r DESC;`,
        a: 7,
        e: 'The intention is the top three from first to third, but «DESC» lists them from third to first.',
        fix: 'ORDER BY r;'
      },
      {
        k: 'bug',
        code: R`-- find openings whose name ends in "Defence", using the index on opening
CREATE INDEX idx_opening ON games(opening);
SELECT DISTINCT opening FROM games WHERE opening = '%Defence';`,
        a: 3,
        e: '«=» compares literally, so it looks for the text «%Defence» and finds nothing. Wildcards need LIKE (and a leading % means the index cannot help anyway).',
        fix: "SELECT DISTINCT opening FROM games WHERE opening LIKE '%Defence';"
      }
    ]
  });
})();
