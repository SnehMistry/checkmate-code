/* SQL — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'JOINs: combining tables',
        b: R`
The «games» table stores player **ids**, not names. To show names, **join** the tables.

~~~sql
SELECT g.id, w.name AS white, b.name AS black, g.result
FROM games AS g
JOIN players AS w ON w.id = g.white_id
JOIN players AS b ON b.id = g.black_id
ORDER BY g.id;
~~~
Short **aliases** («g», «w», «b») keep queries readable. We join «players» twice because each game has two players.

### Types of joins
- «INNER JOIN» (just «JOIN») — only rows with a match on both sides.
- «LEFT JOIN» — every row from the left table, with NULLs when the right side has no match.
- «RIGHT JOIN» / «FULL OUTER JOIN» — supported in SQLite 3.39+ and most other databases.

~~~sql
-- Every opening, even those never played
SELECT o.name, COUNT(g.id) AS times_played
FROM openings o
LEFT JOIN games g ON g.opening = o.name
GROUP BY o.name
ORDER BY times_played DESC;
~~~
(The English Opening shows 0 — it is in «openings» but not in «games».)`,
        m: ['Forgetting the ON condition (creates every combination — a \'cartesian product\').', 'Using INNER JOIN when you need rows without matches (use LEFT JOIN).', 'COUNT(*) instead of COUNT(right_table.id) after a LEFT JOIN (counts the NULL row as 1).'],
        s: 'JOIN combines tables on matching keys; LEFT JOIN keeps unmatched rows from the left; aliases keep queries tidy.',
        q: [
          { k: 'mc', q: 'Which join keeps all openings even if they were never played?', o: ['openings LEFT JOIN games', 'openings INNER JOIN games', 'games INNER JOIN openings', 'CROSS JOIN'], a: 0, e: 'LEFT JOIN keeps every row from the left table.' },
          { k: 'mc', q: 'Which opening in the openings table was never played?', o: ['English Opening', 'Ruy Lopez', 'Caro-Kann', 'Scandinavian'], a: 0, e: 'Only the English Opening has no games.' },
          { k: 'fill', q: 'Complete the join condition.', code: 'SELECT * FROM games g JOIN players p ___ p.id = g.white_id;', a: ['ON', 'on'], e: 'JOIN … ON condition.' }
        ],
        p: {
          task: 'List every game Ada Rookwell played as White, with her opponent\'s name.',
          code: R`SELECT g.played_on, b.name AS opponent, g.result
FROM games g
JOIN players w ON w.id = g.white_id
JOIN players b ON b.id = g.black_id
WHERE w.name = 'Ada Rookwell';`
        }
      },
      {
        t: 'NULLs, constraints and errors',
        b: R`
«NULL» means "unknown" or "missing". It is not zero and not an empty string.

~~~sql
SELECT name FROM players WHERE country IS NULL;      -- correct
SELECT name FROM players WHERE country = NULL;       -- returns nothing!
~~~
Any comparison with NULL gives *unknown*, which is not true. Use «IS NULL» and «IS NOT NULL».

### Constraints protect your data
~~~sql
CREATE TABLE clubs (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL UNIQUE,
  city    TEXT,
  founded INTEGER CHECK (founded > 1800)
);
INSERT INTO clubs (name, city, founded) VALUES ('Knight Owls', 'Oslo', 1921);
INSERT INTO clubs (name, city, founded) VALUES ('Knight Owls', 'Bergen', 1950);  -- fails: UNIQUE
~~~
Run it and read the error message — the database refuses bad data. Common constraints: «PRIMARY KEY», «NOT NULL», «UNIQUE», «CHECK», «FOREIGN KEY ... REFERENCES».

(In SQLite, foreign keys are only enforced after «PRAGMA foreign_keys = ON;».)`,
        m: ['Writing = NULL instead of IS NULL.', 'Assuming NULL + 1 is 1 (it is NULL).', 'Relying on the application alone to keep data valid — use constraints.'],
        s: 'NULL is unknown: test it with IS NULL. Constraints (PRIMARY KEY, NOT NULL, UNIQUE, CHECK, FOREIGN KEY) stop bad data.',
        q: [
          { k: 'mc', q: 'What is «NULL = NULL» in SQL?', o: ['Unknown (NULL), not true', 'True', 'False', 'An error'], a: 0, e: 'Use IS NULL to test for NULL.' },
          { k: 'mc', q: 'Which player has no country recorded?', o: ['Jonas Zugzwang', 'Ines Fianchetto', 'Hugo Endgame', 'Nobody'], a: 0, e: 'Jonas has country NULL.' },
          {
            k: 'bug',
            code: R`SELECT name
FROM players
WHERE title = NULL;`,
            a: 3,
            e: '«= NULL» is never true. Use «IS NULL».',
            fix: 'WHERE title IS NULL;'
          }
        ],
        p: {
          task: 'Show every player\'s title, displaying "untitled" for NULLs.',
          code: R`SELECT name, COALESCE(title, 'untitled') AS title
FROM players;`
        }
      },
      {
        t: 'Changing data: INSERT, UPDATE, DELETE and transactions',
        b: R`
~~~sql
INSERT INTO players (name, country, rating, born, title)
VALUES ('Kira Castle', 'JP', 2450, 2001, 'IM');

UPDATE players
SET rating = rating + 15
WHERE name = 'Kira Castle';

DELETE FROM games WHERE moves < 30;

SELECT name, rating FROM players WHERE name = 'Kira Castle';
SELECT COUNT(*) AS games_left FROM games;
~~~

### ⚠ Always use WHERE with UPDATE and DELETE
«DELETE FROM games;» deletes **every** game. Check with a SELECT using the same WHERE first.

### Transactions: all or nothing
A **transaction** groups changes so they all succeed or none do — like a move that is only legal if both the king and rook move when castling.

~~~sql
BEGIN;
UPDATE players SET rating = rating + 8 WHERE id = 1;
UPDATE players SET rating = rating - 8 WHERE id = 2;
COMMIT;            -- or ROLLBACK; to undo both
SELECT name, rating FROM players WHERE id IN (1, 2);
~~~

«INSERT ... RETURNING id» (SQLite 3.35+, PostgreSQL) returns the new row's values.`,
        m: ['UPDATE or DELETE without WHERE.', 'Not using a transaction for related changes.', 'Inserting values in the wrong column order — always list the columns.'],
        s: 'INSERT adds rows, UPDATE changes them, DELETE removes them — always with a WHERE. Transactions (BEGIN/COMMIT/ROLLBACK) keep related changes atomic.',
        q: [
          { k: 'mc', q: 'What does «DELETE FROM games;» do?', o: ['Deletes every row in games', 'Deletes the table structure', 'Nothing without WHERE', 'Deletes one row'], a: 0, e: 'No WHERE means all rows.' },
          { k: 'mc', q: 'What does ROLLBACK do?', o: ['Undoes all changes since BEGIN', 'Repeats the transaction', 'Saves changes', 'Deletes the database'], a: 0, e: 'Nothing in the transaction is kept.' },
          { k: 'fill', q: 'Increase Ada\'s rating by 10.', code: 'UPDATE players ___ rating = rating + 10 WHERE id = 1;', a: ['SET', 'set'], e: 'UPDATE … SET … WHERE.' }
        ],
        p: {
          task: 'Add yourself as a player, then give yourself a 50-point bonus, and show your row.',
          code: R`INSERT INTO players (name, country, rating, born) VALUES ('You', 'GB', 800, 2012);
UPDATE players SET rating = rating + 50 WHERE name = 'You';
SELECT * FROM players WHERE name = 'You';`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'How many games did Ada Rookwell (id 1) play in total, as White or Black?', o: ['4', '3', '5', '6'], a: 0, e: 'Games 1 and 10 as White, games 2 and 11 as Black.' },
      { k: 'mc', q: 'Which constraint stops two clubs having the same name?', o: ['UNIQUE', 'CHECK', 'DEFAULT', 'NOT NULL'], a: 0, e: 'UNIQUE forbids duplicates.' }
    ]
  });
})();
