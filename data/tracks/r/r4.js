/* R — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Measuring speed: system.time, bench and profvis',
        b: R`
The first rule of performance: **measure, don't guess**. Programmers are famously bad at guessing which part of their code is slow. A strong player calculates before moving; a strong programmer profiles before optimising.

### Timing one thing
«system.time()» runs an expression once and reports how long it took:

~~~r
system.time({
  x <- 0
  for (i in 1:1e6) x <- x + i
})
#>    user  system elapsed
#>   0.031   0.000   0.031     (your numbers will differ)
~~~

- **user** — CPU time spent running R
- **system** — CPU time spent by the operating system for R
- **elapsed** — wall-clock time, what you actually waited

### Comparing alternatives: bench
One run is noisy. «bench::mark()» runs each version many times, checks they give the **same result**, and reports the median time and memory allocated:

~~~r
x <- runif(1e5)
bench::mark(
  loop = { s <- 0; for (v in x) s <- s + v; s },
  vectorised = sum(x),
  check = FALSE          # floating-point sums may differ in the last digit
)
# vectorised is typically tens of times faster and allocates nothing extra
~~~

(The older **microbenchmark** package does a similar job.)

### Finding the slow part: profvis
A **profiler** samples what R is doing many times a second, so you can see where the time goes. **profvis** shows the result as an interactive flame graph and highlights slow lines of your code:

~~~r
library(profvis)
profvis({
  data <- data.frame(x = runif(1e5), g = sample(letters, 1e5, TRUE))
  res <- aggregate(x ~ g, data = data, FUN = mean)
  model <- lm(x ~ g, data = data)
})
~~~

Base R has the same engine underneath: «Rprof("prof.out")», run your code, «Rprof(NULL)», then «summaryRprof("prof.out")».

### A sensible workflow
1. Make it work and write tests.
2. Profile on realistic data.
3. Fix the single biggest bottleneck.
4. Re-run tests and measure again. Stop when it is fast enough.`,
        m: ['Optimising code that is not the bottleneck. Profile first; often 90% of the time is spent in a few lines.', 'Trusting a single «system.time()» run of a fast expression. Use «bench::mark()» for repeated, comparable measurements.', 'Comparing two versions without checking they give the same answer. «bench::mark()» checks this by default.'],
        s: 'Measure before optimising. «system.time()» times one run (user, system, elapsed); «bench::mark()» compares versions over many runs and checks their results match; profvis (built on «Rprof()») shows where time is spent. Fix the biggest bottleneck, re-test and re-measure.',
        p: {
          task: 'Write two functions that count how many numbers in a vector are greater than 0.5: one with a «for» loop and one vectorised with «sum()». Compare them with «bench::mark()» on «runif(1e6)», then profile the loop version with profvis.',
          code: R`count_loop <- function(x) {
  n <- 0
  for (v in x) if (v > 0.5) n <- n + 1
  n
}
count_vec <- function(x) sum(x > 0.5)
x <- runif(1e6)
bench::mark(count_loop(x), count_vec(x))
profvis::profvis(count_loop(x))`
        },
        q: [
          { k: 'out', code: R`t <- system.time(Sys.sleep(0))
cat(names(t)[1:3], "\n")`, o: ['user.self sys.self elapsed', 'user system elapsed', 'start end total', 'cpu wall total'], a: 0, e: 'The underlying names are «user.self», «sys.self» and «elapsed»; printing the object shows the shorter labels «user system elapsed».' },
          { k: 'mc', q: 'In «system.time()» output, what does «elapsed» measure?', o: ['Wall-clock time you actually waited', 'CPU time used by R only', 'Memory used', 'Time spent by the garbage collector'], a: 0, e: 'Elapsed is real time; user and system are CPU time.' },
          { k: 'mc', q: 'What does «bench::mark()» do that a single «system.time()» does not?', o: ['Runs each expression many times, checks results match and reports memory', 'Makes the code faster automatically', 'Draws a flame graph', 'Runs the code in parallel'], a: 0, e: 'Repeated runs give reliable medians, and the result check catches unequal alternatives.' },
          { k: 'mc', q: 'Which tool shows an interactive flame graph of where time is spent?', o: ['profvis', 'testthat', 'renv', 'roxygen2'], a: 0, e: 'profvis visualises the output of R\'s sampling profiler.' },
          { k: 'fill', q: 'Stop the base R profiler.', code: 'Rprof(___)', a: ['NULL'], e: '«Rprof(NULL)» stops profiling; then use «summaryRprof()».' },
          { k: 'bug', code: R`slow <- function(n) { x <- c(); for (i in 1:n) x <- c(x, i); x }
fast <- function(n) seq_len(n)
bench::mark(slow(1000), fast(1001))`, a: 3, e: 'The two calls produce different results (1000 vs 1001 numbers), so «bench::mark()» stops because the results do not match. Compare like with like.', fix: 'bench::mark(slow(1000), fast(1000))' }
        ]
      },
      {
        t: 'Writing fast R: vectorisation, preallocation and Rcpp',
        b: R`
Once profiling has found the slow part, these techniques fix most problems, roughly in order of effort.

### 1. Use a vectorised or built-in function
Functions written in C are fastest. Look for one before writing a loop:

- «rowSums()», «colMeans()», «cumsum()», «pmin()», «tabulate()»
- «match()» and «%in%» use hashing, so looking up many values is quick
- «which.max()», «rev()», «order()», «findInterval()»

~~~r
x <- 1:10
# loop: add the squares of the even numbers
total <- 0
for (v in x) if (v %% 2 == 0) total <- total + v^2
# vectorised
cat(total, sum(x[x %% 2 == 0]^2), "\n")   # 220 220
~~~

### 2. Do less work
- Move calculations that do not change out of loops.
- Work on a matrix instead of a data frame when all columns are numbers.
- Use the most specific function: «vapply()» over «sapply()», «anyNA(x)» over «any(is.na(x))», «nrow(df)» over «length(df[[1]])».

### 3. Preallocate instead of growing
~~~r
n <- 1e5
grow <- c()
for (i in seq_len(n)) grow <- c(grow, i^2)       # copies every time: slow

pre <- numeric(n)
for (i in seq_len(n)) pre[i] <- i^2              # fills in place: fast

best <- (seq_len(n))^2                           # vectorised: fastest
cat(identical(grow, pre), identical(pre, best), "\n")   # TRUE TRUE
~~~

Similarly, collect pieces in a list and combine once with «do.call(rbind, pieces)», rather than calling «rbind()» on every turn.

### 4. Rewrite the hot spot in C++ with Rcpp
When a loop truly cannot be vectorised, because each step depends on the last, **Rcpp** lets you write that piece in C++ and call it like an R function:

~~~r
library(Rcpp)
cppFunction('
  int longest_streak(IntegerVector wins) {
    int best = 0, cur = 0;
    for (int i = 0; i < wins.size(); i++) {
      cur = wins[i] == 1 ? cur + 1 : 0;
      if (cur > best) best = cur;
    }
    return best;
  }')
longest_streak(c(1L, 1L, 0L, 1L, 1L, 1L, 0L))   # 3
~~~

Note that C++ counts from 0. Many top CRAN packages (dplyr, data.table internals, readr…) use C or C++ for their speed. R also compiles your functions to **byte code** automatically, which helps loops a little but does not replace these techniques.`,
        m: ['Growing a vector or data frame with «c()» or «rbind()» inside a loop. Preallocate, or collect into a list and combine once.', 'Reaching for Rcpp before trying vectorised functions. Often a built-in like «cumsum()» or «match()» is enough.', 'Forgetting that Rcpp code counts from 0 while R counts from 1.'],
        s: 'Speed up R by using vectorised built-ins, doing less work in loops, preallocating results (or collecting in a list and combining once), and, for truly sequential hot spots, rewriting them in C++ with Rcpp. Always re-measure after each change.',
        p: {
          task: 'Write three versions of a function that returns the first n square numbers: one that grows a vector with «c()», one that preallocates, and one vectorised. Check they give identical results, then compare them with «bench::mark()» for n = 10000.',
          code: R`grow <- function(n) { x <- c(); for (i in seq_len(n)) x <- c(x, i^2); x }
pre  <- function(n) { x <- numeric(n); for (i in seq_len(n)) x[i] <- i^2; x }
vec  <- function(n) seq_len(n)^2
cat(identical(grow(10), pre(10)), identical(pre(10), vec(10)), "\n")
bench::mark(grow(1e4), pre(1e4), vec(1e4))`
        },
        q: [
          { k: 'out', code: R`x <- 1:10
cat(sum(x[x %% 2 == 0]^2), "\n")`, o: ['220', '385', '30', '100'], a: 0, e: 'The even numbers are 2, 4, 6, 8, 10; their squares 4, 16, 36, 64, 100 sum to 220.' },
          { k: 'out', code: R`x <- numeric(3)
for (i in 1:3) x[i] <- i * 10
cat(x, "\n")`, o: ['10 20 30', '0 0 0', '10 20 30 0 0 0', '30'], a: 0, e: 'The preallocated zeros are replaced one by one.' },
          { k: 'out', code: R`cat(match(c("b", "z", "a"), c("a", "b", "c")), "\n")`, o: ['2 NA 1', '1 NA 2', '2 0 1', 'TRUE FALSE TRUE'], a: 0, e: '«match()» returns the position of each value in the table, or NA when it is missing.' },
          { k: 'mc', q: 'When is Rcpp the right tool?', o: ['When a hot loop cannot be vectorised because each step depends on the previous one', 'Whenever any loop appears', 'To read CSV files', 'To make plots faster'], a: 0, e: 'Try vectorised and built-in functions first; Rcpp is for truly sequential hot spots.' },
          { k: 'mc', q: 'What is the efficient way to build a data frame from 10,000 pieces made in a loop?', o: ['Store pieces in a list and call «do.call(rbind, pieces)» once', 'Call «rbind()» on every iteration', 'Write each piece to a CSV and read them back', 'Use «c()» on data frames'], a: 0, e: 'Combining once avoids copying a growing table every turn.' },
          { k: 'fill', q: 'Make 1000 zeros to fill in a loop.', code: 'out <- ___(1000)', a: ['numeric', 'double'], e: '«numeric(1000)» preallocates a double vector.' },
          { k: 'bug', code: R`n <- 5
squares <- numeric(n)
for (i in seq_len(n)) squares <- i^2
cat(squares, "\n")`, a: 3, e: 'The loop replaces the whole vector each time instead of filling slot i, so only 25 remains.', fix: 'for (i in seq_len(n)) squares[i] <- i^2' }
        ]
      },
      {
        t: 'data.table for big data',
        b: R`
**data.table** is a package for fast work on large tables: many millions of rows, grouped in seconds, with low memory use. It is popular in finance, genomics and anywhere data is big.

### Reading and writing fast
~~~r
library(data.table)
games <- fread("games.csv")       # very fast, guesses types and separators
fwrite(games, "games_copy.csv")   # very fast writing
~~~

### The general form: DT[i, j, by]
Read it as: **take DT, choose rows with i, compute j, grouped by by**.

~~~r
dt <- data.table(
  player = c("Ada", "Boris", "Ada", "Cleo", "Boris"),
  colour = c("white", "white", "black", "black", "black"),
  points = c(1, 0.5, 0, 1, 1)
)
dt[points == 1]                               # rows (i)
dt[, sum(points)]                             # compute (j): 3.5
dt[, .(total = sum(points), games = .N), by = player]   # grouped summary
dt[order(-points)]                            # sort
~~~

- «.()» is short for «list()» and returns a data.table.
- «.N» is the number of rows (in each group).
- Inside «[ ]» you use column names directly, as in dplyr.

### Changing in place with :=
«:=» adds or changes columns **by reference**: no copy of the table is made. That is a big reason data.table is fast and light on memory.

~~~r
dt[, pct := points * 100]           # add a column in place
dt[player == "Ada", points := 0.5]  # update only some rows
dt[, pct := NULL]                   # remove a column
~~~

Because of this, «dt2 <- dt» does **not** copy: changing «dt2» with «:=» also changes «dt». Use «dt2 <- copy(dt)» when you need an independent copy.

### Keys and joins
«setkey(dt, player)» sorts the table and marks «player» as a key, which makes lookups and joins fast. Joins are written «X[Y, on = "player"]».

### Choosing a tool
- **dplyr** — readable, friendly; the **dtplyr** package translates dplyr code to data.table for speed.
- **data.table** — fastest in-memory option, terse syntax.
- **arrow** and **duckdb** — when data is larger than memory or lives in Parquet files; both work with dplyr verbs.`,
        m: ['Assuming «dt2 <- dt» makes a copy. With «:=» both names change; use «copy(dt)».', 'Forgetting the comma: «dt[sum(points)]» treats the expression as row selection. Computations go in the j position: «dt[, sum(points)]».', 'Expecting «:=» on a subset like «dt[points > 0][, x := 1]» to change «dt». The first «[ ]» made a new table; use «dt[points > 0, x := 1]».'],
        s: 'data.table offers fast «fread()»/«fwrite()» and the compact «DT[i, j, by]» form: filter rows, compute, group. «.()» builds results, «.N» counts rows and «:=» changes columns by reference, so use «copy()» when you need a separate table. Keys speed up joins. dtplyr, arrow and duckdb are alternatives for different scales.',
        p: {
          task: 'Create a data.table of ten games with player, colour and points. Compute each player\'s total and number of games, the average points by colour, and add a column «win» (TRUE when points == 1) by reference.',
          code: R`library(data.table)
dt <- data.table(
  player = rep(c("Ada", "Boris"), 5),
  colour = rep(c("white", "black"), each = 5),
  points = c(1, 0, 0.5, 1, 1, 0, 1, 0.5, 0, 1)
)
dt[, .(total = sum(points), games = .N), by = player]
dt[, .(avg = mean(points)), by = colour]
dt[, win := points == 1]
print(dt)`
        },
        q: [
          { k: 'out', code: R`library(data.table)
dt <- data.table(p = c("A", "B", "A"), pts = c(1, 0, 0.5))
res <- dt[, .(total = sum(pts)), by = p]
cat(res$p, res$total, "\n")`, o: ['A B 1.5 0', 'A B 1 0', 'B A 0 1.5', 'A A B 1 0.5 0'], a: 0, e: 'Groups appear in order of first appearance: A (1 + 0.5) and B (0).' },
          { k: 'out', code: R`library(data.table)
dt <- data.table(x = c(5, 1, 7, 3))
cat(dt[, .N], dt[x > 2, .N], "\n")`, o: ['4 3', '4 2', '3 4', '16 15'], a: 0, e: '«.N» counts rows: 4 in total, and 3 of them have x above 2.' },
          { k: 'mc', q: 'What does «:=» do in data.table?', o: ['Adds or changes a column in place, without copying the table', 'Compares two columns', 'Creates a copy of the table', 'Defines a key'], a: 0, e: 'Assignment by reference is data.table\'s speed and memory trick.' },
          { k: 'mc', q: 'After «dt2 <- dt; dt2[, y := 1]», what happens to «dt»?', o: ['It also gains column y, because both names point to the same table', 'Nothing; dt2 is a copy', 'dt is deleted', 'R raises an error'], a: 0, e: '«:=» modifies by reference; use «copy()» for independence.' },
          { k: 'fill', q: 'Read a large CSV quickly with data.table.', code: 'games <- ___("games.csv")', a: ['fread', 'data.table::fread'], e: '«fread()» is data.table\'s fast reader.' },
          { k: 'bug', code: R`library(data.table)
dt <- data.table(player = c("Ada", "Boris"), points = c(3, 2))
total <- dt[sum(points)]
cat(total, "\n")`, a: 3, e: 'An expression in the first position selects rows (row 5 here, which does not exist). Calculations go after the comma.', fix: 'total <- dt[, sum(points)]' }
        ]
      },
      {
        t: 'Memory and copy-on-modify',
        b: R`
### Names point to values
In R, «x <- c(1, 2, 3)» creates a vector in memory and binds the name «x» to it. «y <- x» does **not** copy the data; both names point to the same vector. The copy happens only when one of them is **modified**. This is called **copy-on-modify**.

~~~r
x <- c(1, 2, 3)
y <- x            # no copy yet: same object
y[1] <- 100       # now R copies, then changes the copy
cat(x[1], y[1], "\n")   # 1 100
~~~

You can watch it happen with «tracemem()», which prints a message whenever an object is copied:

~~~r
x <- c(1, 2, 3)
tracemem(x)        # e.g. "<0x55d5c8a3b9e8>"
y <- x
y[1] <- 100        # tracemem[0x55d5... -> 0x55d6...]: a copy was made
untracemem(x)
~~~

### Modify in place
If only **one** name points to an object, R can often change it in place without copying. That is why filling a preallocated vector in a loop is fast. Function arguments are copied only if the function modifies them.

### Lists and data frames copy shallowly
A list stores *references* to its elements. Changing one element of a list, or one column of a data frame, copies the list of references and the changed element, but shares all the other elements. Data frames with many columns are therefore cheaper to modify than you might fear.

### Environments are never copied
Environments (and R6 objects and data.tables built on similar ideas) are **reference** objects: changing one through any name changes it for everyone.

~~~r
e1 <- new.env()
e1$score <- 1
e2 <- e1          # same environment
e2$score <- 2
cat(e1$score, "\n")   # 2
~~~

### Measuring size
- «object.size(x)» in base R gives an estimate; «format(object.size(x), units = "MB")» makes it readable.
- «lobstr::obj_size(x)» is more accurate: it counts shared parts only once.
- «lobstr::obj_addr(x)» shows the memory address a name points to.
- A double takes 8 bytes, so a million of them is about 8 MB; an integer takes 4 bytes.

R frees unused memory automatically with its **garbage collector**. «rm(big_object)» removes a name; you rarely need to call «gc()» yourself, but it reports memory use.`,
        m: ['Thinking «y <- x» copies a large object immediately. It is free until you modify one of them.', 'Assuming environments, R6 objects or data.tables behave like vectors. They are references and change for everyone.', 'Calling «gc()» repeatedly to "speed things up". R collects garbage automatically; fix the code that allocates too much instead.'],
        s: 'Names point to values; R copies an object only when you modify it and another name still uses it (copy-on-modify). «tracemem()» shows copies. Objects with a single reference can be modified in place. Lists and data frames copy shallowly. Environments are references. Measure size with «object.size()» or «lobstr::obj_size()».',
        p: {
          task: 'Create a numeric vector of one million values and print its size with «format(object.size(x), units = "MB")». Use «tracemem()» to see when assigning it to «y» copies (it does not) and when changing «y[1]» does (it does).',
          code: R`x <- runif(1e6)
cat(format(object.size(x), units = "MB"), "\n")
tracemem(x)
y <- x
y[1] <- 0
untracemem(x)`
        },
        q: [
          { k: 'out', code: R`x <- c(1, 2, 3)
y <- x
y[1] <- 100
cat(x[1], y[1], "\n")`, o: ['1 100', '100 100', '1 1', '100 1'], a: 0, e: 'Modifying «y» triggers a copy, so «x» keeps its original value.' },
          { k: 'out', code: R`e1 <- new.env()
e1$v <- 1
e2 <- e1
e2$v <- 2
cat(e1$v, "\n")`, o: ['2', '1', 'NULL', 'An error'], a: 0, e: 'Environments are reference objects; «e1» and «e2» are the same environment.' },
          { k: 'out', code: R`f <- function(l) {
  l$a <- 99
  l$a
}
L <- list(a = 1)
r <- f(L)
cat(L$a, r, "\n")`, o: ['1 99', '99 99', '1 1', '99 1'], a: 0, e: 'The function changes its own copy of the list; «L» is untouched.' },
          { k: 'mc', q: 'When does R copy a vector that two names point to?', o: ['When one of them is modified', 'Immediately at «y <- x»', 'Never', 'Only when you call «copy()»'], a: 0, e: 'That is copy-on-modify.' },
          { k: 'mc', q: 'About how much memory do one million doubles use?', o: ['About 8 MB', 'About 1 MB', 'About 80 MB', 'About 8 KB'], a: 0, e: 'Each double takes 8 bytes.' },
          { k: 'fill', q: 'Print a message every time this object is copied.', code: '___(x)', a: ['tracemem'], e: '«tracemem()» marks an object so copies are reported.' },
          { k: 'bug', code: R`add_game <- function(env, pts) {
  env$total <- env$total + pts
}
scores <- list(total = 0)
add_game(scores, 1)
cat(scores$total, "\n")`, a: 4, e: 'A list is copied when the function modifies it, so «scores» stays 0. An environment is shared by reference, so the update sticks.', fix: 'scores <- new.env(); scores$total <- 0' }
        ]
      },
      {
        t: 'Environments, closures and lazy evaluation',
        b: R`
### Environments
An **environment** is a bag of names bound to values, plus a pointer to a **parent** environment. Every time a function runs, R creates a fresh environment for its local variables, whose parent is the environment where the function was **defined**. That chain is how lexical scoping works.

~~~r
e <- new.env()
assign("best_move", "Nf3", envir = e)
cat(get("best_move", envir = e), "\n")      # Nf3
cat(exists("best_move", envir = e, inherits = FALSE), "\n")   # TRUE
cat(environmentName(globalenv()), "\n")      # R_GlobalEnv
~~~

Useful ones: «globalenv()» (your workspace), «environment()» (the current one), «emptyenv()» (the very top, with no parent) and «search()» (the list of attached packages, which form the chain above the global environment).

### Closures keep their environment
A function made inside another function remembers the environment it was made in. That environment survives after the outer function returns, which lets you keep private state:

~~~r
make_clock <- function(minutes) {
  function(used) {
    minutes <<- minutes - used
    minutes
  }
}
clock <- make_clock(90)
clock(10)
cat(clock(5), "\n")   # 75
~~~

### Lazy evaluation
R does not evaluate a function's arguments when the function is called. Each argument is a **promise**, evaluated the first time it is used, and never if it is not used.

~~~r
f <- function(x, y) x * 2       # y is never used
cat(f(4, stop("never evaluated")), "\n")   # 8

g <- function(x, y = x * 2) {
  x <- 100
  y                             # default evaluated now, using x = 100
}
cat(g(1), "\n")   # 200
~~~

### The factory trap and force()
Because a factory's argument is a promise, it is evaluated only when the inner function first runs, and it reads the variable's value *at that moment*:

~~~r
make_adder <- function(n) function(x) x + n
k <- 1
add <- make_adder(k)
k <- 10
cat(add(1), "\n")    # 11, not 2!

make_adder2 <- function(n) { force(n); function(x) x + n }
k <- 1
add2 <- make_adder2(k)
k <- 10
cat(add2(1), "\n")   # 2
~~~

Call «force()» on factory arguments to evaluate them straight away. Lazy evaluation is also what makes «missing()», default arguments that depend on other arguments, and non-standard evaluation (next lesson) possible.`,
        m: ['Writing a function factory without «force()», so it captures a variable that changes later.', 'Assuming every argument is evaluated: an argument with an error inside is harmless if it is never used, which can hide bugs.', 'Using «assign()» and «get()» on the global environment to pass data around instead of using arguments and return values.'],
        s: 'Environments map names to values and have a parent; function calls create fresh environments whose parent is where the function was defined. Closures keep that environment alive, giving private state. Arguments are lazy promises evaluated on first use; use «force()» in factories so captured values do not change.',
        p: {
          task: 'Write «make_counter()» that returns a list of two functions, «add()» and «get()», sharing one private count through their enclosing environment. Then show the lazy-evaluation trap with a factory, and fix it with «force()».',
          code: R`make_counter <- function() {
  count <- 0
  list(
    add = function() { count <<- count + 1; invisible(count) },
    get = function() count
  )
}
ctr <- make_counter()
ctr$add(); ctr$add()
cat(ctr$get(), "\n")`
        },
        q: [
          { k: 'out', code: R`g <- function(x, y = x * 2) {
  x <- 100
  y
}
cat(g(1), "\n")`, o: ['200', '2', '100', '1'], a: 0, e: 'The default for y is a promise evaluated when y is first used, after x has become 100.' },
          { k: 'out', code: R`f <- function(a, b) a + 1
cat(f(1, stop("boom")), "\n")`, o: ['2', 'Error: boom', '1', 'NA'], a: 0, e: '«b» is never used, so its promise is never evaluated and the error never happens.' },
          { k: 'out', code: R`make_adder <- function(n) function(x) x + n
k <- 1
add <- make_adder(k)
k <- 10
cat(add(1), "\n")`, o: ['11', '2', '1', 'An error'], a: 0, e: '«n» is a promise for «k», first evaluated when «add(1)» runs, by which time k is 10.' },
          { k: 'out', code: R`make_clock <- function(m) function(used) { m <<- m - used; m }
clock <- make_clock(90)
a <- clock(10)
b <- clock(5)
cat(a, b, "\n")`, o: ['80 75', '80 85', '80 80', '90 85'], a: 0, e: 'Both calls share the same enclosing «m», which goes 90 → 80 → 75.' },
          { k: 'mc', q: 'What is the parent of the environment created when a function runs?', o: ['The environment where the function was defined', 'The environment where it was called from', 'Always the global environment', 'The empty environment'], a: 0, e: 'This is lexical scoping.' },
          { k: 'fill', q: 'Evaluate the argument immediately inside a factory.', code: R`make_power <- function(n) {
  ___(n)
  function(x) x^n
}`, a: ['force'], e: '«force(n)» evaluates the promise now.' },
          { k: 'bug', code: R`e <- new.env()
assign("rating", 1500, envir = e)
r <- get("rating")
cat(r, "\n")`, a: 3, e: '«get()» looks in the current (global) environment by default, where «rating» does not exist. Tell it which environment to use.', fix: 'r <- get("rating", envir = e)' }
        ]
      },
      {
        t: 'Non-standard evaluation and tidy evaluation',
        b: R`
Normally R evaluates an argument to get its value. Some functions instead capture the **code** you typed and decide how and where to evaluate it. This is **non-standard evaluation** (NSE). It is why you can write «subset(df, rating > 1500)» or «filter(df, rating > 1500)» without «df$».

### Capturing code
~~~r
e <- quote(a * 2)             # code, not a value
class(e)                      # "call"
a <- 5
cat(eval(e), "\n")            # 10
cat(eval(e, list(a = 1)), "\n")   # 2  evaluate with a different 'a'

show_arg <- function(x) deparse(substitute(x))
cat(show_arg(rating + 1), "\n")   # rating + 1
~~~

- «quote()» captures code you write directly.
- «substitute()» inside a function captures the code the *caller* passed.
- «deparse()» turns code into text; «eval()» runs code in an environment or list.
- «bquote()» builds code, inserting values marked with «.()»: «bquote(x^.(n))» with n = 3 gives «x^3».

That is how «plot(x, y)» knows to label the axes "x" and "y", and how «library(dplyr)» works without quotes.

### Tidy evaluation in your own functions
dplyr and ggplot2 use a framework called **tidy evaluation** (from the rlang package). Wrapping them in your own function needs one extra step, because the column name must be passed through:

~~~r
library(dplyr)
average_by <- function(df, group, value) {
  df |>
    group_by({{ group }}) |>
    summarise(avg = mean({{ value }}), .groups = "drop")
}
average_by(mtcars, cyl, mpg)    # bare column names, just like dplyr
~~~

«{{ }}» (read "embrace" or "curly-curly") forwards a bare column name into a data-masking function.

When the column name is a **string**, use the «.data» pronoun:

~~~r
summarise_col <- function(df, col_name) {
  df |> summarise(avg = mean(.data[[col_name]]))
}
summarise_col(mtcars, "hp")
~~~

Other tools: «!!» injects one value, «!!!» splices a list of arguments, and «"{name}" := value» builds column names from variables.

### When to use NSE
NSE makes interactive analysis pleasant, but it makes functions harder to program with and to reason about. In your own functions, prefer ordinary arguments unless you are wrapping tidyverse verbs.`,
        m: ['Passing a bare column name into a function that calls dplyr without «{{ }}». dplyr then looks for a variable with that name and fails with «object not found».', 'Using «.data$col_name» when «col_name» holds a string. That looks for a column literally named «col_name»; use «.data[[col_name]]».', 'Using «subset()» or «with()» inside package functions, where their NSE can pick up the wrong variable from the surrounding environment.'],
        s: 'NSE functions capture code instead of values: «quote()», «substitute()», «deparse()», «eval()» and «bquote()» are the base tools. Tidy evaluation powers dplyr and ggplot2; in your own functions use «{{ }}» to forward bare names and «.data[[name]]» for strings. Use NSE carefully in programming code.',
        p: {
          task: 'Write «count_where(df, condition)» that uses «substitute()» and «eval()» to count rows of a data frame matching a condition such as «mpg > 25». Then write a dplyr version «top_n_by(df, col, n)» that uses «{{ }}» to return the n rows with the highest values of a column.',
          code: R`count_where <- function(df, condition) {
  cond <- substitute(condition)
  sum(eval(cond, df))
}
cat(count_where(mtcars, mpg > 25), "\n")

library(dplyr)
top_n_by <- function(df, col, n = 3) {
  df |> arrange(desc({{ col }})) |> head(n)
}
top_n_by(mtcars, hp)`
        },
        q: [
          { k: 'out', code: R`f <- function(x) deparse(substitute(x))
cat(f(rating + 1), "\n")`, o: ['rating + 1', 'x', 'An error: object rating not found', 'rating+1'], a: 0, e: '«substitute()» captures the caller\'s code without evaluating it, so «rating» need not exist. «deparse()» adds spaces around «+».' },
          { k: 'out', code: R`e <- quote(a * 2)
a <- 5
cat(eval(e), eval(e, list(a = 1)), "\n")`, o: ['10 2', '10 10', '2 2', 'a * 2 a * 2'], a: 0, e: 'First «a» is found in the global environment (5); then the list supplies a = 1.' },
          { k: 'out', code: R`cat(class(quote(x)), class(quote(x + 1)), "\n")`, o: ['name call', 'character call', 'numeric numeric', 'symbol expression'], a: 0, e: 'A quoted single name is a «name» (symbol); a quoted expression with a function is a «call».' },
          { k: 'out', code: R`n <- 3
cat(deparse(bquote(x^.(n))), "\n")`, o: ['x^3', 'x^n', 'x^.(n)', '3'], a: 0, e: '«bquote()» inserts the value of n where «.(n)» appears.' },
          { k: 'mc', q: 'In a function wrapping dplyr, how do you pass a bare column name argument through?', o: ['Embrace it: «{{ col }}»', 'Quote it: «"col"»', 'Use «col$»', 'Use «get(col)»'], a: 0, e: 'The curly-curly operator forwards the argument to data-masking verbs.' },
          { k: 'fill', q: 'Use a column whose name is stored as a string in «var».', code: 'df |> summarise(avg = mean(.data___var]]))', a: ['[['], e: '«.data[[var]]» looks up the column named by the string.' },
          { k: 'bug', code: R`library(dplyr)
mean_of <- function(df, col) {
  df |> summarise(avg = mean(col))
}
mean_of(mtcars, mpg)`, a: 3, e: 'Inside the function, «col» is looked up as an ordinary variable and «mpg» is not found. Embrace it so dplyr sees the column.', fix: '  df |> summarise(avg = mean({{ col }}))' }
        ]
      },
      {
        t: 'Parallel computing',
        b: R`
R runs your code on **one CPU core** by default. When a task splits into many independent pieces (simulations, fitting a model to each of 500 groups, processing 1000 files) you can run pieces on several cores at once. Such "embarrassingly parallel" jobs are the sweet spot.

### Base R: the parallel package
~~~r
library(parallel)
detectCores()          # how many cores this machine has

slow_square <- function(i) { Sys.sleep(0.1); i^2 }

# fork-based: simple, but not on Windows
res <- mclapply(1:8, slow_square, mc.cores = 4)

# socket cluster: works everywhere
cl <- makeCluster(4)
clusterExport(cl, "slow_square")      # send objects to the workers
res <- parLapply(cl, 1:8, slow_square)
stopCluster(cl)                       # always shut workers down
cat(unlist(res), "\n")                # 1 4 9 16 25 36 49 64
~~~

Workers in a socket cluster are separate R sessions: they do not see your variables or loaded packages unless you send them with «clusterExport()» or «clusterEvalQ(cl, library(dplyr))».

### The future framework
The **future** package separates *what* to run from *how* to run it. You write the code once and choose a «plan()»:

~~~r
library(future.apply)
plan(multisession, workers = 4)    # background R sessions
res <- future_lapply(1:8, slow_square)
plan(sequential)                   # back to normal

# purrr style, with the furrr package
# furrr::future_map_dbl(1:8, slow_square)
~~~

The same code runs sequentially on a laptop, on several cores, or on a cluster just by changing the plan.

### Random numbers in parallel
Each worker needs its own independent, reproducible random-number stream. Use «future_lapply(..., future.seed = TRUE)», or «RNGkind("L'Ecuyer-CMRG")» with «clusterSetRNGStream(cl, 42)» in the parallel package. Never rely on «set.seed()» in the main session alone.

### When parallel does not help
- Starting workers and sending data takes time. Tiny tasks get slower.
- Each worker needs its own copy of the data, so memory use multiplies.
- If the code is slow because it is not vectorised, fix that first.
- Some libraries (like the linear-algebra library BLAS) may already use several threads.`,
        m: ['Using «mclapply()» with «mc.cores» above 1 on Windows, where forking is not available. Use a socket cluster or the future framework.', 'Forgetting that socket workers start empty, then getting «could not find function» errors. Export objects and load packages on the workers.', 'Parallelising tiny tasks; the overhead of starting workers and moving data can make the job slower.'],
        s: 'Parallelism helps independent, slow tasks. The parallel package offers «mclapply()» (forking, not Windows) and socket clusters («makeCluster()», «parLapply()», «clusterExport()», «stopCluster()»). The future framework («plan()», «future_lapply()», furrr) lets the same code run anywhere. Use proper parallel random streams, and remember the overheads.',
        p: {
          task: 'Write a function that takes 0.2 seconds per input (use «Sys.sleep()»). Time «lapply()» over 1:12 against «future_lapply()» with a «multisession» plan of 4 workers. Then add «future.seed = TRUE» to a version that uses «runif()» and check the results are reproducible.',
          code: R`library(future.apply)
work <- function(i) { Sys.sleep(0.2); i * 2 }
system.time(lapply(1:12, work))
plan(multisession, workers = 4)
system.time(future_lapply(1:12, work))
r1 <- future_lapply(1:3, function(i) runif(1), future.seed = 42)
r2 <- future_lapply(1:3, function(i) runif(1), future.seed = 42)
cat(identical(r1, r2), "\n")
plan(sequential)`
        },
        q: [
          { k: 'out', code: R`library(parallel)
cl <- makeCluster(2)
res <- parLapply(cl, 1:4, function(i) i * 10)
stopCluster(cl)
cat(unlist(res), "\n")`, o: ['10 20 30 40', '40 30 20 10', '100', '1 2 3 4'], a: 0, e: '«parLapply()» returns results in the same order as the input, whichever worker did them.' },
          { k: 'mc', q: 'Why does «mclapply(x, f, mc.cores = 4)» not run in parallel on Windows?', o: ['It relies on forking, which Windows does not support', 'Windows has only one core', 'mclapply is a Python function', 'It needs a GPU'], a: 0, e: 'Use a socket cluster or the future framework on Windows.' },
          { k: 'mc', q: 'What does «plan(multisession, workers = 4)» do in the future framework?', o: ['Runs futures in 4 background R sessions', 'Installs 4 packages', 'Limits R to 4 MB of memory', 'Runs code 4 times'], a: 0, e: 'The plan decides how futures are evaluated; code stays the same.' },
          { k: 'mc', q: 'Which kind of task benefits most from parallel computing?', o: ['Many independent, slow pieces, such as 500 separate simulations', 'A loop where each step depends on the previous one', 'Adding two short vectors', 'Printing to the console'], a: 0, e: 'Independent pieces can run at the same time; dependent steps cannot.' },
          { k: 'fill', q: 'Shut down the workers when you are done.', code: '___(cl)', a: ['stopCluster', 'parallel::stopCluster'], e: '«stopCluster()» closes the worker processes.' },
          { k: 'bug', code: R`library(parallel)
rating_bonus <- 25
cl <- makeCluster(2)
res <- parLapply(cl, c(1500, 1600), function(r) r + rating_bonus)
stopCluster(cl)`, a: 4, e: 'Socket workers are fresh R sessions that cannot see «rating_bonus», so they fail with «object not found». Export it first (or pass it as an argument).', fix: 'clusterExport(cl, "rating_bonus"); res <- parLapply(cl, c(1500, 1600), function(r) r + rating_bonus)' }
        ]
      },
      {
        t: 'Reproducibility with renv',
        b: R`
An analysis is **reproducible** when someone else (or you, in two years) can rerun it and get the same results. In science this is a core value, and it is surprisingly easy to break: a package update changes a default, a random seed is missing, a file path only exists on your laptop.

### renv: a private library per project
**renv** gives each project its own package library and records exact versions in a **lockfile**:

~~~r
renv::init()       # create a project library and renv.lock
install.packages("dplyr")   # installs into the project library
renv::snapshot()   # record the exact versions you use in renv.lock
renv::status()     # is the lockfile in sync with what the code uses?
renv::restore()    # on another computer: install exactly what renv.lock lists
~~~

Commit «renv.lock», «.Rprofile» and «renv/activate.R» to Git, but not the library folder itself. A colleague clones the project, opens it and runs «renv::restore()».

### Random numbers
Simulations, bootstraps, train/test splits and many models use random numbers. Set a seed once at the top of the script so the "random" results are the same every run:

~~~r
set.seed(2024)
a <- sample(1:100, 3)
set.seed(2024)
b <- sample(1:100, 3)
cat(identical(a, b), "\n")   # TRUE: same seed, same numbers
~~~

### Record your environment
- «sessionInfo()» lists the R version, operating system and package versions. Include it at the end of reports.
- «R.version.string» shows the R version alone.

### The rest of the toolkit
- **Projects and relative paths** — RStudio/Positron projects plus «here::here()», never «setwd()» with your own folders.
- **Version control** — Git and GitHub for your code.
- **Literate documents** — Quarto or R Markdown reports that run the code each time they are built (King rank).
- **targets** — a pipeline tool that re-runs only the steps whose code or data changed.
- **Docker** — the Rocker project publishes images such as «rocker/r-ver:4.4.1» that pin the R version and system libraries.
- **Posit Package Manager** — offers dated snapshots of CRAN, so you can install packages exactly as they were on a given day.`,
        m: ['Committing the whole renv library folder to Git. Commit «renv.lock» (and the activation files); the library is rebuilt with «renv::restore()».', 'Forgetting to run «renv::snapshot()» after adding a package, so the lockfile no longer matches the code.', 'Calling «set.seed()» in the middle of a loop or before each random call, or not at all. Set it once at the start of the analysis.'],
        s: 'Reproducible work reruns with the same results. renv gives each project its own library and a lockfile: «init()», «snapshot()», «status()», «restore()». Set seeds with «set.seed()», record «sessionInfo()», use projects and relative paths, Git, Quarto, targets and Docker (Rocker images) for the rest.',
        p: {
          task: 'Turn an existing analysis folder into an RStudio or Positron project, run «renv::init()», install the packages it needs and run «renv::snapshot()». Add «set.seed()» at the top and «sessionInfo()» at the end. Ask a friend to clone it and run «renv::restore()».',
          code: R`# once, in the project:
# renv::init()
# renv::snapshot()

set.seed(42)
sample_games <- sample(1:500, 10)
cat(sample_games, "\n")
sessionInfo()`
        },
        q: [
          { k: 'out', code: R`set.seed(1)
a <- runif(2)
set.seed(1)
b <- runif(2)
cat(identical(a, b), "\n")`, o: ['TRUE', 'FALSE', 'NA', 'It changes every run'], a: 0, e: 'Resetting the same seed reproduces exactly the same random numbers.' },
          { k: 'mc', q: 'Which file records the exact package versions of an renv project?', o: ['renv.lock', 'DESCRIPTION', 'NAMESPACE', '.Rhistory'], a: 0, e: '«renv.lock» is written by «renv::snapshot()» and read by «renv::restore()».' },
          { k: 'mc', q: 'A colleague clones your renv project. What should they run to install the same package versions?', o: ['«renv::restore()»', '«renv::snapshot()»', '«install.packages("everything")»', '«update.packages()»'], a: 0, e: '«restore()» installs what the lockfile lists.' },
          { k: 'mc', q: 'What does the Rocker project provide?', o: ['Docker images with a fixed R version', 'A faster R interpreter', 'A plotting package', 'A CRAN mirror for Bioconductor'], a: 0, e: 'Images such as «rocker/r-ver» pin R and system libraries.' },
          { k: 'fill', q: 'Record the current package versions into the lockfile.', code: 'renv::___()', a: ['snapshot'], e: '«renv::snapshot()» writes renv.lock.' },
          { k: 'bug', code: R`games <- 1:500
set.seed(as.numeric(Sys.time()))
pick <- sample(games, 5)
cat(pick, "\n")`, a: 2, e: 'Seeding from the clock gives a different seed every run, so the "reproducible" sample changes each time. Use a fixed number.', fix: 'set.seed(2024)' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`x <- c(10, 20, 30)
y <- x
x[2] <- 0
cat(y, "\n")`, o: ['10 20 30', '10 0 30', '0 0 0', '10 20 0'], a: 0, e: 'Modifying «x» copies it; «y» still points to the original values.' },
      { k: 'out', code: R`f <- function(x, y) {
  if (missing(y)) "no y" else y
}
cat(f(1), f(1, "yes"), "\n")`, o: ['no y yes', 'yes yes', 'no y no y', 'An error'], a: 0, e: '«missing(y)» is TRUE when the caller left y out; laziness means no error occurs.' },
      { k: 'out', code: R`counter <- function() { i <- 0; function() { i <<- i + 1; i } }
c1 <- counter()
c2 <- counter()
a <- c1()
b <- c1()
cat(b, c2(), "\n")`, o: ['2 1', '2 2', '1 1', '3 1'], a: 0, e: 'Each call to «counter()» creates a separate environment, so c1 and c2 count independently: c1 has reached 2 while c2 is on its first call.' },
      { k: 'out', code: R`g <- function(df, cond) sum(eval(substitute(cond), df))
d <- data.frame(x = c(1, 5, 9))
cat(g(d, x > 4), "\n")`, o: ['2', '1', '14', 'An error: object x not found'], a: 0, e: '«substitute()» captures «x > 4» and «eval()» runs it with the data frame\'s columns: 5 and 9 match.' },
      { k: 'mc', q: 'What should you do first when R code is too slow?', o: ['Profile it to find the bottleneck', 'Rewrite it all in C++', 'Run it in parallel', 'Buy a faster computer'], a: 0, e: 'Measure first; optimise the part that actually takes the time.' },
      { k: 'mc', q: 'In data.table syntax «DT[i, j, by]», what does «j» do?', o: ['Computes or selects columns', 'Filters rows', 'Groups rows', 'Sets the key'], a: 0, e: 'i chooses rows, j computes, by groups.' },
      { k: 'mc', q: 'Which statement about environments is true?', o: ['They are reference objects and are not copied on modify', 'They are copied each time you assign them', 'They can only hold numbers', 'Each package shares one environment with the user'], a: 0, e: 'Changing an environment through any name changes it everywhere.' },
      { k: 'mc', q: 'Which tool gives each project its own package library and a lockfile?', o: ['renv', 'profvis', 'Rcpp', 'parallel'], a: 0, e: 'renv manages project-specific libraries.' },
      { k: 'fill', q: 'Add a column by reference in data.table.', code: 'dt[, double ___ points * 2]', a: [':='], e: '«:=» assigns by reference.' },
      { k: 'fill', q: 'Forward a bare column name into a dplyr verb inside your function.', code: 'summarise(df, avg = mean(___ col }}))', a: ['{{'], e: 'Embrace the argument with «{{ }}».' },
      { k: 'fill', q: 'Run lapply in parallel with the future framework.', code: 'res <- ___(1:100, slow_fun)', a: ['future_lapply', 'future.apply::future_lapply'], e: '«future_lapply()» from future.apply follows the current «plan()».' },
      { k: 'bug', code: R`make_multiplier <- function(m) function(x) x * m
factors <- c(2, 3)
f <- make_multiplier(factors[1])
factors[1] <- 10
cat(f(5), "\n")`, a: 1, e: 'The promise for «m» is evaluated only when «f(5)» runs, after factors[1] has become 10, so the result is 50 instead of 10. Force the argument in the factory.', fix: 'make_multiplier <- function(m) { force(m); function(x) x * m }' },
      { k: 'bug', code: R`library(data.table)
dt <- data.table(p = c("A", "B"), pts = c(1, 0))
backup <- dt
dt[, pts := pts * 2]
cat(backup$pts, "\n")`, a: 3, e: '«backup <- dt» does not copy a data.table, so «:=» changes the backup too. Use «copy()».', fix: 'backup <- copy(dt)' }
    ]
  });
})();
