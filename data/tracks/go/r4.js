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
          { k: 'mc', q: 'Sending on an unbuffered channel with no receiver…', o: ['Blocks', 'Drops the value', 'Panics immediately', 'Returns an error'], a: 0, e: 'Unbuffered sends wait for a receiver.' },
          {
            k: 'out',
            code: R`ch := make(chan string, 2)
ch <- "e4"
ch <- "e5"
fmt.Println(<-ch, <-ch)`,
            o: ['e4 e5', 'e5 e4', 'deadlock', 'e4 e4'],
            a: 0,
            e: 'A buffered channel holds both values and hands them out first in, first out.'
          },
          { k: 'fill', q: 'Start analyse in a new goroutine.', code: '___ analyse(p, results)', a: ['go'], e: 'The go keyword starts a goroutine.' },
          {
            k: 'bug',
            code: R`var wg sync.WaitGroup
for i := range 3 {
    wg.Add(1)
    go func() {
        defer wg.Wait()
        fmt.Println(i)
    }()
}
wg.Wait()`,
            a: 5,
            e: 'Each goroutine waits instead of signalling it is finished, so nothing ever calls Done and the program deadlocks.',
            fix: '        defer wg.Done()'
          }
        ],
        p: { task: 'Build a worker pool: 3 goroutines read jobs from a channel and send results to another.' }
      },
      {
        t: 'Channel patterns',
        b: R`
A few patterns cover most real concurrent Go code.

### Channel rules
- **Buffered** channels («make(chan T, n)») accept n values before a send blocks.
- The **sender** closes a channel to say "no more values". Receiving from a closed channel gives the zero value and «ok == false»; «for v := range ch» stops.
- Sending on a closed channel, or closing it twice, **panics**.
- Direction types document intent: «chan<- T» is send-only, «<-chan T» is receive-only.

### Pipeline
Each stage is a goroutine that reads from one channel and writes to the next:

~~~go
func gen(nums ...int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for _, n := range nums {
            out <- n
        }
    }()
    return out
}

func square(in <-chan int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for n := range in {
            out <- n * n
        }
    }()
    return out
}

func main() {
    for v := range square(gen(1, 2, 3)) {
        fmt.Println(v) // 1, 4, 9 in order: one goroutine per stage
    }
}
~~~

### Worker pool (fan-out, fan-in)
~~~go
func worker(id int, jobs <-chan string, results chan<- string, wg *sync.WaitGroup) {
    defer wg.Done()
    for fen := range jobs {
        results <- fmt.Sprintf("worker %d analysed %s", id, fen)
    }
}

func main() {
    jobs := make(chan string)
    results := make(chan string)
    var wg sync.WaitGroup
    for id := 1; id <= 3; id++ {
        wg.Add(1)
        go worker(id, jobs, results, &wg)
    }
    go func() {
        for _, p := range []string{"pos1", "pos2", "pos3", "pos4"} {
            jobs <- p
        }
        close(jobs) // no more work: the workers' range loops end
    }()
    go func() {
        wg.Wait()
        close(results) // every worker finished: main's range loop ends
    }()
    for r := range results {
        fmt.Println(r) // order varies from run to run
    }
}
~~~

### Timeouts and non-blocking checks
~~~go
select {
case m := <-moves:
    fmt.Println("move", m)
case <-time.After(3 * time.Second):
    fmt.Println("opponent ran out of time")
}
~~~
Adding a «default:» case makes a select non-blocking: it runs immediately if no channel is ready.`,
        m: ['Closing a channel from the receiving side while a sender may still send (panic).', 'Forgetting to close the results channel, so the final range loop waits forever.', 'Using a huge buffer to hide a design problem instead of fixing who waits for whom.'],
        s: 'Buffered channels decouple sender and receiver; the sender closes; range drains until close; pipelines chain stages; worker pools fan out jobs and fan in results with a WaitGroup that closes the results; select adds timeouts and non-blocking checks.',
        q: [
          {
            k: 'out',
            code: R`ch := make(chan int, 3)
ch <- 1
ch <- 2
close(ch)
v, ok := <-ch
fmt.Println(v, ok)
v, ok = <-ch
v, ok = <-ch
fmt.Println(v, ok)`,
            o: ['1 true\n0 false', '1 true\n2 true', '1 true\npanic', '2 true\n0 false'],
            a: 0,
            e: 'Buffered values are still delivered after close; once empty, receives give 0 and false.'
          },
          { k: 'mc', q: 'What happens when you send on a closed channel?', o: ['Panic', 'The value is dropped silently', 'The send blocks forever', 'The channel reopens'], a: 0, e: 'Only the sender should close, and only once it is finished sending.' },
          { k: 'fill', q: 'Receive values until the channel is closed.', code: R`for v := ___ ch {
    fmt.Println(v)
}`, a: ['range'], e: 'range over a channel stops when it is closed and empty.' },
          {
            k: 'bug',
            code: R`results := make(chan int)
results <- 42
fmt.Println(<-results)`,
            a: 1,
            e: 'An unbuffered send waits for a receiver, but the only receiver is on the next line of the same goroutine: deadlock. A buffer of 1 lets the send complete.',
            fix: 'results := make(chan int, 1)'
          },
          { k: 'mc', q: 'What does the type «<-chan int» mean?', o: ['A receive-only channel of ints', 'A send-only channel', 'A closed channel', 'A buffered channel'], a: 0, e: 'The arrow points out of chan: values come out.' },
          { k: 'mc', q: 'In the worker pool, why does a separate goroutine call wg.Wait() and then close(results)?', o: ['So results is closed only after every worker has finished sending', 'To speed up the workers', 'Because main cannot call Wait', 'To restart the workers'], a: 0, e: 'Closing earlier would make a worker send on a closed channel.' }
        ],
        p: { task: 'Add a third stage to the pipeline that keeps only even numbers, then turn the square stage into three parallel workers whose outputs are merged.' }
      },
      {
        t: 'Context, sync and the race detector',
        b: R`
### Data races
A **data race** happens when two goroutines touch the same memory at the same time and at least one of them writes. The result is unpredictable:

~~~go
count := 0
var wg sync.WaitGroup
for range 1000 {
    wg.Add(1)
    go func() {
        defer wg.Done()
        count++ // DATA RACE: unsynchronised read-modify-write
    }()
}
wg.Wait()
fmt.Println(count) // often less than 1000
~~~

~~~bash
go run -race .        # reports "WARNING: DATA RACE" with both stack traces
go test -race ./...   # do this in CI
~~~

### Fixes
~~~go
var count atomic.Int64 // sync/atomic, Go 1.19+
// in each goroutine:
count.Add(1)
// after wg.Wait():
fmt.Println(count.Load()) // 1000
~~~

For more than a single number, guard data with a mutex. «sync.RWMutex» lets many readers in at once but only one writer:

~~~go
type Cache struct {
    mu    sync.RWMutex
    evals map[string]int
}

func (c *Cache) Get(fen string) (int, bool) {
    c.mu.RLock()
    defer c.mu.RUnlock()
    v, ok := c.evals[fen]
    return v, ok
}

func (c *Cache) Set(fen string, v int) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.evals[fen] = v
}
~~~

«sync.Once» (and «sync.OnceValue», Go 1.21+) runs set-up code exactly once, even when many goroutines ask at the same time.

### context: deadlines and cancellation
~~~go
func search(ctx context.Context, depth int) (int, error) {
    for d := 1; d <= depth; d++ {
        select {
        case <-ctx.Done():
            return d - 1, ctx.Err() // stopped early: report completed depth
        default:
        }
        time.Sleep(10 * time.Millisecond) // pretend to search one ply deeper
    }
    return depth, nil
}

func main() {
    ctx, cancel := context.WithTimeout(context.Background(), 35*time.Millisecond)
    defer cancel()
    reached, err := search(ctx, 10)
    fmt.Println(reached, err) // about 3, context deadline exceeded
}
~~~

Rules: pass «ctx» as the first parameter, always call «cancel» (usually with defer), and do not store contexts in structs.`,
        m: ['Trusting that a program without visible errors has no races; run with -race.', 'Holding a lock while doing slow work such as network calls.', 'Forgetting to call cancel(), which leaks the context\'s timer until it fires.'],
        s: 'Data races corrupt state: find them with -race and fix them with atomics, Mutex or RWMutex; sync.Once runs set-up once; context carries deadlines and cancellation as the first parameter, and cancel must always be called.',
        q: [
          { k: 'mc', q: 'How do you find data races in Go?', o: ['Run or test with the -race flag', 'Run gofmt', 'Use go vet only', 'Add more goroutines'], a: 0, e: 'The race detector watches memory accesses while the program runs.' },
          {
            k: 'out',
            code: R`var n atomic.Int64
var wg sync.WaitGroup
for range 50 {
    wg.Add(1)
    go func() {
        defer wg.Done()
        n.Add(2)
    }()
}
wg.Wait()
fmt.Println(n.Load())`,
            o: ['100', '50', '2', 'It varies'],
            a: 0,
            e: 'Atomic adds never get lost: 50 × 2 = 100, every time.'
          },
          {
            k: 'bug',
            code: R`func (c *Cache) Set(fen string, v int) {
    c.mu.Lock()
    defer c.mu.Lock()
    c.evals[fen] = v
}`,
            a: 3,
            e: 'The deferred call locks again instead of unlocking, so the next caller (or this one) blocks forever.',
            fix: '    defer c.mu.Unlock()'
          },
          { k: 'fill', q: 'Always release the context\'s resources.', code: R`ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer ___()`, a: ['cancel'], e: 'Calling cancel stops the timer and frees resources.' },
          { k: 'mc', q: 'What does ctx.Err() return after a timeout?', o: ['context.DeadlineExceeded', 'nil', 'context.Canceled', 'io.EOF'], a: 0, e: 'Canceled is for explicit cancel() calls; DeadlineExceeded for timeouts.' },
          { k: 'mc', q: 'When is sync.RWMutex better than sync.Mutex?', o: ['When reads are much more common than writes', 'When there are only writes', 'Always', 'When there is one goroutine'], a: 0, e: 'Many readers may hold the read lock together.' }
        ],
        p: { task: 'Write a thread-safe evaluation cache, hammer it with 100 goroutines in a test, and confirm go test -race reports nothing.' }
      },
      {
        t: 'Memory, escape analysis and the GC',
        b: R`
Go manages memory for you, but knowing where values live helps you write fast code.

### Stack and heap
- The **stack** holds a function's local values. It is very fast and cleaned up automatically when the function returns.
- The **heap** holds values that must outlive the function. The **garbage collector (GC)** frees them when nothing refers to them any more.

The compiler decides with **escape analysis**. You do not choose; you can only see its choices:

~~~go
package main

import "fmt"

type Player struct {
    Name   string
    Rating int
}

func newPlayer(name string) *Player {
    p := Player{Name: name, Rating: 1500} // escapes: its address outlives the call
    return &p
}

func sum(xs []int) int {
    total := 0 // stays on the stack
    for _, x := range xs {
        total += x
    }
    return total
}

func main() {
    fmt.Println(newPlayer("Ada").Rating, sum([]int{1, 2, 3})) // 1500 6
}
~~~

~~~bash
go build -gcflags=-m .   # prints lines such as "moved to heap: p"
~~~

### What values look like
- A slice is a small **header**: pointer, length, capacity. Copying a slice copies the header, not the elements.
- A string is a pointer and a length; strings are immutable, so sharing them is safe.
- Interfaces hold a type and a pointer to the value, so putting a value in an interface may cause a heap allocation.

~~~go
var s []int
var str string
fmt.Println(unsafe.Sizeof(s), unsafe.Sizeof(str)) // 24 16 on 64-bit systems

big := make([]byte, 10<<20)          // 10 MB
head := bytes.Clone(big[:16])        // copy, so big can be freed later
fmt.Println(len(head))               // 16
~~~

A tiny sub-slice like «big[:16]» would keep the whole 10 MB array alive. Copy when you keep a small piece of a large buffer.

### The garbage collector
Go's GC is **concurrent**: it runs mostly alongside your program with very short pauses. Two knobs control it:
- «GOGC» (default 100): how much the heap may grow before the next collection. Higher means fewer collections and more memory.
- «GOMEMLIMIT» (Go 1.19+): a soft memory limit; the GC works harder as the program approaches it.

«GODEBUG=gctrace=1» prints a line per collection, and «runtime.ReadMemStats» reports heap size and GC counts from inside the program.`,
        m: ['Returning pointers to small values "for speed": copying a small struct is often cheaper than a heap allocation.', 'Keeping a small sub-slice of a huge buffer, which keeps the whole buffer alive.', 'Calling runtime.GC() by hand to "fix" memory use instead of finding what holds the references.'],
        s: 'Escape analysis decides stack or heap (see it with -gcflags=-m); slices, strings and interfaces are small headers pointing at data; copy small pieces out of big buffers; the concurrent GC is tuned with GOGC and GOMEMLIMIT.',
        q: [
          { k: 'mc', q: 'What does escape analysis decide?', o: ['Whether a value can live on the stack or must go to the heap', 'Which goroutine runs first', 'Which imports are unused', 'How to format code'], a: 0, e: 'Values whose lifetime outlives the function escape to the heap.' },
          {
            k: 'out',
            code: R`type P struct{ R int }
ps := []P{{1}, {2}}
for _, p := range ps {
    p.R *= 10
}
for i := range ps {
    ps[i].R++
}
fmt.Println(ps)`,
            o: ['[{2} {3}]', '[{11} {21}]', '[{10} {20}]', '[{1} {2}]'],
            a: 0,
            e: 'The first loop changes copies; indexing in the second loop changes the real elements.'
          },
          { k: 'fill', q: 'Ask the compiler to print its escape-analysis decisions.', code: 'go build -gcflags=___ .', a: ['-m'], e: '-m prints optimisation decisions such as "moved to heap".' },
          {
            k: 'bug',
            code: R`var m runtime.MemStats
runtime.ReadMemStats(m)
fmt.Println(m.NumGC)`,
            a: 2,
            e: 'ReadMemStats fills a struct you pass by pointer; passing the value does not compile.',
            fix: 'runtime.ReadMemStats(&m)'
          },
          { k: 'mc', q: 'What does GOMEMLIMIT set?', o: ['A soft memory limit the GC tries to stay under', 'The maximum number of goroutines', 'The stack size', 'The size of each slice'], a: 0, e: 'Available since Go 1.19; useful in containers.' },
          { k: 'mc', q: 'Why can «small := big[:16]» keep a 10 MB buffer in memory?', o: ['The small slice still points into big\'s backing array', 'Slices are always 10 MB', 'The GC never frees byte slices', 'It copies the buffer'], a: 0, e: 'Copy the bytes (bytes.Clone) to let the big array be collected.' }
        ],
        p: { task: 'Run go build -gcflags=-m on one of your programs, find two values that escape to the heap, and explain why each one does.' }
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
- The GC is tuned for low latency; «GOGC» and «GOMEMLIMIT» adjust it.

### A benchmark pair
~~~go
func BenchmarkConcat(b *testing.B) {
    for i := 0; i < b.N; i++ {
        s := ""
        for j := 0; j < 100; j++ {
            s += "e4 "
        }
        _ = s
    }
}

func BenchmarkBuilder(b *testing.B) {
    for i := 0; i < b.N; i++ {
        var sb strings.Builder
        for j := 0; j < 100; j++ {
            sb.WriteString("e4 ")
        }
        _ = sb.String()
    }
}
~~~

~~~bash
go test -bench=. -benchmem -count=10 > new.txt   # several runs for stable numbers
benchstat old.txt new.txt                          # compare before and after
go test -bench=Builder -cpuprofile=cpu.out
go tool pprof -http=:8080 cpu.out                  # flame graph and source view
~~~

In pprof, **flat** time is spent in the function itself and **cum** (cumulative) includes everything it calls. Start from the biggest cum entries in your own code. «benchstat» comes from golang.org/x/perf.`,
        m: ['Guessing instead of profiling.', 'Appending to slices without preallocating in hot loops.', 'Premature use of sync.Pool.'],
        s: 'Benchmark with testing.B and -benchmem, profile with pprof, preallocate, use strings.Builder, and watch heap escapes.',
        q: [
          { k: 'mc', q: 'Which flag shows allocations per operation in benchmarks?', o: ['-benchmem', '-race', '-v', '-short'], a: 0, e: 'Reports B/op and allocs/op.' },
          { k: 'mc', q: 'Which tool profiles CPU and memory in Go?', o: ['pprof', 'gofmt', 'go vet', 'golint'], a: 0, e: 'go tool pprof.' },
          { k: 'fill', q: 'Create a slice with length 0 and capacity 64.', code: 's := make([]int, 0, ___)', a: ['64'], e: 'make(type, len, cap).' },
          { k: 'out', code: R`s := make([]int, 0, 64)
s = append(s, 1, 2)
fmt.Println(len(s), cap(s))`, o: ['2 64', '2 2', '66 66', '64 64'], a: 0, e: 'The preallocated capacity is enough, so append does not reallocate.' },
          {
            k: 'bug',
            code: R`func BenchmarkValue(b *testing.B) {
    for i := 0; i < 1000; i++ {
        pieceValue('Q')
    }
}`,
            a: 2,
            e: 'A benchmark must loop b.N times; the framework adjusts b.N to get a reliable time per operation.',
            fix: '    for i := 0; i < b.N; i++ {'
          },
          { k: 'mc', q: 'In a pprof profile, what does «cum» include that «flat» does not?', o: ['Time spent in functions it calls', 'Time spent in the garbage collector only', 'Memory allocations', 'Time before main started'], a: 0, e: 'flat is the function\'s own time; cum adds its callees.' }
        ],
        p: { task: 'Write a benchmark comparing string += with strings.Builder for 10,000 moves.' }
      },
      {
        t: 'Iterators and advanced features',
        b: R`
### Range over functions (Go 1.23+)
Go 1.23 lets «for range» loop over a function. An **iterator** is a function that calls «yield» for each value and stops when «yield» returns false (the loop body used «break» or «return»). The «iter» package names the types: «iter.Seq[V]» and «iter.Seq2[K, V]».

~~~go
package main

import (
    "fmt"
    "iter"
    "slices"
)

// Squares yields every square name from a1 to h8.
func Squares() iter.Seq[string] {
    return func(yield func(string) bool) {
        for r := '1'; r <= '8'; r++ {
            for f := 'a'; f <= 'h'; f++ {
                if !yield(string(f) + string(r)) {
                    return // the loop body broke out
                }
            }
        }
    }
}

func main() {
    n := 0
    for sq := range Squares() {
        if sq == "c1" {
            break
        }
        n++
    }
    fmt.Println(n) // 2

    all := slices.Collect(Squares())
    fmt.Println(len(all), all[0], all[63]) // 64 a1 h8
}
~~~

The standard library joined in: «slices.All», «slices.Values», «maps.Keys», «maps.All», «slices.Collect» and «slices.Sorted»:

~~~go
elo := map[string]int{"Bo": 2765, "Ada": 2810}
for _, name := range slices.Sorted(maps.Keys(elo)) {
    fmt.Println(name, elo[name]) // Ada 2810, then Bo 2765
}
~~~

### Embedding files
«//go:embed» puts files into the binary at build time, so you ship one file:

~~~go
import _ "embed"

//go:embed openings.txt
var openings string
~~~

### Code generation
A «//go:generate stringer -type=Piece» comment plus «go generate ./...» runs the **stringer** tool (from golang.org/x/tools) to write String methods for your iota constants.

### Reflection, carefully
The «reflect» package inspects types at run time. encoding/json uses it to read struct tags:

~~~go
type Player struct {
    Name string ${"`"}json:"name"${"`"}
}
f, _ := reflect.TypeOf(Player{}).FieldByName("Name")
fmt.Println(f.Tag.Get("json")) // name
~~~

Reflection is slow and skips compile-time checks. Reach for generics or interfaces first.`,
        m: ['Ignoring the result of yield; calling yield again after it returned false makes the program panic.', 'Using reflection for problems that generics or interfaces solve with type safety.', 'Forgetting the blank import of embed (or the exact comment form «//go:embed» with no space).'],
        s: 'Go 1.23 iterators are functions taking yield, typed with iter.Seq and iter.Seq2 and supported by slices and maps helpers; //go:embed bundles files; go generate runs tools like stringer; reflect is powerful but a last resort.',
        q: [
          {
            k: 'out',
            code: R`package main

import (
    "fmt"
    "iter"
)

func Count(n int) iter.Seq[int] {
    return func(yield func(int) bool) {
        for i := 1; i <= n; i++ {
            if !yield(i) {
                return
            }
        }
    }
}

func main() {
    sum := 0
    for v := range Count(10) {
        if v > 3 {
            break
        }
        sum += v
    }
    fmt.Println(sum)
}`,
            o: ['6', '55', '10', '3'],
            a: 0,
            e: '1 + 2 + 3 = 6; at 4 the loop breaks, yield returns false and the iterator stops.'
          },
          { k: 'mc', q: 'Which Go version added range over functions?', o: ['Go 1.23', 'Go 1.18', 'Go 1.21', 'Go 1.0'], a: 0, e: 'Range-over-func and the iter package arrived in Go 1.23.' },
          { k: 'fill', q: 'Name the iterator type for single values.', code: 'func Squares() iter.___[string]', a: ['Seq'], e: 'iter.Seq[V] yields values; iter.Seq2[K, V] yields pairs.' },
          {
            k: 'bug',
            code: R`func Count(n int) iter.Seq[int] {
    return func(yield func(int) bool) {
        for i := 1; i <= n; i++ {
            yield(i)
        }
    }
}`,
            a: 4,
            e: 'If the loop body breaks, yield returns false; calling it again makes the runtime panic. Stop when yield says so.',
            fix: '            if !yield(i) { return }'
          },
          { k: 'mc', q: 'What does «//go:embed openings.txt» do?', o: ['Includes the file\'s contents in the compiled binary', 'Reads the file at run time', 'Imports a package called openings', 'Generates code from the file'], a: 0, e: 'The variable is filled at build time.' },
          { k: 'mc', q: 'Why use reflection only as a last resort?', o: ['It is slower and moves errors from compile time to run time', 'It is not part of the standard library', 'It only works on Linux', 'It cannot read struct tags'], a: 0, e: 'Generics and interfaces keep the compiler checking your code.' }
        ],
        p: { task: 'Write an iterator «KnightMoves(sq string) iter.Seq[string]» that yields every legal knight destination, and collect it with slices.Sorted.' }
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
          { k: 'mc', q: 'Functional options are useful for…', o: ['Optional configuration without many constructors', 'Error handling', 'Concurrency', 'Testing only'], a: 0, e: 'NewServer(addr, WithTimeout(...)).' },
          {
            k: 'out',
            code: R`package main

import (
    "fmt"
    "time"
)

type Server struct {
    addr    string
    timeout time.Duration
}

type Option func(*Server)

func WithTimeout(d time.Duration) Option {
    return func(s *Server) { s.timeout = d }
}

func NewServer(addr string, opts ...Option) *Server {
    s := &Server{addr: addr, timeout: 5 * time.Second}
    for _, o := range opts {
        o(s)
    }
    return s
}

func main() {
    a := NewServer(":8080")
    b := NewServer(":8081", WithTimeout(time.Minute))
    fmt.Println(a.timeout, b.timeout)
}`,
            o: ['5s 1m0s', '5s 5s', '5s 1m', '0s 1m0s'],
            a: 0,
            e: 'a keeps the default; b\'s option overrides it. A one-minute Duration prints as 1m0s.'
          },
          { k: 'fill', q: 'Name the folder whose packages only the parent module tree may import.', code: 'myapp/___/store/store.go', a: ['internal'], e: 'The go tool enforces the internal/ rule.' },
          {
            k: 'bug',
            code: R`type MemStore struct{ games map[string]Game }

func NewMemStore() *MemStore {
    return &MemStore{}
}

func (m *MemStore) Save(ctx context.Context, g Game) error {
    m.games[g.ID] = g
    return nil
}`,
            a: 4,
            e: 'The constructor leaves games as a nil map, so the first Save panics.',
            fix: '    return &MemStore{games: map[string]Game{}}'
          }
        ],
        p: { task: 'Design a GameStore interface and an in-memory implementation for tests.' }
      },
      {
        t: 'Debugging with Delve and runtime tools',
        b: R`
Print statements only go so far. **Delve** is the Go debugger: it understands goroutines, interfaces and Go's data structures.

~~~bash
go install github.com/go-delve/delve/cmd/dlv@latest
dlv debug ./cmd/api                  # build without optimisations and start
dlv test ./elo -- -test.run TestTable
dlv attach 12345                     # attach to a running process by PID
~~~

Inside Delve:

~~~text
(dlv) break elo.Expected      set a breakpoint (or: break main.go:42)
(dlv) condition 1 a > 2000    only stop when the condition is true
(dlv) continue                run to the next breakpoint
(dlv) next                    next line;  step: into a call;  stepout: back out
(dlv) print a                 show a value;  locals: all local variables
(dlv) goroutines              list every goroutine
(dlv) stack                   the current stack trace (alias: bt)
~~~

VS Code and GoLand drive Delve for you when you click in the margin to set a breakpoint.

### Seeing inside a running service
Importing «net/http/pprof» adds profiling and debugging pages to the default HTTP server:

~~~go
package main

import (
    "log"
    "net/http"
    _ "net/http/pprof" // registers the /debug/pprof/ handlers
)

func main() {
    go func() {
        log.Println(http.ListenAndServe("localhost:6060", nil))
    }()
    // ... the rest of your program ...
    select {} // block forever in this demo
}
~~~

~~~bash
curl 'localhost:6060/debug/pprof/goroutine?debug=2'   # every goroutine's stack
go tool pprof http://localhost:6060/debug/pprof/heap   # live heap profile
~~~

Keep these pages on localhost or behind authentication: they reveal a lot about your program.

### Hunting goroutine leaks
~~~go
before := runtime.NumGoroutine()
runJobs()
time.Sleep(100 * time.Millisecond)
if after := runtime.NumGoroutine(); after > before {
    log.Printf("possible goroutine leak: %d -> %d", before, after)
}
~~~

In tests, the **goleak** package (go.uber.org/goleak) fails a test that leaves goroutines running. When a program hangs, pressing Ctrl+\ (SIGQUIT) on Linux or macOS makes it dump every goroutine's stack; «GOTRACEBACK=all» shows all goroutines when it crashes.`,
        m: ['Debugging an optimised binary and wondering why variables are missing; dlv debug disables optimisations for you.', 'Exposing /debug/pprof on a public port.', 'Assuming a hang is a deadlock without looking at the goroutine dump.'],
        s: 'Delve (dlv debug, dlv test, dlv attach) sets breakpoints, steps and inspects goroutines; net/http/pprof exposes live profiles and goroutine dumps; runtime.NumGoroutine, goleak and SIGQUIT dumps help hunt leaks and hangs.',
        q: [
          { k: 'mc', q: 'Which Delve command runs until the next breakpoint?', o: ['continue', 'next', 'print', 'goroutines'], a: 0, e: 'next moves one line; continue runs on to the next breakpoint.' },
          { k: 'fill', q: 'Build and start a program under the debugger.', code: 'dlv ___ ./cmd/api', a: ['debug'], e: 'dlv debug compiles with optimisations off and starts a session.' },
          { k: 'mc', q: 'What does a blank import of net/http/pprof do?', o: ['Registers /debug/pprof/ handlers on the default HTTP mux', 'Starts a profiler automatically in every program', 'Speeds up net/http', 'Nothing until you call pprof.Start()'], a: 0, e: 'Its init function adds the handlers.' },
          {
            k: 'bug',
            code: R`package main

import (
    "log"
    "net/http"
    "net/http/pprof"
)

func main() {
    log.Fatal(http.ListenAndServe("localhost:6060", nil))
}`,
            a: 6,
            e: 'The package is imported only for its side effects, so a named import is unused and does not compile. Use the blank identifier.',
            fix: '    _ "net/http/pprof"'
          },
          { k: 'mc', q: 'How do you debug a single test with Delve?', o: ['dlv test ./pkg -- -test.run TestName', 'dlv debug -test TestName', 'go test -dlv', 'dlv run TestName'], a: 0, e: 'Arguments after -- go to the test binary.' },
          { k: 'mc', q: 'Your server hangs. What gives you every goroutine\'s stack?', o: ['The /debug/pprof/goroutine?debug=2 page or a SIGQUIT dump', 'gofmt', 'go mod graph', 'go vet'], a: 0, e: 'Look for goroutines blocked on the same channel or lock.' }
        ],
        p: { task: 'Start one of your programs under dlv debug, set a conditional breakpoint inside a loop, inspect the locals and list the goroutines.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'What does context.WithTimeout give you?', o: ['A context cancelled automatically after a duration', 'A faster goroutine', 'A mutex', 'A channel buffer'], a: 0, e: 'Use ctx.Done() to stop work.' },
      { k: 'mc', q: 'A goroutine blocked forever on a channel is a…', o: ['Goroutine leak', 'Data race', 'Panic', 'Deadlock always detected at compile time'], a: 0, e: 'It consumes memory forever.' },
      {
        k: 'out',
        code: R`package main

import "fmt"

func gen(n int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for i := 1; i <= n; i++ {
            out <- i
        }
    }()
    return out
}

func main() {
    total := 0
    for v := range gen(4) {
        total += v
    }
    fmt.Println(total)
}`,
        o: ['10', '4', '6', 'deadlock'],
        a: 0,
        e: 'The generator sends 1 to 4 and closes the channel, so the range loop ends after adding 10.'
      },
      {
        k: 'bug',
        code: R`ch := make(chan string)
go func() {
    defer fmt.Println("done")
    for _, m := range []string{"e4", "e5"} {
        ch <- m
    }
}()
for m := range ch {
    fmt.Println(m)
}`,
        a: 3,
        e: 'The channel is never closed, so the range loop in main waits forever after two moves (deadlock).',
        fix: '    defer close(ch)'
      },
      {
        k: 'out',
        code: R`var mu sync.Mutex
var wg sync.WaitGroup
count := 0
for range 10 {
    wg.Add(1)
    go func() {
        defer wg.Done()
        mu.Lock()
        count += 3
        mu.Unlock()
    }()
}
wg.Wait()
fmt.Println(count)`,
        o: ['30', '3', '10', 'It varies'],
        a: 0,
        e: 'The mutex makes every update safe and Wait waits for all ten: 10 × 3.'
      },
      { k: 'fill', q: 'Run all tests with the race detector.', code: 'go test ___ ./...', a: ['-race'], e: 'The race detector reports conflicting memory accesses.' },
      { k: 'mc', q: 'What does raising GOGC from 100 to 200 usually do?', o: ['Fewer GC cycles, more memory used', 'More GC cycles, less memory', 'Turns the GC off', 'Doubles the number of CPUs used'], a: 0, e: 'The heap may grow further before each collection.' },
      {
        k: 'out',
        code: R`ch := make(chan int)
select {
case v := <-ch:
    fmt.Println("got", v)
default:
    fmt.Println("empty")
}`,
        o: ['empty', 'got 0', 'deadlock', 'Nothing'],
        a: 0,
        e: 'Nothing is ready on ch, so the default case runs immediately.'
      },
      { k: 'mc', q: 'Where should you start reading a CPU profile?', o: ['The largest cumulative entries in your own code', 'The alphabetically first function', 'The smallest flat values', 'The runtime package only'], a: 0, e: 'High cumulative time shows the expensive call paths.' },
      { k: 'fill', q: 'Loop over a Go 1.23 iterator.', code: 'for sq := ___ Squares() {', a: ['range'], e: 'Iterators work with an ordinary for range loop.' },
      {
        k: 'bug',
        code: R`ctx, cancel := context.WithTimeout(context.Background(), time.Second)
cancel()
reached, err := search(ctx, 10)
fmt.Println(reached, err)`,
        a: 2,
        e: 'Calling cancel straight away cancels the context before the search starts. Defer it instead.',
        fix: 'defer cancel()'
      },
      { k: 'mc', q: 'Where does the main package of a binary called «api» usually live?', o: ['cmd/api/main.go', 'internal/api.go', 'src/main/api.go', 'pkg/main.go'], a: 0, e: 'cmd/<name>/ holds each executable.' },
      { k: 'mc', q: 'Which Delve command lists all goroutines?', o: ['goroutines', 'threads only', 'print', 'stepout'], a: 0, e: 'Then «goroutine N» switches to one of them.' },
      {
        k: 'out',
        code: R`type Board struct{ Moves []string }
a := Board{Moves: []string{"e4"}}
b := a
b.Moves[0] = "d4"
fmt.Println(a.Moves[0])`,
        o: ['d4', 'e4', 'Error', '[d4]'],
        a: 0,
        e: 'Copying the struct copies the slice header, but both headers point at the same array.'
      }
    ]
  });
})();
