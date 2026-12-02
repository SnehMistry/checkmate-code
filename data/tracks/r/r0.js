/* R — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet R: your first program',
        b: R`
A **program** is a list of instructions for a computer. R reads your instructions from top to bottom, one line at a time, like a player making moves in order.

R was created by **Ross Ihaka and Robert Gentleman** at the University of Auckland in New Zealand, and first appeared in 1993. It was built by statisticians, *for* statisticians, and it is still the language of choice for many people who work with data.

~~~r
print("Hello, World!")
# Lines starting with # are comments. R ignores them.
print(2 + 3)
~~~

Running that shows:

~~~text
[1] "Hello, World!"
[1] 5
~~~

The «[1]» at the start is not a mistake. In R almost every value is a **vector** (a row of values), and «[1]» means "this line starts with item number 1". You will see it everywhere.

### Where is R used today?
- **Statistics and research** — universities, medical trials and public-health teams analyse data in R.
- **Data science in industry** — banks, insurers, pharmaceutical companies and tech firms use it for analysis, forecasting and reports.
- **Charts** — the «ggplot2» package makes some of the best-looking graphs in any language.
- **Reports and dashboards** — Quarto documents and Shiny web apps are written in R.

More than 20,000 free add-on **packages** live on CRAN, the official package library, covering almost every statistical method ever published.

### Two ways to show things
~~~r
print("e4")   # [1] "e4"   shows the value the way R sees it
cat("e4\n")   # e4         plain text; \n starts a new line
cat("Score:", 3, "\n")   # Score: 3
~~~

«print()» shows one value with its «[1]» and quotes. «cat()» (short for *concatenate*) glues values together with spaces and prints them as plain text. «cat()» does **not** start a new line by itself, so we add «"\n"».`,
        m: ['Forgetting the quotes around text: «print(Hello)» makes R look for something called «Hello» and fails with «object \'Hello\' not found».', 'Writing «Print()» with a capital letter. R is case-sensitive, so it says «could not find function "Print"».', 'Forgetting «"\\n"» at the end of «cat()», so the next output appears glued to the same line.'],
        s: 'R, created by Ross Ihaka and Robert Gentleman in 1993, is the statistician\'s language, used for research, data science, charts and reports. «print()» shows a value with its «[1]» index, «cat()» prints plain text without adding a new line, and «#» starts a comment.',
        p: {
          task: 'Print your name with «print()», then print your favourite chess piece with «cat()». Compare how the two lines look. Then add a «cat()» line that prints «2 + 2 =» followed by the answer worked out by R.',
          code: R`print("Your name here")
cat("Knight\n")
cat("2 + 2 =", 2 + 2, "\n")`
        },
        q: [
          { k: 'out', code: R`print("Hello, World!")`, o: ['[1] "Hello, World!"', 'Hello, World!', '[1] Hello, World!', '"Hello, World!"'], a: 0, e: '«print()» shows a character vector with its «[1]» index and the quotes.' },
          { k: 'out', code: R`cat("e4\n")
cat("e5\n")`, o: ['e4\ne5', 'e4e5', '[1] "e4"\n[1] "e5"', 'e4 e5'], a: 0, e: '«cat()» prints plain text. Each «"\\n"» ends the line, so the moves appear on two lines.' },
          { k: 'mc', q: 'What was R originally designed for?', o: ['Statistics and data analysis', 'Writing operating systems', 'Building iPhone apps', 'Programming graphics cards'], a: 0, e: 'R was made by statisticians for statistics, data analysis and graphics.' },
          { k: 'mc', q: 'Who created R?', o: ['Ross Ihaka and Robert Gentleman', 'Guido van Rossum', 'Hadley Wickham', 'Brendan Eich'], a: 0, e: 'Ihaka and Gentleman started R at the University of Auckland. Hadley Wickham later wrote famous packages such as ggplot2 and dplyr.' },
          { k: 'fill', q: 'Complete the line so it prints «Check!» as plain text followed by a new line.', code: R`___("Check!\n")`, a: ['cat'], e: '«cat()» prints plain text without the «[1]» or quotes.' },
          { k: 'bug', code: R`print("Good game")
Print("Rematch?")`, a: 2, e: 'R is case-sensitive. «Print» with a capital P does not exist, so R stops with «could not find function "Print"».', fix: 'print("Rematch?")' }
        ]
      },
      {
        t: 'The console, RStudio and Positron',
        b: R`
### Installing R
R itself is free. Download it from **CRAN** (cran.r-project.org) for Windows, macOS or Linux. This course uses **R 4.3 or newer**. Check what you have from inside R:

~~~r
R.version.string   # something like "R version 4.4.1 (2024-06-14)"
sessionInfo()      # R version, operating system and loaded packages
~~~

Most people do not type into bare R. They use an **IDE** (integrated development environment): one window with an editor, the console, your variables, plots and help.

- **RStudio** — the classic R IDE, made by the company **Posit**.
- **Positron** — Posit's newer data-science IDE, built on the open-source base of VS Code, which handles R and Python.
- **VS Code** with the R extension also works.
- No install at all? **Posit Cloud** runs RStudio in your browser, and **webR** runs R itself inside a web page.

### The console
The **console** is where R waits for you with a «>» prompt. Type a line, press Enter, and R shows the result straight away:

~~~text
> 6 * 7
[1] 42
> sqrt(81)
[1] 9
> cat("Hello,
+ R!\n")
Hello,
R!
~~~

A «+» prompt means R thinks your line is **unfinished** (here, the string had not been closed yet). Finish it, or press Escape to cancel.

### Scripts
For anything longer than a line, write a **script**: a text file ending in «.R». In RStudio or Positron you can run the current line with Ctrl+Enter (Cmd+Enter on a Mac).

~~~r
# file: opening.R
moves <- 20
cat("Moves in the opening:", moves, "\n")
moves * 2   # a bare value: shown as [1] 40 at the console or with Rscript
~~~

To run the whole file from a terminal, use «Rscript»:

~~~bash
Rscript opening.R
~~~

Rscript prints the value of every top-level expression, just like the console. (Running the file with «source("opening.R")» does not, unless you ask it to.)`,
        m: ['Typing «Rscript opening.R» at the R «>» prompt. That command belongs in a terminal, not inside R.', 'Panicking at the «+» prompt. It only means R is waiting for the rest of an unfinished line, such as a missing «)» or quote.', 'Thinking RStudio is R. RStudio and Positron are editors; R must be installed separately from CRAN.'],
        s: 'Install R from CRAN, then work in an IDE such as RStudio or Positron (or Posit Cloud and webR in a browser). The console runs a line at a time; «+» means the line is unfinished. Save longer code in «.R» scripts and run them with «Rscript file.R».',
        p: {
          task: 'Install R and an IDE (or open Posit Cloud). In the console, work out how many seconds are in a day. Then write a script «day.R» that prints the answer with «cat()» and run it with «Rscript day.R».',
          code: R`seconds <- 60 * 60 * 24
cat("Seconds in a day:", seconds, "\n")`
        },
        q: [
          { k: 'mc', q: 'What are RStudio and Positron?', o: ['IDEs for writing and running R, made by Posit', 'Faster versions of the R language', 'Package libraries like CRAN', 'Websites that host R packages'], a: 0, e: 'They are editors and workbenches. R itself is installed separately.' },
          { k: 'mc', q: 'At the console, the prompt changes from «>» to «+». What does that mean?', o: ['R is waiting for the rest of an unfinished line', 'The last answer was positive', 'R is adding numbers', 'R has crashed'], a: 0, e: '«+» is the continuation prompt: a bracket or quote is still open.' },
          { k: 'fill', q: 'Complete the terminal command that runs the script «analyse.R».', code: '___ analyse.R', a: ['Rscript'], e: '«Rscript» runs an R file from the terminal.' },
          { k: 'out', code: R`x <- 6 * 7
x`, o: ['[1] 42', '42', 'x', 'Nothing is printed'], a: 0, e: 'Assignment shows nothing, but a bare «x» at the top level is printed with its «[1]».' },
          { k: 'mc', q: 'Where do you download R itself?', o: ['CRAN, at cran.r-project.org', 'The Apple App Store only', 'GitHub Actions', 'npm'], a: 0, e: 'CRAN (the Comprehensive R Archive Network) hosts R and its packages.' },
          { k: 'bug', code: R`cat("White to move\n")
cat("Score:", 3 + 4 "\n")`, a: 2, e: 'Arguments must be separated by commas. «3 + 4 "\\n"» is an «unexpected string constant» error.', fix: 'cat("Score:", 3 + 4, "\\n")' }
        ]
      },
      {
        t: 'Variables and assignment',
        b: R`
A **variable** is a name that points to a value. In R you create one with the **assignment arrow** «<-», read aloud as "gets":

~~~r
player <- "Judit"
rating <- 2735
rating <- rating + 10   # update it: now 2745
cat(player, "has", rating, "\n")   # Judit has 2745
~~~

R also accepts «=» for assignment at the top level, but the R community style guides use «<-». Keyboard shortcut in RStudio and Positron: Alt + minus.

### Naming rules
- Names can use letters, digits, «.» and «_».
- They must start with a letter (or a dot not followed by a digit), so «2nd_move» is not allowed.
- R is **case-sensitive**: «Rating» and «rating» are different variables.
- Use «snake_case» for readable names: «games_played», «white_player».

~~~r
games_played <- 12
games.played <- 12   # also legal, older style
# 2nd_game <- 1      # error: a name cannot start with a digit

x <- 5
y <- x     # y gets a copy of the value 5
x <- 10    # changing x later does not change y
cat(x, y, "\n")   # 10 5
~~~

### Looking around
- «ls()» lists the variables you have made.
- «rm(x)» removes one.
- Wrapping an assignment in brackets also prints it: «(z <- 3)» shows «[1] 3».

### Names to avoid
R already has functions called «c», «t», «mean» and «sum», and «T» and «F» are shortcuts for «TRUE» and «FALSE». Reusing those names works, but it causes confusing bugs later. Pick clear names of your own.`,
        m: ['Writing «x < - 5» with a space inside the arrow. R reads it as "x is less than minus five" and nothing is stored.', 'Mixing up the case of a name: setting «Score» and then using «score» gives «object \'score\' not found».', 'Naming a variable «c» or «T». It hides the built-in function or the TRUE shortcut and confuses readers.'],
        s: 'Create variables with «<-» (style guides prefer it to «=»). Names use letters, digits, dots and underscores, start with a letter, and are case-sensitive. Copying a value with «y <- x» makes an independent copy. «ls()» lists variables and «rm()» removes them.',
        p: {
          task: 'Create variables for a player\'s name, their rating and the number of games they played this month. Increase the rating by 15 after a good tournament, then print a sentence with «cat()».',
          code: R`name <- "Your player"
rating <- 1500
games <- 9
rating <- rating + 15
cat(name, "is now rated", rating, "after", games, "games\n")`
        },
        q: [
          { k: 'out', code: R`x <- 5
y <- x
x <- 10
cat(x, y, "\n")`, o: ['10 5', '10 10', '5 5', '5 10'], a: 0, e: '«y <- x» copies the value 5. Changing «x» afterwards does not change «y».' },
          { k: 'out', code: R`rating <- 1500
rating <- rating + 25
print(rating)`, o: ['[1] 1525', '1525', '[1] 1500', '[1] "1525"'], a: 0, e: 'The new value is 1500 + 25 = 1525, printed with its «[1]».' },
          { k: 'mc', q: 'Which of these is a valid R variable name?', o: ['«white_rating»', '«2nd_move»', '«_score»', '«my-rating»'], a: 0, e: 'Names cannot start with a digit or underscore, and «-» means subtraction.' },
          { k: 'mc', q: 'Which assignment style do R style guides recommend?', o: ['«x <- 5»', '«x == 5»', '«x := 5»', '«let x = 5»'], a: 0, e: 'The tidyverse and Google style guides both use «<-» for assignment.' },
          { k: 'fill', q: 'Store 10 in the variable «score» using the arrow.', code: 'score ___ 10', a: ['<-', '='], e: '«<-» is the usual assignment operator; «=» also works at the top level.' },
          { k: 'bug', code: R`moves <- 12
bonus <- 3
total <- moves + Bonus
print(total)`, a: 3, e: 'R is case-sensitive. «Bonus» was never created, so R reports «object \'Bonus\' not found».', fix: 'total <- moves + bonus' }
        ]
      },
      {
        t: 'Numbers and arithmetic',
        b: R`
R is a superb calculator. The arithmetic operators are:

- «+» add, «-» subtract, «*» multiply, «/» divide
- «^» power: «2^10» is 1024
- «%/%» whole-number division: «7 %/% 2» is 3
- «%%» remainder (modulo): «7 %% 2» is 1

~~~r
cat(7 / 2, "\n")     # 3.5  (ordinary division never drops the fraction)
cat(7 %/% 2, "\n")   # 3
cat(7 %% 2, "\n")    # 1
cat(2^10, "\n")      # 1024
cat(2 + 3 * 4, "\n") # 14   (* before +)
cat((2 + 3) * 4, "\n") # 20 (brackets first)
~~~

### Doubles and integers
A plain number such as «5» is a **double** (a decimal number, even when it looks whole). Add an «L» to ask for an **integer**: «5L». Most of the time you do not need to care, but you will meet both names.

### How numbers are shown
R shows **7 significant digits** by default:

~~~r
print(1 / 3)       # [1] 0.3333333
print(22 / 7)      # [1] 3.142857
print(round(22 / 7, 2))   # [1] 3.14
print(sqrt(16))    # [1] 4
print(abs(-3))     # [1] 3
print(1 / 0)       # [1] Inf
print(0 / 0)       # [1] NaN   ("not a number")
~~~

Useful maths functions: «sqrt()», «abs()», «exp()», «log()» (natural log), «log10()», «round(x, digits)», «floor()», «ceiling()». Note that «round(2.5)» is 2 and «round(3.5)» is 4: R rounds a final 5 to the nearest *even* digit, following the IEC 60559 standard.

### Tiny rounding errors
Computers store decimals in binary, so «0.1 + 0.2 == 0.3» is «FALSE»! Compare decimals with «all.equal()» or round them first.`,
        m: ['Expecting «-2^2» to be 4. The power is done first, so it is «-(2^2)», which is -4.', 'Confusing «%%» (remainder) with «%/%» (whole-number division).', 'Comparing decimals with «==». Tiny binary rounding errors make «0.1 + 0.2 == 0.3» false; use «isTRUE(all.equal(a, b))».'],
        s: 'R has «+ - * /», «^» for powers, «%/%» for whole-number division and «%%» for remainders. Numbers are doubles unless you write «5L». R prints 7 significant digits, gives «Inf» for 1/0 and «NaN» for 0/0, and rounds a final 5 to the even digit.',
        p: {
          task: 'A tournament has 47 players and each board seats 2. Use «%/%» and «%%» to print how many full boards there are and how many players get a bye. Then print the average of the ratings 1450, 1620 and 1385, rounded to 1 decimal place.',
          code: R`players <- 47
cat("Boards:", players %/% 2, "\n")
cat("Byes:", players %% 2, "\n")
avg <- (1450 + 1620 + 1385) / 3
cat("Average:", round(avg, 1), "\n")`
        },
        q: [
          { k: 'out', code: R`cat(7 / 2, 7 %/% 2, 7 %% 2, "\n")`, o: ['3.5 3 1', '3 3 1', '3.5 3.5 1', '3.5 1 3'], a: 0, e: '«/» keeps the fraction (3.5), «%/%» drops it (3) and «%%» gives the remainder (1).' },
          { k: 'out', code: R`print(1 / 3)`, o: ['[1] 0.3333333', '[1] 0.33', '[1] 0.333333333333', '0.3333333'], a: 0, e: 'R shows 7 significant digits by default, and «print()» adds the «[1]».' },
          { k: 'mc', q: 'What does «0 / 0» give in R?', o: ['«NaN»', '«Inf»', '«0»', 'An error that stops the program'], a: 0, e: 'Zero divided by zero is undefined, so R returns NaN ("not a number"). 1/0 gives Inf.' },
          { k: 'mc', q: 'What is «-2^2» in R?', o: ['-4', '4', '-2', 'An error'], a: 0, e: 'The power is worked out before the minus sign, so it is -(2^2) = -4.' },
          { k: 'fill', q: 'Complete the line so it prints 1024.', code: 'cat(2 ___ 10, "\\n")', a: ['^', '**'], e: '«^» is the power operator. R also quietly accepts «**».' },
          { k: 'bug', code: R`a <- 4
b <- 6
avg <- a + b / 2
cat(avg, "\n")`, a: 3, e: 'Division happens before addition, so this computes 4 + 3 = 7 instead of the average 5.', fix: 'avg <- (a + b) / 2' }
        ]
      },
      {
        t: 'Vectors: R\'s building block',
        b: R`
A **vector** is an ordered row of values of the same type. Even a single number is a vector of length 1, which is why you see «[1]». Make vectors with «c()» (*combine*):

~~~r
ratings <- c(1450, 1620, 1385, 1710)
length(ratings)    # 4
ratings[1]         # 1450  (R counts from 1, not 0!)
ratings[c(1, 3)]   # 1450 1385
ratings[-1]        # everything except the first: 1620 1385 1710
ratings[10]        # NA: there is no 10th value
~~~

### Making sequences
~~~r
1:5                       # 1 2 3 4 5   (integers)
seq(2, 10, by = 2)        # 2 4 6 8 10
seq(0, 1, length.out = 5) # 0 0.25 0.5 0.75 1
rep("pawn", 3)            # "pawn" "pawn" "pawn"
rev(1:3)                  # 3 2 1
~~~

### Vectorised maths
Arithmetic works on **every element at once**. No loop needed:

~~~r
x <- c(1, 2, 3)
cat(x * 10, "\n")          # 10 20 30
cat(x + c(10, 20, 30), "\n")  # 11 22 33
cat(sum(x), mean(x), max(x), "\n")   # 6 2 3
~~~

When two vectors have different lengths, R **recycles** the shorter one: «c(1, 2, 3, 4) + c(10, 20)» gives 11 22 13 24. If the longer length is not a multiple of the shorter one, R warns you, because that is usually a mistake.

### Printing long vectors
When a vector fills several lines, each line starts with the index of its first item, for example «[1]» and then «[13]». That is what the bracket number has meant all along.`,
        m: ['Using index 0. R starts counting at 1, and «x[0]» returns an empty vector instead of the first item.', 'Writing «x[1, 3]» to get two items. That syntax is for tables; use «x[c(1, 3)]».', 'Forgetting «c()»: «ratings <- 1450, 1620» is a syntax error.'],
        s: 'Vectors hold values of one type and are R\'s basic building block. Build them with «c()», «:», «seq()» and «rep()». Indexing starts at 1, negative indexes drop items, and out-of-range indexes give NA. Arithmetic is vectorised and shorter vectors are recycled.',
        p: {
          task: 'Store the number of moves in your last five games in a vector. Print the longest game, the shortest, the total and the mean. Then print every game except the first.',
          code: R`moves <- c(34, 52, 28, 61, 40)
cat("Longest:", max(moves), "\n")
cat("Shortest:", min(moves), "\n")
cat("Total:", sum(moves), "Mean:", mean(moves), "\n")
cat(moves[-1], "\n")`
        },
        q: [
          { k: 'out', code: R`x <- c(10, 20, 30, 40)
cat(x[2], x[length(x)], "\n")`, o: ['20 40', '10 40', '20 30', '30 40'], a: 0, e: 'Indexing starts at 1, so «x[2]» is 20, and «x[length(x)]» is the last value, 40.' },
          { k: 'out', code: R`cat(1:3 * 2, "\n")`, o: ['2 4 6', '1 2 3 1 2 3', '6', '1:3 2'], a: 0, e: 'Multiplication is vectorised: each of 1, 2, 3 is doubled.' },
          { k: 'out', code: R`x <- c(5, 6, 7)
cat(x[-1], "\n")`, o: ['6 7', '7', '5 6', '5 6 7'], a: 0, e: 'A negative index removes that position, so the first value is dropped.' },
          { k: 'mc', q: 'What is the index of the first element of a vector in R?', o: ['1', '0', '-1', 'It depends on the vector'], a: 0, e: 'R counts from 1, like most maths and statistics notation.' },
          { k: 'mc', q: 'What does «c(1, 2, 3, 4) + c(10, 20)» give?', o: ['11 22 13 24', '11 22', 'An error', '31 62'], a: 0, e: 'The shorter vector is recycled: 10, 20, 10, 20.' },
          { k: 'fill', q: 'Combine the three numbers into a vector.', code: 'scores <- ___(3, 7, 9)', a: ['c'], e: '«c()» combines values into a vector.' },
          { k: 'bug', code: R`pieces <- c("king", "queen", "rook")
first <- pieces[0]
cat("First piece:", first, "\n")`, a: 2, e: 'R counts from 1. «pieces[0]» is an empty vector, so nothing is printed after the label.', fix: 'first <- pieces[1]' }
        ]
      },
      {
        t: 'Types, NA and NULL',
        b: R`
Every vector has a **type**. The four you will use most are:

- **numeric** (double) — «3.5», «1500»
- **integer** — «5L», and anything made by «1:5»
- **character** — text such as «"Nf3"»
- **logical** — «TRUE» or «FALSE»

~~~r
cat(class(3.5), class(5L), class("Nf3"), class(TRUE), "\n")
# numeric integer character logical
cat(typeof(3.5), "\n")   # double  (typeof shows the storage type)
cat(is.numeric(7), is.character(7), "\n")   # TRUE FALSE
~~~

### Converting
~~~r
as.numeric("3.5")   # 3.5
as.integer(3.9)     # 3     (cuts off the fraction)
as.character(10)    # "10"
as.logical("TRUE")  # TRUE
as.numeric("abc")   # NA, with a warning: NAs introduced by coercion
~~~

A vector holds only one type, so «c()» quietly converts mixed values to the most flexible type: logical → integer → double → character.

~~~r
mixed <- c(1, "two", TRUE)
print(mixed)   # [1] "1"    "two"  "TRUE"   all character now
cat(sum(c(TRUE, FALSE, TRUE)), "\n")   # 2: TRUE counts as 1
~~~

### NA and NULL
- «NA» means **missing**: there should be a value here, but we do not know it. It has length 1 and lives *inside* vectors: «c(1500, NA, 1620)».
- «NULL» means **nothing at all**: the empty object. It has length 0 and disappears inside «c()».

Almost any calculation with NA gives NA, because the answer is unknown: «NA + 1» is NA and «mean(c(4, NA))» is NA. Tell functions to skip missing values with «na.rm = TRUE», and test for missing values with «is.na()», never with «== NA».`,
        m: ['Testing for missing values with «x == NA». The result is always NA; use «is.na(x)».', 'Forgetting that one string turns a whole vector into character, so «c(1, "2") + 1» fails.', 'Mixing up NA (a missing value, length 1) and NULL (no object, length 0).'],
        s: 'The main types are numeric (double), integer, character and logical; check them with «class()» or «typeof()» and convert with «as.numeric()» and friends. Mixed vectors are coerced to one type. NA marks a missing value; NULL is the empty object. Use «is.na()» and «na.rm = TRUE».',
        p: {
          task: 'Make a vector of five ratings where one is missing (NA). Print how many values are missing with «sum(is.na())», then the mean with and without «na.rm = TRUE».',
          code: R`ratings <- c(1500, NA, 1620, 1385, 1710)
cat("Missing:", sum(is.na(ratings)), "\n")
cat("Mean (raw):", mean(ratings), "\n")
cat("Mean (skip NA):", mean(ratings, na.rm = TRUE), "\n")`
        },
        q: [
          { k: 'out', code: R`cat(class(5), class(5L), class("5"), "\n")`, o: ['numeric integer character', 'integer integer character', 'double integer string', 'numeric numeric character'], a: 0, e: 'A plain 5 is numeric (a double), «5L» is an integer and anything in quotes is character.' },
          { k: 'out', code: R`x <- c(1, "two", TRUE)
cat(class(x), "\n")`, o: ['character', 'numeric', 'logical', 'list'], a: 0, e: 'A vector holds one type. Because of «"two"», everything is converted to character.' },
          { k: 'out', code: R`cat(length(NULL), length(NA), "\n")`, o: ['0 1', '1 1', '0 0', 'NA NA'], a: 0, e: 'NULL is nothing (length 0); NA is one missing value (length 1).' },
          { k: 'mc', q: 'What does «as.integer(3.9)» return?', o: ['3', '4', '3.9', 'NA'], a: 0, e: '«as.integer()» cuts off the fraction instead of rounding.' },
          { k: 'mc', q: 'What does «mean(c(4, NA, 8))» return?', o: ['NA', '6', '4', 'An error'], a: 0, e: 'A missing value makes the mean unknown. Add «na.rm = TRUE» to get 6.' },
          { k: 'fill', q: 'Complete the line so it tests which values are missing.', code: 'gaps <- ___(x)', a: ['is.na'], e: '«is.na()» returns TRUE for each missing value.' },
          { k: 'bug', code: R`x <- c(4, NA, 7)
gaps <- x == NA
cat(sum(gaps), "\n")`, a: 2, e: 'Comparing anything with NA gives NA, so the sum is NA. Use «is.na(x)», which gives FALSE TRUE FALSE.', fix: 'gaps <- is.na(x)' }
        ]
      },
      {
        t: 'Text: strings and paste',
        b: R`
Text values are called **strings** (R calls the type *character*). Use double or single quotes; they mean the same thing. Inside a string, «\"» is a quote mark, «\n» a new line and «\t» a tab.

### Joining text
~~~r
paste("Magnus", "Carlsen")            # "Magnus Carlsen"  (adds a space)
paste0("e", 4)                        # "e4"              (no space)
paste("a", "b", sep = "-")            # "a-b"
paste(c("e4", "e5", "Nf3"), collapse = " ")   # "e4 e5 Nf3"
~~~

«paste()» works on whole vectors, so «paste0("game_", 1:3)» gives «"game_1" "game_2" "game_3"». The «collapse» argument squashes a vector into one string.

### Useful string functions
~~~r
opening <- "Sicilian Defence"
cat(nchar(opening), "\n")          # 16  (number of characters)
cat(toupper(opening), "\n")        # SICILIAN DEFENCE
cat(tolower("CHECK"), "\n")        # check
cat(substr("checkmate", 1, 5), "\n")   # check
cat(sprintf("%s is rated %d", "Ada", 1850L), "\n")   # Ada is rated 1850
cat(sprintf("%.2f", 22 / 7), "\n") # 3.14
~~~

«sprintf()» fills a template: «%s» for a string, «%d» for a whole number, «%.2f» for a number with 2 decimals.

### Text is not a number
«"10" + 5» is an error: *non-numeric argument to binary operator*. Convert first with «as.numeric("10") + 5». And «+» never joins strings in R; that is what «paste()» is for.`,
        m: ['Trying to join strings with «+». R raises «non-numeric argument to binary operator»; use «paste()» or «paste0()».', 'Forgetting that «paste()» adds a space. Use «paste0()» or «sep = ""» when you want none.', 'Using «length("knight")» to count letters. It returns 1 (one string); use «nchar()».'],
        s: 'Strings use single or double quotes. Join them with «paste()» (adds a space), «paste0()» (no space) and «collapse» for whole vectors. «nchar()», «toupper()», «tolower()», «substr()» and «sprintf()» cover everyday text work. Never use «+» to join text.',
        p: {
          task: 'Store a first and last name in two variables. Print the full name, the number of letters in the last name, and the initials in capitals (hint: «substr()» and «toupper()»).',
          code: R`first <- "judit"
last <- "polgar"
cat(paste(first, last), "\n")
cat(nchar(last), "\n")
initials <- paste0(substr(first, 1, 1), substr(last, 1, 1))
cat(toupper(initials), "\n")`
        },
        q: [
          { k: 'out', code: R`cat(paste("Nf", 3, sep = ""), paste0("e", 4), "\n")`, o: ['Nf3 e4', 'Nf 3 e 4', 'Nf3e4', 'Nf 3 e4'], a: 0, e: '«sep = ""» and «paste0()» both join without spaces; «cat()» then puts one space between its two arguments.' },
          { k: 'out', code: R`cat(nchar("checkmate"), toupper(substr("rook", 1, 1)), "\n")`, o: ['9 R', '9 r', '1 R', '8 R'], a: 0, e: '"checkmate" has 9 letters, and the first letter of "rook" in capitals is R.' },
          { k: 'out', code: R`moves <- paste(c("e4", "e5", "Nf3"), collapse = ", ")
cat(moves, "\n")`, o: ['e4, e5, Nf3', 'e4 e5 Nf3', 'e4,e5,Nf3', '[1] "e4, e5, Nf3"'], a: 0, e: '«collapse = ", "» joins the three values into one string with a comma and space between them.' },
          { k: 'mc', q: 'Which function joins strings with no space between them?', o: ['«paste0()»', '«paste()»', '«cat()»', '«nchar()»'], a: 0, e: '«paste0()» is «paste()» with «sep = ""».' },
          { k: 'mc', q: 'What does «length("knight")» return?', o: ['1', '6', '0', 'An error'], a: 0, e: 'It is a vector holding one string. Use «nchar()» to count the letters.' },
          { k: 'fill', q: 'Show pi with exactly two decimal places.', code: 'cat(sprintf("%.___f", pi), "\\n")', a: ['2'], e: '«%.2f» formats a number with 2 decimal places: 3.14.' },
          { k: 'bug', code: R`first <- "Garry"
last <- "Kasparov"
full <- first + " " + last
cat(full, "\n")`, a: 3, e: '«+» only works on numbers; R stops with «non-numeric argument to binary operator».', fix: 'full <- paste(first, last)' }
        ]
      },
      {
        t: 'Printing, input, help and error messages',
        b: R`
### print, cat and message
- «print(x)» shows a value the way R sees it, with «[1]» and quotes.
- «cat(...)» prints plain text. Its «sep» argument sets what goes between items (a space by default).
- «message(...)» prints a note to the *standard error* stream. Use it for progress messages, so they do not mix with real output.

~~~r
cat("a", "b", "c", sep = "-")   # a-b-c   (no new line yet)
cat("\n")
cat("Line 1\nLine 2\n")         # two lines
message("Loading games...")     # shown in red-ish text in most IDEs
~~~

At the console, R **auto-prints** any value you do not store: typing «3 + 4» shows «[1] 7». Inside functions and loops nothing is auto-printed, so use «print()» or «cat()» there.

### Asking the user
«readline()» asks a question at the console in an interactive session:

~~~r
name <- readline("Your name: ")    # works when you run R interactively
moves <- as.numeric(readline("Moves played: "))   # input is always text
cat("Hello", name, "- you played", moves, "moves\n")
~~~

R is mostly used on data files rather than typed input, so you will meet «readline()» less often than in other languages. In a script run by Rscript, read a line with «readLines("stdin", n = 1)».

### Getting help
- «?mean» or «help("mean")» opens the help page for a function.
- «example(mean)» runs the examples at the bottom of that page.
- «??regression» searches all help pages for a word.

### Reading error messages
R stops with an **error** and carries on after a **warning**:

~~~text
> score + 1
Error: object 'score' not found
> "10" + 5
Error in "10" + 5 : non-numeric argument to binary operator
> as.numeric("ten")
[1] NA
Warning message:
NAs introduced by coercion
~~~

Read the message slowly: it names the problem and often the function where it happened. Copying the exact message into a search engine is a perfectly professional move.`,
        m: ['Ignoring warnings. «NAs introduced by coercion» means some values could not be converted and are now missing.', 'Forgetting that «readline()» returns text. Convert it with «as.numeric()» before doing maths.', 'Expecting values inside a loop or function to appear by themselves. Only top-level values auto-print; use «print()» or «cat()».'],
        s: '«print()» shows values R-style, «cat()» prints plain text (with «sep» between items) and «message()» writes notes to standard error. «readline()» reads typed text. Use «?name» for help. Errors stop the program; warnings let it continue but deserve attention.',
        p: {
          task: 'Write a script that asks for a player\'s name and age with «readline()», converts the age to a number, and prints how old they will be in 10 years. Then look up «?readline» and find one argument you did not know about.',
          code: R`name <- readline("Name: ")
age <- as.numeric(readline("Age: "))
cat(name, "will be", age + 10, "in ten years\n")`
        },
        q: [
          { k: 'out', code: R`cat("a", "b", "c", sep = "-")
cat("\n")`, o: ['a-b-c', 'a b c', 'a-b-c-', '-a-b-c'], a: 0, e: '«sep» goes between items only, so the result is a-b-c.' },
          { k: 'out', code: R`cat("Total:", 3 + 4, "\n")`, o: ['Total: 7', 'Total:7', 'Total: 3 + 4', '[1] "Total: 7"'], a: 0, e: '«cat()» works out 3 + 4 and joins its items with spaces.' },
          { k: 'mc', q: 'What happens when you run «as.numeric("abc")»?', o: ['It returns NA with a warning', 'It returns 0', 'It stops with an error', 'It returns "abc"'], a: 0, e: 'The text cannot be converted, so R gives NA and warns «NAs introduced by coercion».' },
          { k: 'mc', q: 'Where does «message()» send its text?', o: ['To standard error, separate from normal output', 'To a file called message.txt', 'To the plot window', 'Nowhere unless you call print()'], a: 0, e: 'Messages go to stderr, so they do not mix with the program\'s real output.' },
          { k: 'fill', q: 'Open the help page for «mean».', code: '___mean', a: ['?'], e: 'A question mark before a function name opens its help page.' },
          { k: 'bug', code: R`player <- "Hou Yifan"
print("Player:", player)
cat("Ready\n")`, a: 2, e: '«print()» shows one object; its second argument is a number-of-digits setting, so this fails. Use «cat()» to print several items.', fix: 'cat("Player:", player, "\\n")' }
        ]
      }
    ],
    exam: [
      { k: 'mc', q: 'Which statement about R today is accurate?', o: ['It is widely used for statistics, data science, charts and reports', 'It only runs inside web browsers', 'It is mainly used to write operating systems', 'It was replaced by SAS in 2005'], a: 0, e: 'R is used in research, pharma, finance and tech for analysis, graphics, Quarto reports and Shiny apps.' },
      { k: 'out', code: R`x <- c(2, 4, 6)
print(x[2])`, o: ['[1] 4', '[1] 2', '4', '[1] 6'], a: 0, e: 'Indexing starts at 1, so «x[2]» is 4, printed with its «[1]».' },
      { k: 'out', code: R`cat(10 %/% 3, 10 %% 3, 10 / 4, "\n")`, o: ['3 1 2.5', '3.333333 1 2.5', '3 1 2', '1 3 2.5'], a: 0, e: '10 %/% 3 is 3, the remainder is 1, and 10 / 4 is 2.5.' },
      { k: 'out', code: R`v <- c(1, 2, 3, 4)
cat(v + c(10, 100), "\n")`, o: ['11 102 13 104', '11 102', '111 102 113 104', '11 12 13 14'], a: 0, e: 'The shorter vector is recycled: 10, 100, 10, 100.' },
      { k: 'out', code: R`cat(sum(c(TRUE, FALSE, TRUE, TRUE)), "\n")`, o: ['3', '4', 'TRUE', '1'], a: 0, e: 'TRUE counts as 1 and FALSE as 0, so the sum is 3.' },
      { k: 'out', code: R`s <- "Rook"
cat(paste0(toupper(s), "!"), nchar(s), "\n")`, o: ['ROOK! 4', 'ROOK ! 4', 'Rook! 4', 'ROOK! 5'], a: 0, e: '«paste0()» joins without a space, and "Rook" has 4 characters.' },
      { k: 'mc', q: 'What does the «+» prompt at the R console mean?', o: ['The current line is unfinished', 'R is busy downloading', 'The answer will be positive', 'You are in debug mode'], a: 0, e: 'R is waiting for a closing bracket or quote.' },
      { k: 'mc', q: 'What is the difference between NA and NULL?', o: ['NA is a missing value inside a vector; NULL is the empty object with length 0', 'They are exactly the same', 'NULL is a missing number; NA is a missing string', 'NA only appears in data frames'], a: 0, e: 'NA has length 1 and means "unknown"; NULL means "no object".' },
      { k: 'mc', q: 'Which tool runs an R script from a terminal?', o: ['Rscript', 'CRAN', 'Positron', 'ggplot2'], a: 0, e: '«Rscript file.R» runs the script. CRAN is the package archive, Positron an IDE, ggplot2 a plotting package.' },
      { k: 'fill', q: 'Skip missing values when taking the mean.', code: 'mean(x, na.rm = ___)', a: ['TRUE', 'T'], e: '«na.rm = TRUE» removes NA values before calculating.' },
      { k: 'fill', q: 'Make the sequence 1 2 3 4 5 with the colon operator.', code: 'x <- 1___5', a: [':'], e: '«1:5» makes the integers from 1 to 5.' },
      { k: 'bug', code: R`ratings <- c(1500, 1620, 1385)
best <- max(ratings)
cat("Best rating: ", best "\n")`, a: 3, e: 'A comma is missing between «best» and «"\\n"», which is a syntax error.', fix: 'cat("Best rating: ", best, "\\n")' },
      { k: 'bug', code: R`wins <- "7"
losses <- 3
games <- as.numeric(wins) + losses
cat("Win share:", wins / games, "\n")`, a: 4, e: '«wins» is still the string "7", so «wins / games» fails with «non-numeric argument to binary operator».', fix: 'cat("Win share:", as.numeric(wins) / games, "\\n")' }
    ]
  });
})();
