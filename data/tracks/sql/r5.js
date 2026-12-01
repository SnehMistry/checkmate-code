/* SQL — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('sql', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Security and best practices',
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

### See the attack for yourself
This is the query the database receives after gluing in «' OR '1'='1». The attacker's quote closed the string early, and the rest became SQL:

~~~sql
SELECT name, rating FROM players WHERE name = '' OR '1'='1';
~~~

Every row comes back, because «'1'='1'» is always true. With a placeholder, the same input is just an odd-looking name, and the query finds nobody:

~~~sql
-- What a placeholder effectively does: the whole input is one text value
SELECT name, rating FROM players WHERE name = ''' OR ''1''=''1';
~~~

### More best practices
- **Least privilege**: the app's database user should only have the permissions it needs.
- Never store plain-text passwords; store slow hashes (bcrypt/Argon2) — and that is the application's job.
- List columns explicitly instead of «SELECT *» in application code.
- Use consistent naming (snake_case, plural or singular — pick one).
- Format queries readably: one clause per line, aligned keywords.
- Back up regularly and **test restoring** the backups.`,
        m: ['Building SQL by string concatenation with user input.', 'Using an admin account for the application.', 'SELECT * in production code (breaks when columns change).'],
        s: 'Prevent SQL injection with parameters, follow least privilege, avoid SELECT * in apps, name and format consistently, and test backups.',
        q: [
          { k: 'mc', q: 'What is the best defence against SQL injection?', o: ['Parameterised queries', 'Removing quotes from input', 'Hiding error messages', 'Using uppercase keywords'], a: 0, e: 'Placeholders separate code from data.' },
          { k: 'mc', q: '"Least privilege" means…', o: ['Give each account only the permissions it needs', 'Use the fewest tables', 'Index the least', 'Store less data'], a: 0, e: 'Limits the damage if credentials leak.' },
          { k: 'mc', q: 'Why avoid SELECT * in application code?', o: ['Columns can change and you fetch data you do not need', 'It is a syntax error', 'It is slower to type', 'It locks the table'], a: 0, e: 'Be explicit.' },
          {
            k: 'out',
            code: R`SELECT COUNT(*) FROM players WHERE name = '' OR '1'='1';`,
            o: ['10', '0', '1', 'Error'],
            a: 0,
            e: 'The injected «OR \'1\'=\'1\'» is true for every row, so all 10 players match.'
          },
          { k: 'fill', q: 'Use a placeholder with Python\'s sqlite3 module.', code: 'cur.execute("SELECT rating FROM players WHERE name = ___", (name,))', a: ['?'], e: 'sqlite3 uses «?» placeholders (it also supports named ones like «:name»).' },
          {
            k: 'bug',
            code: R`name = input("Player: ")
rows = conn.execute(f"SELECT rating FROM players WHERE name = '{name}'").fetchall()
print(rows)`,
            a: 2,
            e: 'The f-string pastes user input into the SQL text, which allows injection. Pass the value as a parameter.',
            fix: 'rows = conn.execute("SELECT rating FROM players WHERE name = ?", (name,)).fetchall()'
          }
        ],
        p: { task: 'Explain in your own words what this input would do if glued into a query: «x\'; DROP TABLE players; --»' }
      },
      {
        t: 'Users, roles and permissions',
        b: R`
Server databases such as PostgreSQL, MySQL and SQL Server have **users** (who can log in) and **roles** (named bundles of permissions). You hand out permissions with «GRANT» and take them back with «REVOKE».

~~~sql norun
-- PostgreSQL
CREATE ROLE reporting NOLOGIN;
GRANT SELECT ON players, games, openings TO reporting;   -- read only

CREATE ROLE club_app LOGIN PASSWORD 'use-a-secret-manager';
GRANT SELECT, INSERT, UPDATE ON games TO club_app;       -- no DELETE, no DROP
GRANT SELECT ON players TO club_app;

CREATE ROLE ana LOGIN PASSWORD '…';
GRANT reporting TO ana;                                  -- Ana inherits the role

REVOKE UPDATE ON games FROM club_app;
~~~

### A plan for permissions
- **One account per application**, never shared, never the superuser.
- Give each account only what it needs. A reporting tool needs SELECT; it does not need DELETE or DROP.
- Grant permissions to **roles**, then give roles to people. When someone changes jobs, you change one membership.
- Schema changes (migrations) run under a separate, more powerful account.

### Hiding columns with views
A view can expose some columns and rows but not others. Grant SELECT on the view, not the table:

~~~sql
CREATE VIEW public_players AS
  SELECT name, country, rating
  FROM players
  WHERE title IS NOT NULL;            -- only titled players, and no birth year

SELECT * FROM public_players ORDER BY rating DESC;
~~~

PostgreSQL also has **row-level security**: policies such as «CREATE POLICY own_games ON games USING (white_id = current_player_id())» so each user sees only their own rows (where «current_player_id()» would be a function you write).

### SQLite is different
SQLite has no users or GRANT. Whoever can open the file can read it, so protect it with operating-system file permissions. A connection can still promise to be read-only:

~~~sql
PRAGMA query_only = ON;
SELECT COUNT(*) AS players FROM players;      -- reading is fine
INSERT INTO openings VALUES ('Test', 'X00', '1.a3');   -- refused: readonly
~~~`,
        m: ['Letting the application connect as the database superuser.', 'Granting permissions to individual people instead of roles.', 'Assuming SQLite has users and GRANT — protect the file instead.'],
        s: 'GRANT and REVOKE give and remove permissions; roles bundle them. Give each app its own least-privilege account, expose data through views, and protect SQLite files with file permissions.',
        q: [
          { k: 'mc', q: 'Which statement removes a permission?', o: ['REVOKE', 'GRANT', 'DENY ALL', 'DROP USER'], a: 0, e: 'REVOKE takes back what GRANT gave.' },
          { k: 'mc', q: 'Why grant permissions to roles instead of directly to people?', o: ['Changing someone\'s access means changing one role membership', 'Roles are faster to query', 'People cannot hold permissions', 'Roles skip password checks'], a: 0, e: 'Roles keep permissions organised and easy to audit.' },
          {
            k: 'out',
            code: R`CREATE VIEW public_players AS SELECT name, rating FROM players WHERE title IS NOT NULL;
SELECT COUNT(*) FROM public_players WHERE rating > 2700;`,
            o: ['4', '8', '10', '0'],
            a: 0,
            e: 'Ada, Boris, Chen and Dara are titled and rated above 2700.'
          },
          { k: 'fill', q: 'Let the reporting role read the games table.', code: 'GRANT SELECT ___ games TO reporting;', a: ['ON', 'on'], e: 'GRANT privilege ON object TO role.' },
          {
            k: 'bug',
            code: R`-- the reporting app only needs to read players
CREATE ROLE reporting_app LOGIN PASSWORD 'secret';
GRANT ALL PRIVILEGES ON players TO reporting_app;`,
            a: 3,
            e: 'ALL PRIVILEGES lets the app also insert, update and delete. Least privilege means SELECT only.',
            fix: 'GRANT SELECT ON players TO reporting_app;'
          },
          { k: 'mc', q: 'How do you control who can read a SQLite database?', o: ['With operating-system file permissions on the database file', 'With GRANT SELECT', 'With CREATE USER', 'SQLite encrypts every file automatically'], a: 0, e: 'SQLite has no user accounts; access to the file is access to the data.' }
        ],
        p: {
          task: 'Create a view that shows each game\'s date, opening and result but hides the player ids, then query it.',
          code: R`CREATE VIEW public_games AS
  SELECT played_on, opening, result
  FROM games;

SELECT * FROM public_games ORDER BY played_on;`
        }
      },
      {
        t: 'Migrations, tooling and code review',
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
- Migration reversible and safe on a big table?

### A migration file, step by step
Here is «004_add_federation.sql» using expand-then-backfill. The tool runs it once and records that version 4 is applied:

~~~sql
-- 004_add_federation.sql
BEGIN;
ALTER TABLE players ADD COLUMN federation TEXT;        -- 1. expand (nullable)
UPDATE players SET federation = country;              -- 2. backfill
CREATE INDEX idx_players_federation ON players(federation);
COMMIT;

SELECT name, federation FROM players WHERE id <= 3;
~~~

### Tracking the version in SQLite
Migration tools keep a table of applied versions. SQLite also has a built-in number you can use for simple apps:

~~~sql
PRAGMA user_version;          -- 0 for a new database
PRAGMA user_version = 4;      -- set after migration 004 succeeds
PRAGMA user_version;
~~~`,
        m: ['Editing the production schema by hand.', 'Long-locking migrations on big tables at peak time.', 'Trusting an ORM blindly (N+1 queries).'],
        s: 'Version schema changes as migrations, use expand-then-contract for live changes, lint SQL, and review joins, indexes, NULLs and transactions.',
        q: [
          { k: 'mc', q: 'What is a migration?', o: ['A versioned script that changes the schema', 'Moving a database to a new country', 'A backup', 'A query plan'], a: 0, e: 'Migrations make schema changes repeatable.' },
          { k: 'mc', q: '"Expand, then contract" means…', o: ['Add the new structure first, remove the old later', 'Grow then shrink the disk', 'Add indexes then drop them', 'Duplicate data forever'], a: 0, e: 'Keeps old and new code working during deploys.' },
          { k: 'mc', q: 'Which free tool lints and formats SQL?', o: ['SQLFluff', 'Black', 'ESLint', 'rustfmt'], a: 0, e: 'SQLFluff supports many dialects.' },
          {
            k: 'out',
            code: R`PRAGMA user_version = 3;
PRAGMA user_version;`,
            o: ['3', '0', '1', '(no rows)'],
            a: 0,
            e: 'user_version is a number stored in the database file; reading it back gives 3.'
          },
          { k: 'fill', q: 'Build an index on a busy PostgreSQL table without blocking writes.', code: 'CREATE INDEX ___ idx_games_played_on ON games(played_on);', a: ['CONCURRENTLY', 'concurrently'], e: 'CONCURRENTLY builds the index without a long write lock (it cannot run inside a transaction).' },
          {
            k: 'bug',
            code: R`-- 005_add_fide_id.sql
ALTER TABLE players ADD COLUMN fide_id INTEGER NOT NULL;
CREATE INDEX idx_players_fide_id ON players(fide_id);`,
            a: 2,
            e: 'The table already has rows, which would get NULL in a NOT NULL column, so SQLite refuses. Add it as nullable, backfill, then tighten later.',
            fix: 'ALTER TABLE players ADD COLUMN fide_id INTEGER;'
          }
        ],
        p: {
          task: 'Write migration 004 that adds a nullable "fide_id" column to players and an index on it.',
          code: R`ALTER TABLE players ADD COLUMN fide_id INTEGER;
CREATE INDEX idx_players_fide_id ON players(fide_id);
SELECT name, fide_id FROM players LIMIT 3;`
        }
      },
      {
        t: 'Backups, restores and disaster recovery',
        b: R`
Disks fail, people run «DELETE» without WHERE, and ransomware exists. A backup is only real if you have **restored** it successfully.

### Two numbers to agree on
- **RPO** (Recovery Point Objective) — how much data you can afford to lose. "At most 5 minutes of games."
- **RTO** (Recovery Time Objective) — how long you can be down. "Back within an hour."

These decide how often you back up and how you restore.

### Tools by database
~~~bash
# SQLite: a consistent copy, even while the app is running
sqlite3 club.db ".backup club-2026-11-30.db"

# PostgreSQL: logical dump in custom format, then restore
pg_dump -Fc club > club.dump
pg_restore -d club_restored club.dump

# MySQL / MariaDB
mysqldump --single-transaction club > club.sql
~~~

SQLite can also write a compact copy with SQL itself:

~~~sql norun
VACUUM INTO '/backups/club-2026-11-30.db';
~~~

Logical dumps are simple but slow to restore for big databases. Large systems add **physical** backups plus **point-in-time recovery** (PITR): PostgreSQL archives its write-ahead log (WAL) so you can replay changes up to the second before the mistake. Managed cloud databases offer this as a setting.

### The 3-2-1 rule
Keep **3** copies of your data, on **2** different kinds of storage, with **1** copy off-site (another region or provider).

### A safety net before risky changes
Before a big manual fix, copy the table. If the fix goes wrong, you can put the rows back:

~~~sql
CREATE TABLE players_backup AS SELECT * FROM players;

UPDATE players SET rating = rating * 2;              -- oops!

DELETE FROM players;
INSERT INTO players SELECT * FROM players_backup;    -- restore
SELECT name, rating FROM players WHERE id <= 3;
~~~

### Check for corruption
~~~sql
PRAGMA integrity_check;     -- returns «ok» when the file is healthy
~~~

### Practise
Schedule a restore drill: restore last night's backup into a fresh server, run a few queries, time it. That is the only way to know your RTO is real.`,
        m: ['Taking backups but never testing a restore.', 'Keeping the only backup on the same disk or server as the database.', 'Copying a live SQLite file with a plain file copy while it is being written — use «.backup» or «VACUUM INTO».'],
        s: 'Agree an RPO and RTO, back up with the right tool (.backup, pg_dump, mysqldump, PITR), follow 3-2-1, copy tables before risky changes, and rehearse restores.',
        q: [
          { k: 'mc', q: 'What does RPO describe?', o: ['How much data you can afford to lose', 'How long a restore may take', 'How many replicas you run', 'How fast queries must be'], a: 0, e: 'Recovery Point Objective: the maximum acceptable data loss, measured in time.' },
          { k: 'mc', q: 'What is the 3-2-1 backup rule?', o: ['3 copies, 2 kinds of storage, 1 off-site', '3 backups a day, 2 restores a week, 1 audit a year', '3 servers, 2 databases, 1 admin', '3 tables, 2 indexes, 1 view'], a: 0, e: 'Spread copies so no single failure destroys them all.' },
          {
            k: 'out',
            code: R`PRAGMA integrity_check;`,
            o: ['ok', '0', 'healthy', '(no rows)'],
            a: 0,
            e: 'A healthy database reports the single word «ok».'
          },
          {
            k: 'out',
            code: R`CREATE TABLE games_backup AS SELECT * FROM games;
DELETE FROM games;
INSERT INTO games SELECT * FROM games_backup WHERE result <> '1/2-1/2';
SELECT COUNT(*) FROM games;`,
            o: ['9', '12', '0', '3'],
            a: 0,
            e: 'All 12 games were copied, then the 9 decisive ones were restored.'
          },
          { k: 'fill', q: 'Make a PostgreSQL logical backup in custom format.', code: '___ -Fc club > club.dump', a: ['pg_dump'], e: 'pg_dump writes a dump; pg_restore reads the custom format back.' },
          {
            k: 'bug',
            code: R`-- safety copy before the risky update
CREATE TABLE players_backup AS SELECT * FROM players WHERE 1 = 0;
UPDATE players SET rating = rating * 2;`,
            a: 2,
            e: '«WHERE 1 = 0» copies the columns but no rows, so the backup is empty and cannot undo the update.',
            fix: 'CREATE TABLE players_backup AS SELECT * FROM players;'
          }
        ],
        p: {
          task: 'Make a safety copy of the openings table, delete all openings starting with 1.d4 by mistake, then restore only the missing rows from the copy.',
          code: R`CREATE TABLE openings_backup AS SELECT * FROM openings;
DELETE FROM openings WHERE first_moves LIKE '1.d4%';

INSERT INTO openings
SELECT * FROM openings_backup b
WHERE NOT EXISTS (SELECT 1 FROM openings o WHERE o.name = b.name);

SELECT COUNT(*) FROM openings;`
        }
      },
      {
        t: 'Choosing a database',
        b: R`
There is no "best" database, only the best fit — like choosing an opening for your style and your opponent. Here is an honest map of the common choices.

### The relational family
- **SQLite** — a library, not a server. Perfect for mobile and desktop apps, tests, small websites, and data files you pass around. One writer at a time; not meant for many machines writing over a network.
- **PostgreSQL** — free, very standards-friendly, rich types (JSONB, arrays, ranges), strong extensions (PostGIS for maps). A safe default for most new server applications.
- **MySQL / MariaDB** — free, hugely popular for web apps, simple to run, with large hosting support.
- **Microsoft SQL Server** and **Oracle Database** — commercial, common in large companies, with strong tooling and support contracts.
- **Cloud warehouses** (BigQuery, Snowflake, Amazon Redshift) and **DuckDB** (an embedded analytics engine) — built for scanning huge tables for reports rather than many small updates.

### Beyond SQL
Document stores such as **MongoDB**, key-value stores such as **Redis**, and graph databases such as **Neo4j** solve particular problems well. Many teams still keep their core records in a relational database and add one of these for a specific job (a cache, a search index).

### Questions to ask
1. How much data, and how many writes per second?
2. One machine, or many users over a network?
3. What does the team already know and run?
4. Do you need strong transactions? (Almost always, for money or bookings.)
5. Who will run it: you, or a managed cloud service?

### Portable SQL
Standard SQL travels well. This query runs unchanged on SQLite, PostgreSQL, MySQL and SQL Server:

~~~sql
SELECT p.name, COUNT(*) AS white_games
FROM games g
JOIN players p ON p.id = g.white_id
GROUP BY p.name
HAVING COUNT(*) >= 2
ORDER BY white_games DESC, p.name;
~~~

The rough edges are the extras. "Top 3 players" is written three ways:

~~~sql norun
SELECT name FROM players ORDER BY rating DESC LIMIT 3;                 -- SQLite, PostgreSQL, MySQL
SELECT TOP 3 name FROM players ORDER BY rating DESC;                   -- SQL Server
SELECT name FROM players ORDER BY rating DESC FETCH FIRST 3 ROWS ONLY; -- standard: PostgreSQL, Oracle, Db2
~~~

When in doubt, write standard SQL first and use dialect features on purpose:

~~~sql
SELECT name,
       CASE WHEN rating >= 2700 THEN 'elite' ELSE 'strong' END AS band,   -- standard CASE
       COALESCE(country, '??') AS country                                 -- standard COALESCE
FROM players
WHERE rating >= 2600
ORDER BY rating DESC;
~~~`,
        m: ['Picking a database because it is fashionable rather than because it fits the workload.', 'Using SQLite as a shared network database for many concurrent writers.', 'Assuming every dialect supports LIMIT, ILIKE or the same date functions.'],
        s: 'SQLite for embedded and local data, PostgreSQL as a strong server default, MySQL for classic web stacks, SQL Server and Oracle in enterprises, warehouses for analytics. Choose by workload and team, and prefer standard SQL.',
        q: [
          { k: 'mc', q: 'Which database fits a phone app that stores data on the device?', o: ['SQLite', 'Snowflake', 'Oracle Database', 'Amazon Redshift'], a: 0, e: 'SQLite is embedded, needs no server and ships on every major phone platform.' },
          { k: 'mc', q: 'Which kind of system is built for scanning huge tables for reports?', o: ['A data warehouse such as BigQuery or Snowflake', 'A key-value cache such as Redis', 'An embedded phone database', 'A spreadsheet'], a: 0, e: 'Warehouses store data by column and scan it in parallel.' },
          {
            k: 'out',
            code: R`SELECT p.name, COUNT(*)
FROM games g
JOIN players p ON p.id = g.white_id
GROUP BY p.name
HAVING COUNT(*) >= 2
ORDER BY p.name;`,
            o: ['Ada Rookwell 2\nBoris Knightley 2', 'Ada Rookwell 2', 'Ada Rookwell 4\nBoris Knightley 3', 'Boris Knightley 2'],
            a: 0,
            e: 'Ada had White in games 1 and 10; Boris in games 3 and 11. Everyone else had White once.'
          },
          { k: 'fill', q: 'Get the top 3 in SQL Server.', code: 'SELECT ___ 3 name FROM players ORDER BY rating DESC;', a: ['TOP', 'top'], e: 'SQL Server uses TOP n instead of LIMIT.' },
          {
            k: 'bug',
            code: R`-- runs on SQLite
SELECT name
FROM players
ORDER BY rating DESC
FETCH FIRST 3 ROWS ONLY;`,
            a: 5,
            e: 'SQLite does not support FETCH FIRST and reports a syntax error. Use LIMIT.',
            fix: 'LIMIT 3;'
          }
        ],
        p: {
          task: 'Write a short note for a team choosing a database for a chess club website with 2,000 members and live tournament pairings. Then write one portable query it will need.',
          code: R`-- Players by country, strongest first (portable SQL)
SELECT country, COUNT(*) AS players, MAX(rating) AS best
FROM players
WHERE country IS NOT NULL
GROUP BY country
ORDER BY best DESC;`
        }
      },
      {
        t: 'SQL in applications: drivers, ORMs and pools',
        b: R`
Most SQL is sent by programs. Knowing what happens between your code and the database helps you write fast, safe apps.

### Drivers and parameters
Every language has a **driver** library: Python's built-in «sqlite3» and «psycopg» for PostgreSQL, «pg» for Node.js, JDBC for Java. The pattern is always: connect, send SQL with parameters, read rows, commit.

~~~python
import sqlite3

conn = sqlite3.connect("club.db")
rows = conn.execute(
    "SELECT name, rating FROM players WHERE rating > ? ORDER BY rating DESC",
    (2700,),
).fetchall()
conn.execute("UPDATE players SET rating = rating + ? WHERE id = ?", (5, 1))
conn.commit()          # without this, the update is lost
conn.close()
~~~

### Batch work, not row-by-row
One statement with many rows beats many statements with one row each — fewer round trips, one transaction:

~~~sql
INSERT INTO openings (name, eco, first_moves) VALUES
  ('London System', 'D02', '1.d4 d5 2.Bf4'),
  ('Dutch Defence', 'A80', '1.d4 f5'),
  ('Pirc Defence',  'B07', '1.e4 d6 2.d4 Nf6');
SELECT COUNT(*) AS openings FROM openings;
~~~

Fetch many things in one query too. Instead of asking for each player separately (the N+1 problem), ask for all of them at once:

~~~sql
SELECT id, name FROM players WHERE id IN (1, 4, 7) ORDER BY id;
~~~

### ORMs
An **ORM** (Object-Relational Mapper) such as SQLAlchemy (Python), Django's ORM, Hibernate (Java), Entity Framework Core (.NET) or Prisma (Node) maps rows to objects. ORMs save typing and handle parameters for you, but they can hide slow queries. Turn on SQL logging in development and read what they send.

### Connection pools
Opening a connection to a server database is slow (network, authentication). A **pool** keeps a few connections open and lends them out. Most frameworks have one built in; PgBouncer is a popular separate pooler for PostgreSQL. Keep pools small — a database with a few dozen busy connections often outperforms one with hundreds.`,
        m: ['Forgetting to commit, so changes disappear when the connection closes.', 'Inserting or fetching one row per query in a loop.', 'Never looking at the SQL an ORM generates.'],
        s: 'Drivers send parameterised SQL and need an explicit commit; batch inserts and IN-lists beat row-by-row loops; ORMs help but should be watched; connection pools reuse expensive connections.',
        q: [
          { k: 'mc', q: 'What does a connection pool do?', o: ['Keeps database connections open and reuses them', 'Stores query results on disk', 'Splits a table across servers', 'Encrypts passwords'], a: 0, e: 'Opening connections is expensive; a pool lends out existing ones.' },
          { k: 'mc', q: 'What is a risk of using an ORM without looking at its SQL?', o: ['It may send slow or numerous queries (such as N+1) you never see', 'It cannot read data', 'It disables transactions', 'It only works with SQLite'], a: 0, e: 'Turn on query logging to see what is really sent.' },
          {
            k: 'out',
            code: R`INSERT INTO openings (name, eco, first_moves) VALUES
  ('London System', 'D02', '1.d4 d5 2.Bf4'),
  ('Dutch Defence', 'A80', '1.d4 f5');
SELECT COUNT(*) FROM openings WHERE first_moves LIKE '1.d4%';`,
            o: ['4', '2', '3', '11'],
            a: 0,
            e: 'Queen\'s Gambit and King\'s Indian already began with 1.d4; the single INSERT added the London System and Dutch Defence.'
          },
          { k: 'fill', q: 'Run one INSERT for each tuple in a list with Python\'s sqlite3.', code: 'conn.___("INSERT INTO players (name) VALUES (?)", [("Ana",), ("Ben",)])', a: ['executemany'], e: 'executemany runs the statement once per parameter tuple.' },
          {
            k: 'bug',
            code: R`# save the bonus permanently
conn = sqlite3.connect("club.db")
conn.execute("UPDATE players SET rating = rating + 5 WHERE id = ?", (1,))
conn.rollback()
conn.close()`,
            a: 4,
            e: 'rollback() throws the update away. To keep it, commit before closing.',
            fix: 'conn.commit()'
          }
        ],
        p: {
          task: 'Replace a loop that looked up three players one at a time with a single query, and add three new players with one INSERT.',
          code: R`SELECT id, name, rating FROM players WHERE id IN (2, 5, 8) ORDER BY id;

INSERT INTO players (name, country, rating, born) VALUES
  ('Kai Castling', 'SE', 2100, 2008),
  ('Lia Lucena',   'PT', 2250, 2005),
  ('Max Philidor', 'GB', 1950, 2011);
SELECT COUNT(*) FROM players;`
        }
      },
      {
        t: 'Interview preparation',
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
        m: ['Using LIMIT 1 OFFSET 1 for second-highest without handling ties.', 'Forgetting to explain the logical order of execution (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT).', 'Not checking edge cases like NULLs and ties.'],
        s: 'Practise second-highest, top-N-per-group, duplicates and running totals; know the logical execution order; explain your reasoning.',
        q: [
          { k: 'mc', q: 'What is the second-highest rating in our database?', o: ['2765', '2810', '2742', '2701'], a: 0, e: 'Boris Knightley has 2765.' },
          { k: 'mc', q: 'In logical execution order, which runs first?', o: ['FROM', 'SELECT', 'ORDER BY', 'LIMIT'], a: 0, e: 'FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.' },
          { k: 'mc', q: 'Why can\'t you use a SELECT alias in WHERE (in standard SQL)?', o: ['WHERE runs before SELECT', 'Aliases are only for tables', 'It is too slow', 'You can always'], a: 0, e: 'The alias does not exist yet when WHERE runs.' },
          {
            k: 'out',
            code: R`SELECT opening, COUNT(*) AS n
FROM games
GROUP BY opening
HAVING COUNT(*) > 1
ORDER BY n DESC, opening;`,
            o: ["Sicilian Defence 3\nItalian Game 2\nQueen's Gambit 2", 'Sicilian Defence 3', "Italian Game 2\nQueen's Gambit 2\nSicilian Defence 3", "Sicilian Defence 3\nQueen's Gambit 2"],
            a: 0,
            e: 'Three openings repeat; ties at 2 are ordered by name.'
          },
          { k: 'fill', q: 'Number rows within each title so you can keep the first per group.', code: 'ROW_NUMBER() OVER (___ BY title ORDER BY rating DESC)', a: ['PARTITION', 'partition'], e: 'PARTITION BY restarts the numbering for each title.' },
          {
            k: 'bug',
            code: R`-- name of the second-strongest player
SELECT name
FROM players
ORDER BY rating
LIMIT 1 OFFSET 1;`,
            a: 4,
            e: 'Ascending order puts the weakest first, so this returns the second-weakest player.',
            fix: 'ORDER BY rating DESC'
          }
        ],
        p: {
          task: 'Find the player with the most games played (as White or Black).',
          code: R`WITH appearances AS (
  SELECT white_id AS player_id FROM games
  UNION ALL
  SELECT black_id FROM games
)
SELECT p.name, COUNT(*) AS games
FROM appearances a JOIN players p ON p.id = a.player_id
GROUP BY p.name
ORDER BY games DESC
LIMIT 1;`
        }
      },
      {
        t: 'Capstone: the club\'s season report',
        b: R`
Time to play a whole game. Your capstone is a **season report** for the chess club, built from the practice database with everything you have learned. Build it as a series of views, so each step is named, tested and reusable.

### Step 1: one row per player per game
Each game gives a score to two players. Stack the White and Black sides (UNION ALL) and turn results into points:

~~~sql
CREATE VIEW scores AS
  SELECT id AS game_id, white_id AS player_id, 'white' AS colour,
         CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END AS points
  FROM games
  UNION ALL
  SELECT id, black_id, 'black',
         CASE result WHEN '0-1' THEN 1.0 WHEN '1-0' THEN 0.0 ELSE 0.5 END
  FROM games;

SELECT COUNT(*) AS rows_in_scores, SUM(points) AS total_points FROM scores;
~~~

A quick check: 12 games give 24 rows and exactly 12 points in total (every game hands out one point). If not, there is a bug.

### Step 2: the standings
~~~sql
CREATE VIEW scores AS
  SELECT white_id AS player_id, CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END AS points FROM games
  UNION ALL
  SELECT black_id, CASE result WHEN '0-1' THEN 1.0 WHEN '1-0' THEN 0.0 ELSE 0.5 END FROM games;

SELECT RANK() OVER (ORDER BY SUM(s.points) DESC) AS place,
       p.name,
       SUM(s.points) AS points,
       COUNT(*)      AS played,
       ROUND(100.0 * SUM(s.points) / COUNT(*), 1) AS score_pct
FROM scores s
JOIN players p ON p.id = s.player_id
GROUP BY p.id, p.name
ORDER BY place, p.name;
~~~

(Each run here starts from a fresh database, which is why the view is created again.)

### Step 3: openings report
~~~sql
SELECT o.eco, g.opening,
       COUNT(*) AS games,
       ROUND(100.0 * SUM(CASE g.result WHEN '1-0' THEN 1 WHEN '1/2-1/2' THEN 0.5 ELSE 0 END) / COUNT(*), 1) AS white_score_pct,
       ROUND(AVG(g.moves), 1) AS avg_moves
FROM games g
JOIN openings o ON o.name = g.opening
GROUP BY o.eco, g.opening
ORDER BY games DESC, o.eco;
~~~

### Ideas to extend it
- Monthly activity with a recursive calendar and LEFT JOIN.
- Head-to-head results between any two players.
- An index review: run EXPLAIN QUERY PLAN on each report query.
- Data-quality checks that run before the report (no orphans, legal results).
- Export the standings as JSON with json_group_array for a website.
- Put the schema changes in numbered migration files and the checks in CI.

When you can build, test, explain and speed up a report like this, you have the skills of a professional SQL developer. Checkmate.`,
        m: ['Building one enormous query instead of small named, tested steps.', 'Skipping sanity checks such as "the total points equal the number of games".', 'Forgetting ties when ranking — use RANK, not ROW_NUMBER, for standings.'],
        s: 'A capstone report combines UNION ALL, CASE, views, joins, aggregates, window functions and checks. Build it in named steps, sanity-check each one, then extend it with calendars, JSON, indexes and migrations.',
        q: [
          {
            k: 'out',
            code: R`SELECT SUM(CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END)
FROM games;`,
            o: ['7.5', '6.0', '12.0', '9.0'],
            a: 0,
            e: 'White scored 6 wins plus 3 draws × 0.5 = 7.5 points.'
          },
          {
            k: 'out',
            code: R`CREATE VIEW scores AS
  SELECT white_id AS player_id, CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END AS points FROM games
  UNION ALL
  SELECT black_id, CASE result WHEN '0-1' THEN 1.0 WHEN '1-0' THEN 0.0 ELSE 0.5 END FROM games;
SELECT p.name, SUM(s.points)
FROM scores s JOIN players p ON p.id = s.player_id
GROUP BY p.id, p.name
ORDER BY SUM(s.points) DESC, p.name
LIMIT 3;`,
            o: ['Ada Rookwell 3.5\nDara Pawnell 2\nHugo Endgame 2', 'Ada Rookwell 3.5\nHugo Endgame 2\nDara Pawnell 2', 'Ada Rookwell 3\nDara Pawnell 2\nHugo Endgame 2', 'Ada Rookwell 4\nBoris Knightley 3\nInes Fianchetto 3'],
            a: 0,
            e: 'Ada scored 3.5 from four games. Dara and Hugo both won their two games; the tie is broken by name.'
          },
          { k: 'mc', q: 'Why use RANK rather than ROW_NUMBER for the standings?', o: ['Players on equal points share the same place', 'RANK is faster', 'ROW_NUMBER cannot be ordered', 'RANK removes duplicate players'], a: 0, e: 'ROW_NUMBER would give tied players different places arbitrarily.' },
          { k: 'mc', q: 'Which sanity check fits a scores view built from 12 games?', o: ['It has 24 rows and the points add up to 12', 'It has 12 rows and 24 points', 'Every player has exactly 2 rows', 'The points add up to 0'], a: 0, e: 'Each game makes two rows and gives out exactly one point.' },
          { k: 'fill', q: 'Stack the White and Black rows, keeping every one.', code: 'SELECT white_id FROM games UNION ___ SELECT black_id FROM games;', a: ['ALL', 'all'], e: 'UNION would drop duplicate rows and lose games.' },
          {
            k: 'bug',
            code: R`CREATE VIEW scores AS
  SELECT white_id AS player_id, CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END AS points FROM games
  UNION ALL
  SELECT black_id, CASE result WHEN '1-0' THEN 1.0 WHEN '0-1' THEN 0.0 ELSE 0.5 END FROM games;`,
            a: 4,
            e: 'The Black side uses the White scoring, so Black players get a point for losing. Swap the two results.',
            fix: "  SELECT black_id, CASE result WHEN '0-1' THEN 1.0 WHEN '1-0' THEN 0.0 ELSE 0.5 END FROM games;"
          }
        ],
        p: {
          task: 'Extend the report: for each month, show the number of games, the number of draws and the longest game. Then add your own idea from the list.',
          code: R`SELECT strftime('%Y-%m', played_on) AS month,
       COUNT(*) AS games,
       SUM(CASE WHEN result = '1/2-1/2' THEN 1 ELSE 0 END) AS draws,
       MAX(moves) AS longest
FROM games
GROUP BY month
ORDER BY month;`
        }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which query pattern returns the top row per group?', o: ['ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) = 1', 'GROUP BY with SELECT *', 'DISTINCT ON every column', 'LIMIT 1 alone'], a: 0, e: 'Rank within each partition, keep rank 1.' },
      { k: 'mc', q: 'Parameterised queries protect against…', o: ['SQL injection', 'Deadlocks', 'Slow joins', 'NULLs'], a: 0, e: 'Data is never executed as code.' },
      { k: 'mc', q: 'An analytics team needs to scan billions of rows for monthly reports. Which is the best fit?', o: ['A data warehouse such as BigQuery or Snowflake', 'SQLite on a phone', 'A Redis cache', 'A spreadsheet'], a: 0, e: 'Warehouses are built for large scans and aggregates.' },
      { k: 'mc', q: 'What is the only way to be sure a backup works?', o: ['Restore it and check the data', 'Check the file size', 'Take two backups', 'Compress it'], a: 0, e: 'Untested backups often fail when they are needed most.' },
      { k: 'mc', q: 'Which account should a web application use to connect?', o: ['Its own account with only the permissions it needs', 'The database superuser', 'A developer\'s personal account', 'An account shared by every app'], a: 0, e: 'Least privilege limits the damage of a leak or a bug.' },
      {
        k: 'out',
        code: R`SELECT MAX(rating) FROM players
WHERE rating < (SELECT MAX(rating) FROM players WHERE title = 'IM')
  AND title = 'IM';`,
        o: ['2588', '2655', '2765', 'NULL'],
        a: 0,
        e: 'The best IM is Elena (2655); the highest IM rating below that is Farid\'s 2588.'
      },
      {
        k: 'out',
        code: R`CREATE TABLE players_backup AS SELECT * FROM players;
UPDATE players SET rating = 0;
UPDATE players SET rating = (SELECT b.rating FROM players_backup b WHERE b.id = players.id);
SELECT rating FROM players WHERE id = 4;`,
        o: ['2701', '0', 'NULL', '2810'],
        a: 0,
        e: 'The correlated subquery copies each player\'s rating back from the backup; Dara\'s is 2701 again.'
      },
      {
        k: 'out',
        code: R`SELECT COUNT(*) FROM players WHERE name = 'x'' OR ''1''=''1';`,
        o: ['0', '10', '1', 'Error'],
        a: 0,
        e: 'With the quotes doubled, the whole input is one text value. No player has that strange name.'
      },
      {
        k: 'out',
        code: R`SELECT w.name, g.result
FROM games g
JOIN players w ON w.id = g.white_id
WHERE g.white_id IN (1, 2) AND g.black_id IN (1, 2)
ORDER BY g.id;`,
        o: ['Ada Rookwell 1-0\nBoris Knightley 0-1', 'Ada Rookwell 1-0', 'Boris Knightley 0-1\nAda Rookwell 1-0', 'Ada Rookwell 1-0\nAda Rookwell 0-1'],
        a: 0,
        e: 'Ada and Boris met twice: Ada won game 1 with White and game 11 with Black (Boris had White).'
      },
      { k: 'fill', q: 'Take a permission away from a role.', code: '___ DELETE ON games FROM club_app;', a: ['REVOKE', 'revoke'], e: 'REVOKE privilege ON object FROM role.' },
      { k: 'fill', q: 'Make a consistent copy of a SQLite database file with SQL.', code: "___ INTO '/backups/club.db';", a: ['VACUUM', 'vacuum'], e: 'VACUUM INTO writes a compact, consistent copy to a new file.' },
      {
        k: 'bug',
        code: R`const name = req.query.name;
const sql = "SELECT rating FROM players WHERE name = $1";
const result = await db.query(sql + " AND title = '" + req.query.title + "'", [name]);`,
        a: 3,
        e: 'The name is safely parameterised, but the title is glued into the SQL text, which allows injection. Use a second placeholder.',
        fix: 'const result = await db.query(sql + " AND title = $2", [name, req.query.title]);'
      },
      {
        k: 'bug',
        code: R`-- standings: players on equal points share a place
SELECT ROW_NUMBER() OVER (ORDER BY points DESC) AS place,
       name, points
FROM standings;`,
        a: 2,
        e: 'ROW_NUMBER gives tied players different places in an arbitrary order. RANK gives equal points the same place.',
        fix: 'SELECT RANK() OVER (ORDER BY points DESC) AS place,'
      }
    ]
  });
})();
