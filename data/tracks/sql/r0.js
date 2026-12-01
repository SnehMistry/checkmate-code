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
          },
          {
            k: 'out',
            code: R`SELECT 'Checkmate', 64;`,
            o: ['Checkmate 64', 'Checkmate', '64', 'Error: no FROM'],
            a: 0,
            e: 'A SELECT can return plain values without reading any table. Here it returns one row with two columns.'
          },
          { k: 'mc', q: 'What does SQL ask you to describe?', o: ['What data you want; the database decides how to fetch it', 'Exactly which disk blocks to read', 'The order in which the CPU runs instructions', 'How to draw the table on screen'], a: 0, e: 'SQL is declarative: you state the result you want, and the database plans the work.' }
        ],
        p: {
          task: 'Show the name and first moves of every opening.',
          code: R`SELECT name, first_moves
FROM openings;`
        }
      },
      {
        t: 'SQL today: databases, tools and dialects',
        b: R`
SQL was designed at IBM in the 1970s by Donald Chamberlin and Raymond Boyce. It became an official standard (ANSI in 1986, ISO in 1987), and it is still one of the most used languages in the world. Almost every app you use stores something in a SQL database.

### Where SQL lives
- **SQLite** — a whole database in one file, built into phones, browsers and countless apps. This site runs SQLite inside your browser.
- **PostgreSQL** and **MySQL / MariaDB** — free, popular servers behind websites and company systems.
- **Microsoft SQL Server** and **Oracle Database** — common in large companies.
- **Data warehouses** such as Google BigQuery and Snowflake — SQL over huge amounts of data for analysts.

### Dialects
Each database speaks the standard plus its own extras, called a **dialect**. Basic «SELECT … FROM … WHERE» works almost everywhere; details such as date functions differ. This course uses SQLite and points out when other databases differ.

~~~sql
SELECT 'Hello, World!' AS greeting;
SELECT sqlite_version() AS version;   -- SQLite-only function
~~~

### Trying SQL on your own computer
Install the free «sqlite3» command-line shell from [sqlite.org](https://www.sqlite.org/download.html) (macOS already includes it). Open or create a database file:

~~~bash
sqlite3 club.db
~~~

Inside the shell, lines starting with a dot are **shell commands**, not SQL. They do not need a semicolon:

~~~text
sqlite> .tables          -- list tables
sqlite> .schema players  -- show how a table was created
sqlite> .mode column     -- neat columns
sqlite> .headers on      -- show column names
sqlite> .quit
~~~

Everything else you type is SQL and ends with «;»:

~~~sql
SELECT name, rating FROM players WHERE title = 'GM';
~~~

For PostgreSQL the equivalent shell is «psql»; for MySQL it is «mysql». Graphical tools such as DBeaver or DB Browser for SQLite are handy too.`,
        m: ['Typing a dot command such as «.tables» into a non-SQLite tool — dot commands belong to the «sqlite3» shell only.', 'Forgetting the «;» in the sqlite3 shell, so it waits with «...>» for the rest of the statement.', 'Assuming every database supports every function — check your dialect.'],
        s: 'SQL is a 50-year-old standard used by SQLite, PostgreSQL, MySQL, SQL Server, Oracle and data warehouses. Each database adds its own dialect. Try it in the browser or with the sqlite3 shell.',
        q: [
          { k: 'mc', q: 'What makes SQLite different from PostgreSQL or MySQL?', o: ['The whole database is a single file used directly by the app, with no server', 'It cannot store text', 'It does not understand SELECT', 'It only runs on Windows'], a: 0, e: 'SQLite is an embedded library; PostgreSQL and MySQL run as separate server programs.' },
          { k: 'mc', q: 'What is a SQL "dialect"?', o: ['One database\'s version of SQL, with its own extras', 'A spoken accent', 'A kind of index', 'A syntax error'], a: 0, e: 'The core is shared; each product adds functions and syntax of its own.' },
          {
            k: 'out',
            code: R`SELECT 'Hello, World!' AS greeting;`,
            o: ['Hello, World!', 'greeting', "'Hello, World!'", 'greeting Hello, World!'],
            a: 0,
            e: 'AS only names the column. The value in the row is the text without quotes.'
          },
          { k: 'fill', q: 'In the sqlite3 shell, list every table.', code: 'sqlite> .___', a: ['tables'], e: '«.tables» is a sqlite3 shell command; it needs no semicolon.' },
          {
            k: 'bug',
            code: R`SELECT 'e4' AS move;
SELECT 'e5' AS reply
SELECT 'Nf3' AS next_move;`,
            a: 2,
            e: 'The second statement has no semicolon, so SQL reads it and the third as one broken statement and reports a syntax error.',
            fix: "SELECT 'e5' AS reply;"
          }
        ],
        p: {
          task: 'Ask the database which version of SQLite it is, and greet yourself in the same query.',
          code: R`SELECT 'Hello, your name' AS greeting,
       sqlite_version() AS version;`
        }
      },
      {
        t: 'Values, columns and types',
        b: R`
Every value in a database has a **type**. SQLite has five **storage classes**:

- «INTEGER» — whole numbers like «2810».
- «REAL» — decimal numbers like «3.5».
- «TEXT» — words in single quotes like «'Ada'».
- «BLOB» — raw bytes, such as an image.
- «NULL» — a special marker that means "no value" or "unknown".

You can SELECT values directly, and the function «typeof()» tells you what type SQLite sees:

~~~sql
SELECT 42, 3.5, 'Ada', NULL;
SELECT typeof(42), typeof(3.5), typeof('Ada'), typeof(NULL);
~~~

### Types in our tables
When a table is created, each column gets a declared type. In «players», «rating» is an INTEGER and «name» is TEXT. Some players have no title, so their «title» is NULL:

~~~sql
SELECT name, rating, typeof(rating) AS rating_type,
       title, typeof(title) AS title_type
FROM players
WHERE id >= 9;
~~~

### Other databases are stricter
PostgreSQL, MySQL and SQL Server have many more types: «VARCHAR(50)» for limited text, «NUMERIC(10,2)» for exact money, «DATE», «TIMESTAMP» and «BOOLEAN». They refuse a value that does not fit the column type. SQLite is relaxed by default (it calls this *flexible typing*), and it has no separate boolean type — true is «1» and false is «0».

### NULL is not zero
«NULL» is not the number 0 and not empty text «''». It means the value is missing. You will meet NULL many times; for now, remember it is a type of its own.`,
        m: ['Putting numbers in quotes: «\'2810\'» is TEXT, not an INTEGER, and can sort and compare differently.', 'Thinking NULL means zero or an empty string — it means "unknown".', 'Expecting a BOOLEAN type in SQLite — it stores true and false as 1 and 0.'],
        s: 'Values have types: INTEGER, REAL, TEXT, BLOB and NULL in SQLite. «typeof()» shows them. Other databases offer richer, stricter types such as VARCHAR, DATE and BOOLEAN.',
        q: [
          {
            k: 'out',
            code: R`SELECT typeof(2810), typeof('2810');`,
            o: ['integer text', 'integer integer', 'text text', 'number string'],
            a: 0,
            e: 'Quotes make a value TEXT, even if it looks like a number.'
          },
          {
            k: 'out',
            code: R`SELECT typeof(title) FROM players WHERE id = 10;`,
            o: ['null', 'text', 'NULL', 'integer'],
            a: 0,
            e: 'Jonas has no title, so the value is NULL and «typeof» returns the word «null».'
          },
          { k: 'mc', q: 'Which storage class does SQLite use for «\'Sicilian Defence\'»?', o: ['TEXT', 'INTEGER', 'BLOB', 'REAL'], a: 0, e: 'Anything in single quotes is text.' },
          { k: 'mc', q: 'What does NULL mean?', o: ['The value is missing or unknown', 'The number zero', 'An empty string', 'An error happened'], a: 0, e: 'NULL is a marker for "no value", not a value like 0 or \'\'.' },
          { k: 'fill', q: 'Ask SQLite which type a rating has.', code: 'SELECT ___(rating) FROM players WHERE id = 1;', a: ['typeof'], e: '«typeof()» returns integer, real, text, blob or null.' },
          {
            k: 'bug',
            code: R`SELECT name,
       'rating
FROM players;`,
            a: 2,
            e: 'The opening quote is never closed, so the rest of the query becomes part of the text and SQLite reports an unrecognised token. Column names need no quotes.',
            fix: '       rating'
          }
        ],
        p: {
          task: 'Pick one row from each table and use typeof() to show the type of every column you select.',
          code: R`SELECT name, typeof(name), born, typeof(born)
FROM players
WHERE id = 1;

SELECT moves, typeof(moves), played_on, typeof(played_on)
FROM games
WHERE id = 1;`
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
          },
          {
            k: 'out',
            code: R`SELECT name FROM players WHERE country = 'DE';`,
            o: ['Greta Gambit', 'Hugo Endgame', 'Ada Rookwell', '(no rows)'],
            a: 0,
            e: 'Only Greta Gambit has the country code DE.'
          },
          {
            k: 'out',
            code: R`SELECT name
FROM players
WHERE rating < 2000 AND born < 2011;`,
            o: ['Ines Fianchetto', 'Jonas Zugzwang', 'Ines Fianchetto\nJonas Zugzwang', '(no rows)'],
            a: 0,
            e: 'Ines (1980, born 2010) passes both tests. Jonas is under 2000 but was born in 2012.'
          },
          { k: 'fill', q: 'Find every player who is not from India.', code: "SELECT name FROM players WHERE country ___ 'IN';", a: ['<>', '!='], e: '«<>» is the standard "not equal"; SQLite also accepts «!=».' }
        ],
        p: {
          task: 'Find every game that lasted more than 50 moves (show id, opening and moves).',
          code: R`SELECT id, opening, moves
FROM games
WHERE moves > 50;`
        }
      },
      {
        t: 'Arithmetic and comparison operators',
        b: R`
SQL can calculate as well as fetch. The arithmetic operators are «+», «-», «*», «/» and «%» (remainder).

~~~sql
SELECT 8 * 8      AS squares,
       2026 - 1990 AS years,
       7 / 2      AS whole_division,
       7 / 2.0    AS decimal_division,
       7 % 2      AS remainder;
~~~

### Watch out for whole-number division
When both sides are INTEGERs, SQLite (like PostgreSQL and SQL Server) throws away the fraction: «7 / 2» is «3». Make one side a decimal — «7 / 2.0» or «7 * 1.0 / 2» — to get «3.5». (MySQL is different: its «/» always gives a decimal.)

### Calculating with columns
Operators work on column values, row by row:

~~~sql
SELECT name,
       rating,
       rating / 100   AS hundreds,
       rating % 100   AS remainder,
       rating + 50    AS after_a_good_tournament
FROM players
WHERE title = 'IM';
~~~

### Precedence
Just like in maths, «*», «/» and «%» happen before «+» and «-». Use brackets to make your intention clear: «(rating - 2000) * 2».

### Comparisons are values too
In SQLite a comparison gives «1» (true) or «0» (false), so you can even SELECT it:

~~~sql
SELECT name, rating > 2700 AS is_super_gm
FROM players
WHERE born < 1996;
~~~`,
        m: ['Expecting «7 / 2» to be 3.5 — with two integers you get 3.', 'Forgetting precedence: «2 + 3 * 4» is 14, not 20.', 'Doing arithmetic with NULL — «NULL + 1» is NULL, not 1.'],
        s: 'Use «+ - * / %» for calculations. Integer division drops the fraction, so use a decimal like «2.0» when you need one. Multiplication and division come before addition and subtraction; comparisons return 1 or 0 in SQLite.',
        q: [
          {
            k: 'out',
            code: R`SELECT 7 / 2, 7 % 2;`,
            o: ['3 1', '3.5 1', '3 0', '3.5 0.5'],
            a: 0,
            e: 'Both numbers are integers, so the division drops the fraction. The remainder of 7 ÷ 2 is 1.'
          },
          {
            k: 'out',
            code: R`SELECT (2 + 3) * 4, 2 + 3 * 4;`,
            o: ['20 14', '20 20', '14 14', '14 20'],
            a: 0,
            e: 'Brackets are worked out first in the first column. In the second, 3 * 4 happens before the addition.'
          },
          { k: 'mc', q: 'What does «SELECT 9 / 2.0;» return in SQLite?', o: ['4.5', '4', '5', 'An error'], a: 0, e: 'One side is a REAL, so the result keeps its fraction.' },
          { k: 'mc', q: 'What does «SELECT 5 > 3;» return in SQLite?', o: ['1', 'true', 'TRUE (as text)', '5'], a: 0, e: 'SQLite has no boolean type; true comparisons give 1.' },
          { k: 'fill', q: 'Get the remainder when 17 is divided by 5.', code: 'SELECT 17 ___ 5;', a: ['%'], e: '«%» is the remainder (modulo) operator. 17 % 5 is 2.' },
          {
            k: 'bug',
            code: R`SELECT name,
       rating * 1.1 AS boosted,
FROM players;`,
            a: 2,
            e: 'The comma after the last column makes SQLite expect another column, so «FROM» causes a syntax error.',
            fix: '       rating * 1.1 AS boosted'
          }
        ],
        p: {
          task: 'For every game, show its id, the number of moves, and the number of full move pairs (moves divided by 2) and whether the move count is odd.',
          code: R`SELECT id,
       moves,
       moves / 2 AS pairs,
       moves % 2 AS is_odd
FROM games;`
        }
      },
      {
        t: 'Working with text and quotes',
        b: R`
Text values (often called **strings**) go in single quotes. What if the text itself contains a single quote, as in «King's Indian»? Write the quote **twice**:

~~~sql
SELECT 'King''s Indian' AS opening;
SELECT name, eco FROM openings WHERE name = 'Queen''s Gambit';
~~~

### Joining text with ||
The «||» operator glues pieces of text together (this is called **concatenation**):

~~~sql
SELECT name || ' from ' || country AS label
FROM players
WHERE rating > 2740;
~~~

If any piece is NULL the whole result is NULL. You will learn how to fix that with «COALESCE» in the next rank.

### Case matters for =
«'Ada' = 'ada'» is false (0) in SQLite. A quick fix is to compare in one case using «LOWER()» or «UPPER()»:

~~~sql
SELECT name FROM players WHERE LOWER(name) = 'ada rookwell';
SELECT UPPER('e4') AS shout, LENGTH('Caro-Kann') AS letters;
~~~

### Single vs double quotes
- Single quotes «'…'» are for **text values**.
- Double quotes «"…"» are for **names** (identifiers) such as a column called «"first move"» with a space in it.

MySQL also lets you join text with «CONCAT(a, b)»; PostgreSQL and SQLite support «||», and PostgreSQL has «CONCAT» too.`,
        m: ['Writing «\'King\'s Indian\'» with one quote inside — the text ends early and the query breaks.', 'Using «+» to join text: in SQLite it tries to turn the text into numbers and usually gives 0.', 'Forgetting that «=» on text is case-sensitive.'],
        s: 'Text goes in single quotes, with «\'\'» for a quote inside. «||» concatenates text, NULL in a concatenation gives NULL, and «LOWER»/«UPPER» help with case-insensitive comparisons.',
        q: [
          {
            k: 'out',
            code: R`SELECT 'Ruy' || ' ' || 'Lopez';`,
            o: ['Ruy Lopez', 'RuyLopez', "Ruy' || ' ' || 'Lopez", '0'],
            a: 0,
            e: '«||» joins the three pieces, including the space in the middle.'
          },
          {
            k: 'out',
            code: R`SELECT 'Queen''s Gambit', LENGTH('Caro-Kann');`,
            o: ["Queen's Gambit 9", "Queen''s Gambit 9", "Queen's Gambit 8", 'Error'],
            a: 0,
            e: 'Two single quotes inside text stand for one. «Caro-Kann» has 9 characters, including the hyphen.'
          },
          { k: 'mc', q: 'What does «SELECT \'Ada\' = \'ada\';» return in SQLite?', o: ['0', '1', 'NULL', 'An error'], a: 0, e: 'Text comparison with = is case-sensitive, so the two strings are different.' },
          { k: 'mc', q: 'What does «SELECT \'GM \' || NULL;» return?', o: ['NULL', 'GM ', 'GM NULL', 'An error'], a: 0, e: 'Concatenating NULL makes the whole result NULL.' },
          { k: 'fill', q: 'Fix the quote so the query finds the King\'s Indian.', code: "SELECT eco FROM openings WHERE name = 'King___s Indian';", a: ["''"], e: 'Inside single quotes, write a quote as two single quotes.' },
          {
            k: 'bug',
            code: R`SELECT name,
       name + ' the champion' AS label
FROM players
WHERE id = 1;`,
            a: 2,
            e: 'In SQLite «+» is arithmetic, so both texts are turned into numbers and the label becomes 0. Use «||» to join text.',
            fix: "       name || ' the champion' AS label"
          }
        ],
        p: {
          task: 'Build a label like «Ruy Lopez (C60): 1.e4 e5 2.Nf3 Nc6 3.Bb5» for every opening.',
          code: R`SELECT name || ' (' || eco || '): ' || first_moves AS label
FROM openings;`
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
          { k: 'fill', q: 'Sort from highest to lowest rating.', code: 'SELECT name FROM players ORDER BY rating ___;', a: ['DESC', 'desc'], e: 'DESC = descending.' },
          {
            k: 'out',
            code: R`SELECT name FROM players ORDER BY rating LIMIT 2;`,
            o: ['Jonas Zugzwang\nInes Fianchetto', 'Ada Rookwell\nBoris Knightley', 'Ines Fianchetto\nJonas Zugzwang', 'Jonas Zugzwang'],
            a: 0,
            e: 'ORDER BY is ascending by default, so the two lowest ratings come first: Jonas (1720), then Ines (1980).'
          },
          {
            k: 'bug',
            code: R`-- the three highest-rated players
SELECT name, rating
FROM players
ORDER BY rating
LIMIT 3;`,
            a: 4,
            e: 'Without DESC the sort is ascending, so this returns the three lowest-rated players.',
            fix: 'ORDER BY rating DESC'
          }
        ],
        p: {
          task: 'List the three longest games (by moves) with their opening and date.',
          code: R`SELECT opening, moves, played_on
FROM games
ORDER BY moves DESC
LIMIT 3;`
        }
      },
      {
        t: 'Comments, formatting and reading error messages',
        b: R`
### Comments
Comments are notes for humans. The database ignores them.

~~~sql
-- A single-line comment runs to the end of the line.
SELECT name, rating   -- comments can follow code too
FROM players
/* A block comment
   can cover several lines. */
WHERE rating > 2700;
~~~

### Formatting for humans
SQL does not care about line breaks, but people do. A common style:
- One clause per line: «SELECT», «FROM», «WHERE», «ORDER BY».
- Keywords in CAPITALS, table and column names in lower case.
- One column per line when there are many, with commas at the end of lines.

### Reading error messages
Mistakes are normal — even grandmasters blunder. The trick is to read the message calmly. Run this and look at the error:

~~~sql
SELECT name, ratng
FROM players;
~~~

SQLite says «no such column: ratng». The message names the exact word it did not understand. Common messages:
- «no such table: player» — the table name is misspelt (it is «players»).
- «no such column: …» — a misspelt column, or a text value without quotes.
- «near "players": syntax error» — SQLite got confused **near** that word. Look at it and the words just before it.
- «unrecognized token» — often a quote that was opened and never closed.

~~~sql
SELECT name FORM players;   -- spot the typo, then fix it and run again
~~~

Here SQLite reports «near "players": syntax error». Why not near «FORM»? Because SQLite reads «name FORM» as the column «name» with the alias «FORM» (just as «name AS FORM»). Only when it meets «players» does the query stop making sense. So the real mistake can be a word or two **before** the one named in the message.

Other databases word their errors differently (PostgreSQL says «column "ratng" does not exist»), but they point to the same kinds of problem.`,
        m: ['Ignoring the word named in the error — it is usually right next to the mistake.', 'Writing a comment with a single dash: «- note» is a minus sign, not a comment.', 'Squashing a long query onto one line, which makes errors hard to find.'],
        s: 'Use «--» and «/* */» for comments, format one clause per line, and read error messages carefully: they name the table, column or word that caused the problem.',
        q: [
          { k: 'mc', q: 'What does the error «no such column: ratng» most likely mean?', o: ['A column name is misspelt', 'The table is empty', 'The database is broken', 'You need a WHERE clause'], a: 0, e: 'SQLite could not find a column with that name; the real column is «rating».' },
          {
            k: 'out',
            code: R`SELECT 'e4' /* , 'e5' */;`,
            o: ['e4', 'e4 e5', 'e5', 'Error'],
            a: 0,
            e: 'Everything inside «/* … */» is ignored, so only one value is selected.'
          },
          {
            k: 'out',
            code: R`SELECT 'a',
  -- 'b',
  'c';`,
            o: ['a c', 'a b c', 'a', 'Error'],
            a: 0,
            e: 'The middle line is a comment, so the query selects two values: a and c.'
          },
          { k: 'fill', q: 'Start a single-line comment.', code: '___ find the strongest players', a: ['--'], e: 'Two dashes begin a comment that runs to the end of the line.' },
          {
            k: 'bug',
            code: R`SELECT name, rating
FROM player
WHERE rating > 2700;`,
            a: 2,
            e: 'The table is called «players». SQLite reports «no such table: player».',
            fix: 'FROM players'
          },
          { k: 'mc', q: 'SQLite reports «near "players": syntax error» for «SELECT name FORM players;». Where should you look?', o: ['At «players» and the words just before it — «FORM» should be «FROM»', 'At the last line of the file', 'At the database settings', 'Only at the word «players», which must be misspelt'], a: 0, e: 'The parser read «FORM» as a column alias, so it only got lost at «players». The real typo sits just before the word named.' }
        ],
        p: {
          task: 'Run the broken query, read the error, fix it, and add a comment explaining what the query does.',
          code: R`SELECT nme, country
FROM players
WHERE country = 'US';`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'What is the correct clause order?', o: ['SELECT, FROM, WHERE, ORDER BY, LIMIT', 'FROM, SELECT, ORDER BY, WHERE', 'SELECT, WHERE, FROM, LIMIT', 'WHERE, SELECT, FROM'], a: 0, e: 'Written order: SELECT … FROM … WHERE … ORDER BY … LIMIT.' },
      { k: 'mc', q: 'How many players were born after 2000?', o: ['5', '3', '4', '6'], a: 0, e: 'Dara 2002, Farid 2004, Greta 2006, Ines 2010, Jonas 2012.' },
      { k: 'mc', q: 'Which database keeps the whole database in a single file inside your app?', o: ['SQLite', 'PostgreSQL', 'SQL Server', 'Oracle Database'], a: 0, e: 'SQLite is an embedded library with no separate server.' },
      { k: 'mc', q: 'What does a block comment look like?', o: ['/* like this */', '<!-- like this -->', '## like this', '{ like this }'], a: 0, e: 'SQL block comments use «/*» and «*/»; single-line comments use «--».' },
      {
        k: 'out',
        code: R`SELECT name FROM openings WHERE eco = 'C00';`,
        o: ['French Defence', 'Caro-Kann', 'Ruy Lopez', 'Italian Game'],
        a: 0,
        e: 'The French Defence has the ECO code C00.'
      },
      {
        k: 'out',
        code: R`SELECT 10 / 4, 10 % 4;`,
        o: ['2 2', '2.5 2', '2 0', '2.5 0'],
        a: 0,
        e: 'Integer division drops the fraction (10 / 4 = 2) and the remainder is 2.'
      },
      {
        k: 'out',
        code: R`SELECT typeof('2810'), typeof(2810.0);`,
        o: ['text real', 'integer real', 'text integer', 'integer integer'],
        a: 0,
        e: 'Quoted values are TEXT; a number with a decimal point is REAL.'
      },
      {
        k: 'out',
        code: R`SELECT name FROM players WHERE born < 1990 ORDER BY born;`,
        o: ['Hugo Endgame\nBoris Knightley', 'Boris Knightley\nHugo Endgame', 'Hugo Endgame\nBoris Knightley\nAda Rookwell', 'Ada Rookwell'],
        a: 0,
        e: 'Hugo (1978) and Boris (1987) were born before 1990; ORDER BY born puts the oldest first. Ada was born in 1990, which is not less than 1990.'
      },
      { k: 'fill', q: 'Name the calculated column «age».', code: 'SELECT name, 2026 - born ___ age FROM players;', a: ['AS', 'as'], e: '«AS» gives a column (or expression) a name.' },
      { k: 'fill', q: 'Join the name and a label into one piece of text.', code: "SELECT name ___ ' (GM)' FROM players WHERE title = 'GM';", a: ['||'], e: '«||» concatenates text in SQLite, PostgreSQL and standard SQL.' },
      {
        k: 'bug',
        code: R`SELECT name, rating
FROM players
WHERE rating > 2700
AND WHERE title = 'GM';`,
        a: 4,
        e: 'A query has only one WHERE. Extra conditions are joined with AND alone.',
        fix: "AND title = 'GM';"
      },
      {
        k: 'bug',
        code: R`SELECT name
FROM players
WHERE country = ES;`,
        a: 3,
        e: 'Without quotes, ES is read as a column name, giving «no such column: ES». Text values need single quotes.',
        fix: "WHERE country = 'ES';"
      },
      { k: 'mc', q: 'Why does «SELECT DISTINCT opening FROM games» return fewer rows than there are games?', o: ['Repeated openings are shown only once', 'It skips the first game', 'It only shows decisive games', 'DISTINCT limits results to 8 rows'], a: 0, e: 'DISTINCT removes duplicate rows from the result.' },
      { k: 'mc', q: 'Which value is TEXT, not a number?', o: ["'64'", '64', '6.4', '-64'], a: 0, e: 'Single quotes make it text, even though it looks like a number.' }
    ]
  });
})();
