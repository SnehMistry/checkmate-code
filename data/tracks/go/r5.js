/* Go — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
- «gofmt» / «goimports» — always formatted.
- «go vet» — catches suspicious code; **staticcheck** and **golangci-lint** go further.
- «go test -race -cover ./...» in CI.
- «govulncheck» — known vulnerabilities in dependencies.
- Read **Effective Go** and the Go Code Review Comments wiki.

### Style
- Short, clear names («i», «r», «srv») in small scopes; descriptive names for exported APIs.
- Handle errors where they happen; add context with «fmt.Errorf("...: %w", err)».
- Document exported identifiers with comments starting with the name: «// Expected returns ...».
- Avoid «init()» magic and global state.
- Structured logging with «log/slog».

~~~go
logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
logger.Info("rating updated", "player", "Ada", "rating", 2820)
~~~

### What good Go looks like
~~~go
// Package elo calculates chess rating changes.
package elo

import (
    "errors"
    "fmt"
    "math"
)

// ErrBadRating reports a rating outside the allowed range.
var ErrBadRating = errors.New("rating out of range")

// Update returns the new rating after a game with the given score (1, 0.5 or 0).
func Update(rating, opponent int, score float64) (int, error) {
    if rating < 0 || opponent < 0 {
        return 0, fmt.Errorf("update %d vs %d: %w", rating, opponent, ErrBadRating)
    }
    exp := 1 / (1 + math.Pow(10, float64(opponent-rating)/400))
    return rating + int(math.Round(32*(score-exp))), nil
}
~~~

Notice the package doc comment, the exported sentinel error, a doc comment on every exported name, an early return for the error case, and error messages that are lowercase with no full stop, so they read well when wrapped.`,
        m: ['Unformatted code.', 'Swallowing errors.', 'Stuttering names like «elo.EloCalculator».'],
        s: 'gofmt, go vet, staticcheck/golangci-lint, race-tested CI, govulncheck, contextual errors and slog logging.',
        q: [
          { k: 'mc', q: 'Which tool checks dependencies for known vulnerabilities?', o: ['govulncheck', 'gofmt', 'go doc', 'go mod tidy'], a: 0, e: 'govulncheck uses the Go vulnerability database.' },
          { k: 'mc', q: 'Which standard package provides structured logging?', o: ['log/slog', 'fmt', 'os', 'expvar'], a: 0, e: 'slog (Go 1.21+).' },
          { k: 'mc', q: 'Why avoid the name elo.EloCalculator?', o: ['It stutters — elo.Calculator reads better', 'It is too short', 'Go forbids it', 'It is unexported'], a: 0, e: 'Package names already give context.' },
          {
            k: 'out',
            code: R`base := errors.New("rating out of range")
err := fmt.Errorf("load player: %w", fmt.Errorf("parse: %w", base))
fmt.Println(err, errors.Is(err, base))`,
            o: ['load player: parse: rating out of range true', 'load player: %w true', 'rating out of range false', 'load player: parse: rating out of range false'],
            a: 0,
            e: 'Each layer adds context; errors.Is follows the whole chain down to base.'
          },
          { k: 'fill', q: 'Check every package for suspicious code.', code: 'go ___ ./...', a: ['vet'], e: 'go vet reports likely mistakes that still compile.' },
          {
            k: 'bug',
            code: R`func save(p Player) error {
    data, err := json.Marshal(p)
    if err != nil {
        return nil
    }
    return os.WriteFile("p.json", data, 0o644)
}`,
            a: 4,
            e: 'The error is swallowed: the caller is told everything worked. Return it with context.',
            fix: '        return fmt.Errorf("save: %w", err)'
          }
        ],
        p: { task: 'Set up golangci-lint and go test -race in a CI checklist.' }
      },
      {
        t: 'Linters and continuous integration',
        b: R`
**Continuous integration (CI)** runs your checks on every push and pull request, so problems are caught before they reach the main branch.

### The checks
- «gofmt -l .» lists unformatted files (CI should fail if any appear).
- «go vet ./...» runs the built-in analysers. «go test» already runs a small subset of them.
- **staticcheck** finds bugs, dead code and simplifications.
- **golangci-lint** runs many linters (errcheck, staticcheck, revive, gosec and more) in one fast pass.
- «go test -race -cover ./...» and «govulncheck ./...».

What they catch, in code:

~~~go
rating := 2810
fmt.Printf("rating: %s\n", rating) // go vet: format %s has arg rating of wrong type int
~~~

~~~go
func countMoves(path string) (int, error) {
    f, err := os.Open(path)
    if err != nil {
        return 0, err
    }
    defer f.Close()
    n := 0
    sc := bufio.NewScanner(f)
    for sc.Scan() {
        n++
    }
    return n, sc.Err() // without this, read errors would vanish silently
}
~~~

### A golangci-lint config (version 2 format)
~~~text
# .golangci.yml
version: "2"
linters:
  enable:
    - errcheck
    - staticcheck
    - revive
    - gosec
formatters:
  enable:
    - gofmt
    - goimports
~~~

### A GitHub Actions workflow
~~~text
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version-file: go.mod
      - run: test -z "$(gofmt -l .)"
      - run: go vet ./...
      - run: go test -race -cover ./...
      - run: go run golang.org/x/vuln/cmd/govulncheck@latest ./...
      - run: go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest run
~~~

«go-version-file: go.mod» makes CI use the Go version your module declares. Since Go 1.24 you can also record tools in go.mod with «go get -tool», so the whole team runs the same linter versions.`,
        m: ['Letting lint warnings pile up until everyone ignores them; fix or explicitly disable each one.', 'Running checks only on a laptop, so they are skipped under pressure. Put them in CI.', 'Using «@latest» for tools in CI and getting surprise failures when a new version adds checks; pin versions for stable builds.'],
        s: 'CI runs gofmt, go vet, staticcheck or golangci-lint, race-enabled tests and govulncheck on every change; configure golangci-lint in .golangci.yml and pin tool and Go versions for repeatable builds.',
        q: [
          { k: 'mc', q: 'Which is true about go test and go vet?', o: ['go test automatically runs a small subset of vet checks', 'go test runs every linter in golangci-lint', 'go vet runs your tests', 'They are unrelated'], a: 0, e: 'High-confidence vet checks such as printf run during go test.' },
          { k: 'fill', q: 'List files whose formatting differs from gofmt\'s.', code: 'gofmt ___ .', a: ['-l'], e: '-l lists the files; CI fails if the list is not empty.' },
          {
            k: 'bug',
            code: R`rating := 2810
fmt.Printf("rating: %s\n", rating)`,
            a: 2,
            e: '%s expects a string; with an int it prints %!s(int=2810). go vet reports the mismatch.',
            fix: 'fmt.Printf("rating: %d\n", rating)'
          },
          { k: 'out', code: R`fmt.Printf("%d moves\n", "forty")`, o: ['%!d(string=forty) moves', 'forty moves', '0 moves', 'panic'], a: 0, e: 'fmt does not panic on a wrong verb; it prints a %!verb(type=value) marker.' },
          { k: 'mc', q: 'What is golangci-lint?', o: ['A fast runner that combines many Go linters with one config', 'The official Go compiler', 'A test framework', 'A package manager'], a: 0, e: 'It runs errcheck, staticcheck, revive, gosec and others together.' },
          { k: 'mc', q: 'Why use «go-version-file: go.mod» in setup-go?', o: ['CI builds with the Go version the module declares', 'It downloads every Go version', 'It skips tests', 'It updates go.mod automatically'], a: 0, e: 'One source of truth for the Go version.' }
        ],
        p: { task: 'Add a .golangci.yml and a CI workflow to one of your modules, deliberately commit an unchecked error, and watch CI fail.' }
      },
      {
        t: 'Security in Go',
        b: R`
Go's standard library makes the safe choice easy, if you use it.

### SQL injection
Never build SQL by gluing strings together. Pass values as **parameters** so the driver keeps data and code apart:

~~~go
// SAFE: the id travels separately from the SQL text
row := db.QueryRowContext(ctx, "SELECT name, rating FROM players WHERE id = ?", id)
var name string
var rating int
if err := row.Scan(&name, &rating); err != nil {
    return err
}
// DANGEROUS: fmt.Sprintf("... WHERE id = '%s'", id) lets input rewrite the query
~~~

The placeholder depends on the driver: «?» for SQLite and MySQL, «$1» for PostgreSQL.

### Escaping HTML
«html/template» escapes values for the context they appear in; «text/template» does not. Use html/template for web pages:

~~~go
tmpl := template.Must(template.New("p").Parse("<p>Hello, {{.}}</p>"))
tmpl.Execute(os.Stdout, "<script>alert(1)</script>")
// <p>Hello, &lt;script&gt;alert(1)&lt;/script&gt;</p>
~~~

### Secrets and randomness
~~~go
func newToken() (string, error) {
    b := make([]byte, 32)
    if _, err := rand.Read(b); err != nil { // crypto/rand, not math/rand
        return "", err
    }
    return hex.EncodeToString(b), nil
}

func sameToken(got, want string) bool {
    // constant time: does not leak how many characters matched
    return subtle.ConstantTimeCompare([]byte(got), []byte(want)) == 1
}
~~~

### More habits
- Hash passwords with **bcrypt** (golang.org/x/crypto/bcrypt), never store them plainly.
- Read secrets from the environment or a secret manager, never from source code.
- Set timeouts on «http.Server» so slow clients cannot tie up connections.
- When serving user-chosen file names, use «os.OpenRoot» (Go 1.24+) or careful validation to block «../» path traversal.
- Scan with **govulncheck** (known vulnerabilities in code you actually call) and **gosec** (insecure patterns).`,
        m: ['Building SQL with fmt.Sprintf or + on user input.', 'Using math/rand for tokens, session IDs or passwords.', 'Rendering user content with text/template, which does not escape HTML.'],
        s: 'Use query parameters against SQL injection, html/template against XSS, crypto/rand and constant-time comparisons for secrets, bcrypt for passwords, server timeouts, safe file paths, and govulncheck plus gosec.',
        q: [
          { k: 'mc', q: 'How do you prevent SQL injection with database/sql?', o: ['Pass values as query parameters (placeholders)', 'Escape quotes by hand', 'Use fmt.Sprintf with %q', 'Use upper-case SQL keywords'], a: 0, e: 'The driver sends parameters separately from the SQL text.' },
          { k: 'out', code: R`fmt.Println(html.EscapeString("<b>e4</b>"))`, o: ['&lt;b&gt;e4&lt;/b&gt;', '<b>e4</b>', 'e4', '%3Cb%3Ee4%3C/b%3E'], a: 0, e: 'The html package replaces < and > with entities.' },
          { k: 'fill', q: 'Import the secure random number generator.', code: 'import "crypto/___"', a: ['rand'], e: 'crypto/rand reads from the operating system\'s secure source.' },
          {
            k: 'bug',
            code: R`func checkToken(got, want string) bool {
    return got == want
}`,
            a: 2,
            e: '== can stop at the first different byte, so response timing leaks information. Use a constant-time comparison.',
            fix: '    return subtle.ConstantTimeCompare([]byte(got), []byte(want)) == 1'
          },
          { k: 'mc', q: 'Why prefer html/template over text/template for web pages?', o: ['It escapes values for HTML, preventing cross-site scripting', 'It is faster', 'It supports more loops', 'text/template is deprecated'], a: 0, e: 'Context-aware escaping is the key feature.' },
          { k: 'mc', q: 'How should passwords be stored?', o: ['As bcrypt (or similar slow) hashes', 'In plain text in the database', 'As MD5 hashes', 'Base64 encoded'], a: 0, e: 'Slow, salted hashes resist brute-force attacks.' }
        ],
        p: { task: 'Review a small login handler: switch it to query parameters, bcrypt password checks, crypto/rand session tokens and html/template, then run gosec and govulncheck.' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Errors checked and wrapped with context?
- Goroutines always terminate? Channels closed by the sender?
- Context passed as the first parameter («ctx context.Context»)?
- Shared state protected? Tests with -race?
- Exported API documented and minimal?

### Shipping a single binary
~~~bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o chess-api ./cmd/api
~~~
Go cross-compiles easily and produces static binaries, so containers can be tiny:
~~~text
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

FROM gcr.io/distroless/static
COPY --from=build /app /app
ENTRYPOINT ["/app"]
~~~
Tools like **GoReleaser** build binaries for every platform and publish releases.

### Graceful shutdown
Container platforms send **SIGTERM** before stopping your program. Finish in-flight requests, then exit:

~~~go
package main

import (
    "context"
    "errors"
    "log"
    "net/http"
    "os"
    "os/signal"
    "syscall"
    "time"
)

func main() {
    srv := &http.Server{Addr: ":8080", Handler: http.DefaultServeMux}

    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
    defer stop()

    go func() {
        if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
            log.Fatal(err)
        }
    }()

    <-ctx.Done() // Ctrl+C or SIGTERM
    shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()
    if err := srv.Shutdown(shutdownCtx); err != nil {
        log.Printf("shutdown: %v", err)
    }
}
~~~

### Stamping the version
~~~go
package main

import "fmt"

var version = "dev" // replaced at build time

func main() {
    fmt.Println("chess-api", version)
}
~~~

~~~bash
go build -ldflags "-X main.version=v1.4.0" -o chess-api ./cmd/api
~~~

### Project idea
Build a lichess-style puzzle API: HTTP handlers, a SQLite store, a worker pool that validates puzzles, graceful shutdown with context, tests with -race, and a tiny Docker image.`,
        m: ['Shipping without graceful shutdown.', 'Huge container images.', 'Context stored in structs instead of passed explicitly.'],
        s: 'Review errors, goroutine lifetimes and contexts; ship static, cross-compiled binaries in tiny containers with GoReleaser.',
        q: [
          { k: 'mc', q: 'Which environment variables choose the target OS/CPU when building?', o: ['GOOS and GOARCH', 'GOPATH and GOROOT', 'CGO and CC', 'PATH and HOME'], a: 0, e: 'Cross-compilation is built in.' },
          { k: 'mc', q: 'By convention, ctx context.Context is…', o: ['The first parameter', 'A global variable', 'Stored in structs', 'The last return value'], a: 0, e: 'func DoThing(ctx context.Context, ...).' },
          { k: 'mc', q: 'A multi-stage Dockerfile helps by…', o: ['Shipping only the final binary in a tiny image', 'Running tests twice', 'Encrypting code', 'Adding a GUI'], a: 0, e: 'Build tools stay in the first stage.' },
          {
            k: 'out',
            code: R`package main

import "fmt"

var version = "dev"

func main() {
    fmt.Println("chess-api", version)
}`,
            o: ['chess-api dev', 'chess-api v1.4.0', 'chess-api', 'dev'],
            a: 0,
            e: 'Without -ldflags at build time, version keeps its default value.'
          },
          { k: 'fill', q: 'Set the version variable at build time.', code: 'go build -ldflags "-X main.___=v1.4.0"', a: ['version'], e: '-X sets a package-level string variable by its full name.' },
          {
            k: 'bug',
            code: R`go func() {
    if err := srv.ListenAndServe(); err != nil {
        log.Fatal(err)
    }
}()`,
            a: 2,
            e: 'After Shutdown starts, ListenAndServe returns http.ErrServerClosed, and log.Fatal would exit before requests finish. Ignore that expected error.',
            fix: '    if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {'
          }
        ],
        p: { task: 'Write the main.go skeleton for an HTTP server with graceful shutdown on Ctrl+C.' }
      },
      {
        t: 'Production HTTP services',
        b: R`
«net/http» is production-ready on its own. Since Go 1.22, «http.ServeMux» understands methods and path wildcards, so many services need no router library.

### Handlers, errors and JSON
~~~go
type api struct {
    store GameStore
    log   *slog.Logger
}

func (a *api) getGame(w http.ResponseWriter, r *http.Request) {
    g, err := a.store.Get(r.Context(), r.PathValue("id"))
    if errors.Is(err, ErrNotFound) {
        http.Error(w, "game not found", http.StatusNotFound)
        return
    }
    if err != nil {
        a.log.Error("get game", "err", err)
        http.Error(w, "internal error", http.StatusInternalServerError)
        return
    }
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(g)
}

// logging is middleware: it wraps another handler.
func logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        slog.Info("request", "method", r.Method, "path", r.URL.Path, "took", time.Since(start))
    })
}

func main() {
    a := &api{store: NewMemStore(), log: slog.Default()}
    mux := http.NewServeMux()
    mux.HandleFunc("GET /games/{id}", a.getGame)
    srv := &http.Server{
        Addr:              ":8080",
        Handler:           logging(mux),
        ReadHeaderTimeout: 5 * time.Second,
        ReadTimeout:       10 * time.Second,
        WriteTimeout:      10 * time.Second,
        IdleTimeout:       60 * time.Second,
    }
    log.Fatal(srv.ListenAndServe())
}
~~~

- «r.Context()» is cancelled when the client disconnects: pass it to the database.
- Log the real error for yourself; send a short, safe message to the client.
- The plain «http.ListenAndServe» has **no timeouts**; build an «http.Server» with them.

### Testing handlers without a network
~~~go
func TestGetGameMissing(t *testing.T) {
    a := &api{store: NewMemStore(), log: slog.Default()}
    req := httptest.NewRequest("GET", "/games/42", nil)
    req.SetPathValue("id", "42")
    rec := httptest.NewRecorder()
    a.getGame(rec, req)
    if rec.Code != http.StatusNotFound {
        t.Fatalf("status = %d, want 404", rec.Code)
    }
}
~~~

Also expose a «/healthz» endpoint for load balancers, and metrics (for example with the Prometheus client library) so you can see request rates and latencies.`,
        m: ['Forgetting «return» after http.Error, so the handler keeps writing.', 'Using http.ListenAndServe without timeouts in production.', 'Sending internal error details (SQL, file paths) to clients.'],
        s: 'Go 1.22 ServeMux patterns like "GET /games/{id}" with r.PathValue; handlers return early on errors and log details privately; middleware wraps handlers; http.Server needs timeouts; httptest tests handlers in memory.',
        q: [
          {
            k: 'out',
            code: R`package main

import (
    "fmt"
    "net/http"
    "net/http/httptest"
)

func create(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusCreated)
    fmt.Fprint(w, "ok")
}

func main() {
    rec := httptest.NewRecorder()
    create(rec, httptest.NewRequest("POST", "/games", nil))
    fmt.Println(rec.Code, rec.Body.String())
}`,
            o: ['201 ok', '200 ok', '201', 'ok'],
            a: 0,
            e: 'The recorder captures the status (201 Created) and the body.'
          },
          { k: 'mc', q: 'Why set ReadHeaderTimeout on http.Server?', o: ['So slow clients cannot hold connections open forever', 'To make responses faster', 'To limit JSON size', 'It is required to start the server'], a: 0, e: 'This defends against Slowloris-style attacks.' },
          { k: 'fill', q: 'Read the {id} wildcard from a Go 1.22 pattern.', code: 'id := r.___("id")', a: ['PathValue'], e: 'Request.PathValue returns the matched wildcard.' },
          {
            k: 'bug',
            code: R`func logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        slog.Info("request", "path", r.URL.Path)
        http.NotFound(w, r)
    })
}`,
            a: 4,
            e: 'The middleware never calls the wrapped handler, so every request gets 404.',
            fix: '        next.ServeHTTP(w, r)'
          },
          { k: 'mc', q: 'What happens to r.Context() when the client disconnects?', o: ['It is cancelled', 'Nothing', 'It panics', 'It restarts the request'], a: 0, e: 'Pass it down so database work stops too.' },
          { k: 'mc', q: 'What does the pattern «"GET /games/{id}"» match?', o: ['GET requests to /games/ followed by one path segment', 'Every method on /games', 'Only the literal path /games/{id}', 'POST requests to /games'], a: 0, e: 'Go 1.22 added methods and wildcards to ServeMux.' }
        ],
        p: { task: 'Build a small games API with GET and POST handlers, logging middleware, timeouts and httptest tests for success and error cases.' }
      },
      {
        t: 'The Go ecosystem and community',
        b: R`
### Where Go is used today
Go is a mainstream language for **cloud infrastructure and back-end services**. Docker, Kubernetes, Terraform, Prometheus, etcd and the Caddy web server are written in Go, as are many internal services at large tech companies. It is also popular for command-line tools. It is rarely used for mobile apps, desktop GUIs or data science, and job listings reflect that: think back end, platform, DevOps and SRE (site reliability engineering) roles.

### Libraries you will meet
- **Cobra** (github.com/spf13/cobra): command-line apps with subcommands.
- **chi** (github.com/go-chi/chi/v5): a small router, though net/http now covers many needs.
- **gRPC** (google.golang.org/grpc): RPC between services.
- **pgx** (github.com/jackc/pgx/v5): a PostgreSQL driver; **sqlc** generates type-safe Go from SQL.
- **testify** (github.com/stretchr/testify): assertion helpers for tests.

~~~go
package main

import (
    "fmt"
    "os"

    "github.com/spf13/cobra"
)

func main() {
    root := &cobra.Command{Use: "chess", Short: "Chess tools"}
    root.AddCommand(&cobra.Command{
        Use:   "elo [rating]",
        Short: "Print the next rating target",
        Args:  cobra.ExactArgs(1),
        RunE: func(cmd *cobra.Command, args []string) error {
            fmt.Println("target for", args[0])
            return nil
        },
    })
    if err := root.Execute(); err != nil {
        os.Exit(1)
    }
}
~~~

~~~go
package elo

import (
    "testing"

    "github.com/stretchr/testify/require"
)

func TestExpectedEqual(t *testing.T) {
    require.InDelta(t, 0.5, Expected(1500, 1500), 1e-9)
}
~~~

Many Go developers happily use only the standard library for tests; testify is a choice, not a rule.

### How Go evolves
- A new release every six months (February and August), each supported until two newer releases exist.
- Changes go through the public **proposal process** on the golang/go GitHub repository.
- The Go 1 compatibility promise keeps old code compiling.

### Community
go.dev (docs, tour, blog), pkg.go.dev, the Gophers Slack, r/golang, GopherCon and local meetups. The gopher mascot was drawn by Renée French.`,
        m: ['Assuming Go is the right tool for everything; it shines for services and tools, less so for GUIs or notebooks.', 'Picking a big framework out of habit when net/http and the standard library are enough.', 'Depending on abandoned packages; check activity, licence and issues on pkg.go.dev and GitHub.'],
        s: 'Go dominates cloud infrastructure and back-end services (Docker, Kubernetes, Terraform, Prometheus); common libraries include Cobra, chi, gRPC, pgx, sqlc and testify; Go releases twice a year through an open proposal process with a strong compatibility promise.',
        q: [
          { k: 'mc', q: 'Which of these is written in Go?', o: ['Kubernetes', 'The Linux kernel', 'PostgreSQL', 'Chromium'], a: 0, e: 'Kubernetes, Docker and Terraform are flagship Go projects.' },
          { k: 'mc', q: 'What is Cobra used for?', o: ['Building command-line applications with subcommands', 'Database migrations', 'Rendering HTML', 'Profiling'], a: 0, e: 'kubectl and many other CLIs use it.' },
          { k: 'fill', q: 'Complete the release rhythm.', code: '// a new major Go release every ___ months', a: ['6', 'six'], e: 'Releases come in February and August.' },
          {
            k: 'bug',
            code: R`root := &cobra.Command{Use: "chess"}
if err := root.Execute(); err == nil {
    os.Exit(1)
}`,
            a: 2,
            e: 'The condition is inverted: the program exits with failure when everything worked.',
            fix: 'if err := root.Execute(); err != nil {'
          },
          { k: 'mc', q: 'How are new language features decided?', o: ['Through public proposals on the golang/go GitHub repository', 'By whichever company pays most', 'By a yearly vote at GopherCon', 'Secretly at Google'], a: 0, e: 'Proposals are discussed openly before acceptance.' },
          { k: 'mc', q: 'Which job area is Go strongest in?', o: ['Back-end, cloud and platform engineering', 'iOS apps', 'Data science notebooks', 'Game consoles'], a: 0, e: 'Be honest about where a language is actually used.' }
        ],
        p: { task: 'Pick three Go projects on GitHub (for example Hugo, Caddy and Cobra), read their README, go.mod and one package, and note one pattern you would copy.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Go interview favourites:
- Goroutines vs OS threads; the scheduler (G-M-P model).
- Buffered vs unbuffered channels; select; closing channels.
- Slices: length, capacity, append behaviour, shared arrays.
- Interfaces: implicit implementation; nil interface vs interface holding a nil pointer.
- Errors vs panics; defer order.
- Maps are not safe for concurrent writes.

~~~go
// Classic gotcha: an interface holding a nil pointer is not nil
type MyErr struct{}
func (*MyErr) Error() string { return "boom" }
func mayFail() error {
    var e *MyErr = nil
    return e          // returns a non-nil error interface!
}
// mayFail() != nil  → true
~~~

~~~go
// Another favourite: what does this print?
s := []int{1, 2, 3}
t := s[:2]
t = append(t, 99) // fits in s's capacity, so it overwrites s[2]
fmt.Println(s)    // [1 2 99]
~~~

Practise: worker pools, rate limiters (time.Ticker), concurrent web crawlers with depth limits, LRU caches.`,
        m: ['Not knowing that nil-pointer-in-interface is non-nil.', 'Claiming maps are concurrency-safe.', 'Forgetting to mention context cancellation.'],
        s: 'Know goroutines, channels, slices, interfaces (including the nil gotcha), errors/defer and map safety; practise concurrent patterns.',
        q: [
          { k: 'mc', q: 'Is a Go map safe for concurrent writes?', o: ['No — use a mutex or sync.Map', 'Yes', 'Only small maps', 'Only with generics'], a: 0, e: 'Concurrent writes can crash the program.' },
          {
            k: 'out',
            code: R`s := make([]int, 2, 10)
s = append(s, 7)
fmt.Println(len(s), cap(s))`,
            o: ['3 10', '3 3', '2 10', '1 10'],
            a: 0,
            e: 'Length grows to 3; capacity stays 10.'
          },
          { k: 'mc', q: 'Can a function returning error return a non-nil error that wraps a nil *MyErr?', o: ['Yes — the interface has a type, so it is not nil', 'No, Go converts it to nil', 'Compile error', 'Only with generics'], a: 0, e: 'Interface values are (type, value) pairs.' },
          {
            k: 'out',
            code: R`s := []int{1, 2, 3}
t := s[:1]
t = append(t, 7)
fmt.Println(s, len(t))`,
            o: ['[1 7 3] 2', '[1 2 3] 2', '[1 7] 2', '[1 2 3 7] 4'],
            a: 0,
            e: 't shares s\'s array and has spare capacity, so append writes into s[1].'
          },
          { k: 'fill', q: 'Name the concurrency-safe map type in the standard library.', code: 'var cache sync.___', a: ['Map'], e: 'sync.Map suits keys written once and read many times; otherwise a map with a mutex is common.' },
          {
            k: 'bug',
            code: R`func find(ok bool) error {
    var e *MyErr
    if !ok {
        e = &MyErr{}
    }
    return e
}`,
            a: 2,
            e: 'Returning a nil *MyErr gives a non-nil error interface, so callers see an error even when ok is true. Declare e as error.',
            fix: '    var e error'
          }
        ],
        p: { task: 'Implement a rate limiter that allows 5 moves per second using time.Ticker.' }
      },
      {
        t: 'Capstone: a tournament server',
        b: R`
Time to combine every rank into one project you can show: a **tournament server** that pairs players, records results and updates ratings.

### Features
1. «POST /players», «GET /players/{id}»: register and view players.
2. «POST /rounds»: pair players by score (a simplified Swiss system).
3. «POST /games/{id}/result»: record 1-0, ½-½ or 0-1 and update Elo ratings.
4. A background worker pool that validates submitted PGN files.
5. Graceful shutdown, structured logs, «/healthz», and a tiny Docker image.

### Layout
~~~text
tournament/
├── go.mod
├── cmd/tournament/main.go     wiring, config, server start and shutdown
├── internal/elo/              rating maths (from Rook rank) + tests
├── internal/pairing/          pairing logic + tests and fuzzing
├── internal/store/            Store interface, memory and SQLite versions
├── internal/httpapi/          handlers, middleware, httptest tests
└── .github/workflows/ci.yml   vet, staticcheck, race tests, govulncheck
~~~

### The heart: pairing
~~~go
package pairing

import (
    "cmp"
    "slices"
)

type Player struct {
    Name   string
    Rating int
    Score  float64
}

// Pair sorts players by score, then rating, and pairs neighbours.
// With an odd number of players the last one gets a bye.
func Pair(players []Player) [][2]Player {
    sorted := slices.Clone(players) // do not reorder the caller's slice
    slices.SortFunc(sorted, func(a, b Player) int {
        if c := cmp.Compare(b.Score, a.Score); c != 0 {
            return c
        }
        return cmp.Compare(b.Rating, a.Rating)
    })
    var pairs [][2]Player
    for i := 0; i+1 < len(sorted); i += 2 {
        pairs = append(pairs, [2]Player{sorted[i], sorted[i+1]})
    }
    return pairs
}
~~~

~~~go
func TestPairOdd(t *testing.T) {
    ps := []Player{{"Cy", 2000, 1}, {"Ada", 2810, 2}, {"Bo", 2765, 2}}
    got := Pair(ps)
    if len(got) != 1 || got[0][0].Name != "Ada" || got[0][1].Name != "Bo" {
        t.Fatalf("got %+v", got)
    }
}
~~~

### Milestones
1. A thin end-to-end slice: one endpoint, in-memory store, one test. Ship it.
2. Add pairing and Elo with table-driven tests and a fuzz test.
3. Swap in SQLite behind the Store interface; nothing else should change.
4. Add the worker pool, context timeouts and the race detector in CI.
5. Profile a 10,000-player tournament with pprof and fix the top hot spot.
6. Write a README with a design section: what you built, the trade-offs, and what you would do next.`,
        m: ['Building every feature at once instead of shipping a thin working slice first.', 'Letting handlers talk to the database directly, which makes testing hard; go through an interface.', 'Skipping the README and design notes; reviewers and interviewers read those first.'],
        s: 'The capstone joins the whole course: domain packages under internal/, a Store interface, Go 1.22 handlers, pairing and Elo with tests and fuzzing, a worker pool, graceful shutdown, CI with race tests and a small container, built in thin, shippable milestones.',
        q: [
          {
            k: 'out',
            code: R`players := []string{"A", "B", "C", "D", "E"}
pairs := 0
for i := 0; i+1 < len(players); i += 2 {
    pairs++
}
fmt.Println(pairs, len(players)%2 == 1)`,
            o: ['2 true', '3 true', '2 false', '5 true'],
            a: 0,
            e: 'Five players make two pairs and one bye.'
          },
          { k: 'mc', q: 'What should the first milestone be?', o: ['A thin end-to-end slice: one endpoint, a store and a test', 'All features without tests', 'The Docker image only', 'A perfect database schema'], a: 0, e: 'A working slice proves the structure early.' },
          { k: 'fill', q: 'Sort with a custom comparison function.', code: 'slices.___(sorted, func(a, b Player) int {', a: ['SortFunc'], e: 'slices.SortFunc takes a cmp-style function returning negative, zero or positive.' },
          {
            k: 'bug',
            code: R`var pairs [][2]Player
for i := 0; i < len(sorted); i += 2 {
    pairs = append(pairs, [2]Player{sorted[i], sorted[i+1]})
}`,
            a: 2,
            e: 'With an odd number of players, sorted[i+1] is out of range and the program panics.',
            fix: 'for i := 0; i+1 < len(sorted); i += 2 {'
          },
          { k: 'mc', q: 'Why does Pair call slices.Clone before sorting?', o: ['So it does not reorder the caller\'s slice', 'SortFunc requires a copy', 'To make it faster', 'To remove duplicates'], a: 0, e: 'Sorting in place would surprise the caller through the shared array.' },
          { k: 'mc', q: 'Why put the store behind an interface?', o: ['You can swap memory and SQLite versions and test handlers with a fake', 'Interfaces make queries faster', 'Go requires interfaces for databases', 'To avoid writing tests'], a: 0, e: 'Accept interfaces, return structs.' }
        ],
        p: { task: 'Build milestone 1 and 2 of the tournament server: one endpoint, an in-memory store, pairing and Elo with tests. Then write a short design note for the rest.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which command lints Go code with many analysers at once?', o: ['golangci-lint run', 'go fmt', 'go build', 'go clean'], a: 0, e: 'golangci-lint aggregates linters.' },
      { k: 'mc', q: 'Who should close a channel?', o: ['The sender', 'The receiver', 'Anyone', 'Nobody ever'], a: 0, e: 'Receivers cannot know if more sends are coming.' },
      { k: 'out', code: R`err := errors.Join(errors.New("a"), errors.New("b"))
fmt.Println(err)`, o: ['a\nb', 'a b', '[a b]', 'a; b'], a: 0, e: 'errors.Join (Go 1.20+) prints each error on its own line.' },
      {
        k: 'bug',
        code: R`srv := &http.Server{
    Addr:              ":8080",
    ReadHeaderTimeout: 5,
}`,
        a: 3,
        e: 'A bare 5 is a Duration of 5 nanoseconds, so almost every request would time out.',
        fix: '    ReadHeaderTimeout: 5 * time.Second,'
      },
      { k: 'fill', q: 'Cross-compile for 64-bit ARM Linux.', code: 'GOOS=linux ___=arm64 go build ./cmd/api', a: ['GOARCH'], e: 'GOOS picks the OS and GOARCH the CPU architecture.' },
      {
        k: 'out',
        code: R`a := make([]int, 0, 1)
b := append(a, 1)
c := append(a, 2)
fmt.Println(b[0], c[0])`,
        o: ['2 2', '1 2', '1 1', 'panic'],
        a: 0,
        e: 'Both appends fit in a\'s capacity and write the same array slot, so the second overwrites the first.'
      },
      { k: 'mc', q: 'Which template package should render user content into web pages?', o: ['html/template', 'text/template', 'fmt', 'strings'], a: 0, e: 'html/template escapes values to stop cross-site scripting.' },
      { k: 'mc', q: 'What does go vet do?', o: ['Reports suspicious code that compiles, like Printf mismatches', 'Formats code', 'Downloads modules', 'Runs benchmarks'], a: 0, e: 'It is a static analyser that ships with Go.' },
      { k: 'fill', q: 'Use a query parameter with the SQLite driver.', code: 'db.QueryRowContext(ctx, "SELECT name FROM players WHERE id = ___", id)', a: ['?', '$1'], e: 'Placeholders keep data separate from SQL (?, or $1 for PostgreSQL drivers).' },
      { k: 'out', code: R`fmt.Println(http.StatusNotFound, http.StatusText(404))`, o: ['404 Not Found', 'NotFound 404', '404 404', 'Not Found Not Found'], a: 0, e: 'StatusNotFound is the int 404; StatusText gives its standard phrase.' },
      { k: 'mc', q: 'Which of these is a well-known Go project?', o: ['Terraform', 'Microsoft Word', 'The Python interpreter', 'Photoshop'], a: 0, e: 'Terraform, Docker and Kubernetes are written in Go.' },
      {
        k: 'bug',
        code: R`_, err := os.Open("missing.pgn")
if err == fs.ErrNotExist {
    fmt.Println("no file")
}`,
        a: 2,
        e: 'os.Open returns a *PathError that wraps fs.ErrNotExist, so == is false. Use errors.Is.',
        fix: 'if errors.Is(err, fs.ErrNotExist) {'
      },
      { k: 'mc', q: 'Which signal do container platforms usually send before stopping your program?', o: ['SIGTERM', 'SIGKILL first', 'SIGHUP', 'SIGSTOP'], a: 0, e: 'Catch it with signal.NotifyContext and shut down gracefully.' },
      { k: 'mc', q: 'What is the difference between buffered and unbuffered channels?', o: ['Unbuffered sends wait for a receiver; buffered sends wait only when the buffer is full', 'Buffered channels are faster in every case', 'Unbuffered channels cannot be closed', 'There is no difference'], a: 0, e: 'An unbuffered channel is a direct hand-off.' }
    ]
  });
})();
