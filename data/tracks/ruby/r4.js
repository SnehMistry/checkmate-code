/* Ruby — rank 5 of 6 (Queen): Command the centre. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 4, {
    title: 'Command the centre',
    lessons: [
      {
        t: 'Blocks, procs and lambdas',
        b: R`
Blocks are everywhere in Ruby. Mastering them, and their object forms **procs** and **lambdas**, unlocks most advanced Ruby.

### yield and block_given?
A method can receive one block and run it with «yield»:

~~~ruby
def each_square(rank)
  return enum_for(:each_square, rank) unless block_given?   # no block: return an Enumerator
  ("a".."h").each { |file| yield "#{file}#{rank}" }
end

each_square(1) { |sq| print sq, " " }
puts                                  # a1 b1 c1 d1 e1 f1 g1 h1
p each_square(8).first(3)             # ["a8", "b8", "c8"]

def timed
  start = Process.clock_gettime(Process::CLOCK_MONOTONIC)
  result = yield
  elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - start
  warn format("took %.4fs", elapsed)
  result                              # pass the block's value back
end

puts timed { (1..100_000).sum }       # 5000050000
~~~

### Capturing a block: &block
«&block» turns the block into a **Proc** object you can store or pass on:

~~~ruby
class Button
  def initialize(&on_click)
    @on_click = on_click
  end

  def click = @on_click.call("clicked")
end

b = Button.new { |event| puts "Button #{event}" }
b.click                                  # Button clicked
~~~

### Procs and lambdas
Both are blocks stored as objects; call them with «.call», «.()» or «[]».

~~~ruby
square = ->(x) { x * x }            # a lambda (the "stabby lambda" syntax)
shout = proc { |s| s.upcase + "!" } # a proc

puts square.call(4)                 # 16
puts square.(5)                     # 25
puts shout["check"]                 # CHECK!
p [1, 2, 3].map(&square)            # [1, 4, 9]   (& turns it back into a block)
puts square.lambda?                 # true
~~~

The two differ in two ways:
1. **Arguments**: a lambda is strict (wrong number → ArgumentError); a proc is relaxed (missing ones become nil, extras are dropped).
2. **return**: inside a lambda, «return» leaves the lambda. Inside a proc (or a plain block), «return» leaves the *method the block was written in*.

~~~ruby
def first_capture(moves)
  moves.each { |m| return m if m.include?("x") }   # returns from first_capture
  nil
end
p first_capture(%w[e4 d5 exd5 Qxd5])   # "exd5"
~~~

### Closures
Blocks, procs and lambdas are **closures**: they remember the variables around them, even later.

~~~ruby
def counter
  count = 0
  -> { count += 1 }
end

c = counter
c.call
c.call
puts c.call      # 3
~~~

Method objects work too: «%w[1 2].map(&method(:Integer))» turns a method into a block.`,
        m: ['Using «return» inside a proc stored and called after its method has finished, which raises LocalJumpError.', 'Expecting a lambda to accept a missing argument like a proc does.', 'Calling «yield» when no block was given (LocalJumpError). Check «block_given?» first.', 'Writing «&square()» instead of «&square» when passing a lambda as a block.'],
        s: '«yield» runs the block a method received; «block_given?» checks for one; «&block» captures it as a Proc. Lambdas («->(x) { }») check arguments strictly and «return» from themselves; procs are relaxed and «return» from the surrounding method. All are closures, and «&» converts between procs and blocks.',
        p: {
          task: 'Write «retrying(times:)» that yields to its block and, if the block raises, retries up to «times» attempts before re-raising. Test it with a lambda that fails twice and then succeeds.',
          code: R`def retrying(times:)
  attempts = 0
  begin
    attempts += 1
    yield attempts
  rescue StandardError
    retry if attempts < times
    raise
  end
end

flaky = ->(n) { n < 3 ? raise("fail #{n}") : "ok on try #{n}" }
puts retrying(times: 5) { |n| flaky.call(n) }`
        },
        q: [
          {
            k: 'out',
            code: R`def twice
  yield
  yield
end
n = 0
twice { n += 5 }
puts n`,
            o: ['10', '5', '0', 'Error'],
            a: 0,
            e: '«yield» runs the block each time, and the block changes the outer «n» (a closure).'
          },
          {
            k: 'out',
            code: R`def find_big(list)
  list.each { |x| return x if x > 10 }
  "none"
end
puts find_big([3, 12, 40])
puts find_big([1, 2])`,
            o: ['12\nnone', '40\nnone', '12\n12', 'none\nnone'],
            a: 0,
            e: '«return» inside a block leaves the whole method, so the first big value is returned.'
          },
          {
            k: 'out',
            code: R`add = ->(a, b) { a + b }
pr = proc { |a, b| [a, b] }
puts add.call(2, 3)
p pr.call(1)`,
            o: ['5\n[1, nil]', '5\n[1]', '5\nError', 'Error\n[1, nil]'],
            a: 0,
            e: 'The lambda gets both arguments. The proc is relaxed: the missing «b» becomes nil.'
          },
          { k: 'mc', q: 'How does «return» inside a lambda behave?', o: ['It leaves only the lambda', 'It leaves the method that defined the lambda', 'It is a syntax error', 'It stops the program'], a: 0, e: 'Lambdas behave like small methods: «return» exits the lambda itself.' },
          { k: 'fill', q: 'Run the block only if the caller gave one.', code: 'def maybe\n  yield if ___\nend', a: ['block_given?'], e: '«block_given?» is true when the method received a block.' },
          {
            k: 'bug',
            code: R`double = ->(x) { x * 2 }
p [1, 2, 3].map(double)`,
            a: 2,
            e: '«map» takes a block, not a lambda as an argument; this raises ArgumentError. Convert the lambda with «&».',
            fix: 'p [1, 2, 3].map(&double)'
          }
        ]
      },
      {
        t: 'Enumerators and lazy evaluation',
        b: R`
Call most iterator methods **without a block** and you get an **Enumerator**: an object that knows how to produce values one by one.

~~~ruby
e = %w[e4 e5 Nf3].each        # no block: an Enumerator
puts e.next                   # e4   (external iteration)
puts e.next                   # e5
puts e.next                   # Nf3
# e.next again would raise StopIteration (loop do ... end rescues it for you)

p %w[a b c].each_with_index.map { |x, i| x * (i + 1) }   # ["a", "bb", "ccc"]
p %w[a b c].map.with_index(1).to_a                       # [["a", 1], ["b", 2], ["c", 3]]
~~~

Chaining enumerators is why «map.with_index» and «each_slice(2).map» work.

### Writing your own generator
«Enumerator.new» receives a **yielder**; push values into it with «<<». Values are produced only when someone asks:

~~~ruby
fib = Enumerator.new do |y|
  a, b = 0, 1
  loop do
    y << a
    a, b = b, a + b
  end
end

p fib.take(10)                         # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
p fib.lazy.select(&:even?).first(5)    # [0, 2, 8, 34, 144]
~~~

That «loop» never ends, yet the program finishes, because the enumerator only runs as far as needed.

### Lazy enumerators
Normally each step of a chain builds a whole new array. «lazy» processes items **one at a time through the whole chain** and stops as soon as it has enough. This makes infinite sequences and huge files practical:

~~~ruby
squares_ending_in_6 = (1..Float::INFINITY).lazy
  .map { |n| n * n }
  .select { |sq| sq % 10 == 6 }
  .first(4)
p squares_ending_in_6          # [16, 36, 196, 256]

# Read only as much of a giant file as needed:
# File.foreach("huge.log").lazy.grep(/ERROR/).first(10)
~~~

Call «first(n)», «to_a» or «force» to actually run a lazy chain. Without them you just get another lazy enumerator.

### When to use which
- Small arrays: plain eager methods are simplest and fast.
- Infinite sequences, big files or expensive steps where you need only a few results: «lazy».
- Need to step through values on demand (like a move generator)? Use an Enumerator with «next».`,
        m: ['Forgetting to finish a lazy chain with «first», «to_a» or «force», then printing an Enumerator::Lazy object.', 'Calling «to_a» on an infinite enumerator, which never finishes.', 'Using «lazy» on small arrays expecting speed; the extra machinery is usually slower there.'],
        s: 'Iterator methods without a block return Enumerators, which support external iteration («next») and chaining («map.with_index»). «Enumerator.new { |y| y << value }» builds generators, even infinite ones. «lazy» pushes items through a chain one at a time; finish it with «first(n)», «to_a» or «force».',
        p: {
          task: 'Build an Enumerator that yields the squares of a knight\'s tour order you choose (or simply «a1», «b1» … «h8» in order). Use «next» to print the first three, then «lazy» to find the first five squares on light squares.',
          code: R`squares = Enumerator.new do |y|
  (1..8).each do |rank|
    ("a".."h").each { |file| y << "#{file}#{rank}" }
  end
end

puts squares.next
puts squares.next
puts squares.next

light = squares.lazy.select { |sq| ((sq[0].ord - 96) + sq[1].to_i).odd? }.first(5)
p light`
        },
        q: [
          {
            k: 'out',
            code: R`e = [10, 20, 30].each
puts e.next + e.next`,
            o: ['30', '20', '10', 'Error'],
            a: 0,
            e: 'The enumerator gives 10, then 20; their sum is 30.'
          },
          {
            k: 'out',
            code: R`evens = Enumerator.new do |y|
  n = 0
  loop { y << n; n += 2 }
end
p evens.take(4)`,
            o: ['[0, 2, 4, 6]', '[2, 4, 6, 8]', '[0, 1, 2, 3]', 'It never finishes'],
            a: 0,
            e: '«take(4)» asks for only four values, so the infinite loop stops after producing them.'
          },
          {
            k: 'out',
            code: R`r = (1..Float::INFINITY).lazy.map { |x| x * 3 }.select(&:even?).first(3)
p r`,
            o: ['[6, 12, 18]', '[3, 6, 9]', '[6, 12, 18, 24]', 'It never finishes'],
            a: 0,
            e: 'Multiples of 3 that are even: 6, 12, 18. «lazy» stops after three.'
          },
          { k: 'mc', q: 'What does «[1, 2].map» (without a block) return?', o: ['An Enumerator', 'An empty array', 'nil', 'An error'], a: 0, e: 'Iterators without blocks return Enumerators you can chain.' },
          { k: 'fill', q: 'Make this chain process values one at a time so it works on an infinite range.', code: '(1..Float::INFINITY).___.map { |n| n * n }.first(3)', a: ['lazy'], e: '«lazy» turns the chain into a lazy enumerator.' },
          {
            k: 'bug',
            code: R`naturals = (1..Float::INFINITY)
odd_squares = naturals.map { |n| n * n }.select(&:odd?)
p odd_squares.first(3)`,
            a: 2,
            e: 'Without «lazy», «map» tries to build an infinite array and never returns.',
            fix: 'odd_squares = naturals.lazy.map { |n| n * n }.select(&:odd?)'
          }
        ]
      },
      {
        t: 'Metaprogramming: code that writes code',
        b: R`
Ruby lets programs inspect and change themselves while they run. This is called **metaprogramming**, and it powers Rails («has_many», «validates», «attr_accessor» itself). Use it with care: it is powerful but harder to read and debug.

### Calling methods by name
~~~ruby
piece = "knight"
puts piece.send(:upcase)               # KNIGHT
puts piece.public_send(:length)        # 6   (public_send respects private)
puts piece.respond_to?(:reverse)       # true
p 5.methods.include?(:even?)           # true
p piece.method(:upcase).arity          # -1  (accepts optional arguments)
~~~

### Defining methods dynamically
«define_method» creates methods from data, avoiding copy-and-paste:

~~~ruby
class Piece
  KINDS = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }

  attr_reader :kind

  def initialize(kind)
    @kind = kind
  end

  KINDS.each_key do |k|
    define_method("#{k}?") { kind == k }     # pawn?, knight?, bishop? ...
  end
end

q = Piece.new(:queen)
puts q.queen?          # true
puts q.pawn?           # false
p Piece.instance_methods(false).sort.first(3)   # [:bishop?, :kind, :knight?]
~~~

### method_missing
When a method is not found, Ruby calls «method_missing». Overriding it lets an object answer calls it never defined. Always pair it with «respond_to_missing?» so «respond_to?» stays honest, and call «super» for names you do not handle:

~~~ruby
class Settings
  def initialize(values)
    @values = values
  end

  def method_missing(name, *args)
    key = name.to_s
    return @values[key] if @values.key?(key)
    super                                   # NoMethodError for unknown names
  end

  def respond_to_missing?(name, include_private = false)
    @values.key?(name.to_s) || super
  end
end

s = Settings.new("time" => 300, "increment" => 2)
puts s.time                 # 300
puts s.respond_to?(:increment)   # true
~~~

### Peeking inside objects
«instance_variable_get(:@name)», «instance_variables», «Class.new», «class_eval» and «Module#===» let frameworks build classes on the fly. **Monkey patching** (reopening a built-in class like String to add methods) is possible but risky; prefer **refinements** («refine String do ... end» plus «using»), which limit the change to files that opt in.

### Safety rule
Never pass user input to «send», «eval» or «constantize». «send(params[:action])» lets a stranger call *any* method, including private ones.`,
        m: ['Overriding «method_missing» without «respond_to_missing?», so «respond_to?» lies.', 'Forgetting to call «super» in «method_missing», which silently swallows typos and returns nil.', 'Passing user input to «send» or «eval».', 'Monkey patching core classes globally when a refinement or a helper method would do.'],
        s: '«send»/«public_send» call methods by name, «respond_to?» checks for them, and «define_method» creates methods from data. «method_missing» handles unknown calls; always add «respond_to_missing?» and call «super». Prefer refinements to monkey patches, and never pass user input to «send» or «eval».',
        p: {
          task: 'Write a class «Board» that uses «define_method» to create «a_file», «b_file» … «h_file» methods, each returning the eight squares in that file (for example «["a1", …, "a8"]»).',
          code: R`class Board
  ("a".."h").each do |f|
    define_method("#{f}_file") do
      (1..8).map { |r| "#{f}#{r}" }
    end
  end
end

p Board.new.e_file`
        },
        q: [
          {
            k: 'out',
            code: R`class Robot
  %w[walk talk].each do |action|
    define_method(action) { "#{action}ing" }
  end
end
r = Robot.new
puts r.walk
puts r.talk`,
            o: ['walking\ntalking', 'walk\ntalk', 'Error', 'walking\nwalking'],
            a: 0,
            e: '«define_method» created two methods; each block remembers its own «action».'
          },
          {
            k: 'out',
            code: R`puts 10.send(:+, 5)
puts "abc".send(:upcase)`,
            o: ['15\nABC', '105\nABC', '15\nabc', 'Error'],
            a: 0,
            e: '«send» calls the named method with the given arguments: 10 + 5 and "abc".upcase.'
          },
          { k: 'mc', q: 'What should you always define alongside «method_missing»?', o: ['«respond_to_missing?»', '«initialize»', '«to_s»', '«inspect»'], a: 0, e: 'It keeps «respond_to?» and «method» consistent with the dynamic methods.' },
          { k: 'fill', q: 'Create a method named «ready?» at run time.', code: '___(:ready?) { true }', a: ['define_method'], e: '«define_method» defines an instance method from a name and a block.' },
          { k: 'mc', q: 'Why is «obj.send(params[:method])» dangerous in a web app?', o: ['A user could call any method, including private ones like «destroy» or «system»', 'It is slow', 'send is deprecated', 'It only works with symbols'], a: 0, e: 'Never let untrusted input choose which method runs.' },
          {
            k: 'bug',
            code: R`class Config
  def method_missing(name, *args)
    @data ||= { "port" => 80 }
    @data[name.to_s]
  end
end
puts Config.new.prot`,
            a: 4,
            e: 'Unknown names (like the typo «prot») quietly return nil instead of raising. Fall back to «super» when the key is missing.',
            fix: '    @data.key?(name.to_s) ? @data[name.to_s] : super'
          }
        ]
      },
      {
        t: 'Objects in memory: references, mutation and freezing',
        b: R`
Understanding how Ruby stores objects prevents a whole family of bugs.

### Variables hold references
A variable does not *contain* an object; it **refers** to one. Assigning one variable to another copies the reference, so both names point at the **same object**.

~~~ruby
a = "e4"
b = a              # b refers to the same String
b << " e5"         # mutate the shared object
puts a             # e4 e5   (a sees the change!)

c = a
c += " Nf3"        # += builds a NEW string and points c at it
puts a             # e4 e5   (unchanged)
puts c             # e4 e5 Nf3
puts a.equal?(b)   # true   (same object)
puts a == c        # false  (different contents)
~~~

The same applies to method arguments: Ruby passes **references by value**. A method can mutate an object you pass in (with «<<», «push», «upcase!»), but reassigning the parameter inside the method does not affect the caller.

### Copies: dup and clone
~~~ruby
original = ["e4", "e5"]
copy = original.dup
copy << "Nf3"
p original          # ["e4", "e5"]

nested = [["a1", "b1"]]
shallow = nested.dup
shallow[0] << "c1"
p nested            # [["a1", "b1", "c1"]]   dup is SHALLOW: inner arrays are shared

deep = Marshal.load(Marshal.dump(nested))   # a deep copy for plain data
deep[0] << "d1"
p nested[0].size    # 3
~~~

«clone» is like «dup» but also copies the frozen state and singleton methods.

### Freezing
«freeze» makes an object immutable; changing it raises **FrozenError**. Constants are often frozen so nobody mutates shared data:

~~~ruby
OPENINGS = %w[Sicilian French Caro-Kann].freeze

begin
  OPENINGS << "Pirc"
rescue FrozenError => e
  puts "Cannot change: #{e.class}"     # Cannot change: FrozenError
end

puts OPENINGS.frozen?          # true
puts OPENINGS.first.frozen?    # false (freeze is shallow too)
puts :rook.frozen?             # true  (symbols are always frozen)
puts 42.frozen?                # true  (so are Integers, nil, true, false)
~~~

The «# frozen_string_literal: true» magic comment freezes every string literal in a file. It saves memory (identical literals can be shared) and catches accidental mutation. Ruby 3.4 began moving toward frozen literals by default (it warns, with deprecation warnings enabled, when you mutate a literal that would be frozen).

### Garbage collection
Ruby frees objects automatically when nothing refers to them. Its **garbage collector** is generational (young objects are checked more often) and incremental, and «GC.compact» (Ruby 2.7+) can reduce fragmentation. «GC.stat» and «ObjectSpace.count_objects» show what is going on. Memory leaks in Ruby are usually objects you keep referring to by accident — an ever-growing cache in a constant or class variable, for example.

Small Integers, Floats (most of them), Symbols, «nil», «true» and «false» are stored directly in the reference itself (so-called **immediate values**), which makes them cheap.`,
        m: ['Assuming «b = a» copies an array or string. Both names share one object; use «dup» if you need a copy.', 'Using «dup» on nested data and expecting the inner arrays or hashes to be copied too.', 'Freezing a constant array and assuming its elements are frozen as well.', 'Using «Hash.new([])»: every missing key shares the same default array. Use «Hash.new { |h, k| h[k] = [] }».'],
        s: 'Variables hold references; assignment shares the object and «<<» mutates it, while «+=» rebinds to a new one. «dup»/«clone» make shallow copies. «freeze» prevents mutation (also shallow) and raises FrozenError; symbols and numbers are always frozen. The GC frees unreferenced objects, so leaks come from references you keep.',
        p: {
          task: 'Predict, then run: what does this print? Explain each line using the words "same object" and "new object". Then fix the «Hash.new([])» bug so each player gets their own list.',
          code: R`games = Hash.new([])
games[:ada] << "win"
games[:bo] << "loss"
p games[:ada]
p games.size

# fixed version
games = Hash.new { |h, k| h[k] = [] }
games[:ada] << "win"
games[:bo] << "loss"
p games[:ada]
p games.size`
        },
        q: [
          {
            k: 'out',
            code: R`a = [1, 2]
b = a
b << 3
p a`,
            o: ['[1, 2, 3]', '[1, 2]', '[3]', 'Error'],
            a: 0,
            e: '«b» refers to the same array as «a», so pushing through «b» changes what «a» sees.'
          },
          {
            k: 'out',
            code: R`def add_move(list)
  list << "Nf3"
  list = ["reset"]
end
moves = ["e4"]
add_move(moves)
p moves`,
            o: ['["e4", "Nf3"]', '["reset"]', '["e4"]', '["e4", "Nf3", "reset"]'],
            a: 0,
            e: 'The method mutates the shared array, then rebinds only its local name «list». The caller keeps the mutated array.'
          },
          {
            k: 'out',
            code: R`s = "pawn".freeze
puts s.frozen?
puts s.dup.frozen?
puts s.clone.frozen?`,
            o: ['true\nfalse\ntrue', 'true\ntrue\ntrue', 'true\nfalse\nfalse', 'false\nfalse\ntrue'],
            a: 0,
            e: '«dup» gives an unfrozen copy; «clone» keeps the frozen state.'
          },
          { k: 'mc', q: 'Which error is raised when you modify a frozen object?', o: ['FrozenError', 'TypeError', 'ImmutableError', 'NoMethodError'], a: 0, e: 'Since Ruby 2.5, mutation of frozen objects raises FrozenError.' },
          { k: 'fill', q: 'Check whether two variables refer to the very same object.', code: 'a.___(b)', a: ['equal?'], e: '«equal?» compares identity; «==» compares value.' },
          {
            k: 'bug',
            code: R`by_club = Hash.new([])
by_club["North"] << "Ada"
by_club["South"] << "Bo"
p by_club["North"]   # want ["Ada"]`,
            a: 1,
            e: 'Every missing key shares one default array, so «"North"» shows both names (and the hash stays empty). Create a new array per key.',
            fix: 'by_club = Hash.new { |h, k| h[k] = [] }'
          }
        ]
      },
      {
        t: 'Concurrency: threads, the GVL and Ractors',
        b: R`
**Concurrency** means several tasks in progress at once. Ruby gives you threads, processes, fibers and (experimentally) Ractors.

### Threads
~~~ruby
results = []
lock = Mutex.new

threads = %w[ada bo cy].map do |name|
  Thread.new(name) do |n|
    sleep 0.01                          # pretend to fetch a rating over the network
    lock.synchronize { results << n.upcase }
  end
end
threads.each(&:join)                    # wait for all of them

p results.sort                          # ["ADA", "BO", "CY"]
p Thread.new { 6 * 7 }.value            # 42 (value joins and returns the result)
~~~

### The GVL (Global VM Lock)
CRuby (the standard Ruby) has a **Global VM Lock**: only one thread runs Ruby code at a time. So:
- Threads **do** help with **I/O-bound** work (network calls, database queries, file reads) because the lock is released while waiting. This is why web servers like **Puma** use threads.
- Threads **do not** speed up **CPU-bound** Ruby code on several cores.

The GVL is not a guarantee of safety. A line like «count += 1» is read-then-write, and a thread switch can happen between those steps. Protect shared state with a **Mutex**, or avoid sharing.

~~~ruby
count = 0
m = Mutex.new
10.times.map { Thread.new { 1_000.times { m.synchronize { count += 1 } } } }.each(&:join)
puts count       # 10000, always
~~~

### Queue: safe hand-over between threads
«Queue» is thread-safe. A producer pushes jobs; workers «pop» them (blocking until one arrives):

~~~ruby
jobs = Queue.new
done = Queue.new

worker = Thread.new do
  while (n = jobs.pop) != :stop
    done << n * n
  end
end

[1, 2, 3].each { |n| jobs << n }
jobs << :stop
worker.join
p Array.new(done.size) { done.pop }   # [1, 4, 9]
~~~

### Real parallelism
- **Processes**: «fork» or tools like the job runner **Sidekiq** (threads per process) and Puma's cluster mode (several processes) use every core.
- **Ractors** (Ruby 3.0+, still marked experimental): actor-like units that run in parallel and share almost nothing; they communicate by sending messages.
- **Fibers** with the **fiber scheduler** (Ruby 3.0+) give lightweight concurrency for I/O; the **async** gem builds on it.

JRuby (Ruby on the Java VM) has no GVL, so its threads can run Ruby code in parallel.`,
        m: ['Expecting threads to make CPU-heavy Ruby code faster on several cores in CRuby. Use processes or Ractors.', 'Thinking the GVL makes «count += 1» thread-safe. Use a Mutex or a Queue.', 'Forgetting to «join» threads, so the program ends before they finish.', 'Sharing a non-thread-safe object (like a plain Hash being written to) between threads without a lock.'],
        s: 'Threads run concurrently; in CRuby the GVL lets only one run Ruby code at a time, so threads help I/O-bound work, not CPU-bound work. Protect shared state with Mutex, hand work over with Queue, and join threads. For parallel CPU work use processes or (experimental) Ractors; fibers and the async gem handle lots of I/O cheaply.',
        p: {
          task: 'Simulate checking five players\' online status: each check sleeps 0.2 seconds. Do it sequentially, then with one thread per player, and print how long each version took using «Process.clock_gettime(Process::CLOCK_MONOTONIC)».',
          code: R`def check(name)
  sleep 0.2
  "#{name}: online"
end

names = %w[ada bo cy di ed]
t0 = Process.clock_gettime(Process::CLOCK_MONOTONIC)
names.each { |n| check(n) }
t1 = Process.clock_gettime(Process::CLOCK_MONOTONIC)
names.map { |n| Thread.new { check(n) } }.map(&:value)
t2 = Process.clock_gettime(Process::CLOCK_MONOTONIC)
puts format("sequential %.2fs, threads %.2fs", t1 - t0, t2 - t1)`
        },
        q: [
          {
            k: 'out',
            code: R`t = Thread.new { [1, 2, 3].sum }
puts t.value`,
            o: ['6', 'nil', 'Thread', '123'],
            a: 0,
            e: '«value» waits for the thread and returns its block\'s result.'
          },
          {
            k: 'out',
            code: R`total = 0
m = Mutex.new
4.times.map { Thread.new { 250.times { m.synchronize { total += 1 } } } }.each(&:join)
puts total`,
            o: ['1000', '250', '4', 'It varies'],
            a: 0,
            e: 'The Mutex makes each increment safe, so all 4 × 250 increments count.'
          },
          { k: 'mc', q: 'In CRuby, which work do threads speed up?', o: ['I/O-bound work like network and database calls', 'CPU-bound maths across all cores', 'Nothing at all', 'Only string building'], a: 0, e: 'The GVL is released while waiting on I/O, so threads overlap their waiting.' },
          { k: 'fill', q: 'Wait for the thread to finish.', code: 't = Thread.new { work }\nt.___', a: ['join', 'value'], e: '«join» waits; «value» waits and returns the result.' },
          { k: 'mc', q: 'What are Ractors?', o: ['Experimental parallel actors (Ruby 3.0+) that share almost nothing and pass messages', 'A Rails component', 'A kind of lambda', 'A thread pool gem'], a: 0, e: 'Ractors allow true parallelism in CRuby by isolating state.' },
          {
            k: 'bug',
            code: R`results = []
%w[a b c].each do |n|
  Thread.new { results << n.upcase }
end
p results.sort`,
            a: 3,
            e: 'The threads are never joined, so the program may print before they finish. Keep the threads and join them.',
            fix: '  Thread.new { results << n.upcase }.join'
          }
        ]
      },
      {
        t: 'Performance, profiling and YJIT',
        b: R`
"Make it work, make it right, make it fast" — in that order. And never optimise without **measuring** first.

### Measure: benchmarks
~~~ruby
require "benchmark"

words = Array.new(20_000) { |i| "move#{i}" }

Benchmark.bm(10) do |x|
  x.report("+=")   { s = +""; words.each { |w| s += w } }   # new string every time
  x.report("<<")   { s = +""; words.each { |w| s << w } }   # appends in place
  x.report("join") { words.join }
end
~~~

(«+""» makes an unfrozen, mutable empty string, which matters under «frozen_string_literal».) The **benchmark-ips** gem gives iterations per second with error bars and a comparison, and is the community standard for micro-benchmarks.

### Find the slow part: profilers
- **stackprof** — a sampling profiler: it takes snapshots of the call stack many times a second and shows where time goes. Low overhead, safe even in production.
- **ruby-prof** — a detailed tracing profiler (more overhead, more detail).
- **memory_profiler** — shows which lines allocate the most objects. Fewer allocations usually means less GC time.
- In Rails, **rack-mini-profiler** shows timings for every request in the browser.

~~~ruby norun
# Gemfile: gem "stackprof"
require "stackprof"

StackProf.run(mode: :cpu, out: "tmp/stackprof.dump") do
  500.times { expensive_search }
end
# then in a terminal:  stackprof tmp/stackprof.dump --text
~~~

### YJIT
**YJIT** is a just-in-time compiler built into CRuby by Shopify. It turns hot Ruby methods into machine code while the program runs. Enable it with «ruby --yjit app.rb» or the «RUBY_YJIT_ENABLE=1» environment variable; Ruby 3.3 can also switch it on from code with «RubyVM::YJIT.enable», and Rails 7.2+ enables it by default on Ruby 3.3+. Check with «RubyVM::YJIT.enabled?» (when your Ruby was built with YJIT). Real apps often see sizeable speed-ups for little effort.

### Common wins
~~~ruby
require "set"

# 1. Hoist work out of loops
VALID = %w[e4 d4 c4 Nf3].to_set           # built once, O(1) lookups
def valid?(move) = VALID.include?(move)

# 2. Avoid needless intermediate arrays
total = (1..1_000).sum { |n| n * n }      # instead of .map { }.sum
puts total                                # 333833500

# 3. Use the right method for the job
p %w[a b c d].each_slice(2).to_h          # {"a"=>"b", "c"=>"d"}  (3.4 prints {"a" => "b", ...})
~~~

Other big wins come from outside Ruby: fewer database queries (avoid the "N+1" query problem), caching, and doing slow work in background jobs.

### Debugging deeper with rdbg
For hard bugs, the **debug** gem's «rdbg» supports conditional breakpoints («break file.rb:42 if n > 100»), watching a variable («watch @state»), tracing calls («trace call») and attaching to a running process. «binding.irb» is the lightweight alternative.`,
        m: ['Optimising code that is not the bottleneck. Profile first.', 'Micro-benchmarking once with «Time.now» and trusting the number. Use benchmark-ips and repeat.', 'Ignoring allocations: creating millions of short-lived strings and arrays makes the GC work hard.', 'Forgetting that the biggest wins in web apps are usually fewer database queries and caching, not faster loops.'],
        s: 'Measure before optimising: Benchmark and benchmark-ips for timings, stackprof or ruby-prof to find hot spots, memory_profiler for allocations. Turn on YJIT («--yjit»). Common wins: hoist work out of loops, use Sets and Hashes, avoid intermediate arrays and string «+=». rdbg offers conditional breakpoints, watches and tracing.',
        p: {
          task: 'Write two versions of a method that counts how many words in a list of 100,000 appear in a list of 1,000 «stop words» — one using an Array, one using a Set. Compare them with Benchmark and explain the difference.',
          code: R`require "benchmark"
require "set"

stop_list = Array.new(1_000) { |i| "w#{i}" }
stop_set = stop_list.to_set
words = Array.new(100_000) { |i| "w#{i % 2_000}" }

Benchmark.bm(6) do |x|
  x.report("array") { words.count { |w| stop_list.include?(w) } }
  x.report("set")   { words.count { |w| stop_set.include?(w) } }
end`
        },
        q: [
          { k: 'mc', q: 'What is the first step when a Ruby program is too slow?', o: ['Profile or benchmark to find where the time actually goes', 'Rewrite it in C', 'Add threads everywhere', 'Remove all method calls'], a: 0, e: 'Measure first; the bottleneck is rarely where you guess.' },
          { k: 'mc', q: 'What is YJIT?', o: ['A just-in-time compiler built into CRuby that compiles hot code to machine code', 'A testing framework', 'A Ruby package manager', 'A database adapter'], a: 0, e: 'YJIT, developed by Shopify, ships with CRuby and is enabled with «--yjit».' },
          {
            k: 'out',
            code: R`puts (1..4).sum { |n| n * n }
puts %w[a b].each_with_index.map { |c, i| c * (i + 2) }.join`,
            o: ['30\naabbb', '10\naabbb', '30\nabab', '30\naabb'],
            a: 0,
            e: '1 + 4 + 9 + 16 = 30. "a" × 2 and "b" × 3 joined give «aabbb».'
          },
          { k: 'fill', q: 'Complete the command that runs a script with YJIT enabled.', code: 'ruby ___ app.rb', a: ['--yjit'], e: 'The «--yjit» flag turns the JIT on.' },
          { k: 'mc', q: 'Which tool shows which lines allocate the most objects?', o: ['memory_profiler', 'RuboCop', 'Bundler', 'rake'], a: 0, e: 'memory_profiler reports allocations and retained memory by line and gem.' },
          {
            k: 'bug',
            code: R`require "set"
def count_known(words, known_list)
  known = known_list.to_set
  words.count { |w| known_list.include?(w) }
end`,
            a: 4,
            e: 'The Set is built but never used: each check still scans the array, so the method stays O(n × m).',
            fix: '  words.count { |w| known.include?(w) }'
          }
        ]
      },
      {
        t: 'Modern Ruby: pattern matching, Data and new syntax',
        b: R`
Ruby has gained many features in the 3.x series. Knowing them — and which version added each — keeps your code modern and helps you read others' code.

### Pattern matching (Ruby 3.0+)
«case/in» matches the **shape** of data and pulls values out at the same time:

~~~ruby
def describe(event)
  case event
  in { type: "move", from: String => from, to: String => to }
    "move #{from}-#{to}"
  in { type: "resign", player: }               # binds player
    "#{player} resigned"
  in [Integer => a, Integer => b] if a == b    # an array pattern with a guard
    "pair of #{a}s"
  in []
    "empty"
  else
    "unknown"
  end
end

puts describe({ type: "move", from: "e2", to: "e4" })   # move e2-e4
puts describe({ type: "resign", player: "Bo" })          # Bo resigned
puts describe([7, 7])                                    # pair of 7s

config = { db: { user: "admin", port: 5432 } }
config => { db: { port: } }        # rightward pattern: raises if it does not match
puts port                          # 5432
puts "has a user" if config in { db: { user: String } }   # boolean check: prints
~~~

Hash patterns match **if the listed keys match**; extra keys are allowed. If nothing matches and there is no «else», Ruby raises «NoMatchingPatternError».

### Data (Ruby 3.2+)
«Data.define» creates small **immutable value objects** — like Struct, but without setters:

~~~ruby
Move = Data.define(:from, :to) do
  def to_s = "#{from}-#{to}"
end

m = Move.new(from: "g1", to: "f3")
puts m                         # g1-f3
puts m == Move.new("g1", "f3") # true (compared by value)
later = m.with(to: "h3")       # a changed copy; m itself never changes
puts later                     # g1-h3
~~~

### Smaller syntax you will see
- **Endless methods** (3.0): «def value = 9».
- **Hash shorthand** (3.1): «{ x:, y: }» means «{ x: x, y: y }»; also works in calls: «move(from:, to:)».
- **Numbered block parameters** (2.7): «[1, 2].map { _1 * 10 }».
- «it» (3.4): «[1, 2].map { it * 10 }», a friendlier name for a single block parameter.
- **Argument forwarding** (2.7): «def log(...) = logger.info(...)» passes everything on; Ruby 3.2 added anonymous «*» and «**» forwarding.
- **Safe navigation** (2.3): «user&.profile&.name» returns nil instead of raising if any step is nil.
- «then» (2.6): pipe a value into a block: «5.then { _1 + 1 }».

~~~ruby
player = nil
p player&.upcase                 # nil  (no NoMethodError)
p "ada".then { |s| s.capitalize }   # "Ada"
~~~

### Under the hood
Ruby 3.3 shipped the **Prism** parser as a library, and Ruby 3.4 made it the default parser. A new Ruby version comes out every year on **25 December**.`,
        m: ['Expecting a hash pattern to fail because the data has extra keys. Hash patterns ignore keys you do not mention (use «**nil» to forbid extras).', 'Forgetting «else» in «case/in» and getting NoMatchingPatternError.', 'Using new syntax (like «it» or hash shorthand) in a project that still runs an older Ruby. Check the version in «.ruby-version» and the Gemfile.', 'Overusing «&.» to hide nils that indicate a real bug.'],
        s: 'Ruby 3.x added pattern matching («case/in», «=>», «in»), immutable «Data» classes (3.2), endless methods (3.0), hash shorthand (3.1) and «it» (3.4); 2.x gave us «&.», «then», numbered parameters and «...» forwarding. Know which version each needs, and keep using them where they make code clearer.',
        p: {
          task: 'Using Ruby 3.2 or later, define «Move = Data.define(:piece, :from, :to)» and write «describe(move)» with «case/in» that returns «"castle"» for a king moving from e1 to g1, «"pawn push"» for any pawn move, and «"other"» otherwise.',
          code: R`Move = Data.define(:piece, :from, :to)

def describe(move)
  case move
  in { piece: :king, from: "e1", to: "g1" } then "castle"
  in { piece: :pawn } then "pawn push"
  else "other"
  end
end

puts describe(Move.new(piece: :king, from: "e1", to: "g1"))
puts describe(Move.new(piece: :pawn, from: "e2", to: "e4"))`
        },
        q: [
          { k: 'mc', q: 'Which Ruby version made pattern matching with «case/in» an official (non-experimental) feature?', o: ['3.0', '2.0', '1.9', '3.4'], a: 0, e: 'Pattern matching was experimental in 2.7 and became stable in 3.0.' },
          { k: 'mc', q: 'What does «Data.define(:x, :y)» (Ruby 3.2+) give you that Struct does not?', o: ['Immutable objects with no setters', 'Faster arrays', 'Automatic database storage', 'Mutable fields'], a: 0, e: 'Data objects are read-only value objects; use «with» to get a changed copy.' },
          {
            k: 'out',
            code: R`user = nil
p user&.name
p "rook".then { |s| s.upcase }`,
            o: ['nil\n"ROOK"', 'Error\n"ROOK"', 'nil\n"rook"', '""\n"ROOK"'],
            a: 0,
            e: '«&.» returns nil when the receiver is nil. «then» passes the value to the block.'
          },
          { k: 'fill', q: 'In Ruby 3.1+, shorten «{ from: from, to: to }» using hash shorthand.', code: 'move = { from:, ___ }', a: ['to:'], e: '«{ from:, to: }» takes values from the variables of the same names.' },
          { k: 'mc', q: 'What happens when no «in» branch matches and there is no «else»?', o: ['NoMatchingPatternError is raised', 'It returns nil', 'It returns false', 'The first branch runs anyway'], a: 0, e: 'Unlike «case/when», «case/in» raises when nothing matches.' },
          {
            k: 'bug',
            code: R`Point = Data.define(:x, :y)
pt = Point.new(x: 1, y: 2)
pt.x = 5
puts pt.x`,
            a: 3,
            e: 'Data objects have no setters, so «pt.x = 5» raises NoMethodError. Make a changed copy with «with».',
            fix: 'pt = pt.with(x: 5)'
          }
        ]
      },
      {
        t: 'Design patterns the Ruby way',
        b: R`
Classic design patterns look lighter in Ruby because blocks, duck typing and modules do much of the work.

### Strategy: swap behaviour with objects or lambdas
~~~ruby
SCORING = {
  classical: ->(w, d) { w + d * 0.5 },
  football:  ->(w, d) { w * 3 + d }      # "3 points for a win" tournaments
}.freeze

def score(results, system:)
  SCORING.fetch(system).call(results[:wins], results[:draws])
end

puts score({ wins: 4, draws: 2 }, system: :classical)   # 5.0
puts score({ wins: 4, draws: 2 }, system: :football)    # 14
~~~

### Decorator: wrap an object, add behaviour
«SimpleDelegator» (from «require "delegate"») forwards every call to the wrapped object, so you only write what changes:

~~~ruby
require "delegate"

class Player
  attr_reader :name, :rating

  def initialize(name, rating)
    @name = name
    @rating = rating
  end
end

class TitledPlayer < SimpleDelegator
  def name = "GM #{__getobj__.name}"
end

p1 = TitledPlayer.new(Player.new("Ada", 2600))
puts p1.name      # GM Ada
puts p1.rating    # 2600  (forwarded automatically)
~~~

«Forwardable» does the same for chosen methods: «extend Forwardable» then «def_delegators :@moves, :size, :each, :last».

### Observer: callbacks with blocks
~~~ruby
class Clock
  def initialize
    @listeners = []
  end

  def on_flag(&block) = @listeners << block
  def flag! = @listeners.each { |l| l.call(:flagged) }
end

clock = Clock.new
clock.on_flag { |e| puts "Arbiter notified: #{e}" }
clock.on_flag { |e| puts "Board updated: #{e}" }
clock.flag!
~~~

### Dependency injection
Pass collaborators in instead of hard-coding them. Tests can then pass fakes:

~~~ruby
class GameRecorder
  def initialize(store: File, clock: Time)
    @store = store
    @clock = clock
  end

  def record(pgn)
    @store.write("game-#{@clock.now.to_i}.pgn", pgn)
  end
end

FakeStore = Struct.new(:saved) do
  def write(name, data)
    saved << [name, data]
  end
end
FakeClock = Struct.new(:now)

store = FakeStore.new([])
GameRecorder.new(store: store, clock: FakeClock.new(Time.at(0))).record("1. e4")
p store.saved      # [["game-0.pgn", "1. e4"]]
~~~

### Service objects and architecture
In larger apps (especially Rails), business operations often live in small **service objects** with one public method, such as «RegisterForTournament.new(player, event).call». Keep them focused: one job per class, easy to test.

General guidance: prefer **composition** over deep inheritance, keep objects small, keep side effects (files, network, time) at the edges, and remember **SOLID** as a checklist rather than a rulebook.`,
        m: ['Copying Java-style pattern classes (interfaces, factories for everything) when a lambda, a block or duck typing would do.', 'Hard-coding «Time.now», «File» or HTTP calls deep inside classes, which makes them hard to test. Inject them.', 'Using «SimpleDelegator» and then calling the wrapped object\'s methods with «super»; use «__getobj__» to reach it.'],
        s: 'Ruby patterns are light: strategies as lambdas or duck-typed objects, decorators with SimpleDelegator or Forwardable, observers as stored blocks, dependency injection through keyword arguments with sensible defaults, and service objects for business actions. Prefer composition and keep side effects at the edges.',
        p: {
          task: 'Write a «Notifier» that accepts a list of channel objects (anything responding to «send_message»). Create «ConsoleChannel» and a «MemoryChannel» for tests, then decorate «ConsoleChannel» with a «LoudChannel < SimpleDelegator» that upper-cases messages.',
          code: R`require "delegate"

class ConsoleChannel
  def send_message(text)
    puts text
  end
end

class LoudChannel < SimpleDelegator
  def send_message(text)
    __getobj__.send_message(text.upcase)
  end
end

class Notifier
  def initialize(channels)
    @channels = channels
  end

  def broadcast(text)
    @channels.each { |c| c.send_message(text) }
  end
end

Notifier.new([ConsoleChannel.new, LoudChannel.new(ConsoleChannel.new)]).broadcast("round 3 starts")`
        },
        q: [
          {
            k: 'out',
            code: R`ops = { double: ->(x) { x * 2 }, square: ->(x) { x * x } }
puts ops[:double].call(5)
puts ops.fetch(:square).(5)`,
            o: ['10\n25', '25\n10', '10\n10', 'Error'],
            a: 0,
            e: 'Each strategy is a lambda chosen by key; «.()» is shorthand for «.call».'
          },
          {
            k: 'out',
            code: R`require "delegate"
class Shout < SimpleDelegator
  def to_s
    __getobj__.to_s.upcase
  end
end
s = Shout.new("check")
puts s.to_s
puts s.length`,
            o: ['CHECK\n5', 'check\n5', 'CHECK\nError', 'CHECK\n0'],
            a: 0,
            e: '«to_s» is overridden; «length» is forwarded to the wrapped String.'
          },
          { k: 'mc', q: 'Why inject collaborators like «clock: Time» through «initialize»?', o: ['Tests can pass a fake clock and get predictable results', 'It makes Ruby faster', 'Ruby requires it', 'It hides the class from other code'], a: 0, e: 'Dependency injection makes time, files and networks replaceable in tests.' },
          { k: 'fill', q: 'Forward «size» and «each» to «@moves» using Forwardable.', code: 'extend Forwardable\n___ :@moves, :size, :each', a: ['def_delegators'], e: '«def_delegators» forwards the listed methods to the given object.' },
          { k: 'mc', q: 'Which is the most Ruby-like way to implement a simple Strategy?', o: ['Pass a lambda or a duck-typed object', 'Create an abstract interface class and a factory', 'Use a global variable', 'Use method_missing'], a: 0, e: 'Blocks, lambdas and duck typing make strategy objects light.' },
          {
            k: 'bug',
            code: R`class Recorder
  def record(pgn)
    File.write("game-#{Time.now.to_i}.pgn", pgn)
  end
end`,
            a: 3,
            e: 'Hard-coding File and Time.now makes the class write real files with unpredictable names in tests. Inject the store and clock (defaulting to File and Time).',
            fix: '    @store.write("game-#{@clock.now.to_i}.pgn", pgn)'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`def make_multiplier(n)
  ->(x) { x * n }
end
triple = make_multiplier(3)
p [1, 2, 3].map(&triple)`,
        o: ['[3, 6, 9]', '[1, 2, 3]', '[3, 3, 3]', 'Error'],
        a: 0,
        e: 'The lambda closes over «n» = 3 and is converted to a block with «&».'
      },
      {
        k: 'out',
        code: R`gen = Enumerator.new do |y|
  y << "a"
  y << "b"
  y << "c"
end
puts gen.next
puts gen.take(2).join`,
        o: ['a\nab', 'a\nbc', 'b\nab', 'a\nabc'],
        a: 0,
        e: '«take» starts its own fresh iteration, independent of the external «next» position.'
      },
      {
        k: 'out',
        code: R`a = "e4"
b = a
a += " e5"
puts b
puts a`,
        o: ['e4\ne4 e5', 'e4 e5\ne4 e5', 'e4\ne4', 'e4 e5\ne4'],
        a: 0,
        e: '«+=» creates a new string for «a»; «b» still refers to the original.'
      },
      {
        k: 'out',
        code: R`class Flex
  def method_missing(name, *args)
    name.to_s.start_with?("say_") ? name.to_s.sub("say_", "") : super
  end
  def respond_to_missing?(name, priv = false)
    name.to_s.start_with?("say_") || super
  end
end
f = Flex.new
puts f.say_hello
puts f.respond_to?(:say_bye)`,
        o: ['hello\ntrue', 'say_hello\ntrue', 'hello\nfalse', 'Error'],
        a: 0,
        e: '«method_missing» handles «say_…» names, and «respond_to_missing?» makes «respond_to?» agree.'
      },
      { k: 'mc', q: 'A web scraper downloads 200 pages. Which approach speeds it up in CRuby?', o: ['Threads (or fibers), because the work waits on the network', 'Nothing, because of the GVL', 'Ractors only', 'Using lazy enumerators'], a: 0, e: 'The GVL is released during I/O, so threads overlap their waits.' },
      { k: 'mc', q: 'Which tool would you use to find which methods use the most CPU time in a Rails app?', o: ['stackprof (a sampling profiler)', 'RuboCop', 'Bundler', 'Minitest'], a: 0, e: 'stackprof samples the call stack to show hot spots with low overhead.' },
      { k: 'mc', q: 'What is the difference between «proc» and «lambda» when given too few arguments?', o: ['A proc fills missing ones with nil; a lambda raises ArgumentError', 'Both raise ArgumentError', 'Both fill with nil', 'A lambda fills with nil; a proc raises'], a: 0, e: 'Lambdas check arity strictly; procs are lenient.' },
      { k: 'fill', q: 'Protect the shared counter so only one thread changes it at a time.', code: 'lock = Mutex.new\nlock.___ { count += 1 }', a: ['synchronize'], e: '«Mutex#synchronize» runs the block while holding the lock.' },
      { k: 'fill', q: 'Make the array immutable.', code: 'FILES = %w[a b c d e f g h].___', a: ['freeze'], e: '«freeze» prevents further modification.' },
      { k: 'fill', q: 'Ruby 3.0 pattern matching: complete the keyword that starts each pattern branch.', code: 'case event\n___ { type: "move" } then "a move"\nend', a: ['in'], e: '«case/in» branches start with «in»; «when» is the older equality-based form.' },
      {
        k: 'bug',
        code: R`def each_move
  ["e4", "e5"].each { |m| yield m }
end
moves = each_move
p moves.to_a`,
        a: 4,
        e: 'Calling «each_move» without a block makes «yield» raise LocalJumpError. Return an enumerator when no block is given, or pass a block.',
        fix: 'moves = enum_for(:each_move)'
      },
      {
        k: 'bug',
        code: R`DEFAULTS = { time: 300 }.freeze
def settings(overrides)
  DEFAULTS.merge!(overrides)
end
p settings(increment: 2)`,
        a: 3,
        e: '«merge!» tries to change the frozen constant and raises FrozenError. Use «merge», which returns a new hash.',
        fix: '  DEFAULTS.merge(overrides)'
      },
      {
        k: 'bug',
        code: R`words = %w[a bb ccc]
lengths = words.map(&:length)
long = lengths.lazy.select { |n| n > 1 }
p long + [10]`,
        a: 4,
        e: 'A lazy enumerator is not an array, so «+» raises NoMethodError. Force it first.',
        fix: 'p long.to_a + [10]'
      },
      {
        k: 'out',
        code: R`r = 5.then { |n| n * 2 }.then { |n| n + 1 }
p r
p nil&.length`,
        o: ['11\nnil', '10\nnil', '11\n0', '11\nError'],
        a: 0,
        e: '«then» pipes 5 → 10 → 11. Safe navigation on nil returns nil.'
      }
    ]
  });
})();
