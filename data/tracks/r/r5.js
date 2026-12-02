/* R — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('r', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style: the tidyverse style guide, lintr and styler',
        b: R`
Code is read far more often than it is written. A shared **style** makes R code easy to read for your team, your reviewers and your future self. Most of the R community follows the **tidyverse style guide** (style.tidyverse.org); Google's R style guide is based on it.

### The main rules
- Names in «snake_case»: «game_results», «elo_expected()». Functions are usually verbs.
- Assign with «<-», not «=».
- Spaces around «<-», «==», «+» and after commas; no spaces around «^», «:» and «::».
- Indent with 2 spaces; keep lines to about 80 characters.
- Write «TRUE» and «FALSE» in full, never «T» and «F».
- Use «return()» only for early returns; let the last expression be the result.
- Comments explain *why*, not *what*.

~~~r
# Hard to read
CalcScore=function(w,d){if(w+d==0)return(NA);x=(w+0.5*d)/(w+d);return(round(x*100,1))}

# Tidyverse style
calc_score <- function(wins, draws, games) {
  if (games == 0) {
    return(NA_real_)          # avoid dividing by zero for players with no games
  }
  round((wins + 0.5 * draws) / games * 100, 1)
}
~~~

### Why spacing and TRUE matter
These are not just looks. «x<-5» is an assignment, while «x < -5» is a comparison. And «T» is an ordinary variable that anyone can overwrite:

~~~r
T <- 0                              # someone reused T as a counter...
x <- c(1, NA, 3)
cat(mean(x, na.rm = T), "\n")       # NA   na.rm is now FALSE!
cat(mean(x, na.rm = TRUE), "\n")    # 2    TRUE cannot be overwritten
~~~

### Tools that do it for you
- **styler** formats code automatically: «styler::style_file("analysis.R")», «styler::style_pkg()», or the RStudio addin.
- **Air**, a newer, very fast formatter from Posit, is built into Positron and can be used from RStudio and the command line.
- **lintr** checks style *and* likely bugs (unused variables, «T»/«F», missing «seq_along()»...) without changing anything: «lintr::lint("analysis.R")», «lintr::lint_package()».
- «lintr::use_lintr()» creates a «.lintr» file to configure which linters run.

~~~bash
Rscript -e 'styler::style_dir("R")'
Rscript -e 'lintr::lint_dir("R")'
~~~

Let a formatter end style arguments in code review, and spend review time on design and correctness instead.`,
        m: ['Writing «x<-5» inside a condition when you meant «x < -5». Spaces around operators avoid this classic bug.', 'Using «T» and «F» as shortcuts. They are variables that can be overwritten; write «TRUE» and «FALSE».', 'Arguing about formatting in code review instead of running styler or Air automatically.'],
        s: 'Follow the tidyverse style guide: snake_case names, «<-», spaces around operators, 2-space indents, about 80-character lines, «TRUE»/«FALSE» in full. Format automatically with styler (or Posit\'s Air) and catch style issues and likely bugs with lintr.',
        p: {
          task: 'Take an old script of yours (or the messy «CalcScore» example), run «lintr::lint()» on it and read every message. Then run «styler::style_file()» and fix by hand anything lintr still reports, such as «T» or «1:length(x)».',
          code: R`# install.packages(c("lintr", "styler"))
writeLines("CalcScore=function(w,d){if(w+d==0)return(NA);(w+0.5*d)/(w+d)}", "messy.R")
lintr::lint("messy.R")
styler::style_file("messy.R")
cat(readLines("messy.R"), sep = "\n")`
        },
        q: [
          { k: 'out', code: R`T <- 0
x <- c(1, NA, 3)
cat(mean(x, na.rm = T), "\n")`, o: ['NA', '2', '0', 'An error'], a: 0, e: '«T» was overwritten with 0, so «na.rm» is FALSE and the NA makes the mean NA. Always write TRUE.' },
          { k: 'mc', q: 'Which name follows the tidyverse style guide?', o: ['«win_rate»', '«WinRate»', '«win.Rate»', '«WINRATE»'], a: 0, e: 'Variables and functions use snake_case.' },
          { k: 'mc', q: 'What is the difference between lintr and styler?', o: ['lintr reports problems; styler rewrites the code\'s formatting', 'lintr formats code; styler finds bugs', 'They are the same tool', 'styler runs tests'], a: 0, e: 'Linters analyse; formatters change layout.' },
          { k: 'mc', q: 'Which assignment operator does the tidyverse style guide prefer?', o: ['«<-»', '«=»', '«->»', '«<<-»'], a: 0, e: 'Use «<-» for assignment and «=» only for arguments.' },
          { k: 'fill', q: 'Reformat a whole package\'s code with styler.', code: 'styler::___()', a: ['style_pkg'], e: '«style_pkg()» styles every file in a package.' },
          { k: 'bug', code: R`x <- 3
if (x<-5) cat("x is below -5\n")
cat(x, "\n")`, a: 2, e: 'Without spaces «x<-5» assigns 5 to x, and the condition 5 counts as TRUE. The message prints wrongly and x becomes 5.', fix: 'if (x < -5) cat("x is below -5\\n")' }
        ]
      },
      {
        t: 'Continuous integration with GitHub Actions',
        b: R`
**Continuous integration** (CI) means every push and pull request is automatically checked on a clean machine. It catches "works on my computer" problems: a missing dependency, a test that needs a local file, a function that breaks on Windows.

### R CMD check on GitHub Actions
The **r-lib/actions** project provides ready-made GitHub Actions for R. usethis writes the workflow file for you:

~~~r
usethis::use_github_action("check-standard")   # R CMD check on Linux, macOS and Windows
usethis::use_github_action("test-coverage")    # coverage with covr
usethis::use_github_action("lint")             # lintr on every push
usethis::use_pkgdown_github_pages()            # build and publish a pkgdown website
~~~

A simplified check workflow, saved as «.github/workflows/R-CMD-check.yaml»:

~~~text
name: R-CMD-check
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: r-lib/actions/setup-r@v2
        with:
          use-public-rspm: true
      - uses: r-lib/actions/setup-r-dependencies@v2
        with:
          extra-packages: any::rcmdcheck
          needs: check
      - uses: r-lib/actions/check-r-package@v2
~~~

- «setup-r» installs R.
- «setup-r-dependencies» installs the packages listed in DESCRIPTION (using fast binary packages from Posit's public package manager).
- «check-r-package» runs R CMD check, including your tests.

### Running the same checks locally
~~~r
devtools::check()                              # the full check
rcmdcheck::rcmdcheck(args = "--no-manual", error_on = "warning")
covr::report()                                 # interactive coverage report
~~~

### Tests that work anywhere
CI machines do not have your files or settings. Keep test data inside the package and find it with «test_path()»:

~~~r
test_that("the sample PGN file loads", {
  path <- testthat::test_path("fixtures", "sample_games.csv")
  games <- read.csv(path)
  expect_equal(ncol(games), 4)
})
~~~

### Not only for packages
Analysis projects benefit too: a workflow can restore an renv library, render a Quarto report and publish it, so the report on the website always matches the code on «main». Add the status badge to your README so everyone can see the checks pass.`,
        m: ['Writing tests that read files from your own computer (such as «C:/Users/...»). They fail on CI; keep fixtures in «tests/testthat/» and use «test_path()».', 'Only running CI on one operating system for a package meant for everyone. «check-standard» covers Linux, macOS and Windows.', 'Ignoring NOTEs and warnings until there are many. Treat them as errors in CI («error_on = "warning"»).'],
        s: 'CI checks every push on a clean machine. r-lib/actions provides «setup-r», «setup-r-dependencies» and «check-r-package»; usethis writes workflows with «use_github_action("check-standard")», «"test-coverage"» and «"lint"». Run «devtools::check()» locally too, keep test data in the package with «test_path()», and add a status badge.',
        p: {
          task: 'In a package of yours on GitHub, run «usethis::use_github_action("check-standard")», commit and push. Watch the Actions tab until it passes. Then deliberately break a test, push to a new branch, open a pull request and see CI block it.',
          code: R`usethis::use_github_action("check-standard")
usethis::use_github_action("test-coverage")
# git add .github && git commit -m "Add CI" && git push`
        },
        q: [
          { k: 'mc', q: 'Which action installs R on a GitHub Actions runner?', o: ['«r-lib/actions/setup-r»', '«actions/setup-python»', '«r-lib/actions/check-r-package»', '«cran/install»'], a: 0, e: '«setup-r» installs R; «check-r-package» then runs the check.' },
          { k: 'mc', q: 'What does «usethis::use_github_action("check-standard")» set up?', o: ['A workflow that runs R CMD check on Linux, macOS and Windows', 'A CRAN submission', 'A Shiny server', 'A Docker image'], a: 0, e: 'It writes the standard multi-platform check workflow.' },
          { k: 'mc', q: 'Why use «testthat::test_path()» in tests?', o: ['It finds test files relative to the tests folder, so tests work on any machine', 'It makes tests faster', 'It skips tests on CI', 'It downloads data from CRAN'], a: 0, e: 'Hard-coded local paths fail on CI.' },
          { k: 'out', code: R`p <- file.path("tests", "testthat", "fixtures", "games.csv")
cat(basename(p), dirname(dirname(p)), "\n")`, o: ['games.csv tests/testthat', 'games.csv tests', 'fixtures tests/testthat', 'tests games.csv'], a: 0, e: '«basename()» is the last part; two «dirname()» calls remove «games.csv» and then «fixtures».' },
          { k: 'fill', q: 'Measure test coverage of a package.', code: '___::package_coverage()', a: ['covr'], e: 'covr computes which lines are run by the tests.' },
          { k: 'bug', code: R`test_that("games file has four columns", {
  games <- read.csv("C:/Users/ada/chess/games.csv")
  expect_equal(ncol(games), 4)
})`, a: 2, e: 'That path exists only on one laptop, so the test fails on CI and for everyone else. Ship the file as a fixture.', fix: '  games <- read.csv(test_path("fixtures", "games.csv"))' }
        ]
      },
      {
        t: 'Reports with Quarto and R Markdown',
        b: R`
A **literate** report mixes text and code. When you **render** it, the code runs and its results (numbers, tables, charts) are woven into the document. If the data changes, render again and every number updates. No more copy-pasting from the console into Word.

### Quarto
**Quarto** is Posit's open-source publishing system for R, Python and Julia. A Quarto file ends in «.qmd»:

~~~text
---
title: "Club championship 2025"
author: "Ada"
format: html
execute:
  echo: false
---

## Results

${"```"}{r}
#| label: fig-ratings
#| fig-cap: "Ratings of all players"
library(ggplot2)
games <- read.csv("games.csv")
ggplot(games, aes(white_elo)) + geom_histogram(bins = 20)
${"```"}

We analysed ${"`"}r nrow(games)${"`"} games.
~~~

- The **YAML header** between «---» lines sets the title and output format: «html», «pdf», «docx», «revealjs» slides and more.
- Code **chunks** start with ${"```"}{r}. Options go in «#|» comments: «echo: false» hides code, «label» and «fig-cap» name and caption figures.
- **Inline code** puts a live value into a sentence.

Render from the terminal, or with the Render button in RStudio and Positron:

~~~bash
quarto render report.qmd                 # creates report.html
quarto render report.qmd --to pdf
quarto preview report.qmd                # live preview while you edit
~~~

### Parameters
Make one report template for many inputs, such as one report per club or per year:

~~~r
quarto::quarto_render("report.qmd", execute_params = list(year = 2024))
~~~

### R Markdown
**R Markdown** («.Rmd», rendered with knitr and «rmarkdown::render()») came first and is still widely used. Quarto keeps almost the same chunk syntax, so moving is easy.

~~~r
rmarkdown::render("report.Rmd", params = list(year = 2024))
knitr::kable(head(mtcars[, 1:4]))   # a neat table in the rendered document
~~~

### Beyond single reports
Quarto also builds websites, books, presentations and dashboards. Many teams render reports in CI and publish them to GitHub Pages, Quarto Pub or Posit Connect.

### Formatting numbers for readers
~~~r
cat(format(1234567, big.mark = ","), "\n")             # 1,234,567
cat(sprintf("Win rate: %.1f%%", 100 * 7 / 9), "\n")    # Win rate: 77.8%
~~~`,
        m: ['Reading data with an absolute path in a report. Rendering on another machine (or in CI) fails; use paths relative to the project.', 'Typing numbers from the console into the text. Use inline code so they update when the data changes.', 'Doing a long computation in every render. Cache it, or save results with «saveRDS()» in a separate step (or use the targets package).'],
        s: 'Quarto («.qmd») and R Markdown («.Rmd») mix text and code and render to HTML, PDF, Word, slides and more. A YAML header sets options, code chunks use «#|» options, and inline code inserts live values. Use parameters for templated reports and render from the terminal, the IDE or CI.',
        p: {
          task: 'Write a Quarto report about any built-in data set (for example «mtcars»). Include a title, a paragraph with at least two inline values, one ggplot chart with a caption and one «knitr::kable()» table. Render it to HTML, then to Word.',
          code: R`# report.qmd body (inside a code chunk):
library(ggplot2)
ggplot(mtcars, aes(wt, mpg)) + geom_point()
knitr::kable(head(mtcars[, c("mpg", "cyl", "hp")]))
# then in the terminal: quarto render report.qmd`
        },
        q: [
          { k: 'out', code: R`cat(sprintf("Win rate: %.1f%%", 100 * 7 / 9), "\n")`, o: ['Win rate: 77.8%', 'Win rate: 77.8%%', 'Win rate: 77.7%', 'Win rate: 0.8%'], a: 0, e: '700/9 is 77.77…, which rounds to 77.8; «%%» prints a single percent sign.' },
          { k: 'out', code: R`cat(format(1234567, big.mark = ","), "\n")`, o: ['1,234,567', '1234567', '1.234567e+06', '1,234,567.00'], a: 0, e: '«big.mark» inserts a comma every three digits.' },
          { k: 'mc', q: 'Which command renders «report.qmd» from a terminal?', o: ['«quarto render report.qmd»', '«Rscript report.qmd»', '«R CMD check report.qmd»', '«knit report.qmd»'], a: 0, e: 'The Quarto command-line tool renders documents.' },
          { k: 'mc', q: 'How do you hide the code of a chunk but keep its output in Quarto?', o: ['Add «#| echo: false» to the chunk', 'Delete the chunk', 'Wrap the code in «invisible()»', 'Add «#| eval: false»'], a: 0, e: '«echo: false» hides code; «eval: false» would stop it running.' },
          { k: 'fill', q: 'Render an R Markdown file from R.', code: 'rmarkdown::___("report.Rmd")', a: ['render'], e: '«rmarkdown::render()» knits and converts the document.' },
          { k: 'bug', code: R`#| label: tbl-summary
#| echo: false
games <- read.csv("/home/ada/Desktop/games.csv")
knitr::kable(head(games))`, a: 3, e: 'An absolute path to one person\'s desktop breaks rendering anywhere else. Use a path relative to the project.', fix: 'games <- read.csv("data/games.csv")' }
        ]
      },
      {
        t: 'Interactive apps with Shiny',
        b: R`
**Shiny** turns R code into an interactive web app, with no HTML or JavaScript needed. Analysts use it for dashboards, calculators and tools that let colleagues explore data themselves.

### The shape of every app
An app has two parts:

- a **UI** (user interface) that describes inputs and outputs on the page
- a **server** function that computes outputs from inputs

~~~r
library(shiny)

ui <- fluidPage(
  titlePanel("Elo calculator"),
  numericInput("ra", "Your rating", value = 1500),
  numericInput("rb", "Opponent rating", value = 1500),
  textOutput("expected")
)

server <- function(input, output, session) {
  output$expected <- renderText({
    e <- 1 / (1 + 10^((input$rb - input$ra) / 400))
    paste0("Expected score: ", round(e, 2))
  })
}

shinyApp(ui, server)
~~~

Each input has an ID («"ra"») read as «input$ra»; each output has an ID filled by a «render*()» function: «renderText()» with «textOutput()», «renderPlot()» with «plotOutput()», «renderTable()» with «tableOutput()».

### Reactivity
Shiny is **reactive**: when an input changes, only the outputs that depend on it are recomputed, like a spreadsheet. Useful building blocks:

~~~r
server <- function(input, output, session) {
  games <- reactive({                       # a cached, reusable calculation
    read.csv("games.csv") |> subset(opening == input$opening)
  })
  output$n <- renderText(nrow(games()))     # call reactives like functions
  output$plot <- renderPlot(hist(games()$moves))

  observeEvent(input$reset, {               # run code when a button is clicked
    updateSelectInput(session, "opening", selected = "Sicilian")
  })
}
~~~

- «reactive()» — a value computed from inputs, cached until they change.
- «observeEvent()» — do something (a side effect) when an event happens.
- «req(input$x)» — wait until an input has a value.
- Inputs are read-only in the server; change them with «update*Input()» functions.

### Shipping an app
- **shinyapps.io** or **Posit Connect** — deploy with «rsconnect::deployApp()».
- **Shiny Server** or a Docker container on your own server.
- **Shinylive** — runs the whole app in the visitor's browser using webR, with no server at all (good for small apps).

Larger apps split into **modules**, use **bslib** for modern layouts and themes, and are tested with **shinytest2**.`,
        m: ['Reading «input$x» outside a reactive context (such as at the top of the server function). Shiny stops with an error; read inputs inside «render*()», «reactive()» or «observe*()».', 'Forgetting the brackets when using a reactive: «games» is the reactive object, «games()» is its value.', 'Mismatched IDs, such as «textOutput("result")» in the UI and «output$results» in the server, so nothing appears.'],
        s: 'A Shiny app has a UI (inputs and outputs) and a server that fills «output$id» with «render*()» functions using «input$id». Reactivity recomputes only what depends on changed inputs; use «reactive()», «observeEvent()», «req()» and «update*Input()». Deploy to shinyapps.io, Posit Connect, your own server or Shinylive.',
        p: {
          task: 'Build a Shiny app with a slider for the number of games (1 to 100) and a numeric input for the win percentage. Show the expected number of wins as text and a bar chart of wins, draws and losses (assume draws are 20%).',
          code: R`library(shiny)
ui <- fluidPage(
  sliderInput("n", "Games", min = 1, max = 100, value = 20),
  numericInput("pct", "Win %", value = 50, min = 0, max = 80),
  textOutput("wins"),
  plotOutput("bars")
)
server <- function(input, output, session) {
  counts <- reactive({
    w <- input$n * input$pct / 100
    d <- input$n * 0.2
    c(wins = w, draws = d, losses = input$n - w - d)
  })
  output$wins <- renderText(paste("Expected wins:", round(counts()[["wins"]], 1)))
  output$bars <- renderPlot(barplot(counts()))
}
shinyApp(ui, server)`
        },
        q: [
          { k: 'out', code: R`ra <- 1700
rb <- 1500
e <- 1 / (1 + 10^((rb - ra) / 400))
cat(paste0("Expected score: ", round(e, 2)), "\n")`, o: ['Expected score: 0.76', 'Expected score: 0.24', 'Expected score: 0.5', 'Expected score: 0.91'], a: 0, e: 'The difference is -200, so 10^(-0.5) ≈ 0.316 and 1 / 1.316 ≈ 0.76: the stronger player is expected to score about 76%.' },
          { k: 'mc', q: 'Which pair of functions displays text computed in the server?', o: ['«textOutput()» in the UI and «renderText()» in the server', '«plotOutput()» and «renderText()»', '«cat()» and «print()»', '«textInput()» and «renderTable()»'], a: 0, e: 'Each output function in the UI pairs with a matching render function.' },
          { k: 'mc', q: 'What does «reactive()» create?', o: ['A cached value that recomputes only when its inputs change', 'A new input widget', 'A web server', 'A one-time calculation that never updates'], a: 0, e: 'Reactive expressions are like spreadsheet cells.' },
          { k: 'mc', q: 'Which option runs a Shiny app entirely in the browser with no R server?', o: ['Shinylive', 'Posit Connect', 'Shiny Server', 'rsconnect'], a: 0, e: 'Shinylive uses webR (R compiled to WebAssembly).' },
          { k: 'fill', q: 'Run code whenever the button «go» is clicked.', code: '___(input$go, { message("clicked") })', a: ['observeEvent', 'shiny::observeEvent'], e: '«observeEvent()» reacts to an event with a side effect.' },
          { k: 'bug', code: R`server <- function(input, output, session) {
  output$total <- renderText({
    input$games * 2
  })
  input$games <- 10
}`, a: 5, e: 'Inputs are read-only in the server, so Shiny stops with an error. Change the widget with an update function.', fix: '  updateNumericInput(session, "games", value = 10)' }
        ]
      },
      {
        t: 'Statistics best practice',
        b: R`
R makes running a statistical test one line of code. That is exactly why it is easy to do statistics badly. Good practice matters as much as good code.

### Look before you test
Plot the data and summarise it first. Outliers, skew and missing values change which methods are sensible:

~~~r
x <- c(1, 2, 3, 4, 100)
cat(mean(x), median(x), "\n")   # 22 3   one outlier drags the mean
summary(mtcars$mpg)              # five-number summary plus the mean
~~~

### Models in R
R's model functions share a **formula** interface, «outcome ~ predictors», and a common set of helpers:

~~~r
fit <- lm(mpg ~ wt + hp, data = mtcars)    # linear regression
summary(fit)        # coefficients, standard errors, p-values, R-squared
confint(fit)        # 95% confidence intervals
predict(fit, newdata = data.frame(wt = 3, hp = 120))

t.test(mpg ~ am, data = mtcars)            # compare two group means
cor(mtcars$wt, mtcars$mpg)                 # correlation: about -0.87
# logistic regression for a yes/no outcome, such as "did white win?"
# glm(white_win ~ elo_diff, family = binomial, data = games)
~~~

«broom::tidy(fit)» turns model output into a tidy data frame for reports, and the **tidymodels** packages offer a consistent framework for machine learning.

### Reporting honestly
- A **p-value** is the probability of data at least this extreme *if there were no real effect*. It is not the probability that your hypothesis is true.
- Report **effect sizes and confidence intervals**, not just "p < 0.05". A tiny effect can be "significant" with enough data.
- **Multiple comparisons**: test 20 openings and about one will look "significant" by chance. Adjust with «p.adjust()».
- **Correlation is not causation.** Stronger players may play the Najdorf *and* win more, without the opening causing the wins.
- Decide your analysis before looking at the results. Trying many analyses until one "works" (p-hacking) produces false findings.
- Check model assumptions: «plot(fit)» shows residual diagnostics.
- For prediction, judge models on data they were **not** trained on (a test set or cross-validation).

~~~r
p <- c(0.01, 0.02, 0.04)
cat(p.adjust(p, method = "bonferroni"), "\n")   # 0.03 0.06 0.12
cat(p.adjust(p, method = "holm"), "\n")         # 0.03 0.04 0.04
~~~`,
        m: ['Treating p < 0.05 as proof. Report effect sizes and intervals, and remember that a p-value is not the probability the hypothesis is true.', 'Running many tests and reporting only the significant ones without correcting with «p.adjust()».', 'Swapping outcome and predictor in a formula: «lm(wt ~ mpg)» predicts weight from fuel use, not the other way round.'],
        s: 'Explore data before testing. R models use the formula «outcome ~ predictors» with helpers such as «summary()», «confint()», «predict()» and «broom::tidy()». Report effect sizes and confidence intervals, correct for multiple comparisons with «p.adjust()», separate correlation from causation, check assumptions and validate on unseen data.',
        p: {
          task: 'Using «mtcars», fit «lm(mpg ~ wt)», print the coefficients and 95% confidence intervals, and plot the residual diagnostics with «plot(fit)». Then compare manual and automatic gearboxes with «t.test(mpg ~ am, data = mtcars)» and write one honest sentence about what it shows (and does not show).',
          code: R`fit <- lm(mpg ~ wt, data = mtcars)
print(coef(fit))
print(confint(fit))
par(mfrow = c(2, 2)); plot(fit)
t.test(mpg ~ am, data = mtcars)`
        },
        q: [
          { k: 'out', code: R`x <- 1:5
y <- c(3, 5, 7, 9, 11)
fit <- lm(y ~ x)
cat(round(coef(fit), 2), "\n")`, o: ['1 2', '2 1', '0 2', '3 2'], a: 0, e: 'The points lie exactly on y = 1 + 2x, so the intercept is 1 and the slope is 2.' },
          { k: 'out', code: R`cat(p.adjust(c(0.01, 0.02, 0.04), method = "bonferroni"), "\n")`, o: ['0.03 0.06 0.12', '0.01 0.02 0.04', '0.0033 0.0067 0.0133', '0.03 0.04 0.04'], a: 0, e: 'Bonferroni multiplies each p-value by the number of tests, here 3.' },
          { k: 'out', code: R`x <- c(1, 2, 3, 4, 100)
cat(mean(x), median(x), "\n")`, o: ['22 3', '3 22', '22 22', '2.5 3'], a: 0, e: 'The outlier pulls the mean up to 110 / 5 = 22, but the median stays at the middle value, 3.' },
          { k: 'mc', q: 'What does a p-value of 0.03 mean?', o: ['If there were no real effect, data this extreme would appear about 3% of the time', 'There is a 3% chance the hypothesis is false', 'The effect is 3% large', 'There is a 97% chance the result will replicate'], a: 0, e: 'A p-value is computed assuming the null hypothesis is true.' },
          { k: 'mc', q: 'You test 20 openings for a link with winning and find one with p = 0.04. What is the best next step?', o: ['Adjust for multiple comparisons and seek new data to confirm', 'Publish it as a discovery', 'Remove the other 19 tests from the report', 'Lower the threshold to 0.05 to be safe'], a: 0, e: 'With 20 tests, one "significant" result is expected by chance.' },
          { k: 'fill', q: 'Fit a logistic regression for a yes/no outcome.', code: 'glm(win ~ elo_diff, family = ___, data = games)', a: ['binomial', 'binomial()', '"binomial"'], e: 'Logistic regression uses the binomial family.' },
          { k: 'bug', code: R`# Predict fuel economy (mpg) from weight (wt)
fit <- lm(wt ~ mpg, data = mtcars)
cat(round(coef(fit)[2], 2), "\n")`, a: 2, e: 'The outcome goes on the left of «~». This model predicts weight from mpg, the opposite of the comment.', fix: 'fit <- lm(mpg ~ wt, data = mtcars)' }
        ]
      },
      {
        t: 'Sharing your work safely',
        b: R`
### Documentation people will read
- A **README** with installation steps, a short example and status badges («usethis::use_readme_rmd()»).
- A **pkgdown** website built from your help pages and vignettes: «usethis::use_pkgdown()», then «pkgdown::build_site()».
- **Vignettes** (long-form guides): «usethis::use_vignette("getting-started")».
- A **NEWS.md** file listing changes in each version («usethis::use_news_md()»).

### Versions
R packages use version numbers like «1.2.3» (major.minor.patch). Bump them with «usethis::use_version("minor")». Compare versions with «package_version()», not as text:

~~~r
cat(package_version("1.2.10") > package_version("1.2.9"), "\n")   # TRUE
cat("1.2.10" > "1.2.9", "\n")    # FALSE: text compares character by character
~~~

### Releasing to CRAN
CRAN has real people reviewing submissions and a strict policy. Before submitting:

1. «devtools::check()» with 0 errors, 0 warnings and ideally 0 notes.
2. Check on other platforms: «devtools::check_win_devel()» and the R-hub service («rhub::rhub_check()»).
3. Explain anything unusual in «cran-comments.md» («usethis::use_cran_comments()»).
4. Submit with «devtools::submit_cran()» and answer the confirmation email.

Not every package belongs on CRAN. **R-universe** builds and serves packages straight from GitHub, and many companies run internal repositories with Posit Package Manager.

### Secrets
Never put passwords or API keys in code or Git. Keep them in a **.Renviron** file (open it with «usethis::edit_r_environ()»), which R reads at start-up, and read them with «Sys.getenv()»:

~~~r
key <- Sys.getenv("LICHESS_TOKEN", unset = NA)
if (is.na(key)) stop("Set LICHESS_TOKEN in your .Renviron file")
~~~

The **keyring** package stores secrets in the operating system's password manager.

### Other security habits
- **Never paste user input into SQL.** Use parameters with DBI: «dbGetQuery(con, "SELECT * FROM games WHERE player = ?", params = list(name))».
- Do not run «eval(parse(text = user_input))» on anything a user typed.
- Only load «.rds» and «.RData» files from sources you trust: loading them can run code, as a 2024 vulnerability (CVE-2024-27322, fixed in R 4.4.0) showed.
- Keep R and packages updated, and review what a new dependency pulls in.

### Code review
Review in small pull requests. Check that the code is correct, tested, reproducible (renv, seeds, relative paths) and readable. Let CI and the formatter handle style.`,
        m: ['Committing an API key in a script, even to a private repository. Use «.Renviron» or keyring and add «.Renviron» to «.gitignore».', 'Building SQL with «paste0()» and user input. Names like «O\'Kelly» break the query, and attackers can inject their own SQL; use parameters.', 'Comparing version numbers as strings, so «"1.10.0"» looks smaller than «"1.9.0"». Use «package_version()».'],
        s: 'Share work with a README, pkgdown site, vignettes and NEWS.md; version with major.minor.patch and «use_version()». Release to CRAN after a clean «check()», cross-platform checks and cran-comments, or use R-universe. Keep secrets in «.Renviron» or keyring, use parameterised SQL, avoid «eval(parse())» on input and only load trusted RDS files.',
        p: {
          task: 'Add a README, a pkgdown site and a NEWS.md to one of your packages. Move any secret in your code into «.Renviron» and read it with «Sys.getenv()». If your code builds SQL with «paste0()», rewrite it to use DBI parameters.',
          code: R`usethis::use_readme_rmd()
usethis::use_pkgdown()
usethis::use_news_md()
usethis::edit_r_environ()     # add: LICHESS_TOKEN=your-token-here
token <- Sys.getenv("LICHESS_TOKEN")
pkgdown::build_site()`
        },
        q: [
          { k: 'out', code: R`cat(package_version("1.2.10") > package_version("1.2.9"), "1.2.10" > "1.2.9", "\n")`, o: ['TRUE FALSE', 'TRUE TRUE', 'FALSE FALSE', 'FALSE TRUE'], a: 0, e: '«package_version()» compares numbers part by part (10 > 9). As text, "1" comes before "9", so the string comparison is FALSE.' },
          { k: 'out', code: R`key <- Sys.getenv("CC_DEMO_TOKEN_NOT_SET_42", unset = "missing")
cat(key, "\n")`, o: ['missing', 'NA', 'CC_DEMO_TOKEN_NOT_SET_42', 'An error'], a: 0, e: 'The variable is not set, so «Sys.getenv()» returns the «unset» value.' },
          { k: 'mc', q: 'Where should an API key for your R project live?', o: ['In .Renviron (not committed) or the system keyring, read with Sys.getenv()', 'In a comment at the top of the script', 'In the package DESCRIPTION', 'In the README so users can find it'], a: 0, e: 'Secrets must stay out of code and version control.' },
          { k: 'mc', q: 'Which package builds a documentation website from your package\'s help pages?', o: ['pkgdown', 'renv', 'lintr', 'data.table'], a: 0, e: '«pkgdown::build_site()» creates the site.' },
          { k: 'fill', q: 'Bump the minor version of your package.', code: 'usethis::use_version("___")', a: ['minor'], e: '«use_version("minor")» goes from 1.2.3 to 1.3.0.' },
          { k: 'bug', code: R`library(DBI)
name <- readline("Player: ")
res <- dbGetQuery(con, paste0("SELECT * FROM games WHERE player = '", name, "'"))
cat(nrow(res), "games\n")`, a: 3, e: 'Pasting input into SQL allows injection and breaks on names such as «O\'Kelly». Pass the value as a parameter.', fix: 'res <- dbGetQuery(con, "SELECT * FROM games WHERE player = ?", params = list(name))' }
        ]
      },
      {
        t: 'Interview questions for R developers',
        b: R`
R interviews for analyst, data scientist and R developer roles usually mix language knowledge, data manipulation and statistics. Here are classic questions with short model answers. Practise explaining them out loud.

### Language questions
- **What is the difference between «[», «[[» and «$»?** «[» returns a subset of the same type (a list stays a list). «[[» and «$» extract a single element; «$» uses partial name matching on lists, «[[» does not by default.
- **NA versus NULL?** NA is a missing value inside a vector (length 1). NULL is the absence of an object (length 0).
- **lapply, sapply or vapply?** lapply always returns a list; sapply simplifies when it can (unpredictable); vapply declares the output type, so it is safest in functions.
- **What is copy-on-modify?** Assigning does not copy; R copies when a shared object is modified. Environments, R6 objects and data.table «:=» are exceptions with reference semantics.
- **What is lazy evaluation?** Arguments are promises evaluated on first use; «force()» evaluates them early.
- **S3, S4 or R6?** S3 is simple and informal; S4 is formal with typed slots (Bioconductor); R6 gives mutable objects with reference semantics.

### Gotchas worth knowing
~~~r
x <- c()
cat(length(1:length(x)), length(seq_along(x)), "\n")   # 2 0
f <- factor(c("10", "5"))
cat(as.numeric(f), as.numeric(as.character(f)), "\n")    # 1 2 10 5
cat(0.1 + 0.2 == 0.3, isTRUE(all.equal(0.1 + 0.2, 0.3)), "\n")   # FALSE TRUE
cat(length(list(1, NULL, 3)), length(c(1, NULL, 3)), "\n")      # 3 2
~~~

### Data questions
- **How would you find the top 3 players by average score per club?** «group_by(club, player) |> summarise(avg = mean(score)) |> slice_max(avg, n = 3)» — and say what you would do with ties and missing values.
- **Reshape wide to long?** «tidyr::pivot_longer()».
- **Your script takes an hour; what do you do?** Profile with profvis, vectorise the hot spot, use data.table or arrow for big data, parallelise independent work, and only then consider Rcpp.

### Statistics questions
- Explain a p-value and a confidence interval in plain words.
- When would you use a median instead of a mean?
- How do you avoid overfitting? (Hold-out data, cross-validation, simpler models.)

### Show your work
A small public portfolio speaks loudly: a package on GitHub with tests and CI, a Quarto report, or a Shiny app. Interviewers often ask you to walk through code you wrote, so pick something you can explain line by line.

~~~r
# a live-coding favourite: reverse each word
reverse_words <- function(s) {
  words <- strsplit(s, " ")[[1]]
  rev_word <- function(w) paste(rev(strsplit(w, "")[[1]]), collapse = "")
  paste(vapply(words, rev_word, character(1)), collapse = " ")
}
cat(reverse_words("check mate"), "\n")   # kcehc etam
~~~`,
        m: ['Answering only with definitions. Interviewers want examples and trade-offs: when would you choose vapply over sapply, and why?', 'Forgetting edge cases in live coding: empty vectors, NA, ties and zero-length strings.', 'Claiming a statistical result proves causation, or explaining a p-value as the chance the hypothesis is true.'],
        s: 'Expect questions on «[» vs «[[», NA vs NULL, the apply family, copy-on-modify, lazy evaluation, object systems, factors and floating-point traps, plus data manipulation, performance and statistics. Answer with examples and trade-offs, handle edge cases, and back it up with a portfolio you can explain.',
        p: {
          task: 'Answer five of the questions in this lesson out loud in under a minute each, recording yourself. Then solve these in R without help: (1) return the second-largest unique value of a vector, (2) count how many words in a sentence start with a capital letter.',
          code: R`second_largest <- function(x) {
  u <- sort(unique(x), decreasing = TRUE)
  if (length(u) < 2) NA else u[2]
}
cat(second_largest(c(5, 9, 9, 3)), "\n")
count_capitals <- function(s) sum(grepl("^[A-Z]", strsplit(s, " ")[[1]]))
cat(count_capitals("Magnus beat Hikaru in Oslo"), "\n")`
        },
        q: [
          { k: 'out', code: R`cat(length(list(1, NULL, 3)), length(c(1, NULL, 3)), "\n")`, o: ['3 2', '3 3', '2 2', '2 3'], a: 0, e: 'A list keeps NULL as an element; «c()» drops it.' },
          { k: 'out', code: R`x <- 1:3
x[5] <- 9
cat(x, "\n")`, o: ['1 2 3 NA 9', '1 2 3 9', '1 2 3 0 9', 'An error'], a: 0, e: 'Assigning past the end extends the vector and fills the gap with NA.' },
          { k: 'out', code: R`x <- c(b = 2, a = 1, c = 3)
cat(names(sort(x)), "\n")`, o: ['a b c', 'b a c', 'c b a', '1 2 3'], a: 0, e: '«sort()» orders by value (1, 2, 3) and keeps the names: a, b, c.' },
          { k: 'mc', q: 'Why might «vapply()» be preferred over «sapply()» in production code?', o: ['Its output type is declared, so it is predictable and fails loudly', 'It is always parallel', 'It returns a data frame', 'It ignores NA values'], a: 0, e: '«sapply()» may return a list, vector or matrix depending on the input.' },
          { k: 'mc', q: 'Which statement about «[[» on a list is correct?', o: ['It extracts one element itself', 'It returns a smaller list', 'It always uses partial matching', 'It only works on data frames'], a: 0, e: '«[[» extracts; «[» subsets.' },
          { k: 'fill', q: 'Return the position of the largest value.', code: 'best <- ___(ratings)', a: ['which.max'], e: '«which.max()» gives the index of the first maximum.' },
          { k: 'bug', code: R`second_largest <- function(x) {
  u <- sort(unique(x))
  u[2]
}
cat(second_largest(c(5, 9, 9, 3)), "\n")`, a: 2, e: 'Sorting ascending puts the smallest first, so «u[2]» is the second smallest (5). Sort in decreasing order to get 5… no: to get 9 first and 5 second.', fix: '  u <- sort(unique(x), decreasing = TRUE)' }
        ]
      },
      {
        t: 'Capstone: analysing chess game data',
        b: R`
Time to put everything together in a real project: **an analysis of chess games**, from raw data to a published report and app. This is the kind of project that belongs in a portfolio.

### 1. Get the data
The **Lichess open database** (database.lichess.org) publishes every rated game played on Lichess each month as PGN files: millions of games with ratings, openings and results. Start with a small month or a filtered sample, convert it to CSV with a PGN tool (or a CRAN package such as bigchess), and keep the raw file untouched in «data-raw/».

### 2. Set up the project
~~~r
usethis::create_project("~/code/chess-analysis")
renv::init()
usethis::use_git()
# folders: data-raw/, data/, R/ (helper functions), analysis/, tests/
~~~

### 3. Clean and enrich
~~~r
library(dplyr)
games <- readr::read_csv("data-raw/games.csv") |>
  filter(!is.na(white_elo), !is.na(black_elo)) |>
  mutate(
    white_pts = case_when(result == "1-0" ~ 1, result == "0-1" ~ 0,
                          result == "1/2-1/2" ~ 0.5),
    elo_diff  = white_elo - black_elo,
    expected  = 1 / (1 + 10^(-elo_diff / 400))
  )
saveRDS(games, "data/games.rds")
~~~

### 4. Ask clear questions
- Does white really score more than 50%? By how much, with a confidence interval?
- How well does the Elo formula predict results? Compare «expected» with actual scores in rating-difference bins.
- Which openings score best for white at each rating level, after accounting for rating differences?
- Do faster time controls produce more decisive games?

~~~r
games |>
  summarise(white_score = mean(white_pts), games = n(), .by = opening) |>
  filter(games >= 100) |>
  arrange(desc(white_score))

model <- glm(white_pts == 1 ~ elo_diff, family = binomial, data = games)
ggplot2::ggplot(games, ggplot2::aes(elo_diff, white_pts)) +
  ggplot2::geom_smooth()
~~~

### 5. Make it solid
- Move helper functions such as «score_to_points()» into «R/» and test them with testthat.
- Set a seed for any sampling; snapshot packages with renv.
- Run lintr and styler; add a GitHub Actions workflow that renders the report.

### 6. Publish
- A **Quarto report** that tells the story with charts, tables and honest uncertainty (and «sessionInfo()» at the end).
- A small **Shiny app** where visitors pick a rating range and opening and see the results.
- A README explaining how to reproduce everything with «renv::restore()» and one render command.

Well done: you have gone from «print("Hello, World!")» to a complete, reproducible data project. That is checkmate.`,
        m: ['Editing the raw data by hand. Keep raw files untouched and do every change in code, so the analysis can be rerun.', 'Comparing openings without accounting for rating differences, then crediting the opening for what the stronger player achieved.', 'Reporting results from tiny groups (such as an opening played 5 times). Set a minimum sample size and show uncertainty.'],
        s: 'The capstone combines the whole course: get real data (such as the Lichess open database), set up a project with renv and Git, clean it with dplyr, ask clear questions, model honestly, test helper functions, automate checks with CI, and publish a Quarto report and a Shiny app that others can reproduce.',
        p: {
          task: 'Build the chess analysis project described in this lesson. Minimum version: 1,000+ games, a cleaning script, three questions answered with charts in a Quarto report, two tested helper functions, renv, and a GitHub repository with CI. Stretch goal: a Shiny app to explore openings by rating band.',
          code: R`score_to_points <- function(result) {
  pts <- c("1-0" = 1, "0-1" = 0, "1/2-1/2" = 0.5)[result]
  unname(pts)
}
games <- data.frame(result = c("1-0", "1/2-1/2", "0-1", "1-0"))
games$white_pts <- score_to_points(games$result)
cat("White scored", mean(games$white_pts) * 100, "%\n")`
        },
        q: [
          { k: 'out', code: R`games <- data.frame(
  result = c("1-0", "0-1", "1/2-1/2", "1-0"),
  opening = c("Sicilian", "French", "Sicilian", "French")
)
pts <- c("1-0" = 1, "0-1" = 0, "1/2-1/2" = 0.5)
games$white_pts <- unname(pts[games$result])
res <- tapply(games$white_pts, games$opening, mean)
cat(names(res), res, "\n")`, o: ['French Sicilian 0.5 0.75', 'Sicilian French 0.75 0.5', 'French Sicilian 1 1.5', 'French Sicilian 0.5 0.5'], a: 0, e: 'French games scored 0 and 1 (mean 0.5); Sicilian games scored 1 and 0.5 (mean 0.75). Groups are sorted alphabetically.' },
          { k: 'out', code: R`elo_diff <- c(0, 400, -400)
expected <- 1 / (1 + 10^(-elo_diff / 400))
cat(round(expected, 2), "\n")`, o: ['0.5 0.91 0.09', '0.5 0.09 0.91', '0.5 1 0', '0 0.91 0.09'], a: 0, e: 'Equal ratings give 0.5; +400 gives 1 / 1.1 ≈ 0.91; -400 gives 1 / 11 ≈ 0.09.' },
          { k: 'mc', q: 'Why keep the raw data file untouched in «data-raw/»?', o: ['So every cleaning step is in code and the analysis can be rerun from scratch', 'Because R cannot edit CSV files', 'To make the files smaller', 'Because CRAN requires it'], a: 0, e: 'Reproducibility depends on scripted, repeatable cleaning.' },
          { k: 'mc', q: 'An opening scores 70% for white. What should you check before calling it strong?', o: ['The sample size and whether white players in those games were higher rated', 'Only the p-value', 'Whether the opening has a famous name', 'Nothing; 70% is clearly strong'], a: 0, e: 'Small samples and rating differences can explain an apparently strong result.' },
          { k: 'fill', q: 'Turn result codes into points with a dplyr helper that checks conditions in order.', code: 'mutate(games, pts = ___(result == "1-0" ~ 1, result == "0-1" ~ 0, .default = 0.5))', a: ['case_when', 'dplyr::case_when'], e: '«case_when()» is the vectorised multi-branch if-else.' },
          { k: 'bug', code: R`games <- data.frame(result = c("1-0", "0-1", "1/2-1/2"))
pts <- c("1-0" = 1, "0-1" = 0, "1/2-1/2" = 0.5)
games$white_pts <- pts[games$results]
cat(mean(games$white_pts), "\n")`, a: 3, e: '«games$results» does not exist (the column is «result»), so it is NULL and the new column cannot be created. Use the correct column name.', fix: 'games$white_pts <- unname(pts[games$result])' }
        ]
      }
    ],
    exam: [
      { k: 'out', code: R`x <- c(5, NA, 7)
cat(mean(x, na.rm = TRUE), sum(is.na(x)), "\n")`, o: ['6 1', 'NA 1', '6 0', '4 1'], a: 0, e: 'Skipping NA, the mean of 5 and 7 is 6; one value is missing.' },
      { k: 'out', code: R`cat(sprintf("%s scored %.1f%%", "Ada", 62.456), "\n")`, o: ['Ada scored 62.5%', 'Ada scored 62.456%', 'Ada scored 62.4%', 'Ada scored 62.5%%'], a: 0, e: '«%.1f» rounds to one decimal place and «%%» prints one percent sign.' },
      { k: 'out', code: R`p <- c(0.001, 0.02, 0.3)
cat(sum(p.adjust(p, method = "bonferroni") < 0.05), "\n")`, o: ['1', '2', '3', '0'], a: 0, e: 'Adjusted values are 0.003, 0.06 and 0.9; only the first stays below 0.05.' },
      { k: 'out', code: R`v <- c("1.10.0", "1.9.0")
cat(as.character(max(package_version(v))), "\n")`, o: ['1.10.0', '1.9.0', '1.9', 'An error'], a: 0, e: 'Compared as versions (number by number), 10 > 9, so 1.10.0 is newer than 1.9.0; as plain strings "1.9.0" would win.' },
      { k: 'mc', q: 'Which tool reports style problems and likely bugs without changing the code?', o: ['lintr', 'styler', 'pkgdown', 'Quarto'], a: 0, e: 'lintr analyses; styler formats.' },
      { k: 'mc', q: 'Which GitHub Action runs R CMD check on your package?', o: ['«r-lib/actions/check-r-package»', '«r-lib/actions/setup-pandoc»', '«actions/checkout»', '«r-lib/actions/setup-r» alone'], a: 0, e: '«check-r-package» runs the check after R and dependencies are set up.' },
      { k: 'mc', q: 'In a Shiny server, where can you read «input$x»?', o: ['Inside reactive contexts such as render functions, reactive() and observers', 'Anywhere at the top of the server function', 'Only in the UI', 'Only after calling isolate() at the top level'], a: 0, e: 'Reading inputs outside a reactive context is an error.' },
      { k: 'mc', q: 'What is the main advantage of a Quarto report over copying results into a document?', o: ['Rendering reruns the code, so every number and chart stays in sync with the data', 'It makes R run faster', 'It hides the data from readers', 'It works only with Word'], a: 0, e: 'Literate documents regenerate results from code.' },
      { k: 'mc', q: 'Which practice keeps an API key safe?', o: ['Storing it in .Renviron and reading it with Sys.getenv()', 'Hard-coding it in a function default', 'Writing it in the package README', 'Saving it in an .rds file in the repository'], a: 0, e: 'Secrets stay out of code and version control.' },
      { k: 'fill', q: 'Show a live value inside a Quarto sentence.', code: 'We analysed `r ___(games)` games.', a: ['nrow'], e: 'Inline code such as «nrow(games)» inserts the current number of rows.' },
      { k: 'fill', q: 'Format a whole file with styler.', code: 'styler::___("analysis.R")', a: ['style_file'], e: '«style_file()» rewrites one file in tidyverse style.' },
      { k: 'bug', code: R`library(shiny)
ui <- fluidPage(numericInput("n", "Games", 10), textOutput("summary"))
server <- function(input, output, session) {
  output$summry <- renderText(paste("You chose", input$n, "games"))
}
shinyApp(ui, server)`, a: 4, e: 'The output ID is misspelled, so «textOutput("summary")» never receives anything. IDs must match exactly.', fix: '  output$summary <- renderText(paste("You chose", input$n, "games"))' },
      { k: 'bug', code: R`set.seed(7)
idx <- sample(nrow(mtcars), 20)
train <- mtcars[idx, ]
test <- mtcars[idx, ]
fit <- lm(mpg ~ wt, data = train)`, a: 4, e: 'The test set is the same rows as the training set, so any evaluation would be over-optimistic. Use the rows not in «idx».', fix: 'test <- mtcars[-idx, ]' }
    ]
  });
})();
