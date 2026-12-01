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
          { k: 'fill', q: 'Finish the CASE expression.', code: 'CASE WHEN rating > 2000 THEN \'strong\' ELSE \'growing\' ___', a: ['END', 'end'], e: 'Every CASE ends with END.' },
          {
            k: 'out',
            code: R`SELECT name
FROM players
WHERE country IN ('NO', 'US', 'CN')
ORDER BY name;`,
            o: ['Ada Rookwell\nBoris Knightley\nChen Bishopson', 'Ada Rookwell', 'Chen Bishopson\nBoris Knightley\nAda Rookwell', 'Boris Knightley\nChen Bishopson'],
            a: 0,
            e: 'IN matches any value in the list: Ada (NO), Boris (US) and Chen (CN), sorted by name.'
          },
          {
            k: 'out',
            code: R`SELECT CASE WHEN moves > 50 THEN 'long' ELSE 'short' END
FROM games
WHERE id = 2;`,
            o: ['long', 'short', '63', 'NULL'],
            a: 0,
            e: 'Game 2 lasted 63 moves, which is more than 50.'
          },
          {
            k: 'bug',
            code: R`-- GMs or IMs born in 1995 or later
SELECT name FROM players
WHERE title = 'GM' OR title = 'IM' AND born >= 1995;`,
            a: 3,
            e: 'AND binds tighter than OR, so this returns every GM plus young IMs. Brackets make the OR happen first.',
            fix: "WHERE (title = 'GM' OR title = 'IM') AND born >= 1995;"
          }
        ],
        p: {
          task: 'Label each game as "Decisive" or "Draw" using CASE on the result column.',
          code: R`SELECT id, result,
       CASE WHEN result = '1/2-1/2' THEN 'Draw' ELSE 'Decisive' END AS outcome
FROM games;`
        }
      },
      {
        t: 'Sorting by several columns and paging',
        b: R`
«ORDER BY» can take several columns. The database sorts by the first; when two rows tie, it uses the second, and so on — like ranking a tournament by points, then by tie-break score.

~~~sql
SELECT title, name, rating
FROM players
ORDER BY title, rating DESC;    -- title A→Z, then strongest first within each title
~~~

Each column gets its own direction: «ORDER BY title ASC, rating DESC».

### Where do NULLs go?
SQLite and MySQL put NULLs **first** in ascending order. PostgreSQL and Oracle put them **last**. To be explicit, SQLite (3.30+) and PostgreSQL accept «NULLS FIRST» and «NULLS LAST»:

~~~sql
SELECT name, country
FROM players
ORDER BY country NULLS LAST;
~~~

### Paging with LIMIT and OFFSET
Websites show results a page at a time. «OFFSET» skips rows before «LIMIT» takes some:

~~~sql
-- page 2, with 3 players per page (rows 4 to 6)
SELECT name, rating
FROM players
ORDER BY rating DESC, id
LIMIT 3 OFFSET 3;
~~~

The offset for page *n* is «(n - 1) × page size». Always include a **tie-breaker** column (such as «id») in ORDER BY when paging. Otherwise two rows with the same value may swap places between pages, and a visitor sees one twice and the other never.

SQL Server and the SQL standard write paging as «OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY» instead of LIMIT.

### Sorting by an expression
You can sort by a calculation or by a column alias:

~~~sql
SELECT name, 2026 - born AS age
FROM players
ORDER BY age DESC, name;
~~~`,
        m: ['Paging without a unique tie-breaker, so rows jump between pages.', 'Computing the offset as the page number instead of «(page - 1) × size».', 'Assuming NULLs sort the same way in every database.'],
        s: 'Sort by several columns, each with its own direction; control NULLs with NULLS FIRST/LAST; page with LIMIT and OFFSET plus a tie-breaker column.',
        q: [
          {
            k: 'out',
            code: R`SELECT name FROM players ORDER BY rating DESC LIMIT 2 OFFSET 2;`,
            o: ['Chen Bishopson\nDara Pawnell', 'Ada Rookwell\nBoris Knightley', 'Boris Knightley\nChen Bishopson', 'Dara Pawnell\nElena Castillo'],
            a: 0,
            e: 'OFFSET 2 skips Ada and Boris; LIMIT 2 then takes the third and fourth strongest.'
          },
          {
            k: 'out',
            code: R`SELECT name FROM players ORDER BY country LIMIT 1;`,
            o: ['Jonas Zugzwang', 'Ines Fianchetto', 'Boris Knightley', 'Ada Rookwell'],
            a: 0,
            e: 'Jonas has a NULL country, and SQLite sorts NULLs first in ascending order.'
          },
          { k: 'mc', q: 'In «ORDER BY title, rating DESC», when is «rating» used?', o: ['Only to order rows that have the same title', 'Before title', 'Never — only the first column counts', 'Only when title is NULL'], a: 0, e: 'Later columns break ties left by earlier ones.' },
          { k: 'mc', q: 'Why add «id» to the ORDER BY when paging?', o: ['So rows with equal values always come out in the same order', 'To make the query faster', 'Because LIMIT requires it', 'To remove duplicates'], a: 0, e: 'A unique tie-breaker makes the order stable across pages.' },
          { k: 'fill', q: 'Show page 3 when each page holds 3 rows.', code: 'SELECT name FROM players ORDER BY id LIMIT 3 ___ 6;', a: ['OFFSET', 'offset'], e: 'Skip (3 - 1) × 3 = 6 rows, then take 3.' },
          {
            k: 'bug',
            code: R`-- page 3 of the player list, 3 players per page
SELECT name
FROM players
ORDER BY id
LIMIT 3 OFFSET 3;`,
            a: 5,
            e: 'OFFSET 3 skips only one page, so this shows page 2. Page 3 starts after (3 - 1) × 3 = 6 rows.',
            fix: 'LIMIT 3 OFFSET 6;'
          }
        ],
        p: {
          task: 'List all games sorted by opening (A→Z), then longest game first within each opening, and show only the first 5.',
          code: R`SELECT opening, moves, played_on
FROM games
ORDER BY opening, moves DESC, id
LIMIT 5;`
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
GROUP BY opening
WHERE COUNT(*) > 1;`,
            a: 4,
            e: 'Aggregates cannot be used in WHERE (and WHERE cannot come after GROUP BY). Filter groups with HAVING.',
            fix: 'HAVING COUNT(*) > 1;'
          },
          {
            k: 'out',
            code: R`SELECT COUNT(*), MAX(moves) FROM games;`,
            o: ['12 80', '12 71', '80 12', '11 80'],
            a: 0,
            e: 'There are 12 games, and the longest (game 12, Italian Game) lasted 80 moves.'
          },
          {
            k: 'out',
            code: R`SELECT result, COUNT(*)
FROM games
GROUP BY result
ORDER BY result;`,
            o: ['0-1 3\n1-0 6\n1/2-1/2 3', '1-0 6\n0-1 3\n1/2-1/2 3', '0-1 3\n1-0 6', '1-0 12'],
            a: 0,
            e: 'One row per result: White won 6, Black won 3 and 3 were drawn. Sorting text puts «0-1» before «1-0» before «1/2-1/2».'
          },
          { k: 'fill', q: 'Make one row per opening.', code: 'SELECT opening, COUNT(*) FROM games ___ BY opening;', a: ['GROUP', 'group'], e: 'GROUP BY collects rows with the same value into one group.' }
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
        t: 'Grouping in depth: several columns, DISTINCT and lists',
        b: R`
### Grouping by more than one column
Each **combination** of values becomes a group:

~~~sql
SELECT opening, result, COUNT(*) AS games
FROM games
GROUP BY opening, result
ORDER BY opening, result;
~~~

### Grouping by an expression
Put players into rating bands of 100 points (integer division drops the remainder):

~~~sql
SELECT rating / 100 * 100 AS band, COUNT(*) AS players
FROM players
GROUP BY band
ORDER BY band;
~~~

### COUNT(DISTINCT …)
«COUNT(DISTINCT column)» counts different values, ignoring duplicates and NULLs:

~~~sql
SELECT COUNT(*)                AS games,
       COUNT(DISTINCT opening) AS different_openings,
       COUNT(DISTINCT result)  AS different_results
FROM games;
~~~

### Lists inside a group
«group_concat» glues the values of a group into one piece of text. SQLite and MySQL call it «GROUP_CONCAT»; PostgreSQL and SQL Server use «STRING_AGG»:

~~~sql
SELECT COALESCE(title, 'none') AS title,
       group_concat(name, ', ') AS members
FROM players
GROUP BY title
ORDER BY title;
~~~

The order of names inside the list is not guaranteed unless you ask for it. Newer versions of SQLite (3.44+) allow «group_concat(name, ', ' ORDER BY name)»; PostgreSQL writes:

~~~sql norun
-- PostgreSQL
SELECT title, STRING_AGG(name, ', ' ORDER BY name) AS members
FROM players
GROUP BY title;
~~~

### Aggregates skip NULLs
«AVG», «SUM», «MIN», «MAX» and «COUNT(column)» ignore NULL values. Only «COUNT(*)» counts every row.

### The full pipeline
«WHERE» (filter rows) → «GROUP BY» (make groups) → «HAVING» (filter groups) → «ORDER BY» (sort the result).`,
        m: ['Grouping by too few columns, so one value in each group is picked arbitrarily (SQLite allows it; PostgreSQL refuses).', 'Using «COUNT(column)» when you meant to count rows including NULLs.', 'Expecting the items inside group_concat to be sorted.'],
        s: 'GROUP BY can use several columns or an expression. COUNT(DISTINCT) counts different values, group_concat/STRING_AGG builds lists, and aggregates ignore NULLs.',
        q: [
          {
            k: 'out',
            code: R`SELECT COUNT(DISTINCT result) FROM games;`,
            o: ['3', '12', '2', '1'],
            a: 0,
            e: 'Only three different results appear: 1-0, 0-1 and 1/2-1/2.'
          },
          {
            k: 'out',
            code: R`SELECT title, COUNT(*)
FROM players
WHERE title IS NOT NULL
GROUP BY title
HAVING COUNT(*) > 2;`,
            o: ['GM 4', 'GM 4\nIM 2\nFM 2', 'IM 2', '(no rows)'],
            a: 0,
            e: 'Only the GM group has more than two members.'
          },
          { k: 'mc', q: 'Three players have ratings 2000, 2200 and NULL. What is «AVG(rating)»?', o: ['2100', '1400', 'NULL', '2200'], a: 0, e: 'AVG ignores the NULL and averages the two known values.' },
          { k: 'mc', q: 'Which function builds a comma-separated list per group in PostgreSQL?', o: ['STRING_AGG', 'LISTAGG_TEXT', 'CONCAT_GROUP', 'JOIN_ALL'], a: 0, e: 'PostgreSQL and SQL Server use STRING_AGG; SQLite and MySQL use GROUP_CONCAT.' },
          { k: 'fill', q: 'Count how many different openings were played.', code: 'SELECT COUNT(___ opening) FROM games;', a: ['DISTINCT', 'distinct'], e: 'COUNT(DISTINCT x) counts each value once.' },
          {
            k: 'bug',
            code: R`-- number of games for each opening AND result
SELECT opening, result, COUNT(*) AS games
FROM games
GROUP BY opening
ORDER BY opening;`,
            a: 4,
            e: 'Grouping only by opening merges different results into one group, and SQLite shows an arbitrary result. Group by both columns.',
            fix: 'GROUP BY opening, result'
          }
        ],
        p: {
          task: 'For each result (1-0, 0-1, 1/2-1/2), show how many games ended that way, how many different openings led to it, and the average number of moves.',
          code: R`SELECT result,
       COUNT(*) AS games,
       COUNT(DISTINCT opening) AS openings,
       ROUND(AVG(moves), 1) AS avg_moves
FROM games
GROUP BY result
ORDER BY games DESC, result;`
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
          { k: 'fill', q: 'Round the average rating to 0 decimal places.', code: 'SELECT ___(AVG(rating)) FROM players;', a: ['ROUND', 'round'], e: 'ROUND(x) or ROUND(x, digits).' },
          {
            k: 'out',
            code: R`SELECT UPPER(SUBSTR('sicilian', 1, 3)), LENGTH('e4');`,
            o: ['SIC 2', 'sic 2', 'SICI 2', 'SIC 1'],
            a: 0,
            e: 'SUBSTR takes the first three letters, UPPER capitalises them, and «e4» has two characters.'
          },
          {
            k: 'out',
            code: R`SELECT ROUND(2472.14, 1), ABS(-12);`,
            o: ['2472.1 12', '2472.14 12', '2472 -12', '2472.1 -12'],
            a: 0,
            e: 'ROUND keeps one decimal place and ABS removes the minus sign.'
          },
          {
            k: 'bug',
            code: R`-- first three letters of each opening
SELECT SUBSTR(name, 0, 3)
FROM openings;`,
            a: 2,
            e: 'SQL strings start at position 1. Starting at 0 returns only two letters («Ru» for Ruy Lopez).',
            fix: 'SELECT SUBSTR(name, 1, 3)'
          }
        ],
        p: {
          task: 'Show each player\'s name and how many years ago they were born (use 2026).',
          code: R`SELECT name, 2026 - born AS age
FROM players
ORDER BY age DESC;`
        }
      },
      {
        t: 'Converting types with CAST',
        b: R`
Sometimes a value has the wrong type for the job. «CAST(value AS type)» converts it:

~~~sql
SELECT CAST('42' AS INTEGER) + 1     AS from_text,
       CAST(3.99 AS INTEGER)         AS truncated,     -- drops the fraction, does not round
       CAST(2810 AS TEXT) || ' Elo'  AS label,
       CAST(7 AS REAL) / 2           AS real_division;
~~~

### Text and numbers compare differently
Text is compared character by character, so «'10' < '9'» is true (the character «1» comes before «9»). Numbers compare by size:

~~~sql
SELECT '10' < '9' AS as_text,
       10 < 9     AS as_numbers,
       CAST('10' AS INTEGER) < CAST('9' AS INTEGER) AS converted;
~~~

This matters when numbers are stored as text by mistake — they sort as «1, 10, 2, 20, 3…».

### Percentages without integer division
A percentage divides two whole numbers, so make one of them a decimal first:

~~~sql
SELECT COUNT(*) AS games,
       SUM(CASE WHEN result = '1-0' THEN 1 ELSE 0 END) AS white_wins,
       ROUND(100.0 * SUM(CASE WHEN result = '1-0' THEN 1 ELSE 0 END) / COUNT(*), 1) AS white_win_pct
FROM games;
~~~

### SQLite is forgiving; others are strict
SQLite converts quietly: «CAST('2810abc' AS INTEGER)» gives 2810, and «'2' + 3» gives 5. PostgreSQL raises an error for «'2810abc'::integer» and refuses to add text to a number. Strictness catches bugs early, so do not lean on SQLite's leniency.

PostgreSQL also has a short form: «'42'::integer».`,
        m: ['Expecting CAST to a whole number to round — it truncates (3.99 becomes 3).', 'Storing numbers as TEXT and then sorting them («10» before «9»).', 'Dividing two counts and getting 0 because of integer division.'],
        s: '«CAST(x AS type)» converts values. Text and numbers compare differently, decimals avoid integer division, and SQLite converts quietly where stricter databases raise errors.',
        q: [
          {
            k: 'out',
            code: R`SELECT CAST(3.99 AS INTEGER), CAST('7' AS INTEGER) * 2;`,
            o: ['3 14', '4 14', '3 77', '4 77'],
            a: 0,
            e: 'CAST to INTEGER drops the fraction; the text «7» becomes the number 7.'
          },
          {
            k: 'out',
            code: R`SELECT '10' < '9', 10 < 9;`,
            o: ['1 0', '0 0', '0 1', '1 1'],
            a: 0,
            e: 'As text, «1» comes before «9», so the first comparison is true. As numbers, 10 is not less than 9.'
          },
          { k: 'mc', q: 'Why write «100.0 * wins / games» instead of «100 * wins / games»?', o: ['To force decimal division and keep the fraction', 'Because 100 is not allowed', 'To make it run faster', 'To round the answer'], a: 0, e: 'With only integers, the division drops the fraction.' },
          { k: 'mc', q: 'What happens with «SELECT CAST(\'2810abc\' AS INTEGER)» in SQLite?', o: ['It returns 2810', 'It raises an error', 'It returns NULL', 'It returns 0'], a: 0, e: 'SQLite reads the leading digits and ignores the rest. PostgreSQL would raise an error.' },
          { k: 'fill', q: 'Turn moves into a decimal so the division keeps its fraction.', code: 'SELECT CAST(moves AS ___) / 2 FROM games;', a: ['REAL', 'real', 'FLOAT', 'float', 'NUMERIC', 'numeric', 'DOUBLE', 'double'], e: 'Any non-integer numeric type works; SQLite\'s own decimal type is REAL.' },
          {
            k: 'bug',
            code: R`-- percentage of games that were draws
SELECT SUM(CASE WHEN result = '1/2-1/2' THEN 1 ELSE 0 END) / COUNT(*) * 100
FROM games;`,
            a: 2,
            e: '3 / 12 is integer division and gives 0, so the answer is 0 instead of 25. Start with a decimal.',
            fix: "SELECT 100.0 * SUM(CASE WHEN result = '1/2-1/2' THEN 1 ELSE 0 END) / COUNT(*)"
          }
        ],
        p: {
          task: 'Work out the percentage of games that Black won, rounded to one decimal place.',
          code: R`SELECT ROUND(100.0 * SUM(CASE WHEN result = '0-1' THEN 1 ELSE 0 END) / COUNT(*), 1) AS black_win_pct
FROM games;`
        }
      },
      {
        t: 'Dates and times in SQLite',
        b: R`
SQLite has no separate DATE type. It stores dates as **text** in ISO 8601 format: «'YYYY-MM-DD'» (and «'YYYY-MM-DD HH:MM:SS'» for times). Because the biggest unit comes first, ISO dates sort and compare correctly as plain text:

~~~sql
SELECT id, opening, played_on
FROM games
WHERE played_on BETWEEN '2026-02-01' AND '2026-02-28'
ORDER BY played_on;
~~~

### Date functions
- «date(value, modifier…)» returns «YYYY-MM-DD».
- «time()» and «datetime()» do the same for times.
- «strftime(format, value)» formats parts: «%Y» year, «%m» month, «%d» day, «%H» hour, «%w» weekday (0 = Sunday).
- «julianday(value)» turns a date into a day number, handy for differences.
- Modifiers such as «'+7 days'», «'-1 month'» and «'start of month'» shift a date.

~~~sql
SELECT date('2026-01-14', '+7 days')         AS one_week_later,
       date('2026-02-02', 'start of month')  AS month_start,
       strftime('%d/%m/%Y', '2026-01-14')    AS british_style,
       julianday('2026-04-03') - julianday('2026-01-14') AS days_between;
~~~

### Grouping by month
~~~sql
SELECT strftime('%Y-%m', played_on) AS month,
       COUNT(*) AS games,
       SUM(moves) AS total_moves
FROM games
GROUP BY month
ORDER BY month;
~~~

### The current date
«date('now')» and «CURRENT_DATE» give today's date (in UTC). The answer changes every day, so never use it where you need a repeatable result.

### Other databases
PostgreSQL and MySQL have real «DATE» and «TIMESTAMP» types and different functions:

~~~sql norun
-- PostgreSQL
SELECT played_on + INTERVAL '7 days',
       EXTRACT(YEAR FROM played_on),
       CURRENT_DATE - played_on AS days_ago
FROM games;
~~~`,
        m: ['Storing dates as «14/01/2026» — that text does not sort in date order.', 'Comparing «strftime(...)» results (text such as «03») with numbers such as 3.', 'Using «date(\'now\')» in tests or reports that must give the same answer every time.'],
        s: 'SQLite stores dates as ISO 8601 text, which sorts correctly. Use date(), strftime(), julianday() and modifiers like «+7 days»; other databases have real DATE types and their own functions.',
        q: [
          {
            k: 'out',
            code: R`SELECT date('2026-01-14', '+7 days');`,
            o: ['2026-01-21', '2026-01-14', '2026-01-07', '2026-01-147'],
            a: 0,
            e: 'The modifier adds seven days to 14 January.'
          },
          {
            k: 'out',
            code: R`SELECT COUNT(*)
FROM games
WHERE played_on BETWEEN '2026-02-01' AND '2026-02-28';`,
            o: ['3', '0', '12', '2'],
            a: 0,
            e: 'Games 4, 5 and 6 were played in February. ISO text compares like dates.'
          },
          {
            k: 'out',
            code: R`SELECT julianday('2026-04-03') - julianday('2026-01-14');`,
            o: ['79', '80', '78', '2.6'],
            a: 0,
            e: 'julianday turns each date into a day number; the difference is 79 days (a REAL value, which the runner shows as 79).'
          },
          { k: 'mc', q: 'Why are ISO dates like «2026-03-10» a good choice for text storage?', o: ['They sort and compare in true date order', 'They use less space than numbers', 'Every country writes dates this way', 'SQLite rejects any other format'], a: 0, e: 'Year, then month, then day: text order equals time order.' },
          { k: 'fill', q: 'Get the year of each game.', code: "SELECT strftime('___', played_on) FROM games;", a: ['%Y'], e: '«%Y» is the four-digit year.' },
          {
            k: 'bug',
            code: R`SELECT id, opening
FROM games
WHERE strftime('%m', played_on) = 3;`,
            a: 3,
            e: 'strftime returns text such as «03», which never equals the number 3, so no rows come back. Compare with the text «\'03\'».',
            fix: "WHERE strftime('%m', played_on) = '03';"
          }
        ],
        p: {
          task: 'For every game, show the date it was played, the weekday number (0 = Sunday) and the date of a rematch 14 days later.',
          code: R`SELECT id,
       played_on,
       strftime('%w', played_on) AS weekday,
       date(played_on, '+14 days') AS rematch
FROM games
ORDER BY played_on;`
        }
      },
      {
        t: 'Problem solving: building a query step by step',
        b: R`
Writing a query is like planning a combination: decide the goal, then find the moves. A query is **written** in one order but the database **runs** it in another:

1. «FROM» — which table?
2. «WHERE» — keep which rows?
3. «GROUP BY» — make which groups?
4. «HAVING» — keep which groups?
5. «SELECT» — which columns and calculations?
6. «ORDER BY» — sort how?
7. «LIMIT» — how many?

Knowing this order explains many errors. A column alias made in SELECT does not exist yet when WHERE runs, so standard SQL (and PostgreSQL) rejects «WHERE age > 30» if «age» is an alias. SQLite tolerates it, but do not rely on that. ORDER BY runs last, so it *can* use aliases.

### A worked example
**Question:** "Which openings were played more than once, and what was their average length? Longest first."

Step 1 — look at the raw rows:

~~~sql
SELECT opening, moves FROM games ORDER BY opening;
~~~

Step 2 — group by opening and summarise:

~~~sql
SELECT opening, COUNT(*) AS games, AVG(moves) AS avg_moves
FROM games
GROUP BY opening;
~~~

Step 3 — keep groups with more than one game, tidy the numbers and sort:

~~~sql
SELECT opening,
       COUNT(*) AS games,
       ROUND(AVG(moves), 1) AS avg_moves
FROM games
GROUP BY opening
HAVING COUNT(*) > 1
ORDER BY avg_moves DESC;
~~~

### Checklist
- Restate the question in your own words. Which table holds the answer?
- Build up in small steps and run each one.
- Check the result by hand on a few rows. Does the count look right?
- Think about NULLs and ties.`,
        m: ['Writing the whole query at once instead of growing it step by step.', 'Using a SELECT alias inside WHERE — it is not standard and fails in PostgreSQL.', 'Not checking the answer against a few rows by hand.'],
        s: 'Queries run in the order FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. Build a query in small, tested steps and check the result by hand.',
        q: [
          { k: 'mc', q: 'Which clause does the database run first?', o: ['FROM', 'SELECT', 'WHERE', 'ORDER BY'], a: 0, e: 'It first needs to know which table to read.' },
          { k: 'mc', q: 'Why can ORDER BY use a column alias from SELECT?', o: ['ORDER BY runs after SELECT', 'ORDER BY runs first', 'Aliases are global', 'It cannot'], a: 0, e: 'By the time ORDER BY runs, SELECT has created the alias.' },
          {
            k: 'out',
            code: R`SELECT opening, COUNT(*) AS games
FROM games
GROUP BY opening
HAVING COUNT(*) > 1
ORDER BY games DESC, opening;`,
            o: ["Sicilian Defence 3\nItalian Game 2\nQueen's Gambit 2", "Sicilian Defence 3\nQueen's Gambit 2\nItalian Game 2", 'Sicilian Defence 3', "Italian Game 2\nQueen's Gambit 2\nSicilian Defence 3"],
            a: 0,
            e: 'Three openings were played more than once. The tie at 2 games is broken by name, so Italian comes before Queen\'s.'
          },
          { k: 'fill', q: 'Filter whole groups, not single rows.', code: 'SELECT title, COUNT(*) FROM players GROUP BY title ___ COUNT(*) >= 2;', a: ['HAVING', 'having'], e: 'HAVING runs after GROUP BY and can use aggregates.' },
          {
            k: 'bug',
            code: R`-- openings played at least twice
SELECT opening, COUNT(*) AS games
FROM games
GROUP BY opening
HAVING COUNT(*) > 2;`,
            a: 5,
            e: '«> 2» means three or more, so the openings played exactly twice are missed. "At least twice" is «>= 2».',
            fix: 'HAVING COUNT(*) >= 2;'
          }
        ],
        p: {
          task: 'Answer step by step: "For each title (ignore untitled players), how many players have it and what is their best rating? Show the title with the most players first."',
          code: R`SELECT title,
       COUNT(*) AS players,
       MAX(rating) AS best
FROM players
WHERE title IS NOT NULL
GROUP BY title
ORDER BY players DESC, best DESC;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which clause filters groups after aggregation?', o: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], a: 0, e: 'HAVING works on groups.' },
      { k: 'mc', q: 'How many games ended in a draw (1/2-1/2)?', o: ['3', '2', '4', '5'], a: 0, e: 'Games 2, 5 and 12.' },
      { k: 'mc', q: 'What does the LIKE pattern «\'_a%\'» match?', o: ['Text whose second character is «a»', 'Text that starts with «_a»', 'Text containing «a» anywhere', 'Exactly two characters'], a: 0, e: '«_» is exactly one character and «%» is any number of characters.' },
      { k: 'mc', q: 'In SQLite, where do NULLs appear with «ORDER BY country» (ascending)?', o: ['First', 'Last', 'They are left out', 'In a random place'], a: 0, e: 'SQLite treats NULL as smaller than any value; use NULLS LAST to change that.' },
      { k: 'mc', q: 'What does «CAST(9.7 AS INTEGER)» return?', o: ['9', '10', '9.7', 'NULL'], a: 0, e: 'Casting to an integer truncates; use ROUND if you want 10.' },
      {
        k: 'out',
        code: R`SELECT name
FROM players
WHERE name LIKE '%Gambit%' OR name LIKE 'J%'
ORDER BY name;`,
        o: ['Greta Gambit\nJonas Zugzwang', 'Greta Gambit', 'Jonas Zugzwang', 'Jonas Zugzwang\nGreta Gambit'],
        a: 0,
        e: 'Greta\'s name contains «Gambit» and Jonas\'s starts with J.'
      },
      {
        k: 'out',
        code: R`SELECT title, MAX(rating)
FROM players
WHERE title IS NOT NULL
GROUP BY title
ORDER BY MAX(rating) DESC;`,
        o: ['GM 2810\nIM 2655\nFM 2410', 'FM 2410\nIM 2655\nGM 2810', 'GM 2810', 'GM 2810\nFM 2410\nIM 2655'],
        a: 0,
        e: 'The best GM is Ada (2810), the best IM is Elena (2655) and the best FM is Greta (2410).'
      },
      {
        k: 'out',
        code: R`SELECT strftime('%Y-%m', played_on) AS month, COUNT(*)
FROM games
WHERE moves > 50
GROUP BY month
ORDER BY month;`,
        o: ['2026-01 1\n2026-02 1\n2026-03 1\n2026-04 2', '2026-01 3\n2026-02 3\n2026-03 3\n2026-04 3', '2026-04 2', '2026-01 1\n2026-04 2'],
        a: 0,
        e: 'Games over 50 moves: game 2 (January), 4 (February), 7 (March), 10 and 12 (April).'
      },
      {
        k: 'out',
        code: R`SELECT COALESCE(title, 'none'), COUNT(*)
FROM players
GROUP BY title
ORDER BY COUNT(*) DESC, title
LIMIT 1;`,
        o: ['GM 4', 'none 2', 'FM 2', 'IM 2'],
        a: 0,
        e: 'GM is the largest group with four players.'
      },
      { k: 'fill', q: 'Replace a missing country with «??».', code: "SELECT name, ___(country, '??') FROM players;", a: ['COALESCE', 'coalesce', 'IFNULL', 'ifnull'], e: 'COALESCE (or SQLite\'s IFNULL) returns the first non-NULL argument.' },
      { k: 'fill', q: 'Find ratings from 2500 to 2700, both included.', code: 'SELECT name FROM players WHERE rating ___ 2500 AND 2700;', a: ['BETWEEN', 'between'], e: 'BETWEEN includes both ends.' },
      {
        k: 'bug',
        code: R`SELECT name,
       CASE WHEN rating >= 2500 THEN 'titled strength'
            ELSE 'club player'
FROM players;`,
        a: 3,
        e: 'The CASE expression is never closed with END, so SQLite reports a syntax error near FROM.',
        fix: "            ELSE 'club player' END AS level"
      },
      {
        k: 'bug',
        code: R`-- average number of moves, as a decimal
SELECT SUM(moves) / COUNT(*) AS avg_moves
FROM games;`,
        a: 2,
        e: '585 / 12 is integer division and gives 48 instead of 48.75. Use AVG(moves) or start with a decimal.',
        fix: 'SELECT 1.0 * SUM(moves) / COUNT(*) AS avg_moves'
      }
    ]
  });
})();
