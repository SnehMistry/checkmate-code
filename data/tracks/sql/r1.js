/* SQL — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Logic: AND, OR, IN, BETWEEN, LIKE and CASE',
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
        m: ['Mixing AND and OR without brackets.', 'Forgetting the END of a CASE.', 'Expecting BETWEEN to exclude its end values.'],
        s: 'Combine conditions with AND/OR/NOT and brackets; IN, BETWEEN and LIKE are shortcuts; CASE builds conditional values.',
        q: [
          { k: 'mc', q: 'Does «rating BETWEEN 2400 AND 2600» include 2600?', o: ['Yes — BETWEEN is inclusive', 'No', 'Only for text', 'Only in SQLite'], a: 0, e: 'Both ends are included.' },
          { k: 'mc', q: 'Which pattern matches openings containing "Indian"?', o: ['«LIKE \'%Indian%\'»', '«LIKE \'Indian\'»', '«LIKE \'_Indian\'»', '«= \'%Indian%\'»'], a: 0, e: '% on both sides matches anywhere.' },
          { k: 'fill', q: 'Finish the CASE expression.', code: 'CASE WHEN rating > 2000 THEN \'strong\' ELSE \'growing\' ___', a: ['END', 'end'], e: 'Every CASE ends with END.' }
        ],
        p: {
          task: 'Label each game as "Decisive" or "Draw" using CASE on the result column.',
          code: R`SELECT id, result,
       CASE WHEN result = '1/2-1/2' THEN 'Draw' ELSE 'Decisive' END AS outcome
FROM games;`
        }
      },
      {
        t: 'Aggregates: COUNT, SUM, AVG and GROUP BY',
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
        m: ['Selecting a column that is neither grouped nor aggregated (other databases reject it; SQLite returns an arbitrary value).', 'Using WHERE with an aggregate — use HAVING.', 'COUNT(column) skips NULLs; COUNT(*) counts every row.'],
        s: 'COUNT, SUM, AVG, MIN and MAX summarise; GROUP BY makes one row per group; HAVING filters groups.',
        q: [
          { k: 'mc', q: 'Which opening appears most often in games?', o: ['Sicilian Defence', 'Ruy Lopez', 'Caro-Kann', 'French Defence'], a: 0, e: 'Sicilian Defence appears in 3 games.' },
          { k: 'mc', q: 'What does COUNT(country) return for the players table?', o: ['9', '10', '8', '1'], a: 0, e: 'Jonas has a NULL country, and COUNT(column) skips NULLs.' },
          {
            k: 'bug',
            code: R`SELECT opening, COUNT(*)
FROM games
WHERE COUNT(*) > 1
GROUP BY opening;`,
            a: 3,
            e: 'Aggregates cannot be used in WHERE. Filter groups with HAVING after GROUP BY.',
            fix: 'Move the condition to: HAVING COUNT(*) > 1'
          }
        ],
        p: {
          task: 'Count how many players each title has (GM, IM, FM, none).',
          code: R`SELECT COALESCE(title, 'none') AS title, COUNT(*) AS players
FROM players
GROUP BY title
ORDER BY players DESC;`
        }
      },
      {
        t: 'Built-in functions',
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
        m: ['Assuming SUBSTR counts from 0 (it starts at 1).', 'Using functions on indexed columns in WHERE (can stop the index being used).', 'Expecting identical date functions in every database.'],
        s: 'Text (UPPER, LENGTH, SUBSTR, REPLACE), numeric (ROUND, ABS) and NULL (COALESCE) functions transform values; date functions vary by database.',
        q: [
          { k: 'mc', q: 'What does «SUBSTR(\'Sicilian\', 1, 3)» return?', o: ['\'Sic\'', '\'ici\'', '\'Si\'', '\'Sicil\''], a: 0, e: 'Positions start at 1.' },
          { k: 'mc', q: 'What does «COALESCE(NULL, NULL, \'e4\')» return?', o: ['\'e4\'', 'NULL', 'An error', '\'\''], a: 0, e: 'The first non-NULL argument.' },
          { k: 'fill', q: 'Round the average rating to 0 decimal places.', code: 'SELECT ___(AVG(rating)) FROM players;', a: ['ROUND', 'round'], e: 'ROUND(x) or ROUND(x, digits).' }
        ],
        p: {
          task: 'Show each player\'s name and how many years ago they were born (use 2026).',
          code: R`SELECT name, 2026 - born AS age
FROM players
ORDER BY age DESC;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which clause filters groups after aggregation?', o: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], a: 0, e: 'HAVING works on groups.' },
      { k: 'mc', q: 'How many games ended in a draw (1/2-1/2)?', o: ['3', '2', '4', '5'], a: 0, e: 'Games 2, 5 and 12.' }
    ]
  });
})();
