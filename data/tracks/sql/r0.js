/* SQL — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'What is a database? Your first SELECT',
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
        m: ['Using double quotes for text values — in standard SQL, double quotes are for identifiers (column names); use single quotes for text.', 'Forgetting the comma between column names.', 'Writing «SELECT name rating» — that makes «rating» an alias for name!'],
        s: 'Databases hold tables of rows and columns. «SELECT columns FROM table;» reads data; «*» selects every column.',
        q: [
          { k: 'mc', q: 'In a table, what is a row?', o: ['One record (e.g. one player)', 'One detail for all records', 'The table name', 'A database'], a: 0, e: 'Rows are records; columns are attributes.' },
          { k: 'fill', q: 'Complete the query to read all columns from openings.', code: 'SELECT ___ FROM openings;', a: ['*'], e: '* selects every column.' },
          {
            k: 'bug',
            code: R`SELECT name rating
FROM players;`,
            a: 1,
            e: 'Without a comma, «rating» becomes an alias for name, so only one column is returned.',
            fix: 'SELECT name, rating'
          }
        ],
        p: {
          task: 'Show the name and first moves of every opening.',
          code: R`SELECT name, first_moves
FROM openings;`
        }
      },
      {
        t: 'Filtering with WHERE',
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
        m: ['Writing «=>» instead of «>=».', 'Forgetting quotes around text: «WHERE country = US» looks for a column named US.', 'Putting WHERE after ORDER BY (order matters: SELECT, FROM, WHERE, ORDER BY).'],
        s: 'WHERE filters rows using comparisons; text needs single quotes; combine conditions with AND / OR.',
        q: [
          { k: 'mc', q: 'How many players in our database have the title «GM»?', o: ['4', '2', '6', '10'], a: 0, e: 'Ada, Boris, Chen and Dara are GMs. Run «SELECT name FROM players WHERE title = \'GM\';» to check.' },
          { k: 'mc', q: 'Which operator means "not equal" in standard SQL?', o: ['<>', '=!', '!==', '~='], a: 0, e: '<> is standard; many databases also accept !=.' },
          {
            k: 'bug',
            code: R`SELECT name
FROM players
WHERE rating => 2700;`,
            a: 3,
            e: '«=>» is not a SQL operator. Use «>=».',
            fix: 'WHERE rating >= 2700;'
          }
        ],
        p: {
          task: 'Find every game that lasted more than 50 moves (show id, opening and moves).',
          code: R`SELECT id, opening, moves
FROM games
WHERE moves > 50;`
        }
      },
      {
        t: 'Sorting, limits and expressions',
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
        m: ['Expecting results in a particular order without ORDER BY — databases do not guarantee order.', 'Using LIMIT without ORDER BY (you get an arbitrary \'top 3\').', 'Joining text with + (that is for numbers in SQLite).'],
        s: 'ORDER BY sorts (ASC/DESC), LIMIT caps the rows, AS names calculated columns, || joins text and DISTINCT removes duplicates.',
        q: [
          { k: 'mc', q: 'Who is the highest-rated player in the database?', o: ['Ada Rookwell', 'Boris Knightley', 'Chen Bishopson', 'Jonas Zugzwang'], a: 0, e: 'Ada has 2810. Try «SELECT name FROM players ORDER BY rating DESC LIMIT 1;».' },
          { k: 'mc', q: 'How many DISTINCT openings appear in the games table?', o: ['8', '12', '9', '6'], a: 0, e: 'Ruy Lopez, Sicilian, Queen\'s Gambit, French, King\'s Indian, Caro-Kann, Italian, Scandinavian = 8.' },
          { k: 'fill', q: 'Sort from highest to lowest rating.', code: 'SELECT name FROM players ORDER BY rating ___;', a: ['DESC', 'desc'], e: 'DESC = descending.' }
        ],
        p: {
          task: 'List the three longest games (by moves) with their opening and date.',
          code: R`SELECT opening, moves, played_on
FROM games
ORDER BY moves DESC
LIMIT 3;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is the correct clause order?', o: ['SELECT, FROM, WHERE, ORDER BY, LIMIT', 'FROM, SELECT, ORDER BY, WHERE', 'SELECT, WHERE, FROM, LIMIT', 'WHERE, SELECT, FROM'], a: 0, e: 'Written order: SELECT … FROM … WHERE … ORDER BY … LIMIT.' },
      { k: 'mc', q: 'How many players were born after 2000?', o: ['5', '3', '4', '6'], a: 0, e: 'Dara 2002, Farid 2004, Greta 2006, Ines 2010, Jonas 2012.' }
    ]
  });
})();
