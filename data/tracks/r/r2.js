/* R — rank 3 of 6 (Bishop): Long diagonals. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 2, {
    title: 'Long diagonals',
    lessons: [
      {
        t: 'Data frames: tables of data',
        b: R`
A **data frame** is a table: each **column** is a vector (all values the same type) and each **row** is one observation, such as one game or one player. It is the most important data structure in R. Under the hood it is a list of equal-length columns.

~~~r
players <- data.frame(
  name   = c("Ada", "Boris", "Cleo"),
  rating = c(1500, 1720, 1610),
  titled = c(FALSE, TRUE, FALSE)
)
cat(nrow(players), ncol(players), "\n")   # 3 3
cat(names(players), "\n")                 # name rating titled
cat(players$rating, "\n")                 # 1500 1720 1610
cat(mean(players$rating), "\n")           # 1610
~~~

### Looking at a data frame
- «head(df)» shows the first 6 rows; «tail(df)» the last.
- «str(df)» shows each column's type and first values.
- «summary(df)» gives quick statistics for every column.
- «View(df)» opens a spreadsheet-style viewer in RStudio and Positron.

### Picking rows and columns: df[rows, columns]
The comma inside the brackets separates *which rows* from *which columns*. Leave a side empty to mean "all".

~~~r
players[2, "name"]                   # "Boris"
players[players$rating > 1550, ]     # rows for Boris and Cleo, all columns
players[, c("name", "rating")]       # all rows, two columns
players$name[players$titled]         # "Boris"
players[["rating"]]                  # the column as a vector
~~~

### Built-in practice data
R ships with small data sets for practice. «mtcars» (car tests from 1974) and «iris» (flower measurements) appear in thousands of tutorials:

~~~r
cat(nrow(mtcars), "\n")             # 32
cat(round(mean(mtcars$mpg), 2), "\n")   # 20.09
~~~

Printing a whole data frame lines the columns up neatly. For a quick check in scripts, «nrow()», «str()» and «head()» are your friends.`,
        m: ['Forgetting the comma: «df[df$rating > 1500]» treats the condition as *columns* and usually fails with «undefined columns selected». Write «df[df$rating > 1500, ]».', 'Expecting «df[, 1]» to stay a data frame. Selecting a single column with «[ , ]» returns a plain vector; use «df[, 1, drop = FALSE]» to keep a data frame.', 'Creating columns of different lengths. «data.frame()» refuses unless one length divides the other, and that recycling is rarely what you meant.'],
        s: 'Data frames store tables as a list of equal-length column vectors. Use «nrow()», «ncol()», «names()», «head()», «str()» and «summary()» to explore, «df$col» or «df[["col"]]» to take a column, and «df[rows, cols]» with a comma to select. «mtcars» and «iris» are built-in practice data.',
        p: {
          task: 'Build a data frame of five games with columns «opponent», «moves» and «result» ("W", "D" or "L"). Print the number of rows, the average game length, and the opponents of the games you won.',
          code: R`games <- data.frame(
  opponent = c("Ada", "Boris", "Cleo", "Dev", "Eve"),
  moves    = c(34, 52, 41, 28, 60),
  result   = c("W", "L", "D", "W", "W")
)
cat("Games:", nrow(games), "\n")
cat("Average length:", mean(games$moves), "\n")
cat("Beat:", games$opponent[games$result == "W"], "\n")`
        },
        q: [
          { k: 'out', code: R`df <- data.frame(x = c(1, 2, 3), y = c("a", "b", "c"))
cat(nrow(df), ncol(df), "\n")`, o: ['3 2', '2 3', '6', '3 3'], a: 0, e: 'There are 3 rows (observations) and 2 columns (x and y).' },
          { k: 'out', code: R`df <- data.frame(name = c("Ada", "Boris", "Cleo"), rating = c(1500, 1720, 1610))
cat(df$name[df$rating > 1550], "\n")`, o: ['Boris Cleo', 'Boris', 'Ada', '2 3'], a: 0, e: 'Logical indexing on the column keeps the names where the rating is above 1550.' },
          { k: 'out', code: R`df <- data.frame(name = c("Ada", "Boris"), rating = c(1500, 1720))
cat(df[2, "name"], df[1, 2], "\n")`, o: ['Boris 1500', 'Ada 1720', 'Boris 1720', '1720 Boris'], a: 0, e: 'Row 2 of «name» is Boris; row 1, column 2 is 1500.' },
          { k: 'mc', q: 'Which function shows the type and first few values of every column?', o: ['«str()»', '«nrow()»', '«names()»', '«paste()»'], a: 0, e: '«str()» shows the structure of any object, column by column.' },
          { k: 'mc', q: 'What is a data frame underneath?', o: ['A list of equal-length vectors (the columns)', 'A matrix of strings', 'A single long vector', 'A factor'], a: 0, e: 'That is why «$» and «[[ ]]» work on data frames just as on lists.' },
          { k: 'fill', q: 'Show the first six rows of «games».', code: '___(games)', a: ['head'], e: '«head()» returns the first 6 rows by default.' },
          { k: 'bug', code: R`df <- data.frame(player = c("Ada", "Boris"), rating = c(1500, 1720))
strong <- df[df$rating > 1600]
cat(nrow(strong), "\n")`, a: 2, e: 'Without a comma the condition picks columns, giving «undefined columns selected». Add the comma to pick rows.', fix: 'strong <- df[df$rating > 1600, ]' }
        ]
      },
      {
        t: 'Working with data frames',
        b: R`
### Adding and changing columns
~~~r
games <- data.frame(
  player = c("Ada", "Boris", "Cleo", "Ada"),
  club   = c("North", "South", "North", "North"),
  points = c(3, 5, 4, 2),
  played = c(5, 6, 5, 4)
)
games$share <- games$points / games$played    # new column
games$played <- NULL                           # remove a column
cat(names(games), "\n")   # player club points share
~~~

### Sorting with order()
«order()» returns the row positions that would sort a column. Use a minus sign or «decreasing = TRUE» for largest first.

~~~r
sorted <- games[order(-games$points), ]
cat(sorted$player, "\n")    # Boris Cleo Ada Ada
~~~

### Filtering with subset()
«subset()» is a readable base-R shortcut: you can name columns without «df$».

~~~r
north <- subset(games, club == "North" & points >= 3, select = c(player, points))
cat(nrow(north), "\n")   # 2
~~~

### Summarising by group
«aggregate()» applies a function to groups using a **formula**: «value ~ group».

~~~r
by_club <- aggregate(points ~ club, data = games, FUN = sum)
cat(by_club$club, "|", by_club$points, "\n")   # North South | 9 5
~~~

### Joining and stacking
- «merge(a, b, by = "player")» joins two tables on a shared column (like a database join).
- «rbind(a, b)» stacks tables with the same columns; «cbind()» puts them side by side.

~~~r
ratings <- data.frame(player = c("Ada", "Boris", "Cleo"), rating = c(1500, 1720, 1610))
joined <- merge(games, ratings, by = "player")
cat(nrow(joined), ncol(joined), "\n")   # 4 5
~~~

These base-R tools are everywhere in older code and in packages. In the Rook rank you will meet **dplyr**, which does the same jobs with a consistent set of verbs.`,
        m: ['Sorting with «sort(df$col)» and expecting the whole table to be reordered. «sort()» returns just that column; use «df[order(df$col), ]».', 'Using «subset()» inside your own functions. Its shortcut column lookup can pick up the wrong variable; use «df[cond, ]» in functions.', 'Forgetting «by =» in «merge()», so R joins on every column with a shared name, which may not be what you intended.'],
        s: 'Add columns with «df$new <- ...» and remove them with «<- NULL». Sort rows with «df[order(df$col), ]», filter with «subset()» or logical indexing, summarise groups with «aggregate(value ~ group, data, FUN)», join with «merge()» and stack with «rbind()».',
        p: {
          task: 'Using the «games» data frame from the lesson, add a column «percent» (points ÷ played × 100), sort the rows from highest to lowest percent, and use «aggregate()» to find the average points per club.',
          code: R`games <- data.frame(
  player = c("Ada", "Boris", "Cleo", "Ada"),
  club   = c("North", "South", "North", "North"),
  points = c(3, 5, 4, 2),
  played = c(5, 6, 5, 4)
)
games$percent <- round(games$points / games$played * 100)
games <- games[order(-games$percent), ]
print(aggregate(points ~ club, data = games, FUN = mean))`
        },
        q: [
          { k: 'out', code: R`df <- data.frame(name = c("Ada", "Boris", "Cleo"), rating = c(1500, 1720, 1610))
cat(df[order(df$rating), "name"], "\n")`, o: ['Ada Cleo Boris', 'Boris Cleo Ada', 'Ada Boris Cleo', '1 3 2'], a: 0, e: '«order()» gives the rows from lowest to highest rating: 1500, 1610, 1720.' },
          { k: 'out', code: R`df <- data.frame(club = c("A", "B", "A"), pts = c(2, 5, 3))
agg <- aggregate(pts ~ club, data = df, FUN = sum)
cat(agg$pts, "\n")`, o: ['5 5', '2 5 3', '10', '5 3'], a: 0, e: 'Club A has 2 + 3 = 5 and club B has 5.' },
          { k: 'mc', q: 'Which call sorts the rows of «df» by «rating», largest first?', o: ['«df[order(df$rating, decreasing = TRUE), ]»', '«sort(df$rating)»', '«df[sort(df), ]»', '«order(df)»'], a: 0, e: '«order()» returns row positions; use them inside «[ , ]».' },
          { k: 'mc', q: 'What does «merge(a, b, by = "player")» do?', o: ['Joins rows of a and b that share the same player', 'Stacks b under a', 'Deletes the player column', 'Sorts both tables by player'], a: 0, e: '«merge()» is base R\'s join; «rbind()» stacks.' },
          { k: 'fill', q: 'Delete the column «temp» from «df».', code: 'df$temp <- ___', a: ['NULL'], e: 'Assigning NULL removes a column, just as with lists.' },
          { k: 'bug', code: R`df <- data.frame(player = c("Cleo", "Ada"), rating = c(1610, 1500))
df <- sort(df$rating)
cat(df$player, "\n")`, a: 2, e: '«sort()» returns just the sorted numbers, so «df» is no longer a data frame and «df$player» fails. Reorder the rows with «order()».', fix: 'df <- df[order(df$rating), ]' }
        ]
      },
      {
        t: 'Reading and writing files: CSV and more',
        b: R`
Real data usually arrives in files. The most common format is **CSV** (comma-separated values): plain text with one row per line.

~~~text
white,black,result,moves
Ada,Boris,1-0,34
Cleo,Ada,0-1,52
Boris,Cleo,1/2-1/2,41
~~~

### Reading a CSV in base R
~~~r
games <- read.csv("games.csv")
str(games)
cat(nrow(games), "\n")   # 3

# for quick experiments you can read from text instead of a file
small <- read.csv(text = "player,rating\nAda,1500\nBoris,1720")
cat(mean(small$rating), "\n")   # 1610
~~~

Useful arguments: «na.strings = c("", "NA")» says which values mean missing, «sep = ";"» (or «read.csv2()») handles semicolon files, and «stringsAsFactors» defaults to FALSE since R 4.0.

### Paths and the working directory
- «getwd()» shows the folder R reads relative paths from.
- Build paths with «file.path("data", "games.csv")», which gives «"data/games.csv"».
- Work inside an **RStudio/Positron project** so the working directory is always the project folder. The «here» package («here::here("data", "games.csv")») builds paths from the project root. Avoid «setwd()» with absolute paths in shared code: it breaks on everyone else's computer.

### Writing files
~~~r
results <- data.frame(player = c("Ada", "Boris"), points = c(4.5, 3))
write.csv(results, "results.csv", row.names = FALSE)   # no extra row-number column
saveRDS(results, "results.rds")    # R's own format: keeps types exactly
back <- readRDS("results.rds")
cat(identical(results, back), "\n")   # TRUE
~~~

### Other formats and faster readers
- **readr**: «readr::read_csv()» and «write_csv()» are faster and report how they guessed each column's type.
- **readxl**: «read_excel("file.xlsx")» for Excel files.
- **jsonlite**: «fromJSON()» and «toJSON()» for JSON.
- **data.table**: «fread()» is extremely fast for large files (Queen rank).
- Plain text lines: «readLines()» and «writeLines()».`,
        m: ['Forgetting «row.names = FALSE» in «write.csv()», which adds an unnamed column of row numbers to your file.', 'Hard-coding «setwd("C:/Users/me/...")» at the top of a script. Use projects and relative paths (or «here::here()») so the code runs anywhere.', 'Not checking how columns were read. A single stray word in a numbers column turns the whole column into character; check with «str()».'],
        s: 'Read CSV files with «read.csv()» (or the faster «readr::read_csv()»), using «na.strings» for missing values. Write with «write.csv(..., row.names = FALSE)». «saveRDS()»/«readRDS()» store R objects exactly. Use projects, «file.path()» and «here» instead of «setwd()». readxl and jsonlite handle Excel and JSON.',
        p: {
          task: 'Create a small data frame of three players, write it to «players.csv» without row names, read it back with «read.csv()», and check with «str()» that the rating column is numeric. Then save it as an RDS file and confirm «identical()» returns TRUE.',
          code: R`players <- data.frame(name = c("Ada", "Boris", "Cleo"), rating = c(1500, 1720, 1610))
write.csv(players, "players.csv", row.names = FALSE)
back <- read.csv("players.csv")
str(back)
saveRDS(players, "players.rds")
cat(identical(players, readRDS("players.rds")), "\n")`
        },
        q: [
          { k: 'out', code: R`g <- read.csv(text = "white,black,result\nAda,Boris,1-0\nCleo,Ada,0-1")
cat(nrow(g), ncol(g), "\n")`, o: ['2 3', '3 3', '3 2', '2 2'], a: 0, e: 'The first line is the header, so there are 2 data rows and 3 columns.' },
          { k: 'out', code: R`cat(file.path("data", "games.csv"), "\n")`, o: ['data/games.csv', 'data\\games.csv', 'data games.csv', 'datagames.csv'], a: 0, e: '«file.path()» joins parts with «/», which works on every operating system, including Windows.' },
          { k: 'mc', q: 'Why use «saveRDS()» instead of CSV for intermediate results?', o: ['It stores one R object exactly, keeping types like factors and dates', 'It is the only format Excel can open', 'It makes the data public on CRAN', 'It converts numbers to text'], a: 0, e: 'RDS files round-trip R objects without guessing types.' },
          { k: 'mc', q: 'Which package reads Excel files?', o: ['readxl', 'jsonlite', 'testthat', 'ggplot2'], a: 0, e: '«readxl::read_excel()» reads .xls and .xlsx files.' },
          { k: 'fill', q: 'Write the CSV without the extra row-number column.', code: 'write.csv(df, "out.csv", row.names = ___)', a: ['FALSE', 'F'], e: '«row.names = FALSE» leaves out the row names.' },
          { k: 'bug', code: R`scores <- read.csv(text = "player;points\nAda;3\nBoris;4.5")
avg <- mean(scores$points)
cat(avg, "\n")`, a: 1, e: 'The text uses semicolons, but «read.csv()» splits on commas, so there is one column called «player.points» and «scores$points» is NULL. Say which separator the file uses.', fix: 'scores <- read.csv(text = "player;points\\nAda;3\\nBoris;4.5", sep = ";")' }
        ]
      },
      {
        t: 'The apply family',
        b: R`
The **apply family** runs a function on every element of a list or vector, or every row or column of a matrix. They replace many loops with one clear line.

### lapply: always returns a list
~~~r
games <- list(c(34, 52), c(28, 61, 40), c(45))
lens <- lapply(games, length)
cat(class(lens), "\n")    # list
str(lens)                 # List of 3: 2, 3, 1
~~~

### sapply: simplifies when it can
«sapply()» tries to turn the result into a vector:

~~~r
cat(sapply(games, length), "\n")       # 2 3 1
cat(sapply(1:3, function(i) i^2), "\n") # 1 4 9
cat(sapply(c("e4", "Nf3", "O-O"), nchar), "\n")   # 2 3 3
~~~

### vapply: sapply with a promise
«vapply()» makes you state the type and length of each result. If something unexpected comes back, it stops with an error instead of quietly returning a list. Prefer it in functions and packages.

~~~r
totals <- vapply(games, sum, numeric(1))
cat(totals, "\n")   # 86 129 45
~~~

### apply, tapply and mapply
- «apply(m, 1, f)» runs «f» on each **row** of a matrix; «apply(m, 2, f)» on each **column**.
- «tapply(values, groups, f)» runs «f» on each group: a quick grouped summary.
- «mapply(f, x, y)» walks two or more vectors in parallel.

~~~r
m <- matrix(1:6, nrow = 2)    # columns: 1 2 | 3 4 | 5 6
cat(apply(m, 1, sum), "\n")   # 9 12     row sums
cat(apply(m, 2, sum), "\n")   # 3 7 11   column sums

pts  <- c(1, 0.5, 1, 0, 1)
side <- c("white", "black", "white", "black", "black")
cat(tapply(pts, side, sum), "\n")   # 1.5 2   (black, white)

cat(mapply(function(a, b) a + b, 1:3, c(10, 20, 30)), "\n")   # 11 22 33
~~~

For simple maths, plain vectorised functions are still best: «rowSums(m)» beats «apply(m, 1, sum)». The apply family shines when each element needs more complicated work.`,
        m: ['Using «sapply()» in package code. If the input is empty it returns «list()» instead of a vector; «vapply()» always returns the type you declared.', 'Mixing up the margins of «apply()»: 1 means rows, 2 means columns.', 'Using «apply()» on a data frame with mixed types. It turns the data frame into a matrix first, so every value becomes character.'],
        s: '«lapply()» returns a list, «sapply()» simplifies to a vector when it can, and «vapply()» checks the result type. «apply()» works over matrix rows (1) or columns (2), «tapply()» summarises by group and «mapply()» walks several vectors together. Prefer vectorised functions like «rowSums()» for simple maths.',
        p: {
          task: 'You have a list of three players\' recent scores. Use «vapply()» to compute each player\'s average, «sapply()» to count their games, and «tapply()» to sum a vector of points by colour.',
          code: R`scores <- list(ada = c(1, 0.5, 1), boris = c(0, 1), cleo = c(1, 1, 1, 0.5))
cat(vapply(scores, mean, numeric(1)), "\n")
cat(sapply(scores, length), "\n")
pts <- c(1, 0, 0.5, 1)
colour <- c("white", "black", "white", "black")
print(tapply(pts, colour, sum))`
        },
        q: [
          { k: 'out', code: R`cat(sapply(1:4, function(x) x * 10), "\n")`, o: ['10 20 30 40', '100', '1 2 3 4', '40'], a: 0, e: '«sapply()» applies the function to each element and simplifies to a vector.' },
          { k: 'out', code: R`m <- matrix(1:6, nrow = 2)
cat(apply(m, 2, sum), "\n")`, o: ['3 7 11', '9 12', '21', '1 2 3 4 5 6'], a: 0, e: 'R fills matrices column by column: (1,2), (3,4), (5,6). Margin 2 means columns.' },
          { k: 'out', code: R`v <- c(10, 20, 30, 40)
g <- c("a", "b", "a", "b")
cat(tapply(v, g, sum), "\n")`, o: ['40 60', '30 70', '100', '10 20 30 40'], a: 0, e: 'Group a has 10 + 30 = 40; group b has 20 + 40 = 60.' },
          { k: 'mc', q: 'What does «lapply()» always return?', o: ['A list', 'A numeric vector', 'A data frame', 'Whatever is simplest'], a: 0, e: 'The «l» stands for list. «sapply()» is the one that simplifies.' },
          { k: 'mc', q: 'Why is «vapply()» safer than «sapply()»?', o: ['You declare the result type, so surprises cause an error', 'It runs in parallel', 'It never returns NA', 'It works only on numbers'], a: 0, e: '«vapply()» checks each result against FUN.VALUE, such as «numeric(1)».' },
          { k: 'fill', q: 'Compute the mean of each row of the matrix «m».', code: 'apply(m, ___, mean)', a: ['1'], e: 'Margin 1 means rows; 2 means columns.' },
          { k: 'bug', code: R`games <- list(c(1, 0), c(1, 1, 0.5))
totals <- vapply(games, sum, character(1))
cat(totals, "\n")`, a: 2, e: '«sum()» returns a number, but FUN.VALUE promises a character, so «vapply()» stops with an error. Declare «numeric(1)».', fix: 'totals <- vapply(games, sum, numeric(1))' }
        ]
      },
      {
        t: 'Errors, warnings and tryCatch',
        b: R`
R has three kinds of **conditions** (signals that something happened):

- **error** — «stop("...")»: the code cannot continue.
- **warning** — «warning("...")»: something looks wrong, but R carries on.
- **message** — «message("...")»: just information.

~~~r
check_rating <- function(r) {
  if (!is.numeric(r)) stop("rating must be a number")
  if (r < 100) warning("rating looks too low")
  message("rating ok")
  invisible(r)
}
check_rating(1500)     # rating ok
check_rating(50)       # warning, then "rating ok"
# check_rating("high") # Error in check_rating("high") : rating must be a number
~~~

«stopifnot()» is a quick way to check several assumptions: «stopifnot(is.numeric(r), r > 0)».

### Handling conditions with tryCatch()
«tryCatch()» runs code and, if a condition happens, calls the matching **handler** instead of crashing. The handler's return value becomes the result. «finally» always runs.

~~~r
safe_log <- function(x) {
  tryCatch(
    {
      if (x <= 0) stop("x must be positive")
      log(x)
    },
    error = function(e) {
      message("Problem: ", conditionMessage(e))
      NA
    },
    finally = message("done")
  )
}
cat(safe_log(1), "\n")    # 0   (and the message "done")
cat(safe_log(-5), "\n")   # NA  (after "Problem: x must be positive")
~~~

Catch warnings too:

~~~r
to_number <- function(s) {
  tryCatch(as.numeric(s), warning = function(w) -1)
}
cat(to_number("42"), to_number("forty"), "\n")   # 42 -1
~~~

### try() and friends
- «try(expr, silent = TRUE)» returns the value, or an object of class «"try-error"» that you can test with «inherits(res, "try-error")».
- «suppressWarnings()» and «suppressMessages()» silence noise you have already checked.
- «on.exit()» inside a function registers clean-up code (closing a file or connection) that runs however the function ends.

Only catch what you can actually handle. Swallowing every error with an empty handler hides bugs.`,
        m: ['Wrapping everything in «tryCatch(..., error = function(e) NULL)». The program keeps going with silently missing results; handle specific problems and let the rest fail loudly.', 'Using «print()» or «cat()» for errors. Use «stop()», so callers can detect and handle the problem.', 'Ignoring warnings such as «NAs introduced by coercion». They usually mean the data is not what you think.'],
        s: '«stop()» signals an error, «warning()» a warning and «message()» information; «stopifnot()» checks assumptions. «tryCatch()» calls handlers for «error», «warning» or «message» and always runs «finally». «try()» returns a «try-error» object. Use «on.exit()» for clean-up and never silence errors blindly.',
        p: {
          task: 'Write «parse_score(s)» that turns "1", "0" or "1/2" into 1, 0 or 0.5, and calls «stop()» for anything else. Then use «tryCatch()» to process a vector of strings, printing NA and a message for the bad ones.',
          code: R`parse_score <- function(s) {
  if (s == "1/2") return(0.5)
  if (s %in% c("0", "1")) return(as.numeric(s))
  stop("unknown score: ", s)
}
for (s in c("1", "1/2", "win", "0")) {
  v <- tryCatch(parse_score(s), error = function(e) {
    message(conditionMessage(e))
    NA
  })
  cat(s, "->", v, "\n")
}`
        },
        q: [
          { k: 'out', code: R`safe_div <- function(a, b) {
  if (b == 0) stop("division by zero")
  a / b
}
r <- tryCatch(safe_div(1, 0), error = function(e) conditionMessage(e))
cat(r, "\n")`, o: ['division by zero', 'Inf', 'Error in safe_div(1, 0) : division by zero', 'NA'], a: 0, e: 'The error is caught and the handler returns the message text, which is stored in «r».' },
          { k: 'out', code: R`res <- tryCatch({
  cat("start\n")
  stop("oops")
  cat("never\n")
}, error = function(e) cat("caught\n"), finally = cat("cleanup\n"))`, o: ['start\ncaught\ncleanup', 'start\nnever\ncleanup', 'caught\ncleanup', 'start\ncleanup\ncaught'], a: 0, e: 'Code runs until «stop()», the error handler runs, and «finally» runs last.' },
          { k: 'out', code: R`f <- function(s) tryCatch(as.integer(s), warning = function(w) 0L)
cat(f("7"), f("seven"), "\n")`, o: ['7 0', '7 NA', '7 seven', 'An error'], a: 0, e: '"7" converts cleanly. "seven" raises a coercion warning, so the handler returns 0.' },
          { k: 'mc', q: 'Which function signals an error that stops the code?', o: ['«stop()»', '«warning()»', '«message()»', '«print()»'], a: 0, e: '«stop()» raises an error; the others let the code continue.' },
          { k: 'mc', q: 'When does the «finally» part of «tryCatch()» run?', o: ['Always, whether or not a condition happened', 'Only when there was an error', 'Only when there was no error', 'Only for warnings'], a: 0, e: '«finally» is for clean-up that must always happen.' },
          { k: 'fill', q: 'Get the text of a caught error «e».', code: 'msg <- ___(e)', a: ['conditionMessage'], e: '«conditionMessage()» returns the message of any condition.' },
          { k: 'bug', code: R`res <- try(log("ten"), silent = TRUE)
if (res == "try-error") {
  cat("Could not compute\n")
}`, a: 2, e: '«try()» returns an object whose *class* is "try-error"; its value is the error text. Test the class with «inherits()».', fix: 'if (inherits(res, "try-error")) {' }
        ]
      },
      {
        t: 'Packages from CRAN',
        b: R`
A **package** bundles functions, data and documentation. Base R comes with a few (base, stats, utils, graphics…). Thousands more live on **CRAN**, the Comprehensive R Archive Network, where every package passes automatic checks before publication.

### Install once, load every session
~~~r
install.packages("dplyr")   # download and install (once per computer)
library(dplyr)              # load it (once per R session)
packageVersion("dplyr")     # which version do I have?
citation("dplyr")           # how to cite it in a paper
~~~

### Calling without loading
«pkg::fun()» calls one function from a package without attaching the whole package. It makes code clearer and avoids name clashes:

~~~r
cat(stats::median(c(3, 1, 2)), "\n")   # 2
cleaned <- dplyr::filter(mtcars, mpg > 30)
cat(nrow(cleaned), "\n")               # 4
~~~

### Masking
When two loaded packages have a function with the same name, the one loaded *last* wins, and R prints a message such as «The following objects are masked from package:stats: filter, lag». Use «stats::filter()» or «dplyr::filter()» to be explicit.

### Checking if a package is available
~~~r
if (!requireNamespace("jsonlite", quietly = TRUE)) {
  stop("Please install jsonlite: install.packages('jsonlite')")
}
data <- jsonlite::fromJSON('{"player": "Ada", "rating": 1500}')
cat(data$player, data$rating, "\n")   # Ada 1500
~~~

### Other sources and tools
- **Bioconductor** — packages for biology and genomics, installed with «BiocManager::install()».
- **GitHub** — development versions via «pak::pak("user/repo")» or «remotes::install_github("user/repo")».
- **pak** — a fast, modern installer: «pak::pak("dplyr")».
- **CRAN Task Views** — curated lists of packages by topic (econometrics, machine learning, spatial…).
- **R-universe** — builds and hosts packages straight from GitHub.

Keep packages up to date with «update.packages()». At Queen rank you will lock exact versions per project with **renv**.`,
        m: ['Putting «install.packages()» at the top of a script you share. It reinstalls every run and may change versions silently; install once, or use renv.', 'Calling a function from a package you forgot to load, which gives «could not find function». Use «library()» or «pkg::fun()».', 'Not noticing a masking message, then calling the wrong «filter()». Use «pkg::» when names clash.'],
        s: 'Install packages from CRAN once with «install.packages()», load them each session with «library()», or call single functions with «pkg::fun()». Watch masking messages. Check availability with «requireNamespace()». Bioconductor, GitHub (via pak or remotes) and R-universe are other sources.',
        p: {
          task: 'Install the «jsonlite» package, then (without calling «library()») parse a JSON string describing a game with white, black and result fields, and print a one-line summary. Also print the installed version of jsonlite.',
          code: R`# install.packages("jsonlite")   # run once
g <- jsonlite::fromJSON('{"white": "Ada", "black": "Boris", "result": "1-0"}')
cat(g$white, "vs", g$black, ":", g$result, "\n")
print(packageVersion("jsonlite"))`
        },
        q: [
          { k: 'out', code: R`cat(stats::median(c(5, 1, 3, 2)), "\n")`, o: ['2.5', '3', '2', '1'], a: 0, e: 'Sorted the values are 1 2 3 5; the median of an even count is the mean of the middle two: 2.5.' },
          { k: 'mc', q: 'What is the difference between «install.packages()» and «library()»?', o: ['Install downloads it once; library loads it in each session', 'They do the same thing', 'library downloads; install.packages loads', 'install.packages is only for Bioconductor'], a: 0, e: 'You install once per computer (or R version) and load every session.' },
          { k: 'mc', q: 'What does «dplyr::filter(df, x > 1)» do differently from «filter(df, x > 1)»?', o: ['It calls dplyr\'s filter explicitly, without attaching dplyr', 'It installs dplyr first', 'It runs faster in parallel', 'Nothing, the :: is ignored'], a: 0, e: '«pkg::fun» names exactly which package\'s function you mean.' },
          { k: 'mc', q: 'Where do most genomics and biology packages for R live?', o: ['Bioconductor', 'npm', 'PyPI', 'Maven Central'], a: 0, e: 'Bioconductor is the R project for bioinformatics, installed via BiocManager.' },
          { k: 'fill', q: 'Install the ggplot2 package from CRAN.', code: '___("ggplot2")', a: ['install.packages', 'utils::install.packages'], e: '«install.packages()» downloads and installs from CRAN.' },
          { k: 'bug', code: R`library("readr")
games <- read_csv("games.csv")
wins <- filter(games, result == "1-0")
cat(nrow(wins), "\n")`, a: 3, e: 'dplyr was never loaded, so «filter» here is «stats::filter», a time-series function, and the call fails. Load dplyr or call it explicitly.', fix: 'wins <- dplyr::filter(games, result == "1-0")' }
        ]
      },
      {
        t: 'Strings, patterns and dates',
        b: R`
### Finding and replacing with regular expressions
A **regular expression** (regex) is a small pattern language for text. Base R has a family of functions for it:

~~~r
moves <- c("e4", "Nf3", "exd5", "O-O", "Qxf7#")
cat(grepl("x", moves), "\n")         # FALSE FALSE TRUE FALSE TRUE  captures?
cat(grep("^N", moves, value = TRUE), "\n")   # Nf3   starts with N
cat(sub("x", " takes ", "exd5"), "\n")       # e takes d5
cat(gsub("[+#]", "", "Qxf7#"), "\n")         # Qxf7  remove check marks
cat(regmatches("Game 42", regexpr("[0-9]+", "Game 42")), "\n")   # 42
~~~

- «grepl()» — does each string match? (TRUE/FALSE)
- «grep()» — which ones match (positions, or values with «value = TRUE»)
- «sub()» replaces the first match, «gsub()» every match.
- «^» means start, «$» end, «[0-9]» a digit, «+» one or more.

### Splitting and tidying
~~~r
parts <- strsplit("e4 e5 Nf3 Nc6", " ")[[1]]   # strsplit returns a list
cat(length(parts), parts[3], "\n")              # 4 Nf3
cat(trimws("   Ada  "), "\n")                    # Ada
cat(startsWith("Nf3", "N"), "\n")                # TRUE
cat(formatC(7, width = 3, flag = "0"), "\n")     # 007
~~~

The **stringr** package (part of the tidyverse) wraps these in consistent names: «str_detect()», «str_replace_all()», «str_split()», «str_sub()».

### Dates
R stores dates as the number of days since 1 January 1970. Create them from text in «YYYY-MM-DD» form:

~~~r
start <- as.Date("2024-03-01")
cat(format(start + 30), "\n")               # 2024-03-31
cat(format(start, "%d/%m/%Y"), "\n")        # 01/03/2024
gap <- as.Date("2024-03-01") - as.Date("2024-02-01")
cat(as.numeric(gap), "\n")                  # 29  (2024 is a leap year)
cat(format(seq(start, by = "month", length.out = 3)), "\n")
# 2024-03-01 2024-04-01 2024-05-01
~~~

«Sys.Date()» gives today's date. For date-times use «as.POSIXct()», and for friendlier parsing use the **lubridate** package: «ymd("2024-03-01")», «year()», «month()».`,
        m: ['Forgetting that «strsplit()» returns a list. Take the first element with «[[1]]» before indexing words.', 'Using «sub()» when you meant to replace every match. «sub()» changes only the first; use «gsub()».', 'Printing a Date with «cat()». It shows the raw day count (such as 19783); wrap it in «format()» first.'],
        s: 'Use «grepl()», «grep()», «sub()», «gsub()» and «regmatches()» with regular expressions; «strsplit()» returns a list; «trimws()» and «formatC()» tidy text. Dates come from «as.Date("YYYY-MM-DD")», support arithmetic, and are shown with «format()». stringr and lubridate offer friendlier versions.',
        p: {
          task: 'Given a vector of moves in algebraic notation, count how many were captures (contain «x»), list the checks (end in «+»), and strip all «+» and «#» symbols. Then work out how many days lie between two tournament dates.',
          code: R`moves <- c("e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "Bb5+", "c6")
cat("Captures:", sum(grepl("x", moves)), "\n")
cat("Checks:", grep("\\+$", moves, value = TRUE), "\n")
cat(gsub("[+#]", "", moves), "\n")
cat(as.numeric(as.Date("2024-07-20") - as.Date("2024-07-06")), "days\n")`
        },
        q: [
          { k: 'out', code: R`x <- c("e4", "exd5", "Nf3", "Bxc6")
cat(sum(grepl("x", x)), "\n")`, o: ['2', '1', '4', 'TRUE'], a: 0, e: 'Two of the moves contain an x, and TRUE counts as 1.' },
          { k: 'out', code: R`cat(sub("o", "0", "rook"), gsub("o", "0", "rook"), "\n")`, o: ['r0ok r00k', 'r00k r00k', 'r0ok r0ok', 'rook r00k'], a: 0, e: '«sub()» replaces the first match only; «gsub()» replaces all of them.' },
          { k: 'out', code: R`parts <- strsplit("a,b,c", ",")[[1]]
cat(length(parts), parts[2], "\n")`, o: ['3 b', '1 b', '3 a,b,c', '5 ,'], a: 0, e: 'Splitting on commas gives three pieces; the second is "b".' },
          { k: 'out', code: R`d <- as.Date("2024-02-28")
cat(format(d + 1), format(d + 2), "\n")`, o: ['2024-02-29 2024-03-01', '2024-03-01 2024-03-02', '2024-02-29 2024-02-30', '19782 19783'], a: 0, e: '2024 is a leap year, so the day after 28 February is the 29th, then 1 March.' },
          { k: 'mc', q: 'What does «^» mean at the start of a regular expression?', o: ['The match must be at the start of the string', 'Raise to a power', 'Match any character', 'Not'], a: 0, e: '«^Nf» matches strings that begin with Nf; «$» anchors to the end.' },
          { k: 'fill', q: 'Turn the text into a Date.', code: 'd <- ___("2025-01-15")', a: ['as.Date'], e: '«as.Date()» parses YYYY-MM-DD text into a Date.' },
          { k: 'bug', code: R`line <- "e4 e5 Nf3"
moves <- strsplit(line, " ")
cat(moves[2], "\n")`, a: 2, e: '«strsplit()» returns a list containing one vector, so «moves[2]» is out of range. Take the vector with «[[1]]».', fix: 'moves <- strsplit(line, " ")[[1]]' }
        ]
      },
      {
        t: 'Debugging: browser(), traceback() and friends',
        b: R`
A **bug** is code that does not do what you meant. **Debugging** is the detective work of finding why.

### Step 1: read the error and find where it happened
After an error, «traceback()» shows the **call stack**: which function called which, with the most recent call at the top.

~~~r
f <- function(x) g(x)
g <- function(x) h(x)
h <- function(x) stop("deep problem")
f(1)
#> Error in h(x) : deep problem
traceback()
#> 4: stop("deep problem")
#> 3: h(x)
#> 2: g(x)
#> 1: f(1)
~~~

### Step 2: look inside with browser()
Put «browser()» inside a function. When R reaches it, it pauses and gives you a «Browse[1]>» prompt *inside* the function, where you can inspect variables.

~~~r
win_rate <- function(wins, games) {
  browser()            # execution pauses here
  rate <- wins / games
  round(rate * 100, 1)
}
win_rate(7, 0)
~~~

Commands at the «Browse» prompt:
- «n» — run the next line
- «s» — step into a function call
- «c» — continue running normally
- «f» — finish the current loop or function
- «where» — show the call stack
- «Q» — quit the debugger
- typing a variable name prints it

### Other tools
- «debug(fun)» enters the browser every time «fun» is called; «undebug(fun)» stops it. «debugonce(fun)» does it just once.
- «options(error = recover)» lets you choose which frame of the stack to inspect when an error happens.
- In **RStudio** and **Positron**, click in the margin next to a line number to set a **breakpoint**: a red dot that acts like «browser()».
- «options(warn = 2)» turns warnings into errors, so you can trace where a warning comes from.
- Tidyverse errors often suggest «rlang::last_trace()» for a clearer stack.

### Simple tools still work
A few «cat()» or «message()» lines showing values at key points, or «str(x)» to check what an object really is, solve a large share of bugs. Then make the smallest example that still shows the problem: often the bug becomes obvious while you shrink it.`,
        m: ['Leaving «browser()» or «debug()» calls in shared code, so it pauses unexpectedly for someone else.', 'Guessing and changing code at random instead of reading the error and the traceback first.', 'Debugging with a huge data set. Shrink to a tiny reproducible example; it is faster and often reveals the cause.'],
        s: 'Read the error, then use «traceback()» to see the call stack. Pause inside functions with «browser()», «debug()», «debugonce()» or IDE breakpoints, and step with «n», «s», «c», «f» and «Q». «options(error = recover)» and «options(warn = 2)» help with hard cases, and small reproducible examples help most of all.',
        p: {
          task: 'The function below should return the average of the non-missing scores but returns NA. Add «browser()» at the top, call it, and use «n» and variable names at the Browse prompt to find the problem. Then fix it and remove «browser()».',
          code: R`average_score <- function(scores) {
  browser()
  total <- sum(scores)
  count <- sum(!is.na(scores))
  total / count
}
average_score(c(1, NA, 0.5, 1))`
        },
        q: [
          { k: 'out', code: R`f <- function(x) {
  cat("x is", x, "\n")
  x * 2
}
y <- f(f(3))
cat(y, "\n")`, o: ['x is 3\nx is 6\n12', 'x is 6\nx is 3\n12', 'x is 3\n12', '12'], a: 0, e: 'The outer call needs its argument, so the inner «f(3)» runs first (printing 3 and returning 6). The outer call then prints 6 and returns 12.' },
          { k: 'mc', q: 'What does «traceback()» show after an error?', o: ['The chain of function calls that led to the error', 'The values of all variables', 'A list of installed packages', 'The last 10 lines of output'], a: 0, e: 'It prints the call stack, most recent call first.' },
          { k: 'mc', q: 'At the «Browse[1]>» prompt, which command runs the next line?', o: ['«n»', '«c»', '«Q»', '«s»'], a: 0, e: '«n» is next, «c» continues, «Q» quits and «s» steps into a call.' },
          { k: 'mc', q: 'Which function enters the debugger the next time a function is called, but only once?', o: ['«debugonce()»', '«traceback()»', '«stopifnot()»', '«undebug()»'], a: 0, e: '«debugonce(fun)» flags «fun» for a single debugging session.' },
          { k: 'fill', q: 'Pause execution at this line and open the interactive debugger.', code: R`check <- function(x) {
  ___()
  x + 1
}`, a: ['browser'], e: '«browser()» stops and opens the Browse prompt inside the function.' },
          { k: 'bug', code: R`average_score <- function(scores) {
  total <- sum(scores)
  count <- sum(!is.na(scores))
  total / count
}
cat(average_score(c(1, NA, 0.5)), "\n")`, a: 2, e: '«sum()» of a vector containing NA is NA. The count already ignores NA, so the sum must too.', fix: '  total <- sum(scores, na.rm = TRUE)' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`df <- data.frame(p = c("A", "B", "C"), s = c(3, 1, 2))
cat(df[order(df$s, decreasing = TRUE), "p"], "\n")`, o: ['A C B', 'B C A', 'A B C', '3 2 1'], a: 0, e: 'Sorting by s from largest to smallest gives 3 (A), 2 (C), 1 (B).' },
      { k: 'out', code: R`df <- data.frame(x = 1:5)
cat(nrow(df[df$x %% 2 == 1, , drop = FALSE]), "\n")`, o: ['3', '2', '5', '1'], a: 0, e: 'Rows with x = 1, 3 and 5 are odd.' },
      { k: 'out', code: R`cat(vapply(list(1:3, 4:6), length, integer(1)), "\n")`, o: ['3 3', '6', '1 2 3 4 5 6', '2'], a: 0, e: 'Each element of the list has length 3.' },
      { k: 'out', code: R`r <- tryCatch(stop("bad"), error = function(e) "fixed", finally = cat("end\n"))
cat(r, "\n")`, o: ['end\nfixed', 'fixed\nend', 'bad\nend', 'end'], a: 0, e: '«finally» runs as «tryCatch()» finishes, before the next line prints the stored result.' },
      { k: 'out', code: R`cat(toupper(gsub("-", "", "o-o-o")), "\n")`, o: ['OOO', 'O-O-O', 'ooo', 'OO-O'], a: 0, e: '«gsub()» removes every dash, then «toupper()» makes capitals.' },
      { k: 'mc', q: 'Which function summarises a column by group with a formula like «points ~ club»?', o: ['«aggregate()»', '«merge()»', '«rbind()»', '«strsplit()»'], a: 0, e: '«aggregate(points ~ club, data, FUN)» applies FUN to each group.' },
      { k: 'mc', q: 'Why prefer RStudio/Positron projects or «here::here()» over «setwd()»?', o: ['Paths stay relative to the project, so code runs on any computer', 'setwd() is not part of R', 'They make CSV files smaller', 'They install packages automatically'], a: 0, e: 'Absolute paths in «setwd()» only exist on your own machine.' },
      { k: 'mc', q: 'What does «tapply(x, g, mean)» do?', o: ['Computes the mean of x within each group of g', 'Applies mean to each row of a matrix', 'Returns a list of means', 'Runs mean in parallel'], a: 0, e: '«tapply()» groups the values of x by g and applies the function.' },
      { k: 'mc', q: 'After an error, which function shows the call stack?', o: ['«traceback()»', '«browser()»', '«sessionInfo()»', '«warnings()»'], a: 0, e: '«traceback()» lists the calls leading to the most recent error.' },
      { k: 'fill', q: 'Read the file games.csv into a data frame using base R.', code: 'games <- ___("games.csv")', a: ['read.csv', 'utils::read.csv'], e: '«read.csv()» reads comma-separated files.' },
      { k: 'fill', q: 'Call jsonlite\'s fromJSON without loading the package.', code: 'jsonlite___fromJSON(txt)', a: ['::'], e: '«pkg::fun» calls one exported function from a package.' },
      { k: 'bug', code: R`players <- data.frame(name = c("Ada", "Boris"), rating = c(1500, 1720))
players$rating_k <- players$rating / 1000
top <- players[players$rating == max(players$rating)]
cat(top$name, "\n")`, a: 3, e: 'Without a comma the condition selects columns, which fails. Add the comma to select rows.', fix: 'top <- players[players$rating == max(players$rating), ]' },
      { k: 'bug', code: R`d1 <- as.Date("2024-01-10")
d2 <- "2024-01-20"
days <- as.numeric(d2 - d1)
cat(days, "\n")`, a: 2, e: '«d2» is plain text, so subtracting a Date from it fails. Convert it with «as.Date()».', fix: 'd2 <- as.Date("2024-01-20")' }
    ]
  });
})();
