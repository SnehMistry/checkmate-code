/* SQL — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Designing schemas and normalisation',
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
        m: ['Storing lists in one column ("e4,e5,Nf3") — use a separate table.', 'Duplicating facts across tables.', 'Missing foreign keys and NOT NULL constraints.'],
        s: 'Normalise: store each fact once, link tables with primary and foreign keys, and use junction tables for many-to-many relationships.',
        q: [
          { k: 'mc', q: 'How do you model "players enter many tournaments, tournaments have many players"?', o: ['A junction table with two foreign keys', 'A comma list in players', 'Two copies of players', 'One giant table'], a: 0, e: 'Many-to-many needs a link table.' },
          { k: 'mc', q: 'A composite primary key is…', o: ['A key made of more than one column', 'A key that is also a foreign key', 'An index', 'A key with a default'], a: 0, e: 'Like (tournament_id, player_id).' },
          { k: 'mc', q: 'Storing "e4,e5,Nf3" in one column breaks which normal form?', o: ['1NF', '3NF only', 'BCNF only', 'None'], a: 0, e: '1NF requires atomic values.' }
        ],
        p: {
          task: 'Design a "moves" table that stores each move of a game as its own row (game_id, ply, san).',
          code: R`CREATE TABLE moves (
  game_id INTEGER NOT NULL REFERENCES games(id),
  ply     INTEGER NOT NULL,
  san     TEXT NOT NULL,
  PRIMARY KEY (game_id, ply)
);
INSERT INTO moves VALUES (1, 1, 'e4'), (1, 2, 'e5'), (1, 3, 'Nf3');
SELECT * FROM moves ORDER BY ply;`
        }
      },
      {
        t: 'Subqueries, CTEs and views',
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
        m: ['Using NOT IN with a subquery that can return NULL (it returns no rows!). Prefer NOT EXISTS.', 'Deeply nested subqueries that nobody can read — use CTEs.', 'Confusing UNION (removes duplicates) with UNION ALL (keeps them, faster).'],
        s: 'Subqueries nest queries, CTEs (WITH) name steps for readability, UNION ALL stacks results and views save queries.',
        q: [
          { k: 'mc', q: 'Which player scored the most points in the database (using the CTE above)?', o: ['Ada Rookwell', 'Boris Knightley', 'Dara Pawnell', 'Hugo Endgame'], a: 0, e: 'Ada scored 3.5 points from 4 games (wins in games 1, 10, 11 and a draw in game 2).' },
          { k: 'mc', q: 'UNION ALL differs from UNION because it…', o: ['Keeps duplicate rows', 'Removes duplicates', 'Sorts results', 'Joins tables'], a: 0, e: 'UNION ALL skips the duplicate-removal step.' },
          {
            k: 'fill',
            q: 'Start a Common Table Expression.',
            code: R`___ top AS (SELECT * FROM players WHERE rating > 2700)
SELECT name FROM top;`,
            a: ['WITH', 'with'],
            e: 'CTEs start with WITH.'
          }
        ],
        p: {
          task: 'Find players whose rating is above the average of their own title group.',
          code: R`SELECT name, title, rating
FROM players p
WHERE rating > (SELECT AVG(rating) FROM players q WHERE q.title IS p.title);`
        }
      },
      {
        t: 'Window functions',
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
        m: ['Using GROUP BY when you need per-row results with group context.', 'Confusing RANK (gaps after ties) and DENSE_RANK (no gaps).', 'Filtering on a window result in WHERE (wrap it in a CTE first).'],
        s: 'Window functions (OVER, PARTITION BY, ORDER BY) give rankings, running totals and neighbour values while keeping every row.',
        q: [
          { k: 'mc', q: 'For ratings 2810, 2810, 2700, what DENSE_RANK does 2700 get?', o: ['2', '3', '1', '4'], a: 0, e: 'DENSE_RANK has no gaps; RANK would give 3.' },
          { k: 'mc', q: 'What does LAG(moves) return?', o: ['The value from the previous row in the window', 'The next row', 'The maximum', 'The average'], a: 0, e: 'LAG looks back; LEAD looks ahead.' },
          { k: 'mc', q: 'Who is ranked #1 among the IMs?', o: ['Elena Castillo', 'Farid Queensby', 'Greta Gambit', 'Dara Pawnell'], a: 0, e: 'Elena (2655) is above Farid (2588).' }
        ],
        p: {
          task: 'Show each game with how many moves it had compared with the average game.',
          code: R`SELECT id, opening, moves,
       ROUND(moves - AVG(moves) OVER (), 1) AS vs_avg
FROM games
ORDER BY vs_avg DESC;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Why is «NOT IN (subquery)» risky?', o: ['If the subquery returns a NULL, no rows match', 'It is slow always', 'It is not standard', 'It deletes rows'], a: 0, e: 'Use NOT EXISTS instead.' },
      { k: 'mc', q: 'Window functions differ from GROUP BY because they…', o: ['Keep every row', 'Remove duplicates', 'Only work on text', 'Cannot sort'], a: 0, e: 'No collapsing.' }
    ]
  });
})();
