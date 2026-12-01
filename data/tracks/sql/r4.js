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
- Foreign keys (most databases do not index them automatically).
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
          { k: 'fill', q: 'See how SQLite will run a query.', code: '___ QUERY PLAN SELECT * FROM games WHERE id = 3;', a: ['EXPLAIN', 'explain'], e: 'EXPLAIN QUERY PLAN.' }
        ],
        p: {
          task: 'Compare the plan for a query on players.rating before and after creating an index.',
          code: R`EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;
CREATE INDEX idx_players_rating ON players(rating);
EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;`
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
Two transactions each wait for a lock the other holds. Databases detect this and abort one; your app should **retry**. Access tables in a consistent order to reduce deadlocks.`,
        m: ['Read-modify-write in application code without locking.', 'Very long transactions holding locks.', 'Not retrying on deadlock or serialization errors.'],
        s: 'ACID guarantees, isolation levels, atomic updates, optimistic/pessimistic locking and retries handle concurrency safely.',
        q: [
          { k: 'mc', q: 'Which ACID property means "all or nothing"?', o: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], a: 0, e: 'Atomic = indivisible.' },
          { k: 'mc', q: 'Which isolation level behaves as if transactions ran one at a time?', o: ['Serializable', 'Read committed', 'Read uncommitted', 'Repeatable read'], a: 0, e: 'The strongest level.' },
          { k: 'mc', q: 'Optimistic locking detects conflicts by…', o: ['Checking a version column in the UPDATE\'s WHERE', 'Locking the whole table', 'Using DISTINCT', 'Deleting rows'], a: 0, e: 'If no row matches, someone else changed it.' }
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
          { k: 'mc', q: 'How many white wins were there in the Sicilian Defence games?', o: ['1', '0', '2', '3'], a: 0, e: 'Game 4 (1-0); game 2 was a draw and game 11 was 0-1.' }
        ],
        p: {
          task: 'Use a recursive CTE to list all 64 squares (a1 … h8).',
          code: R`WITH RECURSIVE f(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM f WHERE i < 7),
               r(j) AS (SELECT 1 UNION ALL SELECT j + 1 FROM r WHERE j < 8)
SELECT COUNT(*) AS squares, group_concat(substr('abcdefgh', i + 1, 1) || j, ' ') AS list
FROM f, r;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which keyword prefix shows the execution plan in PostgreSQL with real timings?', o: ['EXPLAIN ANALYZE', 'DESCRIBE', 'SHOW PLAN', 'TRACE'], a: 0, e: 'EXPLAIN ANALYZE runs the query and reports timings.' },
      { k: 'mc', q: 'Two transactions waiting on each other\'s locks is a…', o: ['Deadlock', 'Dirty read', 'Phantom read', 'Cartesian product'], a: 0, e: 'The database aborts one; retry it.' }
    ]
  });
})();
