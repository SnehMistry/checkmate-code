/* SQL — full track. Examples run live in SQLite (sql.js) against a practice database:
   players(id, name, country, rating, born, title)
   games(id, white_id, black_id, result, opening, moves, played_on)
   openings(name, eco, first_moves)
   Every run starts from a fresh copy, so experiments never break anything. */
(function () {
  var R = String.raw;
  CC.registerTrack({
    id: 'sql', name: 'SQL', lang: 'sql',
    ranks: [
      /* ============ ♙ PAWN ============ */
      { title: 'First moves', lessons: [
        { t: 'What is a database? Your first SELECT',
          b: R`
A **database** stores information in **tables** — like spreadsheets with strict rules. Each **row** is one record (one player) and each **column** is one detail (name, rating).

**SQL** (Structured Query Language) is how you ask a database questions. You describe *what* you want; the database works out *how* to find it.

Our practice database is a chess club with three tables: «players», «games» and «openings». Press **▶ Run**:

~~~sql
SELECT * FROM players;
~~~

«*» means "all columns". Usually you pick just the columns you need:

~~~sql
SELECT name, rating
FROM players;
~~~

### Rules of the board
- Keywords like «SELECT» are not case-sensitive, but writing them in CAPITALS makes queries easier to read.
- End each statement with «;».
- Text values go in **single quotes**: «'Ada'».
- «--» starts a comment.

Every run starts with a fresh copy of the database, so you cannot break anything. Experiment!`,
          m: ["Using double quotes for text values — in standard SQL, double quotes are for identifiers (column names); use single quotes for text.", "Forgetting the comma between column names.", "Writing «SELECT name rating» — that makes «rating» an alias for name!"],
          s: "Databases hold tables of rows and columns. «SELECT columns FROM table;» reads data; «*» selects every column.",
          q: [
            { k: 'mc', q: 'In a table, what is a row?', o: ['One record (e.g. one player)', 'One detail for all records', 'The table name', 'A database'], a: 0, e: 'Rows are records; columns are attributes.' },
            { k: 'fill', q: 'Complete the query to read all columns from openings.', code: R`SELECT ___ FROM openings;`, a: ['*'], e: '* selects every column.' },
            { k: 'bug', code: R`SELECT name rating
FROM players;`, a: 1, e: 'Without a comma, «rating» becomes an alias for name, so only one column is returned.', fix: 'SELECT name, rating' }
          ],
          p: { task: 'Show the name and first moves of every opening.', code: R`SELECT name, first_moves
FROM openings;` } },

        { t: 'Filtering with WHERE',
          b: R`
«WHERE» keeps only the rows that match a condition:

~~~sql
SELECT name, rating
FROM players
WHERE rating >= 2700;
~~~

Comparison operators: «=», «<>» (or «!=»), «<», «>», «<=», «>=».

~~~sql
SELECT name, country FROM players WHERE country = 'US';
SELECT name, born FROM players WHERE born > 2000;
~~~

### Data types
Columns have types: whole numbers («INTEGER»), decimals («REAL»), text («TEXT»), dates (SQLite stores them as text like «'2026-01-14'»). Text comparisons are usually case-sensitive for «=».

### Combining conditions
~~~sql
SELECT name, rating, title
FROM players
WHERE title = 'GM' AND rating < 2750;
~~~`,
          m: ["Writing «=>» instead of «>=».", "Forgetting quotes around text: «WHERE country = US» looks for a column named US.", "Putting WHERE after ORDER BY (order matters: SELECT, FROM, WHERE, ORDER BY)."],
          s: "WHERE filters rows using comparisons; text needs single quotes; combine conditions with AND / OR.",
          q: [
            { k: 'mc', q: 'How many players in our database have the title «GM»?', o: ['4', '2', '6', '10'], a: 0, e: 'Ada, Boris, Chen and Dara are GMs. Run «SELECT name FROM players WHERE title = \'GM\';» to check.' },
            { k: 'mc', q: 'Which operator means "not equal" in standard SQL?', o: ['<>', '=!', '!==', '~='], a: 0, e: '<> is standard; many databases also accept !=.' },
            { k: 'bug', code: R`SELECT name
FROM players
WHERE rating => 2700;`, a: 3, e: '«=>» is not a SQL operator. Use «>=».', fix: 'WHERE rating >= 2700;' }
          ],
          p: { task: 'Find every game that lasted more than 50 moves (show id, opening and moves).', code: R`SELECT id, opening, moves
FROM games
WHERE moves > 50;` } },

        { t: 'Sorting, limits and expressions',
          b: R`
~~~sql
SELECT name, rating
FROM players
ORDER BY rating DESC      -- highest first (ASC is the default)
LIMIT 3;                  -- only the top 3
~~~

### Calculated columns and aliases
~~~sql
SELECT name,
       rating,
       2026 - born AS age,           -- AS gives the column a name
       rating - 2000 AS above_expert
FROM players
ORDER BY age;
~~~

### Text expressions
SQLite joins text with «||»:
~~~sql
SELECT name || ' (' || title || ')' AS display_name
FROM players
WHERE title IS NOT NULL;
~~~

### DISTINCT
~~~sql
SELECT DISTINCT opening FROM games ORDER BY opening;
~~~
«DISTINCT» removes duplicate rows from the result.`,
          m: ["Expecting results in a particular order without ORDER BY — databases do not guarantee order.", "Using LIMIT without ORDER BY (you get an arbitrary 'top 3').", "Joining text with + (that is for numbers in SQLite)."],
          s: "ORDER BY sorts (ASC/DESC), LIMIT caps the rows, AS names calculated columns, || joins text and DISTINCT removes duplicates.",
          q: [
            { k: 'mc', q: 'Who is the highest-rated player in the database?', o: ['Ada Rookwell', 'Boris Knightley', 'Chen Bishopson', 'Jonas Zugzwang'], a: 0, e: 'Ada has 2810. Try «SELECT name FROM players ORDER BY rating DESC LIMIT 1;».' },
            { k: 'mc', q: 'How many DISTINCT openings appear in the games table?', o: ['8', '12', '9', '6'], a: 0, e: 'Ruy Lopez, Sicilian, Queen\'s Gambit, French, King\'s Indian, Caro-Kann, Italian, Scandinavian = 8.' },
            { k: 'fill', q: 'Sort from highest to lowest rating.', code: R`SELECT name FROM players ORDER BY rating ___;`, a: ['DESC', 'desc'], e: 'DESC = descending.' }
          ],
          p: { task: 'List the three longest games (by moves) with their opening and date.', code: R`SELECT opening, moves, played_on
FROM games
ORDER BY moves DESC
LIMIT 3;` } }
      ], exam: [
        { k: 'mc', q: 'What is the correct clause order?', o: ['SELECT, FROM, WHERE, ORDER BY, LIMIT', 'FROM, SELECT, ORDER BY, WHERE', 'SELECT, WHERE, FROM, LIMIT', 'WHERE, SELECT, FROM'], a: 0, e: 'Written order: SELECT … FROM … WHERE … ORDER BY … LIMIT.' },
        { k: 'mc', q: 'How many players were born after 2000?', o: ['5', '3', '4', '6'], a: 0, e: 'Dara 2002, Farid 2004, Greta 2006, Ines 2010, Jonas 2012.' }
      ]},

      /* ============ ♘ KNIGHT ============ */
      { title: 'Control the board', lessons: [
        { t: 'Logic: AND, OR, IN, BETWEEN, LIKE and CASE',
          b: R`
~~~sql
SELECT name, country, rating
FROM players
WHERE country IN ('US', 'NO', 'IN')
   OR rating BETWEEN 2400 AND 2600;    -- inclusive on both ends
~~~

Use brackets when mixing AND and OR — AND binds tighter:
~~~sql
SELECT name FROM players
WHERE (title = 'GM' OR title = 'IM') AND born >= 1995;
~~~

### Pattern matching with LIKE
«%» matches any number of characters, «_» exactly one:
~~~sql
SELECT name FROM openings WHERE name LIKE '%Gambit%';
SELECT name FROM players  WHERE name LIKE '_r%';      -- second letter r
~~~

### CASE: if/else inside a query
~~~sql
SELECT name, rating,
       CASE
         WHEN rating >= 2700 THEN 'Super GM'
         WHEN rating >= 2500 THEN 'GM strength'
         WHEN rating >= 2000 THEN 'Expert'
         ELSE 'Club player'
       END AS level
FROM players
ORDER BY rating DESC;
~~~`,
          m: ["Mixing AND and OR without brackets.", "Forgetting the END of a CASE.", "Expecting BETWEEN to exclude its end values."],
          s: "Combine conditions with AND/OR/NOT and brackets; IN, BETWEEN and LIKE are shortcuts; CASE builds conditional values.",
          q: [
            { k: 'mc', q: 'Does «rating BETWEEN 2400 AND 2600» include 2600?', o: ['Yes — BETWEEN is inclusive', 'No', 'Only for text', 'Only in SQLite'], a: 0, e: 'Both ends are included.' },
            { k: 'mc', q: 'Which pattern matches openings containing "Indian"?', o: ["«LIKE '%Indian%'»", "«LIKE 'Indian'»", "«LIKE '_Indian'»", "«= '%Indian%'»"], a: 0, e: '% on both sides matches anywhere.' },
            { k: 'fill', q: 'Finish the CASE expression.', code: R`CASE WHEN rating > 2000 THEN 'strong' ELSE 'growing' ___`, a: ['END', 'end'], e: 'Every CASE ends with END.' }
          ],
          p: { task: 'Label each game as "Decisive" or "Draw" using CASE on the result column.', code: R`SELECT id, result,
       CASE WHEN result = '1/2-1/2' THEN 'Draw' ELSE 'Decisive' END AS outcome
FROM games;` } },

        { t: 'Aggregates: COUNT, SUM, AVG and GROUP BY',
          b: R`
**Aggregate functions** summarise many rows into one value:

~~~sql
SELECT COUNT(*) AS players,
       AVG(rating) AS avg_rating,
       MAX(rating) AS best,
       MIN(born) AS oldest_birth_year
FROM players;
~~~

### GROUP BY: one result per group
It is like looping over each group and summarising it:
~~~sql
SELECT opening, COUNT(*) AS games, AVG(moves) AS avg_moves
FROM games
GROUP BY opening
ORDER BY games DESC;
~~~

### HAVING: filter groups
«WHERE» filters rows *before* grouping; «HAVING» filters groups *after*:
~~~sql
SELECT opening, COUNT(*) AS games
FROM games
GROUP BY opening
HAVING COUNT(*) >= 2;
~~~`,
          m: ["Selecting a column that is neither grouped nor aggregated (other databases reject it; SQLite returns an arbitrary value).", "Using WHERE with an aggregate — use HAVING.", "COUNT(column) skips NULLs; COUNT(*) counts every row."],
          s: "COUNT, SUM, AVG, MIN and MAX summarise; GROUP BY makes one row per group; HAVING filters groups.",
          q: [
            { k: 'mc', q: 'Which opening appears most often in games?', o: ['Sicilian Defence', 'Ruy Lopez', 'Caro-Kann', 'French Defence'], a: 0, e: 'Sicilian Defence appears in 3 games.' },
            { k: 'mc', q: 'What does COUNT(country) return for the players table?', o: ['9', '10', '8', '1'], a: 0, e: 'Jonas has a NULL country, and COUNT(column) skips NULLs.' },
            { k: 'bug', code: R`SELECT opening, COUNT(*)
FROM games
WHERE COUNT(*) > 1
GROUP BY opening;`, a: 3, e: 'Aggregates cannot be used in WHERE. Filter groups with HAVING after GROUP BY.', fix: 'Move the condition to: HAVING COUNT(*) > 1' }
          ],
          p: { task: 'Count how many players each title has (GM, IM, FM, none).', code: R`SELECT COALESCE(title, 'none') AS title, COUNT(*) AS players
FROM players
GROUP BY title
ORDER BY players DESC;` } },

        { t: 'Built-in functions',
          b: R`
SQL has functions for text, numbers and dates — like reusable moves.

~~~sql
SELECT UPPER(name)          AS shout,
       LENGTH(name)         AS letters,
       SUBSTR(name, 1, 3)   AS short,      -- start at 1, take 3
       REPLACE(name, ' ', '_') AS slug
FROM players
LIMIT 3;
~~~

### Numbers
~~~sql
SELECT ROUND(AVG(rating), 1) AS avg, ABS(-5) AS abs_val, 17 % 5 AS remainder
FROM players;
~~~

### NULL helpers
«COALESCE(a, b, …)» returns the first non-NULL value:
~~~sql
SELECT name, COALESCE(country, 'unknown') AS country, COALESCE(title, '-') AS title
FROM players;
~~~

### Dates (SQLite)
~~~sql
SELECT played_on,
       strftime('%Y', played_on) AS year,
       strftime('%m', played_on) AS month,
       date(played_on, '+7 days') AS rematch
FROM games
LIMIT 3;
~~~
Date functions differ between databases (PostgreSQL uses «EXTRACT», MySQL «YEAR()»), so check your database's docs.`,
          m: ["Assuming SUBSTR counts from 0 (it starts at 1).", "Using functions on indexed columns in WHERE (can stop the index being used).", "Expecting identical date functions in every database."],
          s: "Text (UPPER, LENGTH, SUBSTR, REPLACE), numeric (ROUND, ABS) and NULL (COALESCE) functions transform values; date functions vary by database.",
          q: [
            { k: 'mc', q: "What does «SUBSTR('Sicilian', 1, 3)» return?", o: ["'Sic'", "'ici'", "'Si'", "'Sicil'"], a: 0, e: 'Positions start at 1.' },
            { k: 'mc', q: 'What does «COALESCE(NULL, NULL, \'e4\')» return?', o: ["'e4'", 'NULL', 'An error', "''"], a: 0, e: 'The first non-NULL argument.' },
            { k: 'fill', q: 'Round the average rating to 0 decimal places.', code: R`SELECT ___(AVG(rating)) FROM players;`, a: ['ROUND', 'round'], e: 'ROUND(x) or ROUND(x, digits).' }
          ],
          p: { task: 'Show each player\'s name and how many years ago they were born (use 2026).', code: R`SELECT name, 2026 - born AS age
FROM players
ORDER BY age DESC;` } }
      ], exam: [
        { k: 'mc', q: 'Which clause filters groups after aggregation?', o: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], a: 0, e: 'HAVING works on groups.' },
        { k: 'mc', q: 'How many games ended in a draw (1/2-1/2)?', o: ['3', '2', '4', '5'], a: 0, e: 'Games 2, 5 and 12.' }
      ]},

      /* ============ ♗ BISHOP ============ */
      { title: 'Long diagonals', lessons: [
        { t: 'JOINs: combining tables',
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
          m: ["Forgetting the ON condition (creates every combination — a 'cartesian product').", "Using INNER JOIN when you need rows without matches (use LEFT JOIN).", "COUNT(*) instead of COUNT(right_table.id) after a LEFT JOIN (counts the NULL row as 1)."],
          s: "JOIN combines tables on matching keys; LEFT JOIN keeps unmatched rows from the left; aliases keep queries tidy.",
          q: [
            { k: 'mc', q: 'Which join keeps all openings even if they were never played?', o: ['openings LEFT JOIN games', 'openings INNER JOIN games', 'games INNER JOIN openings', 'CROSS JOIN'], a: 0, e: 'LEFT JOIN keeps every row from the left table.' },
            { k: 'mc', q: 'Which opening in the openings table was never played?', o: ['English Opening', 'Ruy Lopez', 'Caro-Kann', 'Scandinavian'], a: 0, e: 'Only the English Opening has no games.' },
            { k: 'fill', q: 'Complete the join condition.', code: R`SELECT * FROM games g JOIN players p ___ p.id = g.white_id;`, a: ['ON', 'on'], e: 'JOIN … ON condition.' }
          ],
          p: { task: 'List every game Ada Rookwell played as White, with her opponent\'s name.', code: R`SELECT g.played_on, b.name AS opponent, g.result
FROM games g
JOIN players w ON w.id = g.white_id
JOIN players b ON b.id = g.black_id
WHERE w.name = 'Ada Rookwell';` } },

        { t: 'NULLs, constraints and errors',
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
          m: ["Writing = NULL instead of IS NULL.", "Assuming NULL + 1 is 1 (it is NULL).", "Relying on the application alone to keep data valid — use constraints."],
          s: "NULL is unknown: test it with IS NULL. Constraints (PRIMARY KEY, NOT NULL, UNIQUE, CHECK, FOREIGN KEY) stop bad data.",
          q: [
            { k: 'mc', q: 'What is «NULL = NULL» in SQL?', o: ['Unknown (NULL), not true', 'True', 'False', 'An error'], a: 0, e: 'Use IS NULL to test for NULL.' },
            { k: 'mc', q: 'Which player has no country recorded?', o: ['Jonas Zugzwang', 'Ines Fianchetto', 'Hugo Endgame', 'Nobody'], a: 0, e: 'Jonas has country NULL.' },
            { k: 'bug', code: R`SELECT name
FROM players
WHERE title = NULL;`, a: 3, e: '«= NULL» is never true. Use «IS NULL».', fix: 'WHERE title IS NULL;' }
          ],
          p: { task: 'Show every player\'s title, displaying "untitled" for NULLs.', code: R`SELECT name, COALESCE(title, 'untitled') AS title
FROM players;` } },

        { t: 'Changing data: INSERT, UPDATE, DELETE and transactions',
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
          m: ["UPDATE or DELETE without WHERE.", "Not using a transaction for related changes.", "Inserting values in the wrong column order — always list the columns."],
          s: "INSERT adds rows, UPDATE changes them, DELETE removes them — always with a WHERE. Transactions (BEGIN/COMMIT/ROLLBACK) keep related changes atomic.",
          q: [
            { k: 'mc', q: 'What does «DELETE FROM games;» do?', o: ['Deletes every row in games', 'Deletes the table structure', 'Nothing without WHERE', 'Deletes one row'], a: 0, e: 'No WHERE means all rows.' },
            { k: 'mc', q: 'What does ROLLBACK do?', o: ['Undoes all changes since BEGIN', 'Repeats the transaction', 'Saves changes', 'Deletes the database'], a: 0, e: 'Nothing in the transaction is kept.' },
            { k: 'fill', q: 'Increase Ada\'s rating by 10.', code: R`UPDATE players ___ rating = rating + 10 WHERE id = 1;`, a: ['SET', 'set'], e: 'UPDATE … SET … WHERE.' }
          ],
          p: { task: 'Add yourself as a player, then give yourself a 50-point bonus, and show your row.', code: R`INSERT INTO players (name, country, rating, born) VALUES ('You', 'GB', 800, 2012);
UPDATE players SET rating = rating + 50 WHERE name = 'You';
SELECT * FROM players WHERE name = 'You';` } }
      ], exam: [
        { k: 'mc', q: 'How many games did Ada Rookwell (id 1) play in total, as White or Black?', o: ['4', '3', '5', '6'], a: 0, e: 'Games 1 and 10 as White, games 2 and 11 as Black.' },
        { k: 'mc', q: 'Which constraint stops two clubs having the same name?', o: ['UNIQUE', 'CHECK', 'DEFAULT', 'NOT NULL'], a: 0, e: 'UNIQUE forbids duplicates.' }
      ]},

      /* ============ ♖ ROOK ============ */
      { title: 'Open files', lessons: [
        { t: 'Designing schemas and normalisation',
          b: R`
Good table design prevents bugs. **Normalisation** means storing each fact once.

Bad design — repeating player data in every game:
~~~text
games(id, white_name, white_country, white_rating, black_name, ...)
~~~
If Ada changes country, you must update many rows (and you will miss some).

Good design — store players once and reference them by id (**foreign keys**):
~~~sql
CREATE TABLE tournaments (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  city  TEXT NOT NULL,
  start DATE NOT NULL
);

CREATE TABLE entries (
  tournament_id INTEGER NOT NULL REFERENCES tournaments(id),
  player_id     INTEGER NOT NULL REFERENCES players(id),
  seed          INTEGER,
  PRIMARY KEY (tournament_id, player_id)      -- composite key: no double entries
);

INSERT INTO tournaments (name, city, start) VALUES ('Fjord Open', 'Oslo', '2026-06-01');
INSERT INTO entries VALUES (1, 1, 1), (1, 2, 2), (1, 5, 3);
SELECT t.name, p.name, e.seed
FROM entries e JOIN tournaments t ON t.id = e.tournament_id JOIN players p ON p.id = e.player_id;
~~~

### Relationships
- **One-to-many**: one player, many games (foreign key in games).
- **Many-to-many**: players ↔ tournaments, via a **junction table** («entries»).

### Normal forms in one line each
1NF: one value per cell. 2NF: every column depends on the whole key. 3NF: no column depends on another non-key column.`,
          m: ["Storing lists in one column (\"e4,e5,Nf3\") — use a separate table.", "Duplicating facts across tables.", "Missing foreign keys and NOT NULL constraints."],
          s: "Normalise: store each fact once, link tables with primary and foreign keys, and use junction tables for many-to-many relationships.",
          q: [
            { k: 'mc', q: 'How do you model "players enter many tournaments, tournaments have many players"?', o: ['A junction table with two foreign keys', 'A comma list in players', 'Two copies of players', 'One giant table'], a: 0, e: 'Many-to-many needs a link table.' },
            { k: 'mc', q: 'A composite primary key is…', o: ['A key made of more than one column', 'A key that is also a foreign key', 'An index', 'A key with a default'], a: 0, e: 'Like (tournament_id, player_id).' },
            { k: 'mc', q: 'Storing "e4,e5,Nf3" in one column breaks which normal form?', o: ['1NF', '3NF only', 'BCNF only', 'None'], a: 0, e: '1NF requires atomic values.' }
          ],
          p: { task: 'Design a "moves" table that stores each move of a game as its own row (game_id, ply, san).', code: R`CREATE TABLE moves (
  game_id INTEGER NOT NULL REFERENCES games(id),
  ply     INTEGER NOT NULL,
  san     TEXT NOT NULL,
  PRIMARY KEY (game_id, ply)
);
INSERT INTO moves VALUES (1, 1, 'e4'), (1, 2, 'e5'), (1, 3, 'Nf3');
SELECT * FROM moves ORDER BY ply;` } },

        { t: 'Subqueries, CTEs and views',
          b: R`
### Subqueries
A query inside a query:
~~~sql
SELECT name, rating
FROM players
WHERE rating > (SELECT AVG(rating) FROM players);
~~~

~~~sql
-- Players who have won at least one game as White
SELECT name FROM players
WHERE id IN (SELECT white_id FROM games WHERE result = '1-0');
~~~

### CTEs: WITH makes it readable
A **Common Table Expression** names a temporary result:
~~~sql
WITH results AS (
  SELECT white_id AS player_id, CASE result WHEN '1-0' THEN 1 WHEN '0-1' THEN 0 ELSE 0.5 END AS score FROM games
  UNION ALL
  SELECT black_id, CASE result WHEN '0-1' THEN 1 WHEN '1-0' THEN 0 ELSE 0.5 END FROM games
)
SELECT p.name, SUM(r.score) AS points, COUNT(*) AS played
FROM results r JOIN players p ON p.id = r.player_id
GROUP BY p.name
ORDER BY points DESC, played;
~~~

### Views
A **view** saves a query under a name, so you can use it like a table:
~~~sql
CREATE VIEW strong_players AS
  SELECT name, rating FROM players WHERE rating >= 2600;
SELECT * FROM strong_players ORDER BY rating;
~~~`,
          m: ["Using NOT IN with a subquery that can return NULL (it returns no rows!). Prefer NOT EXISTS.", "Deeply nested subqueries that nobody can read — use CTEs.", "Confusing UNION (removes duplicates) with UNION ALL (keeps them, faster)."],
          s: "Subqueries nest queries, CTEs (WITH) name steps for readability, UNION ALL stacks results and views save queries.",
          q: [
            { k: 'mc', q: 'Which player scored the most points in the database (using the CTE above)?', o: ['Ada Rookwell', 'Boris Knightley', 'Dara Pawnell', 'Hugo Endgame'], a: 0, e: 'Ada scored 3.5 points from 4 games (wins in games 1, 10, 11 and a draw in game 2).' },
            { k: 'mc', q: 'UNION ALL differs from UNION because it…', o: ['Keeps duplicate rows', 'Removes duplicates', 'Sorts results', 'Joins tables'], a: 0, e: 'UNION ALL skips the duplicate-removal step.' },
            { k: 'fill', q: 'Start a Common Table Expression.', code: R`___ top AS (SELECT * FROM players WHERE rating > 2700)
SELECT name FROM top;`, a: ['WITH', 'with'], e: 'CTEs start with WITH.' }
          ],
          p: { task: 'Find players whose rating is above the average of their own title group.', code: R`SELECT name, title, rating
FROM players p
WHERE rating > (SELECT AVG(rating) FROM players q WHERE q.title IS p.title);` } },

        { t: 'Window functions',
          b: R`
**Window functions** calculate across related rows *without* collapsing them into one row (unlike GROUP BY).

~~~sql
SELECT name, country, rating,
       RANK()       OVER (ORDER BY rating DESC) AS world_rank,
       ROW_NUMBER() OVER (ORDER BY rating DESC) AS row_num,
       rating - AVG(rating) OVER ()            AS vs_average
FROM players;
~~~

### PARTITION BY: separate windows per group
~~~sql
SELECT name, title, rating,
       RANK() OVER (PARTITION BY title ORDER BY rating DESC) AS rank_in_title
FROM players
WHERE title IS NOT NULL;
~~~

### Running totals and neighbours
~~~sql
SELECT played_on, moves,
       SUM(moves) OVER (ORDER BY played_on) AS running_moves,
       LAG(moves)  OVER (ORDER BY played_on) AS previous_game_moves
FROM games;
~~~

Useful functions: «ROW_NUMBER», «RANK», «DENSE_RANK», «LAG», «LEAD», «FIRST_VALUE», «NTILE», plus SUM/AVG/COUNT «OVER (...)».`,
          m: ["Using GROUP BY when you need per-row results with group context.", "Confusing RANK (gaps after ties) and DENSE_RANK (no gaps).", "Filtering on a window result in WHERE (wrap it in a CTE first)."],
          s: "Window functions (OVER, PARTITION BY, ORDER BY) give rankings, running totals and neighbour values while keeping every row.",
          q: [
            { k: 'mc', q: 'For ratings 2810, 2810, 2700, what DENSE_RANK does 2700 get?', o: ['2', '3', '1', '4'], a: 0, e: 'DENSE_RANK has no gaps; RANK would give 3.' },
            { k: 'mc', q: 'What does LAG(moves) return?', o: ['The value from the previous row in the window', 'The next row', 'The maximum', 'The average'], a: 0, e: 'LAG looks back; LEAD looks ahead.' },
            { k: 'mc', q: 'Who is ranked #1 among the IMs?', o: ['Elena Castillo', 'Farid Queensby', 'Greta Gambit', 'Dara Pawnell'], a: 0, e: 'Elena (2655) is above Farid (2588).' }
          ],
          p: { task: 'Show each game with how many moves it had compared with the average game.', code: R`SELECT id, opening, moves,
       ROUND(moves - AVG(moves) OVER (), 1) AS vs_avg
FROM games
ORDER BY vs_avg DESC;` } }
      ], exam: [
        { k: 'mc', q: 'Why is «NOT IN (subquery)» risky?', o: ['If the subquery returns a NULL, no rows match', 'It is slow always', 'It is not standard', 'It deletes rows'], a: 0, e: 'Use NOT EXISTS instead.' },
        { k: 'mc', q: 'Window functions differ from GROUP BY because they…', o: ['Keep every row', 'Remove duplicates', 'Only work on text', 'Cannot sort'], a: 0, e: 'No collapsing.' }
      ]},

      /* ============ ♕ QUEEN ============ */
      { title: 'Command the centre', lessons: [
        { t: 'Indexes and query plans',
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
          m: ["Indexing every column.", "Wrapping indexed columns in functions inside WHERE.", "Composite index column order that does not match your queries."],
          s: "Indexes turn scans into searches; read query plans with EXPLAIN; index columns used in filters and joins; avoid functions on indexed columns.",
          q: [
            { k: 'mc', q: 'An index on (country, rating) helps which query most?', o: ["WHERE country = 'US' AND rating > 2000", 'WHERE rating > 2000 only', 'WHERE name = \'Ada\'', 'SELECT COUNT(*)'], a: 0, e: 'The leading column must be used.' },
            { k: 'mc', q: 'What is a downside of indexes?', o: ['Slower writes and extra storage', 'Slower reads', 'They delete data', 'They break joins'], a: 0, e: 'Every write updates each index.' },
            { k: 'fill', q: 'See how SQLite will run a query.', code: R`___ QUERY PLAN SELECT * FROM games WHERE id = 3;`, a: ['EXPLAIN', 'explain'], e: 'EXPLAIN QUERY PLAN.' }
          ],
          p: { task: 'Compare the plan for a query on players.rating before and after creating an index.', code: R`EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;
CREATE INDEX idx_players_rating ON players(rating);
EXPLAIN QUERY PLAN SELECT name FROM players WHERE rating > 2600;` } },

        { t: 'Transactions, isolation and concurrency',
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
          m: ["Read-modify-write in application code without locking.", "Very long transactions holding locks.", "Not retrying on deadlock or serialization errors."],
          s: "ACID guarantees, isolation levels, atomic updates, optimistic/pessimistic locking and retries handle concurrency safely.",
          q: [
            { k: 'mc', q: 'Which ACID property means "all or nothing"?', o: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], a: 0, e: 'Atomic = indivisible.' },
            { k: 'mc', q: 'Which isolation level behaves as if transactions ran one at a time?', o: ['Serializable', 'Read committed', 'Read uncommitted', 'Repeatable read'], a: 0, e: 'The strongest level.' },
            { k: 'mc', q: 'Optimistic locking detects conflicts by…', o: ['Checking a version column in the UPDATE\'s WHERE', 'Locking the whole table', 'Using DISTINCT', 'Deleting rows'], a: 0, e: 'If no row matches, someone else changed it.' }
          ],
          p: { task: 'Run a transfer of 10 rating points from Boris to Ada inside a transaction, then roll it back and confirm nothing changed.', code: R`BEGIN;
UPDATE players SET rating = rating - 10 WHERE id = 2;
UPDATE players SET rating = rating + 10 WHERE id = 1;
ROLLBACK;
SELECT name, rating FROM players WHERE id IN (1, 2);` } },

        { t: 'Advanced patterns: recursion, upsert and pivots',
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
          m: ["Recursive CTEs without a stopping condition.", "Read-then-insert races instead of an atomic upsert.", "Relying on database-specific tricks in code meant to be portable."],
          s: "Recursive CTEs generate and traverse, upserts insert-or-update atomically, and conditional aggregation pivots rows into columns.",
          q: [
            { k: 'mc', q: 'What does «excluded.rating» refer to in an upsert?', o: ['The value you tried to insert', 'The old value', 'A deleted row', 'A default'], a: 0, e: 'excluded is the proposed row.' },
            { k: 'mc', q: 'What must every recursive CTE have?', o: ['A condition that eventually stops the recursion', 'An index', 'A JOIN', 'A LIMIT 1'], a: 0, e: 'Otherwise it loops forever (or until a limit).' },
            { k: 'mc', q: 'How many white wins were there in the Sicilian Defence games?', o: ['1', '0', '2', '3'], a: 0, e: 'Game 4 (1-0); game 2 was a draw and game 11 was 0-1.' }
          ],
          p: { task: 'Use a recursive CTE to list all 64 squares (a1 … h8).', code: R`WITH RECURSIVE f(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM f WHERE i < 7),
               r(j) AS (SELECT 1 UNION ALL SELECT j + 1 FROM r WHERE j < 8)
SELECT COUNT(*) AS squares, group_concat(substr('abcdefgh', i + 1, 1) || j, ' ') AS list
FROM f, r;` } }
      ], exam: [
        { k: 'mc', q: 'Which keyword prefix shows the execution plan in PostgreSQL with real timings?', o: ['EXPLAIN ANALYZE', 'DESCRIBE', 'SHOW PLAN', 'TRACE'], a: 0, e: 'EXPLAIN ANALYZE runs the query and reports timings.' },
        { k: 'mc', q: 'Two transactions waiting on each other\'s locks is a…', o: ['Deadlock', 'Dirty read', 'Phantom read', 'Cartesian product'], a: 0, e: 'The database aborts one; retry it.' }
      ]},

      /* ============ ♔ KING ============ */
      { title: 'Rule the board', lessons: [
        { t: 'Security and best practices',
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
          m: ["Building SQL by string concatenation with user input.", "Using an admin account for the application.", "SELECT * in production code (breaks when columns change)."],
          s: "Prevent SQL injection with parameters, follow least privilege, avoid SELECT * in apps, name and format consistently, and test backups.",
          q: [
            { k: 'mc', q: 'What is the best defence against SQL injection?', o: ['Parameterised queries', 'Removing quotes from input', 'Hiding error messages', 'Using uppercase keywords'], a: 0, e: 'Placeholders separate code from data.' },
            { k: 'mc', q: '"Least privilege" means…', o: ['Give each account only the permissions it needs', 'Use the fewest tables', 'Index the least', 'Store less data'], a: 0, e: 'Limits the damage if credentials leak.' },
            { k: 'mc', q: 'Why avoid SELECT * in application code?', o: ['Columns can change and you fetch data you do not need', 'It is a syntax error', 'It is slower to type', 'It locks the table'], a: 0, e: 'Be explicit.' }
          ],
          p: { task: 'Explain in your own words what this input would do if glued into a query: «x\'; DROP TABLE players; --»' } },

        { t: 'Migrations, tooling and code review',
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
          m: ["Editing the production schema by hand.", "Long-locking migrations on big tables at peak time.", "Trusting an ORM blindly (N+1 queries)."],
          s: "Version schema changes as migrations, use expand-then-contract for live changes, lint SQL, and review joins, indexes, NULLs and transactions.",
          q: [
            { k: 'mc', q: 'What is a migration?', o: ['A versioned script that changes the schema', 'Moving a database to a new country', 'A backup', 'A query plan'], a: 0, e: 'Migrations make schema changes repeatable.' },
            { k: 'mc', q: '"Expand, then contract" means…', o: ['Add the new structure first, remove the old later', 'Grow then shrink the disk', 'Add indexes then drop them', 'Duplicate data forever'], a: 0, e: 'Keeps old and new code working during deploys.' },
            { k: 'mc', q: 'Which free tool lints and formats SQL?', o: ['SQLFluff', 'Black', 'ESLint', 'rustfmt'], a: 0, e: 'SQLFluff supports many dialects.' }
          ],
          p: { task: 'Write migration 004 that adds a nullable "fide_id" column to players and an index on it.', code: R`ALTER TABLE players ADD COLUMN fide_id INTEGER;
CREATE INDEX idx_players_fide_id ON players(fide_id);
SELECT name, fide_id FROM players LIMIT 3;` } },

        { t: 'Interview preparation',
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
          m: ["Using LIMIT 1 OFFSET 1 for second-highest without handling ties.", "Forgetting to explain the logical order of execution (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT).", "Not checking edge cases like NULLs and ties."],
          s: "Practise second-highest, top-N-per-group, duplicates and running totals; know the logical execution order; explain your reasoning.",
          q: [
            { k: 'mc', q: 'What is the second-highest rating in our database?', o: ['2765', '2810', '2742', '2701'], a: 0, e: 'Boris Knightley has 2765.' },
            { k: 'mc', q: 'In logical execution order, which runs first?', o: ['FROM', 'SELECT', 'ORDER BY', 'LIMIT'], a: 0, e: 'FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.' },
            { k: 'mc', q: 'Why can\'t you use a SELECT alias in WHERE (in standard SQL)?', o: ['WHERE runs before SELECT', 'Aliases are only for tables', 'It is too slow', 'You can always'], a: 0, e: 'The alias does not exist yet when WHERE runs.' }
          ],
          p: { task: 'Find the player with the most games played (as White or Black).', code: R`WITH appearances AS (
  SELECT white_id AS player_id FROM games
  UNION ALL
  SELECT black_id FROM games
)
SELECT p.name, COUNT(*) AS games
FROM appearances a JOIN players p ON p.id = a.player_id
GROUP BY p.name
ORDER BY games DESC
LIMIT 1;` } }
      ], exam: [
        { k: 'mc', q: 'Which query pattern returns the top row per group?', o: ['ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) = 1', 'GROUP BY with SELECT *', 'DISTINCT ON every column', 'LIMIT 1 alone'], a: 0, e: 'Rank within each partition, keep rank 1.' },
        { k: 'mc', q: 'Parameterised queries protect against…', o: ['SQL injection', 'Deadlocks', 'Slow joins', 'NULLs'], a: 0, e: 'Data is never executed as code.' }
      ]}
    ]
  });
})();
