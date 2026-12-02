/* R — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'The tidyverse and the pipe',
        b: R`
The **tidyverse** is a family of packages that share one design: data in tidy tables, functions named with verbs, and the data as the first argument. Install the whole family with «install.packages("tidyverse")»; «library(tidyverse)» loads the core members:

- **dplyr** — transform tables (filter, select, mutate, summarise…)
- **tidyr** — reshape and tidy tables
- **ggplot2** — charts
- **readr** — read CSV and other text files
- **tibble** — a modern data frame that prints neatly
- **stringr**, **forcats**, **lubridate** — strings, factors, dates
- **purrr** — functional programming tools

### The pipe
The **pipe** passes the value on its left as the first argument of the function on its right. Since R 4.1 it is built in as «|>». The older «%>%» comes from the magrittr package and works the same way in everyday code.

~~~r
# without a pipe: read inside-out
cat(round(sqrt(sum(c(1, 4, 9))), 2), "\n")   # 3.74

# with a pipe: read top to bottom, like a list of moves
c(1, 4, 9) |>
  sum() |>
  sqrt() |>
  round(2)          # 3.74
~~~

«x |> f(y)» means exactly «f(x, y)». The right-hand side must be a function **call** with brackets: «x |> sqrt()», not «x |> sqrt».

### Placing the value elsewhere
When the piped value should go into a *named* argument that is not first, the native pipe uses the placeholder «_» (R 4.2+). magrittr uses «.».

~~~r
mtcars |> lm(mpg ~ wt, data = _)    # native pipe placeholder
# mtcars %>% lm(mpg ~ wt, data = .) # magrittr equivalent
~~~

### Base R or tidyverse?
Both are real, professional R. Base R has no dependencies and is stable for decades, which matters in packages. The tidyverse is consistent and very readable for analysis scripts. Good R programmers read both fluently; this rank shows them side by side.

~~~r
# base R
mtcars[mtcars$cyl == 4, c("mpg", "hp")]
# dplyr
library(dplyr)
mtcars |> filter(cyl == 4) |> select(mpg, hp)
~~~

A **tibble** is the tidyverse data frame. It prints only the first rows and shows each column's type, never turns text into factors, and complains instead of guessing when you ask for a column that does not exist.`,
        m: ['Writing «x |> sqrt» without brackets. The native pipe needs a function call: «x |> sqrt()».', 'Ending a line with nothing and starting the next with «|>». R thinks the first line is finished; put the pipe at the *end* of the line.', 'Using the magrittr «.» placeholder with the native pipe. «|>» uses «_», and only for a named argument.'],
        s: 'The tidyverse (dplyr, tidyr, ggplot2, readr, tibble, stringr, forcats, lubridate, purrr) shares a consistent, data-first design. The pipe «|>» (or magrittr\'s «%>%») turns «f(x, y)» into «x |> f(y)», so steps read top to bottom. Use «_» as the native placeholder for named arguments. Base R and tidyverse are both worth knowing.',
        p: {
          task: 'Rewrite the nested expression «round(mean(sqrt(c(16, 25, 36, 49))), 1)» as a pipe chain, one step per line. Then use dplyr and a pipe to keep cars from «mtcars» with more than 25 miles per gallon and print how many there are.',
          code: R`c(16, 25, 36, 49) |>
  sqrt() |>
  mean() |>
  round(1)

library(dplyr)
efficient <- mtcars |> filter(mpg > 25)
cat(nrow(efficient), "\n")`
        },
        q: [
          { k: 'out', code: R`res <- c(1, 4, 9) |> sqrt() |> sum()
cat(res, "\n")`, o: ['6', '14', '3.741657', '1 2 3'], a: 0, e: 'The square roots are 1, 2 and 3; their sum is 6.' },
          { k: 'out', code: R`x <- c(3, 1, 2) |> sort() |> rev()
cat(x, "\n")`, o: ['3 2 1', '1 2 3', '2 1 3', '3 1 2'], a: 0, e: 'Sort gives 1 2 3, then «rev()» reverses it.' },
          { k: 'mc', q: 'What does «x |> f(y)» mean?', o: ['«f(x, y)»', '«f(y, x)»', '«x(f, y)»', '«f(y)(x)»'], a: 0, e: 'The left side becomes the first argument.' },
          { k: 'mc', q: 'Which tidyverse package is used mainly for charts?', o: ['ggplot2', 'dplyr', 'tidyr', 'readr'], a: 0, e: 'ggplot2 implements the grammar of graphics.' },
          { k: 'fill', q: 'Use the native pipe placeholder to send «mtcars» into the «data» argument.', code: 'mtcars |> lm(mpg ~ wt, data = ___)', a: ['_'], e: 'The native pipe uses «_» for a named argument (R 4.2+).' },
          { k: 'bug', code: R`scores <- c(4, 9, 16)
total <- scores |> sqrt |> sum()
cat(total, "\n")`, a: 2, e: 'The native pipe needs a function call on the right. «sqrt» without brackets is a syntax error.', fix: 'total <- scores |> sqrt() |> sum()' }
        ]
      },
      {
        t: 'dplyr: verbs for data',
        b: R`
**dplyr** gives you a small set of verbs that each do one job on a data frame and return a new data frame:

- «filter()» — keep rows that match conditions
- «select()» — keep or drop columns
- «mutate()» — add or change columns
- «arrange()» — sort rows («desc()» for descending)
- «summarise()» — reduce many rows to one summary row
- «group_by()» — make the next verbs work per group
- «count()» — count rows per group

~~~r
library(dplyr)
games <- tibble(
  player = c("Ada", "Boris", "Cleo", "Ada", "Boris"),
  colour = c("white", "black", "white", "black", "white"),
  points = c(1, 0.5, 1, 0, 1)
)

games |>
  filter(colour == "white") |>
  arrange(desc(points), player) |>
  select(player, points)
# Ada 1, Boris 1, Cleo 1

games |>
  group_by(player) |>
  summarise(games = n(), total = sum(points))
# Ada 2 games 1 point, Boris 2 games 1.5, Cleo 1 game 1
~~~

Inside the verbs you write bare column names: «points», not «games$points». This convenience is called **data masking**.

### mutate and friends
~~~r
games |>
  mutate(result = if_else(points == 1, "win", "not win"),
         pct = points * 100) |>
  count(result)
# not win 2, win 3

# group without group_by, using .by (dplyr 1.1+)
games |> summarise(avg = mean(points), .by = colour)

# apply one function to many columns
mtcars |> summarise(across(c(mpg, hp), mean))
~~~

### Joins
- «left_join(x, y, by = "player")» — keep every row of x, add matching columns from y.
- «inner_join()» — only rows found in both.
- «anti_join()» — rows of x with **no** match in y (great for finding gaps).

### pull and the end of the chain
«pull(col)» takes one column out as a plain vector, handy at the end of a chain:

~~~r
best <- games |> filter(points == 1) |> pull(player) |> unique()
cat(best, "\n")   # Ada Cleo Boris
~~~`,
        m: ['Forgetting to save the result. dplyr verbs return a new table; «games |> filter(...)» alone does not change «games».', 'Using «=» instead of «==» inside «filter()». dplyr gives a helpful error, but it is a common slip.', 'Forgetting «ungroup()» after «group_by()» + «mutate()», so later steps still work per group and give surprising results.'],
        s: 'dplyr verbs (filter, select, mutate, arrange, summarise, group_by, count) each do one job and chain with the pipe. Column names are written bare thanks to data masking. Use «.by» or «group_by()» for groups, «across()» for many columns, the join family to combine tables and «pull()» to extract a vector.',
        p: {
          task: 'Using «mtcars», find the average miles per gallon and horsepower for each number of cylinders, sorted from most to least efficient. Then count how many cars have each number of gears.',
          code: R`library(dplyr)
mtcars |>
  group_by(cyl) |>
  summarise(mpg = mean(mpg), hp = mean(hp), cars = n()) |>
  arrange(desc(mpg))
mtcars |> count(gear)`
        },
        q: [
          { k: 'out', code: R`library(dplyr)
df <- data.frame(p = c("A", "B", "C", "D"), pts = c(3, 5, 4, 2))
res <- df |> filter(pts >= 3) |> arrange(desc(pts)) |> pull(p)
cat(res, "\n")`, o: ['B C A', 'A B C', 'A C B', 'B C A D'], a: 0, e: 'D is filtered out (2 < 3); the rest are sorted by points from high to low: 5, 4, 3.' },
          { k: 'out', code: R`library(dplyr)
df <- data.frame(club = c("N", "S", "N", "S"), pts = c(3, 5, 4, 1))
res <- df |> group_by(club) |> summarise(total = sum(pts)) |> pull(total)
cat(res, "\n")`, o: ['7 6', '6 7', '13', '3 5 4 1'], a: 0, e: 'Club N has 3 + 4 = 7 and club S has 5 + 1 = 6. Groups come out in sorted order.' },
          { k: 'mc', q: 'Which dplyr verb adds a new column?', o: ['«mutate()»', '«select()»', '«filter()»', '«arrange()»'], a: 0, e: '«mutate()» creates or changes columns.' },
          { k: 'mc', q: 'Which join returns the rows of x that have no match in y?', o: ['«anti_join()»', '«left_join()»', '«inner_join()»', '«full_join()»'], a: 0, e: '«anti_join()» is ideal for finding missing matches.' },
          { k: 'fill', q: 'Sort from highest rating to lowest.', code: 'players |> arrange(___(rating))', a: ['desc', 'dplyr::desc'], e: '«desc()» reverses the sort order.' },
          { k: 'bug', code: R`library(dplyr)
games <- data.frame(player = c("Ada", "Boris"), points = c(1, 0))
winners <- games |> filter(points = 1)
cat(nrow(winners), "\n")`, a: 3, e: '«=» inside «filter()» is a named argument, not a comparison, and dplyr stops with an error. Use «==».', fix: 'winners <- games |> filter(points == 1)' }
        ]
      },
      {
        t: 'tidyr: tidy data',
        b: R`
**Tidy data** follows three simple rules:

1. Each **variable** is a column.
2. Each **observation** is a row.
3. Each **value** is a single cell.

Most tidyverse tools expect tidy data. Real data often is not tidy, and **tidyr** fixes it.

### Wide to long: pivot_longer()
A tournament table with one column per round is *wide*. For analysis you usually want one row per player per round:

~~~r
library(tidyr)
wide <- data.frame(
  player = c("Ada", "Boris"),
  round1 = c(1, 0),
  round2 = c(0.5, 1)
)
long <- pivot_longer(wide, cols = c(round1, round2),
                     names_to = "round", values_to = "points")
cat(nrow(long), "\n")      # 4
cat(long$round, "\n")      # round1 round2 round1 round2
cat(long$points, "\n")     # 1 0.5 0 1
~~~

### Long to wide: pivot_wider()
The reverse, useful for presenting a table to people:

~~~r
back <- pivot_wider(long, names_from = round, values_from = points)
cat(ncol(back), "\n")      # 3  (player, round1, round2)
~~~

### Splitting and cleaning
~~~r
games <- data.frame(id = 1:3, result = c("1-0", "0-1", "1/2-1/2"))
games |>
  separate_wider_delim(result, delim = "-", names = c("white", "black"))
# white: "1" "0" "1/2"   black: "0" "1" "1/2"

scores <- data.frame(player = c("Ada", "Boris", "Cleo"), pts = c(3, NA, 4))
drop_na(scores)                        # removes Boris's row
replace_na(scores, list(pts = 0))      # Boris gets 0
~~~

Other helpers: «unite()» glues columns together, «fill()» copies values down into blanks, «complete()» adds missing combinations (for example, a round a player skipped), and «unnest()» expands list-columns.

Older code uses «gather()», «spread()» and «separate()». They still work, but the newer functions above are recommended.`,
        m: ['Keeping data wide (one column per year or round) and then struggling to plot or summarise it. Pivot it longer first.', 'Forgetting that the column names in «names_to» and «values_to» are strings, but the columns in «cols» are bare names.', 'Dropping rows with «drop_na()» without checking how many disappear. Missing data can bias results; count it first.'],
        s: 'Tidy data has one variable per column, one observation per row and one value per cell. «pivot_longer()» turns wide tables long, «pivot_wider()» does the reverse, «separate_wider_delim()» splits a column, and «drop_na()», «replace_na()», «fill()» and «complete()» handle gaps.',
        p: {
          task: 'Build a wide table of three players with columns for three rounds. Pivot it longer, compute each player\'s total with dplyr, then pivot it back wider.',
          code: R`library(tidyr)
library(dplyr)
wide <- data.frame(player = c("Ada", "Boris", "Cleo"),
                   r1 = c(1, 0, 0.5), r2 = c(1, 1, 0), r3 = c(0, 0.5, 1))
long <- wide |> pivot_longer(r1:r3, names_to = "round", values_to = "pts")
long |> summarise(total = sum(pts), .by = player)
long |> pivot_wider(names_from = round, values_from = pts)`
        },
        q: [
          { k: 'out', code: R`library(tidyr)
wide <- data.frame(player = c("Ada", "Bo"), r1 = c(1, 0), r2 = c(0.5, 1))
long <- pivot_longer(wide, c(r1, r2), names_to = "round", values_to = "pts")
cat(nrow(long), long$pts, "\n")`, o: ['4 1 0.5 0 1', '4 1 0 0.5 1', '2 1 0.5 0 1', '4 0.5 1 1 0'], a: 0, e: 'Each of the 2 players gets one row per round, in order: Ada r1, Ada r2, Bo r1, Bo r2.' },
          { k: 'out', code: R`library(tidyr)
s <- data.frame(p = c("A", "B", "C"), x = c(3, NA, 4))
cat(nrow(drop_na(s)), sum(replace_na(s, list(x = 0))$x), "\n")`, o: ['2 7', '3 7', '2 NA', '3 NA'], a: 0, e: 'One row has NA, so 2 remain. Replacing NA with 0 makes the sum 3 + 0 + 4 = 7.' },
          { k: 'mc', q: 'Which is NOT one of the rules of tidy data?', o: ['Every table must be sorted', 'Each variable is a column', 'Each observation is a row', 'Each value is a single cell'], a: 0, e: 'Sorting has nothing to do with tidiness.' },
          { k: 'mc', q: 'Which function turns columns round1, round2, round3 into two columns «round» and «points»?', o: ['«pivot_longer()»', '«pivot_wider()»', '«unite()»', '«drop_na()»'], a: 0, e: 'Wide to long is «pivot_longer()».' },
          { k: 'fill', q: 'Spread the rounds back into separate columns.', code: 'long |> ___(names_from = round, values_from = points)', a: ['pivot_wider', 'tidyr::pivot_wider'], e: '«pivot_wider()» turns long data wide.' },
          { k: 'bug', code: R`library(tidyr)
wide <- data.frame(player = c("Ada", "Bo"), r1 = c(1, 0), r2 = c(0, 1))
long <- pivot_longer(wide, cols = c(r1, r2), names_to = round, values_to = "pts")
cat(nrow(long), "\n")`, a: 3, e: '«names_to» takes the new column\'s name as a string. Bare «round» refers to the base function «round», which is not a valid name.', fix: 'long <- pivot_longer(wide, cols = c(r1, r2), names_to = "round", values_to = "pts")' }
        ]
      },
      {
        t: 'ggplot2: the grammar of graphics',
        b: R`
**ggplot2** builds charts from parts, like sentences from grammar:

- **data** — a data frame
- **aesthetics** («aes()») — which columns map to x, y, colour, size…
- **geoms** — the shapes: points, lines, bars, boxes
- extras — labels, scales, facets (small multiples) and themes

You start with «ggplot()» and **add layers with «+»**.

~~~r
library(ggplot2)
ggplot(mtcars, aes(x = wt, y = mpg)) +
  geom_point() +
  labs(title = "Heavier cars use more fuel",
       x = "Weight (1000 lbs)", y = "Miles per gallon")
~~~

### Mapping versus setting
Inside «aes()» you **map** a column to a property. Outside «aes()» you **set** a fixed value.

~~~r
ggplot(mtcars, aes(x = wt, y = mpg, colour = factor(cyl))) +   # colour by cylinders
  geom_point(size = 3) +                                         # every point size 3
  geom_smooth(method = "lm", se = FALSE) +                       # a straight-line fit per group
  facet_wrap(~ am) +                                             # one panel per gearbox type
  theme_minimal()
~~~

### Common geoms
- «geom_point()» scatter plot, «geom_line()» line chart
- «geom_col()» bars whose height is a value you give; «geom_bar()» bars that **count** rows
- «geom_histogram()» distribution of one numeric variable
- «geom_boxplot()» compare distributions between groups

Save the last plot with «ggsave("plot.png", width = 6, height = 4)».

### Base R graphics
Base R has its own quick plotting functions, handy for a fast look:

~~~r
plot(mtcars$wt, mtcars$mpg)          # scatter plot
hist(mtcars$mpg, breaks = 10)        # histogram
barplot(table(mtcars$cyl))           # bar chart of counts
h <- hist(c(1, 2, 2, 3, 3, 3), breaks = 0:3, plot = FALSE)
cat(h$counts, "\n")                  # 1 2 3   the numbers behind the chart
~~~

Use base graphics for quick checks; use ggplot2 when the chart is going into a report.`,
        m: ['Joining layers with «|>» or «%>%» instead of «+». ggplot2 layers are added with «+».', 'Starting a new line with «+». R ends the expression at the line break; put «+» at the end of the line.', 'Putting a fixed colour inside «aes()», such as «aes(colour = "blue")». That maps a constant and gives a legend with the default red. Set it outside: «geom_point(colour = "blue")».'],
        s: 'ggplot2 builds charts from data, aesthetics («aes()»), geoms and extras, joined with «+». Map columns inside «aes()»; set fixed values outside. Use «geom_col()» for given heights, «geom_bar()» for counts, facets for small multiples and «ggsave()» to save. Base «plot()», «hist()» and «barplot()» are great for quick looks.',
        p: {
          task: 'Using «mtcars», draw a scatter plot of horsepower against miles per gallon, coloured by the number of cylinders, with a clear title and axis labels. Then draw a bar chart of how many cars have each number of gears and save it with «ggsave()».',
          code: R`library(ggplot2)
ggplot(mtcars, aes(x = hp, y = mpg, colour = factor(cyl))) +
  geom_point() +
  labs(title = "Power versus efficiency", x = "Horsepower", y = "MPG", colour = "Cylinders")

ggplot(mtcars, aes(x = factor(gear))) +
  geom_bar() +
  labs(x = "Gears", y = "Cars")
ggsave("gears.png", width = 6, height = 4)`
        },
        q: [
          { k: 'out', code: R`h <- hist(c(1, 2, 2, 3, 3, 3), breaks = 0:3, plot = FALSE)
cat(h$counts, "\n")`, o: ['1 2 3', '3 2 1', '6', '0 1 2 3'], a: 0, e: 'With breaks 0, 1, 2, 3 the bins (0,1], (1,2] and (2,3] hold one 1, two 2s and three 3s.' },
          { k: 'mc', q: 'How are layers added to a ggplot?', o: ['With «+»', 'With «|>»', 'With «%>%»', 'With «&»'], a: 0, e: 'ggplot2 uses «+» to add layers.' },
          { k: 'mc', q: 'What is the difference between «geom_bar()» and «geom_col()»?', o: ['geom_bar counts rows; geom_col uses a y value you supply', 'geom_col counts rows; geom_bar uses y values', 'geom_bar is horizontal only', 'They are identical'], a: 0, e: '«geom_bar()» uses «stat_count» by default.' },
          { k: 'mc', q: 'What does «aes(colour = factor(cyl))» do?', o: ['Maps the cylinder count to colour, one colour per group', 'Colours every point the same', 'Changes the data', 'Draws a legend only'], a: 0, e: 'Inside «aes()» a column is mapped to an aesthetic.' },
          { k: 'fill', q: 'Make one panel per value of «am».', code: 'p + ___(~ am)', a: ['facet_wrap', 'facet_grid'], e: '«facet_wrap(~ am)» draws small multiples.' },
          { k: 'bug', code: R`library(ggplot2)
ggplot(mtcars, aes(x = wt, y = mpg)) |>
  geom_point()`, a: 2, e: 'The pipe sends the plot into «geom_point()» as its mapping argument, which fails. Layers must be added with «+».', fix: 'ggplot(mtcars, aes(x = wt, y = mpg)) +' }
        ]
      },
      {
        t: 'Functional programming in R',
        b: R`
R is at heart a **functional** language: functions are values. You can store them, pass them to other functions and return them from functions.

### Functions that take functions
Base R has «Map()», «Filter()» and «Reduce()» (alongside the apply family):

~~~r
cat(unlist(Map(function(a, b) a * b, 1:3, 4:6)), "\n")   # 4 10 18
cat(Filter(function(m) nchar(m) > 2, c("e4", "Nf3", "exd5")), "\n")   # Nf3 exd5
cat(Reduce("+", 1:4), "\n")                            # 10
cat(Reduce("+", 1:4, accumulate = TRUE), "\n")         # 1 3 6 10
cat(do.call(paste, list("check", "mate", sep = "")), "\n")   # checkmate
~~~

### Functions that make functions
A **function factory** returns a new function that remembers the values it was made with (a **closure**):

~~~r
power <- function(n) {
  function(x) x^n
}
square <- power(2)
cube <- power(3)
cat(square(5), cube(2), "\n")   # 25 8
~~~

### purrr
**purrr** is the tidyverse toolkit for this style. Its «map» functions always return what their name promises:

~~~r
library(purrr)
games <- list(c(1, 0.5), c(0, 1, 1), c(1))
map(games, sum)                  # a list
cat(map_dbl(games, sum), "\n")   # 1.5 2 1
cat(map_int(games, length), "\n")   # 2 3 1
cat(map_chr(c("e4", "d4"), \(m) paste0(m, "!")), "\n")   # e4! d4!
cat(map2_dbl(1:3, 4:6, \(a, b) a + b), "\n")   # 5 7 9
cat(keep(1:6, \(x) x %% 2 == 0), "\n")         # 2 4 6
cat(reduce(1:4, \(acc, x) acc * x), "\n")      # 24
~~~

### Pure functions
A **pure function** depends only on its arguments and changes nothing outside itself. Pure functions are easy to test, safe to run in parallel and simple to reason about. Keep side effects (printing, writing files, changing globals) at the edges of your program.`,
        m: ['Using «map()» and then being surprised by a list. Use «map_dbl()», «map_chr()» or «map_int()» when you want a vector.', 'Forgetting that «Map()» returns a list too; wrap with «unlist()» or use «mapply()» or «purrr::map2_dbl()».', 'Writing functions that read or change global variables, which makes them impossible to reuse or test.'],
        s: 'Functions are values in R. «Map()», «Filter()», «Reduce()» and «do.call()» work with functions as arguments; function factories return closures that remember their environment. purrr\'s «map_*()» family returns typed results, and «keep()», «reduce()» and «map2_*()» cover common patterns. Prefer pure functions.',
        p: {
          task: 'Write a function factory «bonus_adder(b)» that returns a function adding «b» to any rating. Use it with «map_dbl()» to add 25 to a vector of ratings, use «keep()» to keep ratings above 1600, and use «Reduce()» to find the highest rating.',
          code: R`library(purrr)
bonus_adder <- function(b) function(r) r + b
add25 <- bonus_adder(25)
ratings <- c(1500, 1590, 1720)
new <- map_dbl(ratings, add25)
cat(new, "\n")
cat(keep(new, \(r) r > 1600), "\n")
cat(Reduce(max, new), "\n")`
        },
        q: [
          { k: 'out', code: R`cat(Reduce("+", 1:4, accumulate = TRUE), "\n")`, o: ['1 3 6 10', '10', '1 2 3 4', '4 7 9 10'], a: 0, e: 'With «accumulate = TRUE», Reduce keeps every running total.' },
          { k: 'out', code: R`power <- function(n) function(x) x^n
cube <- power(3)
cat(cube(2), "\n")`, o: ['8', '6', '9', '2'], a: 0, e: '«cube» remembers n = 3, so «cube(2)» is 2^3 = 8.' },
          { k: 'out', code: R`cat(Filter(function(x) x > 2, c(5, 1, 3, 2)), "\n")`, o: ['5 3', '1 2', 'TRUE FALSE TRUE FALSE', '3 5'], a: 0, e: '«Filter()» keeps elements where the function returns TRUE, in their original order.' },
          { k: 'mc', q: 'What does «purrr::map_dbl()» return?', o: ['A double (numeric) vector', 'Always a list', 'A data frame', 'A character vector'], a: 0, e: 'The suffix promises the output type.' },
          { k: 'mc', q: 'What is a closure?', o: ['A function that remembers the environment it was created in', 'A function with no arguments', 'The last line of a function', 'A function that closes files'], a: 0, e: 'Functions made by a factory keep access to the factory\'s variables.' },
          { k: 'fill', q: 'Combine all elements with a function, two at a time, to get the product 24.', code: '___(function(a, b) a * b, 1:4)', a: ['Reduce', 'purrr::reduce', 'reduce'], e: '«Reduce()» folds a list into one value.' },
          { k: 'bug', code: R`library(purrr)
lengths_of <- map(list("e4", "Nf3"), nchar)
total <- lengths_of + 1
cat(total, "\n")`, a: 2, e: '«map()» returns a list, and you cannot add 1 to a list. Use «map_int()» to get an integer vector.', fix: 'lengths_of <- map_int(list("e4", "Nf3"), nchar)' }
        ]
      },
      {
        t: 'Objects: S3, S4 and R6',
        b: R`
R has several object systems. That sounds confusing, but each has a clear place.

### S3: simple and everywhere
S3 is R's original, informal system. An S3 object is just a value with a **class attribute**. A **generic** function uses «UseMethod()» to call the right **method**, named «generic.class».

~~~r
new_piece <- function(name, value) {
  structure(list(name = name, value = value), class = "piece")
}
print.piece <- function(x, ...) {
  cat("<piece> ", x$name, " (worth ", x$value, ")\n", sep = "")
  invisible(x)
}
describe <- function(x, ...) UseMethod("describe")
describe.piece <- function(x, ...) paste("a piece called", x$name)
describe.default <- function(x, ...) "something else"

knight <- new_piece("knight", 3)
print(knight)              # <piece> knight (worth 3)
cat(describe(knight), "\n")   # a piece called knight
cat(describe(42), "\n")       # something else
~~~

A class can be a vector, which gives inheritance: «class = c("king", "piece")». Inside a method, «NextMethod()» calls the parent class's method. «print()», «summary()», «format()» and «plot()» are all S3 generics, which is why «summary()» works on so many kinds of object.

### S4: formal and strict
S4 declares classes with typed **slots**, validity checks and formal generics. It is used heavily in **Bioconductor**.

~~~r
setClass("Player", representation(name = "character", rating = "numeric"))
setGeneric("strength", function(p) standardGeneric("strength"))   # prints [1] "strength"
setMethod("strength", "Player", function(p) {
  if (p@rating >= 2500) "grandmaster" else "club"
})
ada <- new("Player", name = "Ada", rating = 1500)
cat(ada@name, strength(ada), "\n")   # Ada club
# new("Player", name = "Ada", rating = "high") fails: wrong slot type
~~~

Slots are read with «@». Newer code can use «slots = c(...)» instead of «representation()».

### R6: objects that change in place
The **R6** package gives classic object-oriented programming, like Python or Java: methods belong to the object, and objects are **references**, so changing one through any name changes it everywhere.

~~~r
library(R6)
Player <- R6Class("Player",
  public = list(
    name = NULL, rating = NULL,
    initialize = function(name, rating) {
      self$name <- name
      self$rating <- rating
    },
    win = function() {
      self$rating <- self$rating + 10
      invisible(self)              # allows chaining
    }
  )
)
ada <- Player$new("Ada", 1500)
ada$win()$win()
cat(ada$rating, "\n")   # 1520
~~~

### Which one?
- **S3** for most things, especially giving your data a nice «print()» and «summary()».
- **S4** when you need strict, validated classes or work in Bioconductor.
- **R6** when objects must hold changing state, such as a game engine, a connection or a Shiny module.

(There is also **S7**, a newer system designed by an R Consortium working group (including members of R Core, Bioconductor and the tidyverse team) as a successor to S3 and S4, available as a package.)`,
        m: ['Naming an S3 method with the wrong pattern. It must be «generic.class», for example «print.piece», or R will not find it.', 'Forgetting that R6 objects are references: «b <- a» does not copy; use «a$clone()» for an independent copy.', 'Printing inside a method but not returning «invisible(x)» from a print method, which breaks chaining and some tools.'],
        s: 'S3 objects are values with a class attribute; generics use «UseMethod()» to dispatch to «generic.class» methods, with «NextMethod()» for inheritance. S4 adds formal classes with typed slots («@») and is common in Bioconductor. R6 offers reference objects with methods and «self», ideal for changing state.',
        p: {
          task: 'Create an S3 class «game» with fields white, black and result. Write a «print.game» method that prints «White vs Black: 1-0», and a generic «winner()» with a method that returns the winner\'s name (or "draw").',
          code: R`new_game <- function(white, black, result) {
  structure(list(white = white, black = black, result = result), class = "game")
}
print.game <- function(x, ...) {
  cat(x$white, " vs ", x$black, ": ", x$result, "\n", sep = "")
  invisible(x)
}
winner <- function(x, ...) UseMethod("winner")
winner.game <- function(x, ...) {
  switch(x$result, "1-0" = x$white, "0-1" = x$black, "draw")
}
g <- new_game("Ada", "Boris", "0-1")
print(g)
cat(winner(g), "\n")`
        },
        q: [
          { k: 'out', code: R`describe <- function(x) UseMethod("describe")
describe.default <- function(x) "something"
describe.piece <- function(x) paste("piece:", x$name)
k <- structure(list(name = "king"), class = c("royal", "piece"))
cat(describe(k), "|", describe(42), "\n")`, o: ['piece: king | something', 'something | something', 'royal | something', 'piece: king | piece: 42'], a: 0, e: 'There is no «describe.royal», so dispatch moves to the next class, «piece». The number has no method, so «default» is used.' },
          { k: 'out', code: R`speak <- function(x) UseMethod("speak")
speak.piece <- function(x) "piece"
speak.king <- function(x) paste("king >", NextMethod())
k <- structure(list(), class = c("king", "piece"))
cat(speak(k), "\n")`, o: ['king > piece', 'king', 'piece', 'piece > king'], a: 0, e: '«speak.king» runs first, and «NextMethod()» calls «speak.piece».' },
          { k: 'out', code: R`library(R6)
Counter <- R6Class("Counter", public = list(
  n = 0,
  add = function() { self$n <- self$n + 1; invisible(self) }
))
a <- Counter$new()
b <- a
b$add()$add()
cat(a$n, "\n")`, o: ['2', '0', '1', 'An error'], a: 0, e: 'R6 objects are references: «a» and «b» are the same object, so both see n = 2.' },
          { k: 'mc', q: 'How do you read a slot called «rating» from an S4 object «p»?', o: ['«p@rating»', '«p$rating»', '«p[["rating"]]»', '«rating(p)» always'], a: 0, e: 'S4 slots use the «@» operator.' },
          { k: 'mc', q: 'Which object system suits an object whose state must change in place, like a running game?', o: ['R6', 'S3', 'S4', 'Factors'], a: 0, e: 'R6 objects are mutable references.' },
          { k: 'fill', q: 'Make «area» an S3 generic.', code: 'area <- function(shape, ...) ___("area")', a: ['UseMethod'], e: '«UseMethod()» dispatches to «area.<class>».' },
          { k: 'bug', code: R`p <- structure(list(name = "rook"), class = "piece")
print_piece <- function(x, ...) {
  cat("Piece:", x$name, "\n")
  invisible(x)
}
print(p)`, a: 2, e: 'S3 methods are found by the name «generic.class». «print_piece» is just an ordinary function, so «print(p)» shows the raw list.', fix: 'print.piece <- function(x, ...) {' }
        ]
      },
      {
        t: 'Writing a package with usethis and devtools',
        b: R`
Once you have useful functions, put them in a **package**. Even a private package gives you documentation, tests, dependency tracking and easy sharing. Two helper packages do the heavy lifting:

- **usethis** — creates and configures files for you
- **devtools** — loads, documents, tests, checks and installs your package

### Creating the skeleton
~~~r
usethis::create_package("~/code/chessstats")   # new project with the basic files
usethis::use_r("elo")              # creates R/elo.R
usethis::use_mit_license()         # adds a licence
usethis::use_package("dplyr")      # adds dplyr to Imports in DESCRIPTION
usethis::use_testthat()            # sets up tests/testthat/
usethis::use_git()                 # starts version control
~~~

The layout:
- «DESCRIPTION» — name, title, version, authors, licence and dependencies («Imports», «Suggests»)
- «NAMESPACE» — which functions are exported (generated for you)
- «R/» — your code
- «man/» — help pages (generated for you)
- «tests/testthat/» — tests

### Documenting with roxygen2
Write documentation as special «#'» comments right above each function. «@export» makes the function available to users.

~~~r
#' Expected score from the Elo formula
#'
#' @param ra Rating of player A.
#' @param rb Rating of player B.
#' @return The expected score of A, between 0 and 1.
#' @export
#' @examples
#' elo_expected(1500, 1500)
elo_expected <- function(ra, rb) {
  1 / (1 + 10^((rb - ra) / 400))
}
~~~

### The development loop
~~~r
devtools::load_all()    # load your package as if installed (Ctrl/Cmd+Shift+L)
devtools::document()    # turn roxygen comments into man/ pages and NAMESPACE
devtools::test()        # run the tests
devtools::check()       # run R CMD check: the full CRAN-style health check
devtools::install()     # install it into your library
~~~

### Rules inside a package
- Never call «library()» in package code. Declare dependencies in DESCRIPTION and call «dplyr::filter()», or use «@importFrom dplyr filter».
- Do not change global options or the working directory behind the user's back.
- Aim for «0 errors, 0 warnings, 0 notes» from «devtools::check()».

The free book *R Packages* by Hadley Wickham and Jennifer Bryan (r-pkgs.org) is the standard guide.`,
        m: ['Using «library(dplyr)» inside a package\'s R/ files. Packages declare dependencies in DESCRIPTION and use «pkg::fun» or roxygen «@importFrom».', 'Editing NAMESPACE or files in man/ by hand. They are generated by «devtools::document()» and your changes will be overwritten.', 'Forgetting «@export», so your function works with «load_all()» but users cannot see it after installing.'],
        s: 'Create packages with usethis («create_package()», «use_r()», «use_package()», «use_testthat()») and develop with devtools («load_all()», «document()», «test()», «check()», «install()»). DESCRIPTION lists metadata and dependencies; roxygen2 «#\'» comments generate help pages and NAMESPACE. Never call «library()» inside a package.',
        p: {
          task: 'Create a package called «chessstats» with usethis. Add a function «elo_expected()» in «R/elo.R» with roxygen documentation and «@export». Run «document()», «load_all()» and «check()» until there are no errors or warnings.',
          code: R`# In the console:
# usethis::create_package("~/code/chessstats")
# usethis::use_r("elo")
# then in R/elo.R:
#' Expected Elo score
#' @param ra,rb Ratings of the two players.
#' @export
elo_expected <- function(ra, rb) 1 / (1 + 10^((rb - ra) / 400))
# devtools::document(); devtools::load_all(); devtools::check()`
        },
        q: [
          { k: 'out', code: R`elo_expected <- function(ra, rb) 1 / (1 + 10^((rb - ra) / 400))
cat(elo_expected(1500, 1500), round(elo_expected(1900, 1500), 2), "\n")`, o: ['0.5 0.91', '0.5 0.09', '1 0.91', '0.5 0.5'], a: 0, e: 'Equal ratings give 1 / (1 + 1) = 0.5. A 400-point lead gives 1 / (1 + 0.1) ≈ 0.909, rounded to 0.91.' },
          { k: 'mc', q: 'Which file lists a package\'s name, version, licence and dependencies?', o: ['DESCRIPTION', 'NAMESPACE', 'README.md', '.Rprofile'], a: 0, e: 'DESCRIPTION holds the metadata, including Imports and Suggests.' },
          { k: 'mc', q: 'What does «devtools::check()» do?', o: ['Runs R CMD check: builds the package and runs tests, examples and many quality checks', 'Checks your spelling only', 'Uploads the package to CRAN', 'Formats your code'], a: 0, e: 'It is the same health check CRAN runs.' },
          { k: 'mc', q: 'How should package code use a function from dplyr?', o: ['List dplyr in Imports and call «dplyr::filter()» (or use @importFrom)', 'Put «library(dplyr)» at the top of each R file', 'Copy dplyr\'s source into R/', 'Call «install.packages("dplyr")» inside the function'], a: 0, e: 'Packages declare dependencies instead of attaching them.' },
          { k: 'fill', q: 'Generate help pages and NAMESPACE from roxygen comments.', code: 'devtools::___()', a: ['document'], e: '«devtools::document()» runs roxygen2.' },
          { k: 'bug', code: R`#' Add a bonus to a rating
#' @param r A rating.
#' export
add_bonus <- function(r) {
  r + 25
}`, a: 3, e: 'roxygen tags start with «@». Without it, «export» is just text and the function is not exported.', fix: "#' @export" }
        ]
      },
      {
        t: 'Testing with testthat',
        b: R`
A **test** is code that checks your code. Tests catch bugs early and let you change code without fear, a bit like checking every move for blunders before you press the clock. **testthat** is the standard R testing package.

### Setting up
~~~r
usethis::use_testthat(3)     # uses testthat's 3rd edition
usethis::use_test("elo")     # creates tests/testthat/test-elo.R
~~~

### Writing tests
Each «test_that()» block has a description and some **expectations**:

~~~r
test_that("equal ratings give an expected score of one half", {
  expect_equal(elo_expected(1500, 1500), 0.5)
})

test_that("the stronger player is expected to score more", {
  expect_gt(elo_expected(1800, 1500), 0.5)
  expect_lt(elo_expected(1500, 1800), 0.5)
  expect_equal(elo_expected(1800, 1500) + elo_expected(1500, 1800), 1)
})

test_that("bad input gives a clear error", {
  expect_error(parse_score("win"), "unknown score")
})
~~~

### Useful expectations
- «expect_equal(x, y)» — equal, allowing tiny floating-point differences
- «expect_identical(x, y)» — exactly the same, including type
- «expect_true()», «expect_false()»
- «expect_error()», «expect_warning()», «expect_message()» — optionally matching the text
- «expect_length()», «expect_type()», «expect_s3_class()»
- «expect_snapshot()» — records printed output or error messages in a file and compares future runs against it

### Why expect_equal and not ==?
~~~r
cat(0.1 + 0.2 == 0.3, "\n")                    # FALSE
cat(isTRUE(all.equal(0.1 + 0.2, 0.3)), "\n")   # TRUE
cat(identical(1L, 1), "\n")                    # FALSE: integer vs double
~~~

### Running tests
- «devtools::test()» runs all tests (Ctrl/Cmd+Shift+T in RStudio).
- «testthat::test_file("tests/testthat/test-elo.R")» runs one file.
- «devtools::check()» runs them too, along with everything else.
- «covr::package_coverage()» shows which lines your tests never touch.

Good tests are small, fast and independent, check edge cases (empty vectors, NA, zero) and have descriptions that read like sentences.`,
        m: ['Using «expect_identical()» on computed decimals. Tiny rounding errors make it fail; use «expect_equal()», which has a tolerance.', 'Writing one giant test that checks everything. When it fails you cannot tell what broke; keep each «test_that()» focused.', 'Only testing the happy path. Test NA, empty input, zero and invalid values too.'],
        s: 'Set up testthat with «usethis::use_testthat(3)» and «use_test()». Write «test_that()» blocks with expectations such as «expect_equal()», «expect_identical()», «expect_error()» and «expect_snapshot()». Run them with «devtools::test()» and measure coverage with covr. Use tolerance-based equality for decimals.',
        p: {
          task: 'Write a function «score_to_points(result)» that turns "1-0", "0-1" and "1/2-1/2" into the white player\'s points, and stops with an error for anything else. Write a test file with at least four expectations, including one «expect_error()».',
          code: R`score_to_points <- function(result) {
  switch(result,
    "1-0" = 1,
    "0-1" = 0,
    "1/2-1/2" = 0.5,
    stop("unknown result: ", result))
}

library(testthat)
test_that("results convert to white's points", {
  expect_equal(score_to_points("1-0"), 1)
  expect_equal(score_to_points("0-1"), 0)
  expect_equal(score_to_points("1/2-1/2"), 0.5)
  expect_error(score_to_points("2-0"), "unknown result")
})`
        },
        q: [
          { k: 'out', code: R`cat(0.1 + 0.2 == 0.3, isTRUE(all.equal(0.1 + 0.2, 0.3)), "\n")`, o: ['FALSE TRUE', 'TRUE TRUE', 'FALSE FALSE', 'TRUE FALSE'], a: 0, e: 'Binary rounding makes exact equality fail, but «all.equal()» allows a tiny tolerance, like «expect_equal()».' },
          { k: 'out', code: R`cat(identical(1L, 1), 1L == 1, "\n")`, o: ['FALSE TRUE', 'TRUE TRUE', 'FALSE FALSE', 'TRUE FALSE'], a: 0, e: '«identical()» also compares types (integer vs double); «==» compares values.' },
          { k: 'mc', q: 'Which expectation checks that code raises an error whose message contains «negative»?', o: ['«expect_error(f(-1), "negative")»', '«expect_equal(f(-1), "negative")»', '«expect_true(f(-1))»', '«expect_warning(f(-1))»'], a: 0, e: 'The second argument of «expect_error()» is a pattern matched against the message.' },
          { k: 'mc', q: 'What does «expect_snapshot()» do?', o: ['Saves the output to a file the first time and compares later runs with it', 'Takes a screenshot of a plot', 'Copies the package to CRAN', 'Times the code'], a: 0, e: 'Snapshot tests are ideal for printed output and error messages.' },
          { k: 'fill', q: 'Create a test file for the «elo» code.', code: 'usethis::___("elo")', a: ['use_test'], e: '«use_test("elo")» creates tests/testthat/test-elo.R.' },
          { k: 'bug', code: R`library(testthat)
test_that("small sums add up", {
  total <- 0.1 + 0.2
  expect_identical(total, 0.3)
})`, a: 4, e: '0.1 + 0.2 is stored as 0.30000000000000004, so an exact comparison fails. Use «expect_equal()», which allows a small tolerance.', fix: '  expect_equal(total, 0.3)' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`res <- c(16, 9) |> sqrt() |> rev()
cat(res, "\n")`, o: ['3 4', '4 3', '25', '9 16'], a: 0, e: 'Square roots are 4 and 3, then «rev()» reverses them.' },
      { k: 'out', code: R`library(dplyr)
df <- data.frame(p = c("A", "B", "C"), pts = c(1, 0, 1))
res <- df |> mutate(dbl = pts * 2) |> filter(dbl > 0) |> pull(p)
cat(res, "\n")`, o: ['A C', 'B', 'A B C', '2 2'], a: 0, e: 'A and C have 2 after doubling; B has 0 and is filtered out.' },
      { k: 'out', code: R`cat(unlist(Map(function(a, b) a + b, 1:3, c(10, 20, 30))), "\n")`, o: ['11 22 33', '66', '1 2 3 10 20 30', '11 21 31'], a: 0, e: '«Map()» walks both vectors together; «unlist()» turns the list into a vector.' },
      { k: 'out', code: R`area <- function(s) UseMethod("area")
area.square <- function(s) s$side^2
area.default <- function(s) NA
sq <- structure(list(side = 3), class = "square")
cat(area(sq), area(5), "\n")`, o: ['9 NA', '9 25', '6 NA', 'NA NA'], a: 0, e: 'The square method gives 3^2 = 9; a plain number falls back to the default.' },
      { k: 'mc', q: 'Which tidyr function turns one column per round into a «round» column and a «points» column?', o: ['«pivot_longer()»', '«pivot_wider()»', '«separate_wider_delim()»', '«complete()»'], a: 0, e: 'Wide to long is «pivot_longer()».' },
      { k: 'mc', q: 'In ggplot2, how do you give every point the same fixed colour?', o: ['Set it outside aes(): «geom_point(colour = "blue")»', 'Map it inside aes(): «aes(colour = "blue")»', 'Use «facet_wrap(~ blue)»', 'Pipe the plot into «colour()»'], a: 0, e: 'Fixed values go outside «aes()»; mappings go inside.' },
      { k: 'mc', q: 'Which object system is used heavily by Bioconductor and has formal, typed slots?', o: ['S4', 'S3', 'R6', 'Environments'], a: 0, e: 'S4 classes declare slots and validity checks.' },
      { k: 'mc', q: 'What does «devtools::load_all()» do?', o: ['Loads your package\'s code for interactive development without installing it', 'Installs every CRAN package', 'Loads all data files in a folder', 'Runs R CMD check'], a: 0, e: 'It simulates installing and attaching the package.' },
      { k: 'mc', q: 'Why use «expect_equal()» rather than «expect_identical()» for computed decimals?', o: ['It allows tiny floating-point differences', 'It is faster', 'expect_identical only works on strings', 'expect_equal also checks the type'], a: 0, e: '«expect_equal()» uses a tolerance; «expect_identical()» demands exact equality.' },
      { k: 'fill', q: 'Count the rows for each value of «result».', code: 'games |> ___(result)', a: ['count', 'dplyr::count'], e: '«count()» groups and counts in one step.' },
      { k: 'fill', q: 'Call the parent class\'s method from inside an S3 method.', code: R`print.king <- function(x, ...) {
  cat("The king!\n")
  ___()
}`, a: ['NextMethod'], e: '«NextMethod()» continues dispatch with the next class.' },
      { k: 'bug', code: R`library(ggplot2)
p <- ggplot(mtcars, aes(x = factor(cyl))) +
  geom_col() +
  labs(x = "Cylinders", y = "Cars")
print(p)`, a: 3, e: '«geom_col()» needs a y value; to count rows use «geom_bar()».', fix: '  geom_bar() +' },
      { k: 'bug', code: R`library(purrr)
ratings <- list(1500, 1720, 1610)
names_out <- map_dbl(ratings, \(r) paste("Rated", r))
cat(names_out, "\n")`, a: 3, e: 'The function returns text, but «map_dbl()» demands numbers, so it stops with an error. Use «map_chr()».', fix: 'names_out <- map_chr(ratings, \\(r) paste("Rated", r))' }
    ]
  });
})();
