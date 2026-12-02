/* R — rank 2 of 6 (Knight): Control the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 1, {
    title: 'Control the board',
    lessons: [
      {
        t: 'Comparisons and logical operators',
        b: R`
A **comparison** asks a yes-or-no question and gives back «TRUE» or «FALSE»:

- «==» equal, «!=» not equal
- «<», «>», «<=», «>=»

Like arithmetic, comparisons are **vectorised**: they answer the question for every element.

~~~r
ratings <- c(1450, 1620, 1385, 1710)
ratings > 1500            # FALSE TRUE FALSE TRUE
sum(ratings > 1500)       # 2    how many are above 1500
mean(ratings > 1500)      # 0.5  what share is above 1500
which(ratings > 1500)     # 2 4  the positions that are TRUE
ratings[ratings > 1500]   # 1620 1710  keep only the strong ones
~~~

That last line is called **logical indexing**, and it is one of the most useful tricks in R: put a TRUE/FALSE vector inside «[ ]» and you get the values where it is TRUE.

### Combining conditions
- «&» and, «|» or, «!» not — vectorised, element by element.
- «&&» and «||» — for a **single** TRUE/FALSE, as used in «if». They stop early: in «FALSE && x», «x» is never looked at. Since R 4.3, giving them a vector longer than 1 is an error.
- «any()» — is at least one TRUE? «all()» — are they all TRUE?
- «%in%» — is each value found in another vector?

~~~r
x <- c(3, 8, 12)
cat(x > 5 & x < 10, "\n")      # FALSE TRUE FALSE
cat(any(x > 10), all(x > 1), "\n")   # TRUE TRUE
first_moves <- c("e4", "d4", "Nf3")
cat(first_moves %in% c("e4", "c4"), "\n")   # TRUE FALSE FALSE
cat(!TRUE, "\n")                # FALSE
~~~

### Comparing with NA
Any comparison with NA gives NA, because the answer is unknown: «NA > 1» is NA. The one exception is when the answer would be the same whatever NA was: «NA & FALSE» is FALSE and «NA | TRUE» is TRUE.`,
        m: ['Writing «=» when you mean «==». «=» assigns a value; «==» compares.', 'Using «&&» on whole vectors. It expects one TRUE/FALSE value; use «&» for element-by-element work.', 'Writing «x == "e4" | "d4"». Each side of «|» must be a full comparison; use «x %in% c("e4", "d4")».'],
        s: 'Comparisons («==», «!=», «<», «>», «<=», «>=») give TRUE/FALSE vectors. Combine them with «&», «|» and «!»; use «&&» and «||» for single values in «if». «any()», «all()», «which()» and «%in%» answer common questions, and logical indexing «x[x > 5]» keeps matching values.',
        p: {
          task: 'Store the number of moves in eight games. Print how many games lasted more than 40 moves, which game numbers those were, and whether any game was shorter than 20 moves.',
          code: R`moves <- c(34, 52, 18, 61, 40, 45, 27, 39)
cat("Long games:", sum(moves > 40), "\n")
cat("Which:", which(moves > 40), "\n")
cat("Any very short?", any(moves < 20), "\n")`
        },
        q: [
          { k: 'out', code: R`x <- c(3, 8, 1, 9)
cat(which(x > 5), "\n")`, o: ['2 4', '8 9', 'FALSE TRUE FALSE TRUE', '1 3'], a: 0, e: '«which()» returns the positions of the TRUE values: positions 2 and 4.' },
          { k: 'out', code: R`x <- c(10, 25, 40)
cat(x[x > 15], "\n")`, o: ['25 40', '2 3', 'FALSE TRUE TRUE', '10'], a: 0, e: 'Logical indexing keeps the values where the condition is TRUE.' },
          { k: 'out', code: R`cat(c("e4", "d4") %in% c("e4", "c4"), "\n")`, o: ['TRUE FALSE', 'FALSE TRUE', 'TRUE', '1'], a: 0, e: '"e4" is in the second vector; "d4" is not.' },
          { k: 'mc', q: 'What does «NA > 1» return?', o: ['NA', 'FALSE', 'TRUE', 'An error'], a: 0, e: 'Comparing an unknown value gives an unknown answer.' },
          { k: 'mc', q: 'Which operator should you use inside «if» to combine two single TRUE/FALSE values?', o: ['«&&»', '«&»', '«%in%»', '«==»'], a: 0, e: '«&&» works on single values and stops early. «&» is for whole vectors.' },
          { k: 'fill', q: 'Count how many ratings are above 2000.', code: 'n <- ___(ratings > 2000)', a: ['sum'], e: 'TRUE counts as 1, so «sum()» of a logical vector counts the TRUEs.' },
          { k: 'bug', code: R`move <- "d4"
is_queen_pawn <- move = "d4"
cat(is_queen_pawn, "\n")`, a: 2, e: 'A single «=» is assignment, and «a <- b = c» is an error here. Comparison needs «==».', fix: 'is_queen_pawn <- move == "d4"' }
        ]
      },
      {
        t: 'Making decisions: if, else and switch',
        b: R`
«if» runs a block of code only when a condition is TRUE:

~~~r
rating <- 1820
if (rating >= 2000) {
  cat("Candidate Master range\n")
} else if (rating >= 1800) {
  cat("Strong club player\n")      # this one runs
} else {
  cat("Keep practising!\n")
}
~~~

The condition goes in round brackets and must be a **single** TRUE or FALSE. Put «else» on the same line as the closing «}», otherwise R (at the console or in a script) thinks the «if» has already finished.

### if gives back a value
In R, «if» is an expression, so you can store its result:

~~~r
score <- 1
result <- if (score == 1) "win" else if (score == 0.5) "draw" else "loss"
cat(result, "\n")   # win
~~~

### ifelse for whole vectors
«if» looks at one value. To decide for every element of a vector, use the vectorised «ifelse(test, yes, no)»:

~~~r
scores <- c(1, 0, 0.5, 1)
cat(ifelse(scores == 1, "W", "-"), "\n")   # W - - W
~~~

### switch for many choices
«switch()» picks a value by name. A final unnamed value is the default, and an empty choice falls through to the next one.

~~~r
piece_value <- function(p) {
  switch(p,
    pawn = 1,
    knight = ,
    bishop = 3,
    rook = 5,
    queen = 9,
    NA)              # default for anything else
}
cat(piece_value("knight"), piece_value("rook"), piece_value("king"), "\n")
# 3 5 NA
~~~

### Common errors
- «if (NA)» stops with *missing value where TRUE/FALSE needed*. Guard with «!is.na(x) && ...».
- «if (c(TRUE, FALSE))» is an error since R 4.2: *the condition has length > 1*. Use «any()», «all()» or «ifelse()».`,
        m: ['Putting «else» at the start of a new line after «}». At the top level R ends the «if» at the brace and then reports «unexpected \'else\'».', 'Giving «if» a whole vector. Since R 4.2 that is an error; use «ifelse()» for vectors or «any()»/«all()» to reduce to one value.', 'Forgetting that a condition can be NA, which makes «if» stop with «missing value where TRUE/FALSE needed».'],
        s: '«if (cond) {...} else if {...} else {...}» chooses between blocks; the condition must be one TRUE or FALSE, and «else» belongs on the line of the closing brace. «if» returns a value. «ifelse()» decides element by element for vectors, and «switch()» picks among named choices with a default.',
        p: {
          task: 'Write code that takes a number of points out of 9 and prints «Gold» for 7 or more, «Silver» for 5 or more, and «Keep going» otherwise. Then use «ifelse()» to label a whole vector of scores as «pass» (5 or more) or «fail».',
          code: R`points <- 6
if (points >= 7) {
  cat("Gold\n")
} else if (points >= 5) {
  cat("Silver\n")
} else {
  cat("Keep going\n")
}
all_points <- c(8, 3, 5, 6.5)
cat(ifelse(all_points >= 5, "pass", "fail"), "\n")`
        },
        q: [
          { k: 'out', code: R`x <- 7
if (x > 10) {
  cat("big\n")
} else if (x > 5) {
  cat("medium\n")
} else {
  cat("small\n")
}`, o: ['medium', 'big', 'small', 'big\nmedium'], a: 0, e: '7 is not above 10 but is above 5, so the middle branch runs. Only one branch ever runs.' },
          { k: 'out', code: R`cat(ifelse(c(1, 5, 10) > 4, "big", "small"), "\n")`, o: ['small big big', 'big', 'small small big', 'FALSE TRUE TRUE'], a: 0, e: '«ifelse()» checks each element: 1 is not above 4; 5 and 10 are.' },
          { k: 'out', code: R`f <- function(p) switch(p, knight = , bishop = 3, rook = 5, 0)
cat(f("knight"), f("queen"), "\n")`, o: ['3 0', 'NA 0', '3 NA', '0 0'], a: 0, e: 'An empty choice falls through, so «knight» gets 3. «queen» is not listed, so the default 0 is used.' },
          { k: 'mc', q: 'What happens with «if (c(TRUE, FALSE)) cat("yes")» in R 4.2 or newer?', o: ['An error: the condition has length > 1', 'It prints yes twice', 'It prints yes once', 'Nothing is printed'], a: 0, e: 'Conditions must be a single value. Use «any()», «all()» or «ifelse()».' },
          { k: 'mc', q: 'Which function makes a decision for every element of a vector?', o: ['«ifelse()»', '«if»', '«switch()»', '«repeat»'], a: 0, e: '«ifelse(test, yes, no)» is vectorised.' },
          { k: 'fill', q: 'Store "draw" or "decisive" using if as an expression.', code: 'label <- ___ (score == 0.5) "draw" else "decisive"', a: ['if'], e: '«if» returns the value of the branch that runs, so you can assign it.' },
          { k: 'bug', code: R`rating <- NA
if (rating > 2000) {
  cat("Master\n")
}`, a: 2, e: '«NA > 2000» is NA, and «if (NA)» stops with «missing value where TRUE/FALSE needed». Check for NA first.', fix: 'if (!is.na(rating) && rating > 2000) {' }
        ]
      },
      {
        t: 'Loops: for, while and repeat',
        b: R`
### for loops
A **for loop** runs its body once for each element of a vector:

~~~r
for (move in c("e4", "e5", "Nf3")) {
  cat("Played", move, "\n")
}

total <- 0
for (i in 1:4) {
  total <- total + i
}
cat(total, "\n")   # 10
~~~

### Looping over positions safely
When you need positions, use «seq_along(x)» (or «seq_len(n)»), **not** «1:length(x)». If «x» is empty, «1:length(x)» is «1:0», which is the vector «1 0», so the loop runs twice when it should not run at all.

~~~r
players <- c("Ada", "Boris")
for (i in seq_along(players)) {
  cat(i, players[i], "\n")    # 1 Ada / 2 Boris
}
empty <- c()
for (i in seq_along(empty)) cat("never runs\n")
~~~

### while and repeat
A **while loop** repeats as long as its condition is TRUE. A **repeat loop** runs forever until you «break» out of it.

~~~r
rating <- 1200
games <- 0
while (rating < 1300) {
  rating <- rating + 15     # one win
  games <- games + 1
}
cat("Reached", rating, "after", games, "wins\n")   # Reached 1305 after 7 wins

n <- 0
repeat {
  n <- n + 1
  if (n == 3) break
}
cat(n, "\n")   # 3
~~~

### break and next
- «break» leaves the loop at once.
- «next» skips the rest of this turn and moves to the next element.

Loops are perfectly normal R, but in the next lesson you will see that many loops can be replaced by a single vectorised function call.`,
        m: ['Writing «for (i in 1:length(x))». If «x» is empty this loops over 1 and 0; use «seq_along(x)».', 'Forgetting to change the variable a «while» loop tests, so it never ends. Press Escape (or Ctrl+C in a terminal) to stop it.', 'Expecting values to print inside a loop without «print()» or «cat()». Auto-printing only happens at the top level.'],
        s: '«for (x in v)» runs once per element; use «seq_along()» or «seq_len()» for positions, never «1:length(x)». «while» repeats while a condition holds, «repeat» runs until «break», and «next» skips to the next turn.',
        p: {
          task: 'A pawn starts on rank 2 and moves one square per turn. Use a «while» loop to print each rank it reaches until it promotes on rank 8. Then use a «for» loop with «next» to print only the even numbers from 1 to 10.',
          code: R`rank <- 2
while (rank < 8) {
  rank <- rank + 1
  cat("Pawn reaches rank", rank, "\n")
}
for (i in 1:10) {
  if (i %% 2 == 1) next
  cat(i, "\n")
}`
        },
        q: [
          { k: 'out', code: R`total <- 0
for (i in 1:4) {
  total <- total + i
}
cat(total, "\n")`, o: ['10', '4', '24', '0'], a: 0, e: '1 + 2 + 3 + 4 = 10.' },
          { k: 'out', code: R`x <- c()
n <- 0
for (i in 1:length(x)) n <- n + 1
cat(n, "\n")`, o: ['2', '0', '1', 'An error'], a: 0, e: '«length(x)» is 0, so «1:0» is the vector 1 0 and the loop runs twice. «seq_along(x)» would run zero times.' },
          { k: 'out', code: R`for (i in 1:6) {
  if (i %% 2 == 0) next
  if (i > 4) break
  cat(i, "\n")
}`, o: ['1\n3', '1\n3\n5', '2\n4', '1'], a: 0, e: 'Even numbers are skipped with «next». At 5 the «break» ends the loop before printing.' },
          { k: 'mc', q: 'Why is «seq_along(x)» safer than «1:length(x)»?', o: ['It gives an empty sequence when x is empty', 'It is faster to type', 'It counts from 0', 'It sorts x first'], a: 0, e: '«1:0» counts down to give 1 0; «seq_along()» returns «integer(0)» for an empty vector.' },
          { k: 'mc', q: 'Which keyword skips to the next turn of a loop?', o: ['«next»', '«break»', '«continue»', '«skip»'], a: 0, e: 'R uses «next». «continue» is the word in C, Python and JavaScript.' },
          { k: 'fill', q: 'Leave the repeat loop when n reaches 5.', code: R`repeat {
  n <- n + 1
  if (n == 5) ___
}`, a: ['break', 'break()'], e: '«break» exits the loop immediately.' },
          { k: 'bug', code: R`moves <- 0
while (moves < 10) {
  cat("Thinking...\n")
}`, a: 3, e: '«moves» never changes, so the condition is always TRUE and the loop never ends. Increase it inside the loop.', fix: '  moves <- moves + 1' }
        ]
      },
      {
        t: 'Loops versus vectorisation',
        b: R`
**Vectorised** code works on a whole vector in one call instead of element by element. In R it is usually shorter, clearer and much faster, because the looping happens inside fast compiled C code.

### The same job, two ways
~~~r
ratings <- c(1450, 1620, 1385, 1710)

# loop version
total <- 0
for (r in ratings) total <- total + r
cat(total, "\n")         # 6165

# vectorised version
cat(sum(ratings), "\n")  # 6165
~~~

### Functions that replace loops
- «sum()», «mean()», «max()», «min()», «prod()»
- «cumsum()» running totals: «cumsum(c(3, 1, 4))» is 3 4 8
- «diff()» differences between neighbours: «diff(c(1500, 1520, 1510))» is 20 -10
- «pmax()» / «pmin()» element-by-element maximum or minimum
- «ifelse()» decisions for each element
- logical indexing «x[x > 0]» to filter

~~~r
scores <- c(1, 0.5, 0, 1, 1)
cat(cumsum(scores), "\n")         # 1 1.5 1.5 2.5 3.5  points after each round
changes <- c(12, -8, 15, -20)
cat(pmax(changes, 0), "\n")       # 12 0 15 0   ignore losses
cat(round(mean(scores == 1) * 100), "%\n")   # 60 %  share of wins
~~~

### When you do loop, preallocate
Growing a vector with «result <- c(result, x)» copies it every time and gets slow with thousands of elements. Create it at full size first:

~~~r
n <- 5
squares <- numeric(n)   # 0 0 0 0 0
for (i in seq_len(n)) squares[i] <- i^2
cat(squares, "\n")      # 1 4 9 16 25
# ...or simply: (1:n)^2
~~~

Loops are not wrong in R. When each step depends on the step before (like a simulation), a loop is often the clearest choice. But reach for a vectorised function first.`,
        m: ['Growing a vector inside a loop with «c()». Preallocate with «numeric(n)» or «character(n)», or use a vectorised function.', 'Writing a loop to add up or count values when «sum()», «mean()» or «table()» does it in one call.', 'Using «if» inside a loop to transform each element when «ifelse()» or logical indexing would do the whole vector at once.'],
        s: 'Vectorised functions such as «sum()», «cumsum()», «diff()», «pmax()», «ifelse()» and logical indexing replace most simple loops and run much faster. When a loop is needed, preallocate the result with «numeric(n)» instead of growing it with «c()».',
        p: {
          task: 'Given round-by-round scores, use vectorised functions only (no loops) to print the running total after each round, the number of wins, and the longest-game moves among games you won.',
          code: R`scores <- c(1, 0, 0.5, 1, 1, 0)
moves  <- c(34, 52, 61, 28, 45, 39)
cat("Running total:", cumsum(scores), "\n")
cat("Wins:", sum(scores == 1), "\n")
cat("Longest win:", max(moves[scores == 1]), "moves\n")`
        },
        q: [
          { k: 'out', code: R`cat(cumsum(c(3, 1, 4)), "\n")`, o: ['3 4 8', '8', '3 1 4', '1 3 4'], a: 0, e: '«cumsum()» gives running totals: 3, 3+1, 3+1+4.' },
          { k: 'out', code: R`cat(diff(c(1500, 1520, 1510)), "\n")`, o: ['20 -10', '10', '-20 10', '1500 20 -10'], a: 0, e: '«diff()» subtracts each value from the next: 1520-1500 and 1510-1520.' },
          { k: 'mc', q: 'Why is vectorised R code usually faster than an R loop?', o: ['The looping happens inside compiled C code', 'Vectorised code skips some elements', 'R loops are not allowed to use numbers', 'Vectorised code runs on the graphics card'], a: 0, e: 'Functions like «sum()» loop in C, avoiding the overhead of running R code for each element.' },
          { k: 'mc', q: 'Which pattern becomes slow for very long loops?', o: ['«result <- c(result, x)» on every turn', '«result[i] <- x» into a preallocated vector', '«sum(x)»', '«cumsum(x)»'], a: 0, e: 'Growing with «c()» copies the whole vector each time.' },
          { k: 'fill', q: 'Create a numeric vector of 100 zeros to fill in a loop.', code: 'result <- ___(100)', a: ['numeric', 'double', 'vector("numeric",'], e: '«numeric(100)» makes 100 zeros, ready to be filled.' },
          { k: 'bug', code: R`x <- c(4, 9, 16)
roots <- numeric(length(x))
for (i in seq_along(x)) roots[i] <- sqrt(x)
cat(roots, "\n")`, a: 3, e: '«sqrt(x)» is a whole vector of 3 values squeezed into one slot. R keeps only the first (2) and warns, so the result is 2 2 2. Use «x[i]», or just «sqrt(x)» with no loop.', fix: 'for (i in seq_along(x)) roots[i] <- sqrt(x[i])' }
        ]
      },
      {
        t: 'Writing functions',
        b: R`
A **function** is a named, reusable recipe. Create one with «function()» and store it in a variable like any other value:

~~~r
square <- function(x) {
  x^2
}
cat(square(4), "\n")        # 16
cat(square(1:3), "\n")      # 1 4 9  works on vectors too
~~~

A function returns the value of its **last expression**. You can also leave early with «return()».

~~~r
grade <- function(rating) {
  if (is.na(rating)) return("unknown")
  if (rating >= 2500) "Grandmaster level" else "Club level"
}
cat(grade(2600), "|", grade(NA), "\n")   # Grandmaster level | unknown
~~~

### Arguments
- **Defaults**: «function(x, digits = 2)» lets callers leave «digits» out.
- **Named arguments**: callers can write «round(x = 3.14159, digits = 2)» in any order.
- **Dots**: «...» collects any extra arguments and can pass them on to another function.

~~~r
win_rate <- function(wins, games, digits = 1) {
  round(wins / games * 100, digits)
}
cat(win_rate(7, 9), "\n")               # 77.8
cat(win_rate(7, 9, digits = 0), "\n")   # 78
cat(win_rate(games = 4, wins = 1), "\n") # 25

shout <- function(...) toupper(paste(...))
cat(shout("check", "mate"), "\n")       # CHECK MATE
~~~

### Returning several things
A function returns one object. To return several values, return a **list** (next lessons): «list(mean = m, sd = s)».

### Short anonymous functions
Since R 4.1 you can write «\(x) x + 1» as a short form of «function(x) x + 1». You will use these a lot with the apply family and purrr later.`,
        m: ['Forgetting the brackets when calling: «square» shows the function\'s code; «square(4)» runs it.', 'Putting «cat()» or «print()» as the last line and expecting it to be the return value. «cat()» returns NULL, so the caller gets nothing useful.', 'Relying on partial argument names such as «dig = 2». It works by accident and breaks when a new argument is added; spell names out in full.'],
        s: 'Create functions with «name <- function(args) { ... }». The last expression is returned, or use «return()» to leave early. Arguments can have defaults, be passed by name in any order, and «...» passes extras along. Return several values in a list. «\\(x)» is the short lambda form.',
        p: {
          task: 'Write «performance(wins, draws, losses)» that returns the score (win = 1, draw = 0.5) as a percentage, rounded to one decimal place. Give «draws» and «losses» defaults of 0, and test it with named and unnamed arguments.',
          code: R`performance <- function(wins, draws = 0, losses = 0) {
  games <- wins + draws + losses
  round((wins + 0.5 * draws) / games * 100, 1)
}
cat(performance(5, 2, 2), "\n")
cat(performance(wins = 3, losses = 1), "\n")`
        },
        q: [
          { k: 'out', code: R`f <- function(a, b = 2) a * b
cat(f(3), f(3, 4), f(b = 5, a = 2), "\n")`, o: ['6 12 10', '6 12 6', '3 12 10', '6 7 10'], a: 0, e: '«f(3)» uses the default b = 2 (6); «f(3, 4)» is 12; named arguments can come in any order: 2 × 5 = 10.' },
          { k: 'out', code: R`g <- function(x) {
  if (x < 0) return("negative")
  "non-negative"
}
cat(g(-1), g(0), "\n")`, o: ['negative non-negative', 'negative negative', 'non-negative non-negative', 'negative'], a: 0, e: '«return()» leaves early for -1. For 0 the last expression, "non-negative", is returned.' },
          { k: 'mc', q: 'What does an R function return if it has no «return()» call?', o: ['The value of its last expression', 'Always NULL', 'Always TRUE', 'Nothing; it is an error'], a: 0, e: 'R returns the last value computed in the body.' },
          { k: 'mc', q: 'What is «\\(x) x * 2»?', o: ['A short way to write «function(x) x * 2» (R 4.1+)', 'A regular expression', 'A comment', 'A matrix'], a: 0, e: 'The backslash form is shorthand for an anonymous function.' },
          { k: 'fill', q: 'Complete the function definition.', code: 'double_it <- ___(x) x * 2', a: ['function', '\\'], e: '«function(x)» creates a function; «\\(x)» is the short form.' },
          { k: 'bug', code: R`area <- function(width, height) {
  cat("Area:", width * height, "\n")
}
total <- area(8, 8) + area(2, 3)
cat(total, "\n")`, a: 2, e: '«cat()» returns NULL, so «area()» gives back NULL and the sum is empty. Return the number and print it outside.', fix: '  width * height' }
        ]
      },
      {
        t: 'Scope: where variables live',
        b: R`
**Scope** means where a variable can be seen. Variables created inside a function are **local**: they exist only while the function runs and do not touch variables outside.

~~~r
x <- 10
f <- function() {
  x <- 1      # a new, local x
  x + 1
}
cat(f(), x, "\n")   # 2 10   the outer x is unchanged
~~~

### Lexical scoping
If a function uses a name it did not create, R looks in the place where the function was **defined**, then further out, all the way to the global workspace and loaded packages. This is called **lexical scoping**.

~~~r
bonus <- 5
add_bonus <- function(score) score + bonus   # finds bonus outside
cat(add_bonus(10), "\n")   # 15
bonus <- 100
cat(add_bonus(10), "\n")   # 110  it reads the current value when called
~~~

Relying on outside variables like this makes functions hard to test. It is better to pass everything in as arguments.

### Arguments are copies
Changing an argument inside a function changes only the function's own copy:

~~~r
reset_first <- function(v) {
  v[1] <- 0
  v
}
scores <- c(5, 6, 7)
new_scores <- reset_first(scores)
cat(scores, "|", new_scores, "\n")   # 5 6 7 | 0 6 7
~~~

### The super-assignment arrow
«<<-» assigns to a variable in an *enclosing* scope instead of making a local one. It has real uses (you will meet closures at Queen rank), but changing global variables from inside functions makes code hard to follow. Prefer returning a value.

~~~r
count <- 0
add_one <- function() count <<- count + 1
add_one()
add_one()
cat(count, "\n")   # 2
~~~`,
        m: ['Expecting a function to change a variable you passed in. It works on a copy; assign the returned value instead: «x <- f(x)».', 'Using «<<-» to pass results around. Return values instead; hidden global changes make bugs hard to find.', 'Writing a function that quietly depends on a global variable, so it gives different answers depending on what is in your workspace.'],
        s: 'Variables made inside a function are local. When a name is not found locally, R looks where the function was defined (lexical scoping). Arguments behave like copies, so functions should return results. «<<-» changes an outer variable but should be used sparingly.',
        p: {
          task: 'Write a function «apply_result(rating, result)» that returns the new rating (+10 for "win", -10 for "loss", unchanged otherwise) without using any global variables. Call it three times in a row, storing the result each time.',
          code: R`apply_result <- function(rating, result) {
  if (result == "win") rating + 10
  else if (result == "loss") rating - 10
  else rating
}
r <- 1500
r <- apply_result(r, "win")
r <- apply_result(r, "win")
r <- apply_result(r, "loss")
cat(r, "\n")`
        },
        q: [
          { k: 'out', code: R`x <- 10
f <- function() {
  x <- 1
  x + 1
}
cat(f(), x, "\n")`, o: ['2 10', '2 1', '11 10', '2 2'], a: 0, e: 'The «x» inside the function is local. The outer «x» stays 10.' },
          { k: 'out', code: R`bonus <- 5
add <- function(s) s + bonus
bonus <- 50
cat(add(1), "\n")`, o: ['51', '6', 'An error: bonus not found', '1'], a: 0, e: 'The function looks up «bonus» when it is called, and by then it is 50.' },
          { k: 'out', code: R`count <- 0
bump <- function() count <<- count + 1
bump()
bump()
bump()
cat(count, "\n")`, o: ['3', '0', '1', 'An error'], a: 0, e: '«<<-» updates the outer «count» each time, so it reaches 3.' },
          { k: 'mc', q: 'What is lexical scoping?', o: ['Looking up free variables where the function was defined', 'Looking up variables where the function is called from', 'Giving every variable a type', 'Sorting variables alphabetically'], a: 0, e: 'R looks in the defining environment, then its parents.' },
          { k: 'mc', q: 'A function changes «v[1]» on its argument. What happens to the vector you passed in?', o: ['Nothing; the function changed its own copy', 'It changes too', 'R raises an error', 'It becomes NULL'], a: 0, e: 'R functions work on copies of their arguments (copy-on-modify).' },
          { k: 'fill', q: 'Assign to the outer variable «total» from inside a function.', code: 'total ___ total + 1', a: ['<<-'], e: '«<<-» assigns in the enclosing scope.' },
          { k: 'bug', code: R`promote <- function(piece) {
  piece <- "queen"
}
p <- "pawn"
promote(p)
cat(p, "\n")`, a: 5, e: 'The function only changes its own copy. Store the returned value back into «p».', fix: 'p <- promote(p)' }
        ]
      },
      {
        t: 'Lists: boxes of anything',
        b: R`
A vector holds values of **one** type. A **list** can hold anything: numbers, strings, vectors, even other lists. Lists are how R represents records and nested data.

~~~r
player <- list(
  name = "Hikaru",
  rating = 2800,
  openings = c("Ruy Lopez", "London")
)
cat(player$name, "\n")              # Hikaru
cat(player[["rating"]], "\n")       # 2800
cat(length(player$openings), "\n")  # 2
cat(names(player), "\n")            # name rating openings
~~~

### [ ] versus [[ ]]
This is one of the most important ideas in R:

- «player[["rating"]]» (or «player$rating») takes the **thing inside** the box: the number 2800.
- «player["rating"]» takes a **smaller list** that still contains the box.

Think of a train: «[ ]» gives you a shorter train; «[[ ]]» gives you what is inside one carriage.

~~~r
cat(class(player["rating"]), "\n")     # list
cat(class(player[["rating"]]), "\n")   # numeric
~~~

### Changing a list
~~~r
player$country <- "USA"     # add an element
player$rating <- 2805       # change one
player$openings <- NULL     # remove one
cat(length(player), "\n")   # 3
~~~

### Lists of lists
~~~r
games <- list(
  list(white = "Ada", result = "1-0"),
  list(white = "Boris", result = "0-1")
)
cat(games[[2]]$white, "\n")   # Boris
cat(length(games), "\n")      # 2
~~~

«str(x)» shows the structure of any list compactly, and «unlist()» flattens a list into a vector where possible. Data frames, which you meet next rank, are really lists of equal-length columns.`,
        m: ['Using «[ ]» when you want the value. «lst["x"]» is still a list, so «lst["x"] + 1» fails; use «lst[["x"]]» or «lst$x».', 'Expecting «lst$x <- NULL» to store NULL. It removes the element; use «lst["x"] <- list(NULL)» if you really need to keep a NULL inside.', 'Building a list inside a loop with «c()» and getting a flattened mess. Assign with «result[[i]] <- value».'],
        s: 'Lists hold values of any type, including other lists. Use «$» or «[[ ]]» to get an element\'s contents and «[ ]» to get a sub-list. Add or change elements by assignment and remove them with «<- NULL». «str()» shows the structure; «unlist()» flattens.',
        p: {
          task: 'Build a list describing a chess piece with its name, value and a vector of squares it attacks. Print the name with «$», the number of attacked squares, then add a «colour» element and remove the squares.',
          code: R`piece <- list(name = "knight", value = 3, attacks = c("f3", "h3", "e2"))
cat(piece$name, "\n")
cat(length(piece[["attacks"]]), "\n")
piece$colour <- "white"
piece$attacks <- NULL
str(piece)`
        },
        q: [
          { k: 'out', code: R`p <- list(name = "rook", value = 5)
cat(p$name, p[["value"]], "\n")`, o: ['rook 5', 'name value', '"rook" 5', 'rook'], a: 0, e: '«$» and «[[ ]]» both take the contents of an element.' },
          { k: 'out', code: R`l <- list(1, "a", TRUE, c(1, 2))
cat(length(l), "\n")`, o: ['4', '5', '1', '3'], a: 0, e: 'The list has four elements; the last one happens to be a vector of length 2.' },
          { k: 'out', code: R`p <- list(name = "bishop", value = 3)
cat(class(p["value"]), class(p[["value"]]), "\n")`, o: ['list numeric', 'numeric numeric', 'list list', 'numeric list'], a: 0, e: 'Single brackets give a sub-list; double brackets give the element itself.' },
          { k: 'mc', q: 'How do you remove the element «moves» from the list «g»?', o: ['«g$moves <- NULL»', '«g$moves <- NA»', '«remove(g$moves)»', '«g[-moves]»'], a: 0, e: 'Assigning NULL to a list element deletes it.' },
          { k: 'mc', q: 'What is the main difference between a vector and a list?', o: ['A list can hold values of different types, a vector cannot', 'A list starts counting at 0', 'A vector can be named and a list cannot', 'Lists cannot be nested'], a: 0, e: 'Atomic vectors hold one type; lists can mix anything.' },
          { k: 'fill', q: 'Take the contents of the «rating» element (not a sub-list).', code: 'r <- player___"rating"]]', a: ['[['], e: 'Double square brackets extract the element itself.' },
          { k: 'bug', code: R`player <- list(name = "Ada", rating = 1500)
new_rating <- player["rating"] + 20
cat(new_rating, "\n")`, a: 2, e: '«player["rating"]» is a list, and you cannot add a number to a list. Use «[[ ]]» or «$».', fix: 'new_rating <- player[["rating"]] + 20' }
        ]
      },
      {
        t: 'Factors: categorical data',
        b: R`
Statistics often deals with **categories**: result (win, draw, loss), colour (white, black), opening family. R stores these as **factors**: a vector of integer codes plus a set of allowed values called **levels**.

~~~r
results <- factor(c("win", "loss", "win", "draw"))
cat(levels(results), "\n")      # draw loss win   (sorted alphabetically)
cat(nlevels(results), "\n")     # 3
cat(as.integer(results), "\n")  # 3 2 3 1   the codes behind the scenes
cat(table(results), "\n")       # 1 1 2   counts in level order
~~~

### Choosing the level order
Alphabetical order is rarely what you want for charts and tables. Set the levels yourself:

~~~r
results <- factor(c("win", "loss", "win", "draw"),
                  levels = c("win", "draw", "loss"))
cat(levels(results), "\n")   # win draw loss
cat(table(results), "\n")    # 2 1 1
~~~

### Ordered factors
When categories have a natural order, make an **ordered** factor so comparisons work:

~~~r
level <- factor(c("club", "master", "beginner"),
                levels = c("beginner", "club", "master"), ordered = TRUE)
cat(level > "beginner", "\n")   # TRUE TRUE FALSE
~~~

### The classic trap
Factors made from numbers-as-text keep their *codes*, not their values:

~~~r
f <- factor(c("10", "20", "10"))
cat(as.numeric(f), "\n")                 # 1 2 1   the codes!
cat(as.numeric(as.character(f)), "\n")   # 10 20 10  the real numbers
~~~

Also, a value that is not one of the levels becomes NA with the warning *invalid factor level, NA generated*. Since R 4.0, «read.csv()» and «data.frame()» keep text as character by default («stringsAsFactors = FALSE»), so you create factors on purpose when you need them, for example for model fitting or ordering bars in a chart.`,
        m: ['Converting a numeric-looking factor with «as.numeric(f)». You get the internal codes; use «as.numeric(as.character(f))».', 'Assigning a value that is not a level, which silently becomes NA with a warning. Add the level first.', 'Leaving levels in alphabetical order, so tables and charts show «draw, loss, win» instead of a meaningful order.'],
        s: 'Factors store categorical data as integer codes plus levels. Set the level order with «levels =», use «ordered = TRUE» for ordered categories, and count with «table()». Beware: «as.numeric()» on a factor returns codes, and values outside the levels become NA.',
        p: {
          task: 'Make a factor of ten game results using the levels "win", "draw", "loss" in that order. Print the counts with «table()», the share of wins, and convert the factor back to plain text with «as.character()».',
          code: R`res <- factor(c("win", "loss", "draw", "win", "win", "loss", "win", "draw", "win", "loss"),
              levels = c("win", "draw", "loss"))
print(table(res))
cat("Win share:", mean(res == "win"), "\n")
cat(as.character(res)[1:3], "\n")`
        },
        q: [
          { k: 'out', code: R`f <- factor(c("b", "a", "c", "a"))
cat(levels(f), "\n")`, o: ['a b c', 'b a c', 'b a c a', 'c b a'], a: 0, e: 'By default levels are the unique values sorted alphabetically.' },
          { k: 'out', code: R`f <- factor(c("10", "20", "10"))
cat(as.numeric(f), "\n")`, o: ['1 2 1', '10 20 10', '2 1 2', 'NA NA NA'], a: 0, e: '«as.numeric()» returns the integer codes. Use «as.numeric(as.character(f))» for the numbers.' },
          { k: 'out', code: R`f <- factor(c("win", "loss", "win"), levels = c("win", "draw", "loss"))
cat(nlevels(f), table(f), "\n")`, o: ['3 2 0 1', '2 2 1', '3 2 1', '3 1 0 2'], a: 0, e: 'There are 3 levels. «table()» counts in level order: win 2, draw 0, loss 1.' },
          { k: 'mc', q: 'When should you use an ordered factor?', o: ['When the categories have a natural order, like beginner < club < master', 'Whenever the values are numbers', 'To sort a data frame', 'To make a factor use less memory'], a: 0, e: 'Ordered factors allow comparisons like «<» between categories.' },
          { k: 'mc', q: 'Since R 4.0, what does «read.csv()» do with text columns by default?', o: ['Keeps them as character', 'Turns them into factors', 'Drops them', 'Turns them into numbers'], a: 0, e: 'The default changed to «stringsAsFactors = FALSE» in R 4.0.' },
          { k: 'fill', q: 'Make the categories ordered.', code: 'size <- factor(x, levels = c("S", "M", "L"), ordered = ___)', a: ['TRUE', 'T'], e: '«ordered = TRUE» creates an ordered factor.' },
          { k: 'bug', code: R`years <- factor(c("2023", "2024", "2023"))
first_year <- min(as.numeric(years))
cat("First season:", first_year, "\n")`, a: 2, e: '«as.numeric(years)» gives the codes 1 2 1, so the answer is 1, not 2023. Convert through character first.', fix: 'first_year <- min(as.numeric(as.character(years)))' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`x <- c(2, 7, 4, 9)
cat(sum(x > 3), which(x == 9), "\n")`, o: ['3 4', '20 4', '3 9', '2 4'], a: 0, e: 'Three values are above 3, and 9 is in position 4.' },
      { k: 'out', code: R`x <- c(5, 12, 8)
label <- if (max(x) > 10) "high" else "low"
cat(label, "\n")`, o: ['high', 'low', 'high low', 'An error'], a: 0, e: '«max(x)» is 12, so «if» returns "high".' },
      { k: 'out', code: R`n <- 0
for (i in seq_len(3)) {
  for (j in seq_len(2)) n <- n + 1
}
cat(n, "\n")`, o: ['6', '5', '3', '2'], a: 0, e: 'The inner loop runs 2 times for each of the 3 outer turns.' },
      { k: 'out', code: R`sq <- function(x) x^2
cat(sq(1:3) + 1, "\n")`, o: ['2 5 10', '1 4 9', '4 9 16', '2 3 4'], a: 0, e: 'The function is vectorised: 1, 4, 9, then 1 is added to each.' },
      { k: 'out', code: R`l <- list(a = 1, b = "x")
l$c <- TRUE
l$a <- NULL
cat(names(l), "\n")`, o: ['b c', 'a b c', 'a b', 'c'], a: 0, e: '«c» is added, then «a» is removed.' },
      { k: 'mc', q: 'Which keeps only the even numbers of «x» without a loop?', o: ['«x[x %% 2 == 0]»', '«x[x %/% 2]»', '«which(x) %% 2»', '«if (x %% 2 == 0) x»'], a: 0, e: 'Logical indexing keeps the values where the condition is TRUE.' },
      { k: 'mc', q: 'What does «factor(c("lo", "hi"))» use as its levels?', o: ['"hi" "lo" (alphabetical)', '"lo" "hi" (order of appearance)', '1 2', 'No levels until you set them'], a: 0, e: 'Levels default to the sorted unique values.' },
      { k: 'mc', q: 'What does «switch("z", a = 1, b = 2, 99)» return?', o: ['99', 'NULL', 'An error', '1'], a: 0, e: 'The last unnamed argument is the default for unmatched names.' },
      { k: 'mc', q: 'A function sets «v[1] <- 0» on its argument «v». What happens to the caller\'s vector?', o: ['It stays the same', 'Its first value becomes 0', 'It is deleted', 'R refuses to run the function'], a: 0, e: 'The function modifies its own copy.' },
      { k: 'fill', q: 'Loop over every position of «x», safely even when «x» is empty.', code: 'for (i in ___(x)) cat(x[i], "\\n")', a: ['seq_along'], e: '«seq_along(x)» gives 1, 2, … length(x), or nothing for an empty vector.' },
      { k: 'fill', q: 'Label every score of 1 as "W" and anything else as "-".', code: 'labels <- ___(scores == 1, "W", "-")', a: ['ifelse'], e: '«ifelse()» is the vectorised if.' },
      { k: 'bug', code: R`squares <- c()
for (i in 1:5) {
  squares[i] <- i ^ 2
}
cat(sum(squares) / length(square), "\n")`, a: 5, e: '«square» is a typo for «squares», so R reports «object \'square\' not found».', fix: 'cat(sum(squares) / length(squares), "\\n")' },
      { k: 'bug', code: R`ratings <- c(1500, 1720, 1610)
if (ratings > 1600) {
  cat("Strong field\n")
}`, a: 2, e: 'The condition has length 3, which is an error in R 4.2+. Reduce it to one value, for example with «any()».', fix: 'if (any(ratings > 1600)) {' }
    ]
  });
})();
