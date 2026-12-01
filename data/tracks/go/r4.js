/* Go — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('go', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Goroutines and channels',
        b: R`
Concurrency is Go's signature move. A **goroutine** is a very cheap thread started with «go». **Channels** pass values between goroutines.

~~~go
func analyse(pos string, out chan<- string) {
    time.Sleep(100 * time.Millisecond)   // pretend to think
    out <- pos + ": +0.3"
}

func main() {
    positions := []string{"e4", "d4", "c4"}
    results := make(chan string)
    for _, p := range positions {
        go analyse(p, results)
    }
    for range positions {
        fmt.Println(<-results)            // order may vary
    }
}
~~~

"Do not communicate by sharing memory; share memory by communicating."

### sync tools
~~~go
var wg sync.WaitGroup
var mu sync.Mutex
count := 0
for i := 0; i < 100; i++ {
    wg.Add(1)
    go func() {
        defer wg.Done()
        mu.Lock()
        count++
        mu.Unlock()
    }()
}
wg.Wait()
fmt.Println(count)   // 100
~~~

### select and context
«select» waits on several channels; «context.Context» carries deadlines and cancellation through your program:
~~~go
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()
select {
case r := <-results:
    fmt.Println(r)
case <-ctx.Done():
    fmt.Println("timeout:", ctx.Err())
}
~~~`,
        m: ['Goroutine leaks — goroutines blocked forever on a channel nobody reads.', 'Sharing variables without a mutex (run tests with -race).', 'Closing a channel from the receiver side, or twice (panic).'],
        s: 'go starts goroutines, channels communicate, WaitGroup waits, Mutex protects, select multiplexes and context cancels.',
        q: [
          { k: 'mc', q: 'What does «go f()» do?', o: ['Runs f concurrently in a new goroutine', 'Calls f and waits', 'Compiles f', 'Jumps to f like goto'], a: 0, e: 'Goroutines are lightweight threads.' },
          { k: 'mc', q: 'Which waits for a group of goroutines to finish?', o: ['sync.WaitGroup', 'sync.Mutex', 'time.Sleep', 'select'], a: 0, e: 'Add, Done, Wait.' },
          { k: 'mc', q: 'Sending on an unbuffered channel with no receiver…', o: ['Blocks', 'Drops the value', 'Panics immediately', 'Returns an error'], a: 0, e: 'Unbuffered sends wait for a receiver.' }
        ],
        p: { task: 'Build a worker pool: 3 goroutines read jobs from a channel and send results to another.' }
      },
      {
        t: 'Performance and profiling',
        b: R`
- Benchmarks: «func BenchmarkX(b *testing.B) { for i := 0; i < b.N; i++ { ... } }» then «go test -bench=. -benchmem».
- Profiling: «pprof» (CPU, memory, goroutines, blocking) via «go test -cpuprofile» or «net/http/pprof».
- Execution tracer: «go tool trace».

### Common wins
~~~go
moves := make([]string, 0, 200)          // preallocate capacity
var sb strings.Builder                   // efficient string building
for _, m := range moves { sb.WriteString(m); sb.WriteByte(' ') }
pgn := sb.String()
~~~
- Reduce allocations (check «-benchmem» allocs/op).
- Reuse buffers with «sync.Pool» in hot paths.
- Avoid unnecessary conversions between «[]byte» and «string».
- Understand **escape analysis**: «go build -gcflags=-m» shows what moves to the heap.
- The GC is tuned for low latency; «GOGC» and «GOMEMLIMIT» adjust it.`,
        m: ['Guessing instead of profiling.', 'Appending to slices without preallocating in hot loops.', 'Premature use of sync.Pool.'],
        s: 'Benchmark with testing.B and -benchmem, profile with pprof, preallocate, use strings.Builder, and watch heap escapes.',
        q: [
          { k: 'mc', q: 'Which flag shows allocations per operation in benchmarks?', o: ['-benchmem', '-race', '-v', '-short'], a: 0, e: 'Reports B/op and allocs/op.' },
          { k: 'mc', q: 'Which tool profiles CPU and memory in Go?', o: ['pprof', 'gofmt', 'go vet', 'golint'], a: 0, e: 'go tool pprof.' },
          { k: 'fill', q: 'Create a slice with length 0 and capacity 64.', code: 's := make([]int, 0, ___)', a: ['64'], e: 'make(type, len, cap).' }
        ],
        p: { task: 'Write a benchmark comparing string += with strings.Builder for 10,000 moves.' }
      },
      {
        t: 'Design and architecture',
        b: R`
### Accept interfaces, return structs
~~~go
type GameStore interface {
    Save(ctx context.Context, g Game) error
}

type Service struct{ store GameStore }               // depends on a small interface
func NewService(s GameStore) *Service { return &Service{store: s} }
~~~
In tests, pass a fake that implements «Save».

### Functional options
~~~go
type Server struct{ addr string; timeout time.Duration }
type Option func(*Server)
func WithTimeout(d time.Duration) Option { return func(s *Server) { s.timeout = d } }
func NewServer(addr string, opts ...Option) *Server {
    s := &Server{addr: addr, timeout: 5 * time.Second}
    for _, o := range opts { o(s) }
    return s
}
~~~

### Project layout
«cmd/<app>/main.go» for executables, «internal/» for private packages, packages organised by **domain** (games, players), not by technical layer. Keep «main» thin: parse config, wire dependencies, start the server.

### HTTP is in the standard library
~~~go
http.HandleFunc("GET /players/{id}", func(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "player %s", r.PathValue("id"))
})
log.Fatal(http.ListenAndServe(":8080", nil))
~~~`,
        m: ['Defining interfaces on the producer side before they are needed.', 'Packages named by layer (models, controllers) causing import cycles.', 'Global state shared across packages.'],
        s: 'Accept small interfaces and return concrete types, use functional options, organise by domain with cmd/ and internal/, and lean on net/http.',
        q: [
          { k: 'mc', q: 'What does the «internal/» directory do?', o: ['Restricts imports to code inside the parent module tree', 'Hides files from git', 'Makes code faster', 'Marks tests'], a: 0, e: 'The compiler enforces it.' },
          { k: 'mc', q: 'The Go proverb "accept interfaces, return structs" helps with…', o: ['Flexible, testable APIs', 'Faster compile times', 'Smaller binaries', 'Generics'], a: 0, e: 'Callers can pass any implementation.' },
          { k: 'mc', q: 'Functional options are useful for…', o: ['Optional configuration without many constructors', 'Error handling', 'Concurrency', 'Testing only'], a: 0, e: 'NewServer(addr, WithTimeout(...)).' }
        ],
        p: { task: 'Design a GameStore interface and an in-memory implementation for tests.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does context.WithTimeout give you?', o: ['A context cancelled automatically after a duration', 'A faster goroutine', 'A mutex', 'A channel buffer'], a: 0, e: 'Use ctx.Done() to stop work.' },
      { k: 'mc', q: 'A goroutine blocked forever on a channel is a…', o: ['Goroutine leak', 'Data race', 'Panic', 'Deadlock always detected at compile time'], a: 0, e: 'It consumes memory forever.' }
    ]
  });
})();
