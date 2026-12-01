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
          { k: 'fill', q: 'Complete the join condition.', code: 'SELECT * FROM games g JOIN players p ___ p.id = g.white_id;', a: ['ON', 'on'], e: 'JOIN … ON condition.' },
          {
            k: 'out',
            code: R`SELECT p.name
FROM games g
JOIN players p ON p.id = g.white_id
WHERE g.id = 7;`,
            o: ['Greta Gambit', 'Hugo Endgame', 'Ada Rookwell', '7'],
            a: 0,
            e: 'Game 7 has white_id 7, which belongs to Greta Gambit.'
          },
          {
            k: 'bug',
            code: R`-- each game with the name of the player who had White
SELECT g.id, p.name AS white
FROM games g
JOIN players p ON p.id = g.black_id;`,
            a: 4,
            e: 'The join matches the Black player\'s id, so every "white" name is really the Black player.',
            fix: 'JOIN players p ON p.id = g.white_id;'
          },
          { k: 'mc', q: 'Why join «players» twice when listing both players of a game?', o: ['Each game refers to two different players (White and Black)', 'SQL needs every table twice', 'To remove duplicates', 'Because the first join is ignored'], a: 0, e: 'Each copy, with its own alias, matches a different id column.' }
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
        t: 'Self joins, cross joins and many tables',
        b: R`
### Joining three tables
Joins chain: each «JOIN … ON» adds one more table. Here every game gets both player names **and** the opening's ECO code from «openings»:

~~~sql
SELECT g.id, w.name AS white, b.name AS black, o.eco
FROM games g
JOIN players  w ON w.id = g.white_id
JOIN players  b ON b.id = g.black_id
JOIN openings o ON o.name = g.opening
ORDER BY g.id;
~~~

### Self joins
A **self join** joins a table to itself, with two aliases. Which pairs of players are within 50 rating points of each other?

~~~sql
SELECT a.name AS player, b.name AS rival, ABS(a.rating - b.rating) AS gap
FROM players a
JOIN players b ON a.id < b.id
              AND ABS(a.rating - b.rating) <= 50
ORDER BY gap;
~~~

«a.id < b.id» stops a player being paired with themselves and stops each pair appearing twice (Ada–Boris and Boris–Ada).

### CROSS JOIN: every combination
A «CROSS JOIN» pairs every row with every row — the **cartesian product**. Useful for a round-robin schedule:

~~~sql
SELECT COUNT(*) AS pairings
FROM players a
CROSS JOIN players b
WHERE a.id < b.id;          -- 10 players give 45 pairings
~~~

### The row-multiplication trap
Joins multiply rows: a player with 4 games appears 4 times. If you then «SUM(rating)» you count the rating 4 times. Before aggregating after a join, ask: "How many rows does each thing have now?"`,
        m: ['Forgetting «a.id < b.id» (or «<>») in a self join, so players pair with themselves and each pair appears twice.', 'Writing a join condition that does not link the tables, which silently becomes a cross join.', 'Summing values after a join that has multiplied the rows.'],
        s: 'Chain JOINs to combine many tables, join a table to itself with two aliases, use CROSS JOIN for every combination, and watch for rows multiplied by joins.',
        q: [
          {
            k: 'out',
            code: R`SELECT o.eco
FROM games g
JOIN openings o ON o.name = g.opening
WHERE g.id = 7;`,
            o: ['B10', 'C60', 'B20', 'Caro-Kann'],
            a: 0,
            e: 'Game 7 was a Caro-Kann, whose ECO code is B10.'
          },
          {
            k: 'out',
            code: R`SELECT COUNT(*)
FROM players a
CROSS JOIN players b;`,
            o: ['100', '45', '10', '20'],
            a: 0,
            e: 'Without a filter, every one of the 10 rows pairs with every one of the 10 rows: 10 × 10.'
          },
          { k: 'mc', q: 'What is a self join?', o: ['A table joined to itself using two aliases', 'A join without ON', 'A join that deletes duplicates', 'A join inside a function'], a: 0, e: 'Two aliases let one table play two roles, such as player and rival.' },
          { k: 'mc', q: 'Why use «a.id < b.id» rather than «a.id <> b.id» when listing pairs?', o: ['Each pair then appears only once', 'It is faster to type', '«<>» is not valid SQL', 'It includes players paired with themselves'], a: 0, e: '«<>» keeps both Ada–Boris and Boris–Ada; «<» keeps one of them.' },
          { k: 'fill', q: 'Pair every player with every opening.', code: 'SELECT p.name, o.name FROM players p ___ JOIN openings o;', a: ['CROSS', 'cross'], e: 'CROSS JOIN returns every combination of rows.' },
          {
            k: 'bug',
            code: R`-- games where both players come from the same country
SELECT g.id
FROM games g
JOIN players w ON w.id = g.white_id
JOIN players b ON b.id = g.white_id
WHERE w.country = b.country;`,
            a: 5,
            e: 'The second join uses white_id again, so «b» is the same player as «w» and every game matches.',
            fix: 'JOIN players b ON b.id = g.black_id'
          }
        ],
        p: {
          task: 'List every game with the White player\'s name, the Black player\'s name, the opening\'s first moves, and the rating difference between the players.',
          code: R`SELECT g.id,
       w.name AS white,
       b.name AS black,
       o.first_moves,
       w.rating - b.rating AS rating_gap
FROM games g
JOIN players  w ON w.id = g.white_id
JOIN players  b ON b.id = g.black_id
JOIN openings o ON o.name = g.opening
ORDER BY g.id;`
        }
      },
      {
        t: 'Outer joins and finding what is missing',
        b: R`
A **LEFT JOIN** keeps every row from the left table. Where nothing on the right matches, the right-hand columns are NULL. That makes it perfect for finding things that are **missing**.

### The anti-join pattern
"Which openings have never been played?" Keep every opening, then keep only those where no game matched:

~~~sql
SELECT o.name
FROM openings o
LEFT JOIN games g ON g.opening = o.name
WHERE g.id IS NULL;
~~~

This is called an **anti-join**: rows from the left with *no* partner on the right.

### ON versus WHERE in a LEFT JOIN
Conditions about the right-hand table behave differently depending on where you put them:

- In «ON», they decide which right-hand rows can match. Unmatched left rows are still kept.
- In «WHERE», they run *after* the join and throw away the NULL rows — turning your LEFT JOIN back into an INNER JOIN.

"Which players have never won a game with White?"

~~~sql
SELECT p.name
FROM players p
LEFT JOIN games g ON g.white_id = p.id
                 AND g.result = '1-0'     -- part of the match
WHERE g.id IS NULL                         -- no winning White game found
ORDER BY p.name;
~~~

Move «g.result = '1-0'» into the WHERE and the query returns nothing, because a row cannot have «g.id IS NULL» and «g.result = '1-0'» at the same time.

### RIGHT and FULL OUTER JOIN
«A RIGHT JOIN B» keeps every row of B; you can always rewrite it as «B LEFT JOIN A». «FULL OUTER JOIN» keeps unmatched rows from both sides. SQLite supports both since version 3.39; MySQL has RIGHT JOIN but no FULL OUTER JOIN.`,
        m: ['Putting a right-hand condition in WHERE, which silently turns a LEFT JOIN into an INNER JOIN.', 'Testing a nullable right-hand column for IS NULL — test the right table\'s primary key instead.', 'Using COUNT(*) after a LEFT JOIN, which counts the unmatched row as 1.'],
        s: 'LEFT JOIN keeps every left row and fills gaps with NULL. «LEFT JOIN … WHERE right.id IS NULL» finds missing partners; right-hand filters belong in ON.',
        q: [
          {
            k: 'out',
            code: R`SELECT o.name
FROM openings o
LEFT JOIN games g ON g.opening = o.name
WHERE g.id IS NULL;`,
            o: ['English Opening', 'Ruy Lopez', '(no rows)', 'English Opening\nScandinavian'],
            a: 0,
            e: 'Only the English Opening has no game, so only it has NULL in g.id.'
          },
          {
            k: 'out',
            code: R`SELECT o.name, COUNT(g.id)
FROM openings o
LEFT JOIN games g ON g.opening = o.name AND g.moves > 60
GROUP BY o.name
HAVING COUNT(g.id) > 0
ORDER BY o.name;`,
            o: ['Caro-Kann 1\nItalian Game 1\nSicilian Defence 1', 'Caro-Kann 1\nItalian Game 2\nSicilian Defence 3', 'Italian Game 1', 'Caro-Kann 1\nSicilian Defence 1'],
            a: 0,
            e: 'Only games 2 (63, Sicilian), 7 (71, Caro-Kann) and 12 (80, Italian) are longer than 60 moves.'
          },
          { k: 'mc', q: 'What is an anti-join?', o: ['Rows from one table that have no match in another', 'A join that deletes rows', 'A join with two ON clauses', 'The opposite of SELECT'], a: 0, e: 'Typically written as LEFT JOIN … WHERE right.id IS NULL, or with NOT EXISTS.' },
          { k: 'mc', q: 'A LEFT JOIN has «WHERE g.result = \'1-0\'». What happens to left rows with no match?', o: ['They are removed, as in an INNER JOIN', 'They are kept with NULLs', 'They cause an error', 'They are counted twice'], a: 0, e: 'NULL = \'1-0\' is not true, so WHERE discards them.' },
          { k: 'fill', q: 'Keep only openings with no matching game.', code: 'SELECT o.name FROM openings o LEFT JOIN games g ON g.opening = o.name WHERE g.id IS ___;', a: ['NULL', 'null'], e: 'Unmatched rows have NULL in every right-hand column.' },
          {
            k: 'bug',
            code: R`-- players who have never won with White
SELECT p.name
FROM players p
LEFT JOIN games g ON g.white_id = p.id AND g.result = '1-0'
WHERE g.id IS NOT NULL;`,
            a: 5,
            e: '«IS NOT NULL» keeps the players who did find a winning game — the opposite of the question. Missing partners have NULL in g.id.',
            fix: 'WHERE g.id IS NULL;'
          }
        ],
        p: {
          task: 'List every player with the number of games they won as Black — including players with zero.',
          code: R`SELECT p.name, COUNT(g.id) AS black_wins
FROM players p
LEFT JOIN games g ON g.black_id = p.id AND g.result = '0-1'
GROUP BY p.id, p.name
ORDER BY black_wins DESC, p.name;`
        }
      },
      {
        t: 'Subqueries: IN, EXISTS and single values',
        b: R`
A **subquery** is a query in brackets inside another query. The inner one runs to give the outer one something to work with.

### A single value (scalar subquery)
Which players are rated above the club average?

~~~sql
SELECT name, rating
FROM players
WHERE rating > (SELECT AVG(rating) FROM players)
ORDER BY rating DESC;
~~~

The subquery must return exactly one value here. You can also use one in SELECT:

~~~sql
SELECT name,
       rating,
       rating - (SELECT MAX(rating) FROM players) AS behind_leader
FROM players
ORDER BY rating DESC;
~~~

### A list: IN
Who has won a game with the black pieces?

~~~sql
SELECT name
FROM players
WHERE id IN (SELECT black_id FROM games WHERE result = '0-1')
ORDER BY name;
~~~

### EXISTS: is there at least one?
«EXISTS (subquery)» is true when the subquery returns any row. The subquery can refer to the outer row — this is a **correlated subquery**, run (conceptually) once per outer row:

~~~sql
SELECT p.name
FROM players p
WHERE EXISTS (
  SELECT 1 FROM games g
  WHERE g.white_id = p.id AND g.moves > 60
)
ORDER BY p.name;
~~~

«NOT EXISTS» finds rows with no match — another way to write an anti-join. Prefer it to «NOT IN» when the subquery could return NULL (you will see why in the NULL lessons).

### Join or subquery?
Both often work. Use a join when you need columns from both tables; use IN or EXISTS when you only need to *test* for a match, because a join can multiply rows.`,
        m: ['Using «=» with a subquery that returns several rows — use IN.', 'Forgetting to link a correlated subquery to the outer row, so it tests the whole table.', 'Using NOT IN with a subquery that can return NULL.'],
        s: 'Subqueries nest a query in brackets: a scalar subquery gives one value, IN tests membership in a list, and EXISTS / NOT EXISTS test whether a matching row exists.',
        q: [
          {
            k: 'out',
            code: R`SELECT name
FROM players
WHERE id IN (SELECT black_id FROM games WHERE result = '0-1')
ORDER BY name;`,
            o: ['Ada Rookwell\nDara Pawnell\nHugo Endgame', 'Ada Rookwell', 'Boris Knightley\nDara Pawnell', 'Dara Pawnell\nHugo Endgame'],
            a: 0,
            e: 'Black won games 3 (Dara), 7 (Hugo) and 11 (Ada).'
          },
          {
            k: 'out',
            code: R`SELECT (SELECT MAX(moves) FROM games) - (SELECT MIN(moves) FROM games);`,
            o: ['53', '80', '27', '107'],
            a: 0,
            e: 'The longest game had 80 moves and the shortest 27: 80 - 27 = 53.'
          },
          { k: 'mc', q: 'What does «EXISTS (subquery)» test?', o: ['Whether the subquery returns at least one row', 'Whether a table exists', 'Whether a column is NULL', 'Whether the subquery returns exactly one row'], a: 0, e: 'It is true as soon as one row is found.' },
          { k: 'mc', q: 'What makes a subquery "correlated"?', o: ['It refers to a column of the outer query', 'It uses GROUP BY', 'It returns one value', 'It runs before the outer query only once'], a: 0, e: 'It depends on the current outer row, such as «g.white_id = p.id».' },
          { k: 'fill', q: 'Find players who appear as White in some game.', code: 'SELECT name FROM players WHERE id ___ (SELECT white_id FROM games);', a: ['IN', 'in'], e: 'IN checks membership in the list the subquery returns.' },
          {
            k: 'bug',
            code: R`SELECT name
FROM players
WHERE id = (SELECT white_id FROM games WHERE result = '1-0');`,
            a: 3,
            e: 'The subquery returns six ids. With «=», SQLite silently uses only the first; PostgreSQL raises an error. Use IN to test against the whole list.',
            fix: "WHERE id IN (SELECT white_id FROM games WHERE result = '1-0');"
          }
        ],
        p: {
          task: 'Find the games that lasted longer than the average game, showing both player names.',
          code: R`SELECT g.id, w.name AS white, b.name AS black, g.moves
FROM games g
JOIN players w ON w.id = g.white_id
JOIN players b ON b.id = g.black_id
WHERE g.moves > (SELECT AVG(moves) FROM games)
ORDER BY g.moves DESC;`
        }
      },
      {
        t: 'Combining results: UNION, INTERSECT and EXCEPT',
        b: R`
Joins put tables **side by side**. **Set operators** stack the results of two queries **on top of each other**. Both queries must return the same number of columns with compatible types.

- «UNION» — rows from either query, duplicates removed.
- «UNION ALL» — rows from either query, duplicates kept (faster, no checking).
- «INTERSECT» — rows that appear in both.
- «EXCEPT» — rows in the first but not the second (Oracle calls it «MINUS»).

### UNION ALL: one list of appearances
Each game has a White and a Black player. Stack them into one column to count games per player:

~~~sql
SELECT p.name, COUNT(*) AS games
FROM (
  SELECT white_id AS player_id FROM games
  UNION ALL
  SELECT black_id FROM games
) AS appearances
JOIN players p ON p.id = appearances.player_id
GROUP BY p.name
ORDER BY games DESC, p.name;
~~~

### INTERSECT and EXCEPT
Who has won with **both** colours?

~~~sql
SELECT white_id FROM games WHERE result = '1-0'
INTERSECT
SELECT black_id FROM games WHERE result = '0-1';
~~~

Which openings in the reference table were never played?

~~~sql
SELECT name FROM openings
EXCEPT
SELECT opening FROM games;
~~~

### Rules
- Column names come from the first query.
- One «ORDER BY» at the very end sorts the combined result.
- Choose UNION ALL unless you really need duplicates removed: removing them costs a sort or a hash.`,
        m: ['Using UNION when duplicates matter (such as counting appearances) — use UNION ALL.', 'Queries with different numbers of columns, which is an error.', 'Putting ORDER BY on the first query instead of once at the end.'],
        s: 'UNION / UNION ALL stack results, INTERSECT keeps rows found in both, and EXCEPT keeps rows only in the first. Both sides need matching columns, and one ORDER BY sorts the whole result.',
        q: [
          {
            k: 'out',
            code: R`SELECT COUNT(*) FROM (
  SELECT white_id FROM games
  UNION
  SELECT black_id FROM games
);`,
            o: ['10', '24', '12', '20'],
            a: 0,
            e: 'There are 24 appearances, but UNION removes duplicates, leaving the 10 different player ids.'
          },
          {
            k: 'out',
            code: R`SELECT white_id FROM games WHERE result = '1-0'
INTERSECT
SELECT black_id FROM games WHERE result = '0-1'
ORDER BY 1;`,
            o: ['1\n4\n8', '1\n4\n6\n8\n9', '4\n8', '1'],
            a: 0,
            e: 'White winners: 1, 4, 6, 8, 9. Black winners: 4, 8, 1. Both lists contain 1, 4 and 8.'
          },
          { k: 'mc', q: 'What is the difference between UNION and UNION ALL?', o: ['UNION removes duplicate rows; UNION ALL keeps them', 'UNION ALL removes duplicates', 'UNION only works on two columns', 'There is no difference'], a: 0, e: 'UNION ALL skips the duplicate check, so it is also faster.' },
          { k: 'mc', q: 'Which operator returns rows from the first query that are not in the second?', o: ['EXCEPT', 'INTERSECT', 'UNION', 'MINUS ALL'], a: 0, e: 'EXCEPT in standard SQL; Oracle calls it MINUS.' },
          { k: 'fill', q: 'Stack both lists, keeping duplicates.', code: 'SELECT white_id FROM games UNION ___ SELECT black_id FROM games;', a: ['ALL', 'all'], e: 'UNION ALL keeps every row.' },
          {
            k: 'bug',
            code: R`SELECT name, country FROM players WHERE title = 'GM'
UNION
SELECT name FROM players WHERE title = 'IM';`,
            a: 3,
            e: 'Both sides of a UNION must return the same number of columns. The second query needs the country column too.',
            fix: "SELECT name, country FROM players WHERE title = 'IM';"
          }
        ],
        p: {
          task: 'Build one list of "events": each game\'s date with the word "game", plus each player\'s birth year with the word "born". Sort it.',
          code: R`SELECT played_on AS happened, 'game ' || id AS event FROM games
UNION ALL
SELECT CAST(born AS TEXT), 'born: ' || name FROM players
ORDER BY happened;`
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
          },
          {
            k: 'out',
            code: R`SELECT NULL = NULL, NULL IS NULL, 1 + NULL;`,
            o: ['NULL 1 NULL', '1 1 1', '0 1 1', 'NULL 1 1'],
            a: 0,
            e: 'Comparing with NULL gives NULL (unknown); IS NULL gives a real true (1); arithmetic with NULL gives NULL.'
          },
          {
            k: 'out',
            code: R`SELECT name FROM players WHERE title <> 'GM' ORDER BY name;`,
            o: ['Elena Castillo\nFarid Queensby\nGreta Gambit\nHugo Endgame', 'Elena Castillo\nFarid Queensby\nGreta Gambit\nHugo Endgame\nInes Fianchetto\nJonas Zugzwang', 'Ines Fianchetto\nJonas Zugzwang', '(no rows)'],
            a: 0,
            e: 'Ines and Jonas have a NULL title. «NULL <> \'GM\'» is unknown, not true, so they are left out too.'
          },
          { k: 'fill', q: 'Find players whose country is known.', code: 'SELECT name FROM players WHERE country IS ___ NULL;', a: ['NOT', 'not'], e: '«IS NOT NULL» is true for every known value.' }
        ],
        p: {
          task: 'Show every player\'s title, displaying "untitled" for NULLs.',
          code: R`SELECT name, COALESCE(title, 'untitled') AS title
FROM players;`
        }
      },
      {
        t: 'Creating and altering tables',
        b: R`
So far you have read tables that already existed. **DDL** (Data Definition Language) is the part of SQL that creates and changes tables.

### CREATE TABLE
List each column with its type and any rules:

~~~sql
CREATE TABLE IF NOT EXISTS clubs (
  id       INTEGER PRIMARY KEY,
  name     TEXT    NOT NULL,
  city     TEXT,
  members  INTEGER NOT NULL DEFAULT 0
);

INSERT INTO clubs (name, city) VALUES ('Knight Owls', 'Oslo');
SELECT * FROM clubs;
~~~

- «IF NOT EXISTS» skips the command if the table is already there, instead of raising an error.
- «DEFAULT 0» fills the column when an INSERT leaves it out.
- In SQLite, an «INTEGER PRIMARY KEY» column numbers new rows automatically. PostgreSQL uses «GENERATED ALWAYS AS IDENTITY» (or the older «SERIAL»); MySQL uses «AUTO_INCREMENT».

### ALTER TABLE
Change an existing table:

~~~sql
ALTER TABLE players ADD COLUMN email TEXT;
ALTER TABLE players RENAME COLUMN born TO birth_year;
ALTER TABLE openings RENAME TO opening_book;

SELECT name, birth_year, email FROM players WHERE id = 1;
SELECT COUNT(*) FROM opening_book;
~~~

SQLite's ALTER TABLE is limited: it can add, rename and (since 3.35) drop columns, and rename tables. To change a column's type you build a new table and copy the data across. PostgreSQL and MySQL can alter column types directly.

### Creating a table from a query
~~~sql
CREATE TABLE long_games AS
  SELECT id, opening, moves FROM games WHERE moves > 50;
SELECT * FROM long_games ORDER BY moves DESC;
~~~

Handy for quick experiments, but the new table copies no constraints or keys.

### DROP TABLE
«DROP TABLE clubs;» deletes the table **and all its rows**. There is no undo outside a transaction, so be very sure. «DROP TABLE IF EXISTS» avoids an error when the table is missing.`,
        m: ['Running DROP TABLE on the wrong table — there is no recycle bin.', 'Adding a NOT NULL column without a DEFAULT to a table that already has rows (many databases refuse).', 'Expecting CREATE TABLE … AS SELECT to copy keys and constraints.'],
        s: 'CREATE TABLE defines columns, types, defaults and keys; ALTER TABLE adds, renames or drops columns; CREATE TABLE AS copies a query\'s result; DROP TABLE deletes a table for good.',
        q: [
          {
            k: 'out',
            code: R`CREATE TABLE clubs (id INTEGER PRIMARY KEY, name TEXT, members INTEGER DEFAULT 0);
INSERT INTO clubs (name) VALUES ('Rook Raiders');
SELECT id, name, members FROM clubs;`,
            o: ['1 Rook Raiders 0', '1 Rook Raiders NULL', 'NULL Rook Raiders 0', '0 Rook Raiders 0'],
            a: 0,
            e: 'The INTEGER PRIMARY KEY is filled automatically with 1, and DEFAULT supplies 0 for members.'
          },
          {
            k: 'out',
            code: R`ALTER TABLE players ADD COLUMN email TEXT;
SELECT name, email FROM players WHERE id = 2;`,
            o: ['Boris Knightley NULL', 'Boris Knightley', 'Error: no such column: email', 'Boris Knightley 0'],
            a: 0,
            e: 'Existing rows get NULL in a newly added column (unless it has a DEFAULT).'
          },
          { k: 'mc', q: 'What does «CREATE TABLE IF NOT EXISTS t (…)» do if «t» already exists?', o: ['Nothing — no error, no change', 'Replaces the table', 'Deletes all rows', 'Raises an error'], a: 0, e: 'IF NOT EXISTS makes the command safe to run twice.' },
          { k: 'mc', q: 'Which statement deletes a table and every row in it?', o: ['DROP TABLE', 'DELETE TABLE', 'REMOVE TABLE', 'TRUNCATE COLUMN'], a: 0, e: 'DROP TABLE removes the table itself; DELETE removes rows but keeps the table.' },
          { k: 'fill', q: 'Give the column a value when an INSERT leaves it out.', code: 'CREATE TABLE clubs (id INTEGER PRIMARY KEY, members INTEGER ___ 0);', a: ['DEFAULT', 'default'], e: 'DEFAULT supplies a value for missing columns.' },
          {
            k: 'bug',
            code: R`CREATE TABLE tournaments (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL
  city TEXT
);`,
            a: 3,
            e: 'Column definitions are separated by commas. The missing comma after «name TEXT NOT NULL» causes a syntax error.',
            fix: '  name TEXT NOT NULL,'
          }
        ],
        p: {
          task: 'Create a «tournaments» table with an id, a required name, a city and a start date, add one row, then add a «rounds» column with a default of 9.',
          code: R`CREATE TABLE tournaments (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  city       TEXT,
  start_date TEXT
);
INSERT INTO tournaments (name, city, start_date) VALUES ('Fjord Open', 'Oslo', '2026-06-01');
ALTER TABLE tournaments ADD COLUMN rounds INTEGER DEFAULT 9;
SELECT * FROM tournaments;`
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
          { k: 'fill', q: 'Increase Ada\'s rating by 10.', code: 'UPDATE players ___ rating = rating + 10 WHERE id = 1;', a: ['SET', 'set'], e: 'UPDATE … SET … WHERE.' },
          {
            k: 'out',
            code: R`UPDATE players SET rating = rating + 20 WHERE title = 'IM';
SELECT name, rating FROM players WHERE title = 'IM' ORDER BY id;`,
            o: ['Elena Castillo 2675\nFarid Queensby 2608', 'Elena Castillo 2655\nFarid Queensby 2588', 'Elena Castillo 2675', 'Elena Castillo 20\nFarid Queensby 20'],
            a: 0,
            e: 'Both IMs get 20 extra points: 2655 + 20 and 2588 + 20.'
          },
          {
            k: 'out',
            code: R`DELETE FROM games WHERE result = '1/2-1/2';
SELECT COUNT(*) FROM games;`,
            o: ['9', '12', '3', '0'],
            a: 0,
            e: 'Three games were draws, so 12 - 3 = 9 remain.'
          },
          {
            k: 'bug',
            code: R`-- Hugo has retired: remove only his title
UPDATE players
SET title = NULL;`,
            a: 3,
            e: 'With no WHERE, every player loses their title. Limit the change to Hugo.',
            fix: 'SET title = NULL WHERE id = 8;'
          }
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
      { k: 'mc', q: 'Which constraint stops two clubs having the same name?', o: ['UNIQUE', 'CHECK', 'DEFAULT', 'NOT NULL'], a: 0, e: 'UNIQUE forbids duplicates.' },
      { k: 'mc', q: 'A join without a proper ON condition between two 10-row tables returns how many rows?', o: ['100', '10', '20', '0'], a: 0, e: 'Every row pairs with every row: a cartesian product.' },
      { k: 'mc', q: 'Which is the safest way to find players with no games, if the subquery might contain NULLs?', o: ['NOT EXISTS', 'NOT IN', '<> ALL with NULLs', '= NULL'], a: 0, e: 'NOT IN returns no rows when its list contains a NULL; NOT EXISTS does not have that problem.' },
      { k: 'mc', q: 'Which command changes an existing table\'s structure?', o: ['ALTER TABLE', 'UPDATE TABLE', 'MODIFY ROWS', 'CHANGE SCHEMA'], a: 0, e: 'ALTER TABLE adds, renames or drops columns; UPDATE changes data.' },
      {
        k: 'out',
        code: R`SELECT b.name
FROM games g
JOIN players b ON b.id = g.black_id
WHERE g.opening = 'French Defence';`,
        o: ['Farid Queensby', 'Elena Castillo', 'Greta Gambit', 'Dara Pawnell'],
        a: 0,
        e: 'Game 5 (French Defence) had Elena as White and Farid as Black.'
      },
      {
        k: 'out',
        code: R`SELECT p.name, COUNT(g.id)
FROM players p
LEFT JOIN games g ON g.white_id = p.id AND g.result = '1-0'
WHERE p.id IN (1, 2)
GROUP BY p.id, p.name
ORDER BY p.id;`,
        o: ['Ada Rookwell 2\nBoris Knightley 0', 'Ada Rookwell 2', 'Ada Rookwell 2\nBoris Knightley 1', 'Ada Rookwell 4\nBoris Knightley 3'],
        a: 0,
        e: 'Ada won games 1 and 10 with White. Boris has no White wins but the LEFT JOIN keeps him with 0.'
      },
      {
        k: 'out',
        code: R`SELECT name FROM players WHERE country = 'US'
UNION ALL
SELECT name FROM players WHERE rating > 2760
ORDER BY name;`,
        o: ['Ada Rookwell\nBoris Knightley\nBoris Knightley', 'Ada Rookwell\nBoris Knightley', 'Boris Knightley\nAda Rookwell', 'Boris Knightley'],
        a: 0,
        e: 'Boris is American and rated above 2760, so UNION ALL lists him twice.'
      },
      {
        k: 'out',
        code: R`SELECT COUNT(*), COUNT(title) FROM players;`,
        o: ['10 8', '10 10', '8 8', '8 10'],
        a: 0,
        e: 'COUNT(*) counts all 10 rows; COUNT(title) skips the two NULL titles.'
      },
      { k: 'fill', q: 'Keep every player, even those without a matching game.', code: 'SELECT p.name, g.id FROM players p ___ JOIN games g ON g.white_id = p.id;', a: ['LEFT', 'left', 'LEFT OUTER', 'left outer'], e: 'LEFT (OUTER) JOIN keeps every row of the left table.' },
      { k: 'fill', q: 'Test whether any matching game exists.', code: 'SELECT name FROM players p WHERE ___ (SELECT 1 FROM games g WHERE g.black_id = p.id);', a: ['EXISTS', 'exists'], e: 'EXISTS is true when the subquery returns at least one row.' },
      {
        k: 'bug',
        code: R`-- delete only the games shorter than 30 moves
DELETE FROM games
WHERE moves > 30;`,
        a: 3,
        e: 'The comparison is the wrong way round: this deletes the long games and keeps the short ones.',
        fix: 'WHERE moves < 30;'
      },
      {
        k: 'bug',
        code: R`SELECT p.name, COUNT(*) AS losses_with_white
FROM players p
LEFT JOIN games g ON g.white_id = p.id AND g.result = '0-1'
GROUP BY p.id, p.name;`,
        a: 1,
        e: 'COUNT(*) also counts the NULL row that a LEFT JOIN makes for a player with no such game, so they show 1 instead of 0. Count a right-hand column.',
        fix: 'SELECT p.name, COUNT(g.id) AS losses_with_white'
      }
    ]
  });
})();
