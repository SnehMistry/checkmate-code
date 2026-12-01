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
~~~`,
        m: ['Unformatted code.', 'Swallowing errors.', 'Stuttering names like «elo.EloCalculator».'],
        s: 'gofmt, go vet, staticcheck/golangci-lint, race-tested CI, govulncheck, contextual errors and slog logging.',
        q: [
          { k: 'mc', q: 'Which tool checks dependencies for known vulnerabilities?', o: ['govulncheck', 'gofmt', 'go doc', 'go mod tidy'], a: 0, e: 'govulncheck uses the Go vulnerability database.' },
          { k: 'mc', q: 'Which standard package provides structured logging?', o: ['log/slog', 'fmt', 'os', 'expvar'], a: 0, e: 'slog (Go 1.21+).' },
          { k: 'mc', q: 'Why avoid the name elo.EloCalculator?', o: ['It stutters — elo.Calculator reads better', 'It is too short', 'Go forbids it', 'It is unexported'], a: 0, e: 'Package names already give context.' }
        ],
        p: { task: 'Set up golangci-lint and go test -race in a CI checklist.' }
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

### Project idea
Build a lichess-style puzzle API: HTTP handlers, a SQLite store, a worker pool that validates puzzles, graceful shutdown with context, tests with -race, and a tiny Docker image.`,
        m: ['Shipping without graceful shutdown.', 'Huge container images.', 'Context stored in structs instead of passed explicitly.'],
        s: 'Review errors, goroutine lifetimes and contexts; ship static, cross-compiled binaries in tiny containers with GoReleaser.',
        q: [
          { k: 'mc', q: 'Which environment variables choose the target OS/CPU when building?', o: ['GOOS and GOARCH', 'GOPATH and GOROOT', 'CGO and CC', 'PATH and HOME'], a: 0, e: 'Cross-compilation is built in.' },
          { k: 'mc', q: 'By convention, ctx context.Context is…', o: ['The first parameter', 'A global variable', 'Stored in structs', 'The last return value'], a: 0, e: 'func DoThing(ctx context.Context, ...).' },
          { k: 'mc', q: 'A multi-stage Dockerfile helps by…', o: ['Shipping only the final binary in a tiny image', 'Running tests twice', 'Encrypting code', 'Adding a GUI'], a: 0, e: 'Build tools stay in the first stage.' }
        ],
        p: { task: 'Write the main.go skeleton for an HTTP server with graceful shutdown on Ctrl+C.' }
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
          { k: 'mc', q: 'Can a function returning error return a non-nil error that wraps a nil *MyErr?', o: ['Yes — the interface has a type, so it is not nil', 'No, Go converts it to nil', 'Compile error', 'Only with generics'], a: 0, e: 'Interface values are (type, value) pairs.' }
        ],
        p: { task: 'Implement a rate limiter that allows 5 moves per second using time.Ticker.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which command lints Go code with many analysers at once?', o: ['golangci-lint run', 'go fmt', 'go build', 'go clean'], a: 0, e: 'golangci-lint aggregates linters.' },
      { k: 'mc', q: 'Who should close a channel?', o: ['The sender', 'The receiver', 'Anyone', 'Nobody ever'], a: 0, e: 'Receivers cannot know if more sends are coming.' }
    ]
  });
})();
