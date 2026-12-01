/* Ruby — rank 4 of 6 (Rook): Open files. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 3, {
    title: 'Open files',
    lessons: [
      {
        t: 'Classes and objects',
        b: R`
Ruby is **object-oriented** to the core: every value is an object, and objects are made from **classes**. A class is a blueprint; each object built from it is an **instance** with its own data.

~~~ruby
class Player
  attr_reader :name                 # creates a name method that reads @name
  attr_accessor :rating             # creates rating and rating=

  def initialize(name, rating = 1200)   # runs when you call Player.new
    @name = name                    # @ marks an instance variable
    @rating = rating
  end

  def beat(opponent)
    self.rating += 10               # self.rating= calls the setter
    opponent.rating -= 10
  end

  def to_s                          # used by puts and interpolation
    "#{name} (#{rating})"
  end
end

ada = Player.new("Ada", 1650)
bo = Player.new("Bo")
ada.beat(bo)
puts ada            # Ada (1660)
puts bo             # Bo (1190)
~~~

### The pieces
- «initialize» is the constructor; «Player.new(...)» calls it.
- «@name» is an **instance variable**: each object has its own, and it lives as long as the object.
- «attr_reader», «attr_writer» and «attr_accessor» generate getter and setter methods for you.
- «self» means "the current object". Inside a method, «self.rating = x» calls the setter; plain «rating = x» would just make a local variable.
- «to_s» controls how the object prints; «inspect» controls what «p» shows.

### Class methods and class-level data
~~~ruby
class Board
  SIZE = 8
  @@boards_created = 0           # class variable (shared; use sparingly)

  def self.standard              # a class method: Board.standard
    new(SIZE)
  end

  attr_reader :size

  def initialize(size)
    @size = size
    @@boards_created += 1
  end

  def self.count
    @@boards_created
  end
end

Board.standard
Board.new(10)
puts Board.count                 # 2
puts Board.standard.size         # 8
~~~

Class variables («@@») are shared with subclasses, which surprises people. Many Rubyists prefer a **class-level instance variable** («@count» inside «class << self») or a constant instead.

### Equality and identity
By default «==» on your objects checks whether they are the *same object*. Define «==» yourself (or use Struct or Data) when two objects with the same data should be equal.`,
        m: ['Writing «rating = rating + 10» inside a method, which creates a local variable instead of calling the setter. Use «self.rating =» or «@rating =».', 'Misspelling «initialize» (for example «initialise»): Ruby then uses the default constructor and complains about the number of arguments.', 'Exposing every attribute with «attr_accessor» when outside code should only read it. Prefer «attr_reader».'],
        s: 'Classes are blueprints; «new» calls «initialize», which sets instance variables («@name»). «attr_reader/writer/accessor» make getters and setters, «self» is the current object, «def self.x» makes a class method, and «to_s» controls printing. Avoid «@@» class variables when a constant or class instance variable will do.',
        p: {
          task: 'Create a «Clock» class for chess: it starts with a number of seconds, has «tick(seconds)» to subtract time, «flagged?» which is true at 0 or below, and «to_s» showing «m:ss».',
          code: R`class Clock
  attr_reader :seconds

  def initialize(seconds)
    @seconds = seconds
  end

  def tick(amount)
    @seconds -= amount
  end

  def flagged?
    seconds <= 0
  end

  def to_s
    format("%d:%02d", seconds / 60, seconds % 60)
  end
end

c = Clock.new(300)
c.tick(75)
puts c          # 3:45`
        },
        q: [
          {
            k: 'out',
            code: R`class Piece
  attr_reader :value
  def initialize(value)
    @value = value
  end
end
a = Piece.new(3)
b = Piece.new(5)
puts a.value + b.value`,
            o: ['8', '35', '3', 'Error'],
            a: 0,
            e: 'Each object stores its own @value; the readers return 3 and 5.'
          },
          {
            k: 'out',
            code: R`class Counter
  attr_reader :n
  def initialize
    @n = 0
  end
  def bump
    @n += 1
    self
  end
end
puts Counter.new.bump.bump.bump.n`,
            o: ['3', '1', '0', 'Error'],
            a: 0,
            e: '«bump» returns «self», so the calls can be chained. The counter reaches 3.'
          },
          { k: 'mc', q: 'What does «attr_accessor :rating» create?', o: ['A «rating» reader and a «rating=» writer', 'Only a reader', 'A class method', 'A constant called RATING'], a: 0, e: '«attr_accessor» generates both getter and setter.' },
          { k: 'fill', q: 'Complete the name of the method that runs when «Player.new» is called.', code: 'def ___(name)\n  @name = name\nend', a: ['initialize'], e: '«new» allocates the object and calls «initialize».' },
          { k: 'mc', q: 'Which method controls how an object appears when you «puts» it?', o: ['«to_s»', '«inspect»', '«print»', '«display_name»'], a: 0, e: '«puts» and interpolation call «to_s». «p» uses «inspect».' },
          {
            k: 'bug',
            code: R`class Player
  attr_accessor :rating
  def initialize(r)
    @rating = r
  end
  def win
    rating = rating + 10
  end
end`,
            a: 7,
            e: 'Inside a method «rating = …» creates a new local variable (which is nil on the right side), so the setter is never called. Use «self.rating +=».',
            fix: '    self.rating += 10'
          }
        ]
      },
      {
        t: 'Inheritance, super and method lookup',
        b: R`
A class can **inherit** from another with «<». The child gets all the parent's methods and can add or **override** them.

~~~ruby
class Piece
  attr_reader :colour

  def initialize(colour)
    @colour = colour
  end

  def value = 0                   # Ruby 3.0+ "endless method": one-line def

  def describe
    "#{colour} #{self.class.name.downcase} worth #{value}"
  end
end

class Rook < Piece
  def value = 5
end

class Queen < Piece
  def initialize(colour, promoted: false)
    super(colour)                 # run Piece#initialize with colour
    @promoted = promoted
  end

  def value = 9

  def describe
    text = super                  # call Piece#describe, then add to it
    @promoted ? "#{text} (promoted)" : text
  end
end

puts Rook.new("white").describe                     # white rook worth 5
puts Queen.new("black", promoted: true).describe    # black queen worth 9 (promoted)
puts Rook.superclass                                # Piece
puts Rook.new("white").is_a?(Piece)                 # true
~~~

### super with and without parentheses
- «super» with **no** parentheses passes along *the same arguments* the current method received.
- «super()» passes **no** arguments.
- «super(a, b)» passes exactly those.

### Method lookup
When you call a method, Ruby searches the object's class, then any modules included in it, then the parent class, and so on up to «BasicObject». «ancestors» shows the exact order:

~~~ruby
class Piece; end
class Knight < Piece; end

p Knight.ancestors            # [Knight, Piece, Object, Kernel, BasicObject]
p Knight.new.is_a?(Object)    # true
p Knight.instance_of?(Piece)  # false (it is a Class, not a Piece)
p Knight.new.instance_of?(Piece)   # false (exact class only)
~~~

If no method is found, Ruby calls «method_missing», which by default raises NoMethodError.

### Use inheritance carefully
Inheritance means "is a": a Rook *is a* Piece. When you only want to share behaviour, a **module** (next lesson) or **composition** (an object that holds another object) is often cleaner. Ruby only allows **one** parent class.`,
        m: ['Forgetting to call «super» in a child «initialize», so the parent never sets its instance variables.', 'Writing «super» when the child method has different parameters from the parent; it forwards the same arguments and raises ArgumentError. Use «super(...)» with the right ones.', 'Building deep inheritance trees for code sharing instead of using modules or composition.'],
        s: '«class Child < Parent» inherits methods; override them freely and use «super» to call the parent version («super» forwards the same arguments, «super()» sends none). Ruby looks up methods along «ancestors». Ruby has single inheritance; prefer modules or composition when it is not truly "is a".',
        p: {
          task: 'Create «Piece» with «initialize(square)» and «moves», then «King» and «Pawn» subclasses. Make «King#moves» return 8 and «Pawn#moves» return 2 on its starting rank (square ends with 2) and 1 otherwise.',
          code: R`class Piece
  attr_reader :square
  def initialize(square)
    @square = square
  end
  def moves
    0
  end
end

class King < Piece
  def moves
    8
  end
end

class Pawn < Piece
  def moves
    square.end_with?("2") ? 2 : 1
  end
end

puts Pawn.new("e2").moves
puts Pawn.new("e3").moves
puts King.new("e1").moves`
        },
        q: [
          {
            k: 'out',
            code: R`class A
  def hi
    "A"
  end
end
class B < A
  def hi
    super + "B"
  end
end
puts B.new.hi`,
            o: ['AB', 'B', 'A', 'BA'],
            a: 0,
            e: '«super» calls A#hi, which returns "A", then "B" is added.'
          },
          {
            k: 'out',
            code: R`class Piece; end
class Bishop < Piece; end
p Bishop.ancestors.first(3)`,
            o: ['[Bishop, Piece, Object]', '[Piece, Bishop, Object]', '[Bishop, Object, Piece]', '[Object, Piece, Bishop]'],
            a: 0,
            e: 'Lookup starts at the class itself, then its parent, then Object.'
          },
          { k: 'mc', q: 'What does a bare «super» (no parentheses) pass to the parent method?', o: ['The same arguments the current method received', 'No arguments', 'Only the first argument', 'The object itself'], a: 0, e: 'Bare «super» forwards all arguments; «super()» sends none.' },
          { k: 'fill', q: 'Make «Rook» inherit from «Piece».', code: 'class Rook ___ Piece\nend', a: ['<'], e: '«<» means "inherits from".' },
          { k: 'mc', q: 'How many parent classes can a Ruby class have?', o: ['One', 'Two', 'Any number', 'None'], a: 0, e: 'Ruby has single inheritance; modules provide extra shared behaviour.' },
          {
            k: 'bug',
            code: R`class Piece
  def initialize(colour)
    @colour = colour
  end
end
class Knight < Piece
  def initialize(colour, square)
    super
    @square = square
  end
end
Knight.new("white", "g1")`,
            a: 8,
            e: 'Bare «super» forwards both arguments, but Piece#initialize takes one, so ArgumentError is raised.',
            fix: '    super(colour)'
          }
        ]
      },
      {
        t: 'Modules and mixins: Comparable and Enumerable',
        b: R`
A class has one parent, but it can **include** any number of **modules**. Including a module mixes its methods into the class. This is Ruby's favourite way to share behaviour.

~~~ruby
module Describable
  def describe
    "#{self.class.name}: #{summary}"     # relies on the class having summary
  end
end

class Opening
  include Describable
  def summary = "1. e4 c5"
end

puts Opening.new.describe                 # Opening: 1. e4 c5
p Opening.ancestors.take(2)               # [Opening, Describable]
~~~

### Comparable: one method, six for free
Define «<=>» (return -1, 0 or 1) and «include Comparable», and you get «<», «<=», «==», «>», «>=», «between?» and «clamp».

~~~ruby
class Rating
  include Comparable
  attr_reader :points

  def initialize(points)
    @points = points
  end

  def <=>(other)
    points <=> other.points
  end
end

a = Rating.new(1650)
b = Rating.new(1800)
puts a < b                                  # true
puts [b, a].min.points                      # 1650
puts a.between?(Rating.new(1600), b)        # true
~~~

### Enumerable: define each, get dozens
Define «each» (yielding items) and «include Enumerable», and your class gains «map», «select», «sort», «min», «include?», «first», «count», «sum» and many more.

~~~ruby
class MoveList
  include Enumerable

  def initialize(*moves)
    @moves = moves
  end

  def each
    @moves.each { |m| yield m }
  end
end

list = MoveList.new("e4", "e5", "Nf3", "Nc6")
p list.map(&:upcase)                   # ["E4", "E5", "NF3", "NC6"]
p list.select { |m| m.start_with?("N") }   # ["Nf3", "Nc6"]
puts list.count                        # 4
puts list.include?("e5")               # true
~~~

### include, extend and prepend
- «include M» adds M's methods as **instance** methods, placed just after the class in the lookup.
- «extend M» adds them to **one object** (or, inside a class, as class methods).
- «prepend M» puts M **before** the class in the lookup, so M's method runs first and can call «super» to reach the class's own version — handy for logging or caching wrappers.`,
        m: ['Including Comparable but forgetting to define «<=>», which makes every comparison fail.', 'Including Enumerable without an «each» method that yields.', 'Using «extend» when you wanted instance methods (or «include» when you wanted class methods).'],
        s: 'Modules share behaviour across classes: «include» adds instance methods, «extend» adds methods to one object or the class itself, «prepend» wraps the class. Define «<=>» and include Comparable for comparisons; define «each» and include Enumerable for the whole collection toolbox.',
        p: {
          task: 'Make a «Squad» class that holds players (name and rating). Include Enumerable so that «squad.max_by(&:rating)» and «squad.sort_by(&:rating)» work.',
          code: R`Member = Struct.new(:name, :rating)

class Squad
  include Enumerable

  def initialize(members)
    @members = members
  end

  def each(&block)
    @members.each(&block)
  end
end

squad = Squad.new([Member.new("Ada", 1650), Member.new("Bo", 1580), Member.new("Cy", 1900)])
puts squad.max_by(&:rating).name
p squad.sort_by(&:rating).map(&:name)`
        },
        q: [
          {
            k: 'out',
            code: R`class Score
  include Comparable
  attr_reader :v
  def initialize(v)
    @v = v
  end
  def <=>(other)
    v <=> other.v
  end
end
puts Score.new(3) > Score.new(2)
puts [Score.new(5), Score.new(1)].max.v`,
            o: ['true\n5', 'false\n5', 'true\n1', 'Error'],
            a: 0,
            e: 'Comparable builds «>» from «<=>», and «max» uses «<=>» too.'
          },
          {
            k: 'out',
            code: R`class Trio
  include Enumerable
  def each
    yield 1
    yield 2
    yield 3
  end
end
p Trio.new.map { |x| x * 10 }
p Trio.new.sum`,
            o: ['[10, 20, 30]\n6', '[1, 2, 3]\n6', '[10, 20, 30]\n60', 'Error'],
            a: 0,
            e: 'Enumerable builds «map» and «sum» on top of «each».'
          },
          { k: 'mc', q: 'Which single method must a class define to use Comparable?', o: ['«<=>»', '«==»', '«each»', '«compare_to»'], a: 0, e: 'Comparable derives all comparison operators from «<=>».' },
          { k: 'fill', q: 'Mix the Enumerable module into the class.', code: 'class Deck\n  ___ Enumerable\nend', a: ['include'], e: '«include» adds the module\'s methods as instance methods.' },
          { k: 'mc', q: 'What does «prepend» do differently from «include»?', o: ['It puts the module before the class in method lookup', 'It adds class methods', 'It copies the module', 'It runs the module once at load time'], a: 0, e: 'Prepended modules are searched first and can wrap the class\'s methods with «super».' },
          {
            k: 'bug',
            code: R`class Games
  include Enumerable
  def initialize(list)
    @list = list
  end
  def each
    @list
  end
end
p Games.new([1, 2]).map { |g| g * 2 }`,
            a: 7,
            e: '«each» must yield each element; returning the array yields nothing, so «map» gives [].',
            fix: '    @list.each { |g| yield g }'
          }
        ]
      },
      {
        t: 'Duck typing and visibility',
        b: R`
### Duck typing
"If it walks like a duck and quacks like a duck, it is a duck." Ruby code usually does not ask *what class* an object is; it just calls the method it needs. Any object that responds correctly will work.

~~~ruby
class ConsoleLog
  def write(text) = puts("[console] #{text}")
end

class MemoryLog
  attr_reader :lines

  def initialize
    @lines = []
  end

  def write(text) = @lines << text
end

def record_move(log, move)
  log.write("played #{move}")       # any object with a write method will do
end

record_move(ConsoleLog.new, "e4")   # [console] played e4
mem = MemoryLog.new
record_move(mem, "Nf3")
p mem.lines                          # ["played Nf3"]
record_move($stdout, "d4")           # $stdout has write too: prints "played d4"
puts
~~~

That last call works because Ruby's own «$stdout» also responds to «write». Duck typing makes code easy to test: pass a fake object with the same methods.

«respond_to?(:write)» checks whether an object has a method, but use it sparingly; usually just call the method.

### Visibility: public, private and protected
- **public** (the default): anyone can call it.
- **private**: only the object itself can call it, without an explicit receiver (Ruby 2.7+ also allows «self.foo» for private methods).
- **protected**: callable by other objects of the same class (or subclasses) — useful for comparisons.

~~~ruby
class Account
  def initialize(balance)
    @balance = balance
  end

  def richer_than?(other)
    balance > other.balance        # allowed: balance is protected
  end

  def report
    "Balance: #{formatted}"         # calling a private method from inside
  end

  protected

  attr_reader :balance

  private

  def formatted
    format("%.2f", @balance)
  end
end

a = Account.new(120)
b = Account.new(80)
puts a.richer_than?(b)       # true
puts a.report                # Balance: 120.00
# a.formatted   -> NoMethodError: private method 'formatted' called
# a.balance     -> NoMethodError: protected method 'balance' called
~~~

Every method written after «private» (until another visibility keyword) becomes private. You can also write «private def helper ... end» for a single method.

### Why hide things?
Private methods are **implementation details**: you can change them freely without breaking anyone. Keep the public interface small and clear, like a well-guarded king.`,
        m: ['Checking «obj.is_a?(SomeClass)» everywhere instead of relying on the methods the object provides.', 'Making helper methods public, so other code starts depending on details you wanted to change later.', 'Expecting «private» to protect secrets. «send» can still call private methods; visibility is about design, not security.'],
        s: 'Duck typing: care about what an object can do, not its class, which makes code flexible and easy to test with fakes. «public» is the default, «private» methods are for the object\'s own use, and «protected» lets objects of the same class call each other. Keep the public interface small.',
        p: {
          task: 'Write a «notify(target, message)» method that works with any object that has a «deliver» method. Create «EmailNotifier» and «SmsNotifier» classes with different «deliver» output, and keep their formatting helpers private.',
          code: R`class EmailNotifier
  def deliver(message)
    puts wrap(message)
  end

  private

  def wrap(message)
    "Email: #{message}"
  end
end

def notify(target, message)
  target.deliver(message)
end

notify(EmailNotifier.new, "Your game starts in 5 minutes")`
        },
        q: [
          {
            k: 'out',
            code: R`class Duck
  def speak
    "Quack"
  end
end
class Robot
  def speak
    "Beep"
  end
end
[Duck.new, Robot.new].each { |x| puts x.speak }`,
            o: ['Quack\nBeep', 'Quack\nQuack', 'Error', 'Beep\nQuack'],
            a: 0,
            e: 'Both objects respond to «speak», so the loop works without knowing their classes.'
          },
          {
            k: 'out',
            code: R`class Vault
  def peek
    secret.upcase
  end
  private
  def secret
    "gold"
  end
end
v = Vault.new
puts v.peek
puts v.respond_to?(:secret)`,
            o: ['GOLD\nfalse', 'GOLD\ntrue', 'gold\nfalse', 'Error'],
            a: 0,
            e: 'The public «peek» may call the private «secret». «respond_to?» returns false for private methods by default.'
          },
          { k: 'mc', q: 'What is duck typing?', o: ['Using an object based on the methods it responds to, not its class', 'Converting objects to strings', 'A Ruby type checker', 'Declaring the type of every variable'], a: 0, e: 'If it quacks like a duck, treat it as a duck.' },
          { k: 'fill', q: 'Complete the keyword so the methods below it can only be called by the object itself.', code: 'class Engine\n  ___\n  def search_depth = 12\nend', a: ['private'], e: 'Methods after «private» are private.' },
          { k: 'mc', q: 'Which visibility lets «a.richer_than?(b)» call «b.balance» but hides «balance» from outside code?', o: ['protected', 'private', 'public', 'internal'], a: 0, e: 'Protected methods can be called on other instances of the same class.' },
          {
            k: 'bug',
            code: R`class Account
  def initialize(cash)
    @cash = cash
  end
  def richer_than?(other)
    cash > other.cash
  end
  private
  attr_reader :cash
end
puts Account.new(9).richer_than?(Account.new(5))`,
            a: 8,
            e: '«other.cash» calls a private method on another object, which raises NoMethodError. «protected» allows objects of the same class to call it.',
            fix: '  protected'
          }
        ]
      },
      {
        t: 'Gems, Bundler and project structure',
        b: R`
A **gem** is a packaged Ruby library. Gems are published on **RubyGems.org**, and the «gem» command comes with Ruby.

~~~bash
gem install colorize        # install a gem globally
gem list                    # what is installed
gem uninstall colorize
~~~

### Bundler and the Gemfile
Real projects never rely on whatever happens to be installed. They list their gems in a **Gemfile**, and **Bundler** (also shipped with Ruby) installs exactly those versions:

~~~ruby
# Gemfile
source "https://rubygems.org"

ruby "3.3.6"

gem "json"                     # any version
gem "rack", "~> 3.1"           # 3.1 or newer, but below 4.0

group :development, :test do
  gem "rspec", "~> 3.13"
  gem "rubocop", require: false
end
~~~

~~~bash
bundle init           # create an empty Gemfile
bundle install        # install everything and write Gemfile.lock
bundle add faker      # add a gem to the Gemfile and install it
bundle update rack    # move rack to the newest allowed version
bundle exec rspec     # run a command using exactly the locked gem versions
~~~

**Gemfile.lock** records the exact version of every gem (including the gems your gems depend on). Commit it for applications so every machine runs the same code. «bundle exec» makes sure the command uses those versions.

### The pessimistic operator «~>»
- «"~> 3.1"» means «>= 3.1» and «< 4.0».
- «"~> 3.1.2"» means «>= 3.1.2» and «< 3.2».

### A typical project layout
~~~text
chess_clock/
  Gemfile
  Gemfile.lock
  Rakefile               # tasks: rake test, rake build ...
  bin/chess_clock        # the command-line entry point
  lib/chess_clock.rb     # requires the rest
  lib/chess_clock/clock.rb
  lib/chess_clock/version.rb
  spec/ (or test/)       # tests
  chess_clock.gemspec    # only if you publish it as a gem
~~~

Inside «lib/chess_clock.rb», code is wrapped in «module ChessClock» so it lives in its own namespace. «bundle gem chess_clock» generates a skeleton like this for you.

~~~ruby
# lib/chess_clock.rb
require_relative "chess_clock/version"
require_relative "chess_clock/clock"

module ChessClock
  class Error < StandardError; end
end
~~~

### Rake
**Rake** is Ruby's task runner (think «make»). A «Rakefile» defines tasks such as «rake test»; «rake -T» lists them.`,
        m: ['Running «rspec» instead of «bundle exec rspec» and getting a different gem version than the project expects.', 'Not committing «Gemfile.lock» for an application, so teammates and servers get different versions.', 'Pinning gems too loosely (no version) or too tightly («= 3.1.2» everywhere), making upgrades painful.', 'Installing gems with «sudo» into the system Ruby.'],
        s: 'Gems are libraries hosted on RubyGems.org. A Gemfile lists a project\'s gems, «bundle install» installs them and writes Gemfile.lock (commit it for apps), and «bundle exec» runs commands with the locked versions. «~>» allows safe upgrades. Code goes in «lib/», tests in «spec/» or «test/», and Rake runs tasks.',
        p: {
          task: 'Create a project folder with «bundle init». Add the «rspec» gem to a development/test group, run «bundle install», and look inside Gemfile.lock to see which extra gems rspec brought with it.',
          code: R`# Gemfile
source "https://rubygems.org"

group :development, :test do
  gem "rspec", "~> 3.13"
end`
        },
        q: [
          { k: 'mc', q: 'What does «gem "rack", "~> 3.1"» allow?', o: ['Versions from 3.1 up to (but not including) 4.0', 'Exactly 3.1', 'Any version at all', 'Versions below 3.1'], a: 0, e: 'The pessimistic operator lets the last given number rise: >= 3.1, < 4.0.' },
          { k: 'mc', q: 'What is Gemfile.lock for?', o: ['Recording the exact versions of all installed gems so every machine matches', 'Locking the file so nobody can edit it', 'Storing passwords', 'Listing the Ruby files to load'], a: 0, e: 'The lockfile pins every gem, including dependencies, to an exact version.' },
          { k: 'fill', q: 'Run the tests using exactly the gem versions in Gemfile.lock.', code: 'bundle ___ rspec', a: ['exec'], e: '«bundle exec» runs a command in the context of the bundle.' },
          { k: 'mc', q: 'Where are most Ruby gems published?', o: ['RubyGems.org', 'npmjs.com', 'PyPI', 'Maven Central'], a: 0, e: 'RubyGems.org is the community gem host.' },
          { k: 'mc', q: 'In a standard gem layout, where does the library code live?', o: ['«lib/»', '«src/main/ruby/»', '«app/» only', '«bin/» only'], a: 0, e: 'Library code goes in «lib/», with a file named after the gem.' },
          {
            k: 'bug',
            code: R`source "https://rubygems.org"
gem "rspec" "~> 3.13"
gem "rake"`,
            a: 2,
            e: 'The gem name and version must be separate arguments. Without the comma Ruby joins the two strings into one strange gem name.',
            fix: 'gem "rspec", "~> 3.13"'
          }
        ]
      },
      {
        t: 'Testing with Minitest and RSpec',
        b: R`
Automated **tests** are small programs that check your code still works. Ruby has two main test frameworks, and both are used professionally.

### Minitest
**Minitest** ships with Ruby and is what Rails uses by default. Tests are classes; methods starting with «test_» are tests; assertions check results.

~~~ruby
require "minitest/autorun"

def material(pieces)
  values = { "P" => 1, "N" => 3, "B" => 3, "R" => 5, "Q" => 9 }
  pieces.chars.sum { |c| values.fetch(c, 0) }
end

class MaterialTest < Minitest::Test
  def test_empty_board
    assert_equal 0, material("")
  end

  def test_counts_each_piece
    assert_equal 14, material("RQ")       # expected comes first
  end

  def test_king_has_no_material_value
    assert_equal 0, material("K")
  end

  def test_rejects_bad_input
    assert_raises(NoMethodError) { material(nil) }
  end
end
~~~

Run it with «ruby test/material_test.rb» (or «rake test» in a project). Each passing test prints a dot; failures show expected versus actual.

### RSpec
**RSpec** is a gem with a descriptive style: you «describe» behaviour and write «expect(...).to ...».

~~~ruby norun
# spec/material_spec.rb   — run with: bundle exec rspec
require_relative "../lib/material"

RSpec.describe "material" do
  it "is zero for an empty board" do
    expect(material("")).to eq(0)
  end

  it "adds piece values" do
    expect(material("RQ")).to eq(14)
  end

  context "with unknown letters" do
    it "ignores them" do
      expect(material("XK")).to eq(0)
    end
  end

  it "raises for nil" do
    expect { material(nil) }.to raise_error(NoMethodError)
  end
end
~~~

«bundle exec rspec --init» sets up the folders; «let» defines lazy helper values and «before» runs setup code.

### Good tests
- **Arrange, act, assert**: set up, call the code, check the result.
- Test behaviour, not private details.
- Cover edge cases: empty input, nil, the biggest and smallest values.
- Keep tests fast and independent so you can run them all the time.
- **Test-driven development (TDD)**: write a failing test first, make it pass, then tidy up.
- Measure coverage with the **SimpleCov** gem.`,
        m: ['Swapping expected and actual in «assert_equal», which makes failure messages confusing. Expected comes first.', 'Writing tests that depend on each other or on the order they run in (both frameworks run tests in random order).', 'Testing only the happy path and skipping empty, nil and boundary cases.', 'Forgetting the block in «assert_raises» or «expect { }.to raise_error»: the error is raised before the test can catch it.'],
        s: 'Minitest comes with Ruby: subclass «Minitest::Test», name methods «test_…», use «assert_equal expected, actual». RSpec is a popular gem: «describe», «it», «expect(x).to eq(y)». Use blocks for error checks, cover edge cases, keep tests independent, and run them often.',
        p: {
          task: 'Write a function «winner(result)» that returns «:white» for «"1-0"», «:black» for «"0-1"» and «:draw» for «"1/2-1/2"». Then write at least four Minitest tests, including one for an invalid result string.',
          code: R`require "minitest/autorun"

def winner(result)
  case result
  when "1-0" then :white
  when "0-1" then :black
  when "1/2-1/2" then :draw
  else raise ArgumentError, "unknown result #{result}"
  end
end

class WinnerTest < Minitest::Test
  def test_white
    assert_equal :white, winner("1-0")
  end
  # add the other tests
end`
        },
        q: [
          { k: 'mc', q: 'In Minitest, which order do the arguments of «assert_equal» go in?', o: ['Expected first, then actual', 'Actual first, then expected', 'Any order', 'Only one argument'], a: 0, e: '«assert_equal expected, actual» gives the clearest failure messages.' },
          { k: 'mc', q: 'Which framework ships with Ruby and is the Rails default?', o: ['Minitest', 'RSpec', 'Jest', 'pytest'], a: 0, e: 'Minitest is bundled with Ruby and used by Rails out of the box.' },
          { k: 'fill', q: 'Complete the RSpec expectation.', code: 'expect(material("Q")).to ___(9)', a: ['eq', 'eql'], e: '«eq» checks equality with «==».' },
          { k: 'fill', q: 'Minitest runs methods whose names start with which prefix?', code: 'def ___king_is_safe', a: ['test_'], e: 'Minitest runs every method whose name starts with «test_».' },
          {
            k: 'out',
            code: R`def add(a, b)
  a + b
end
results = [[1, 2, 3], [2, 2, 5], [0, 0, 0]].map do |a, b, want|
  add(a, b) == want ? "." : "F"
end
puts results.join`,
            o: ['.F.', '...', 'F.F', '.F'],
            a: 0,
            e: 'The second case expects 5 but 2 + 2 is 4, so it fails; the others pass.'
          },
          {
            k: 'bug',
            code: R`require "minitest/autorun"
class DivideTest < Minitest::Test
  def test_zero
    assert_raises(ZeroDivisionError, 1 / 0)
  end
end`,
            a: 4,
            e: 'The division runs before «assert_raises» is even called, so the test errors. The code must go in a block.',
            fix: '    assert_raises(ZeroDivisionError) { 1 / 0 }'
          }
        ]
      },
      {
        t: 'Classic algorithms in Ruby',
        b: R`
Knowing a few classic algorithms helps you solve problems and pass interviews. Ruby often has them built in, but you should understand how they work.

### Binary search
Binary search finds an item in a **sorted** list by halving the search area each step, like guessing a number between 1 and 100.

~~~ruby
def binary_search(list, target)
  low = 0
  high = list.size - 1
  while low <= high
    mid = (low + high) / 2
    case list[mid] <=> target
    when 0 then return mid
    when -1 then low = mid + 1
    else high = mid - 1
    end
  end
  nil
end

ratings = [1200, 1350, 1500, 1650, 1800, 2100]
p binary_search(ratings, 1650)   # 3
p binary_search(ratings, 1700)   # nil
p ratings.bsearch { |r| r >= 1700 }   # 1800  (built in: first value meeting the condition)
~~~

### Recursion
A **recursive** method calls itself on a smaller problem until it reaches a **base case**.

~~~ruby
def factorial(n)
  return 1 if n <= 1          # base case
  n * factorial(n - 1)
end

def flatten_moves(tree)       # walk a nested structure
  tree.flat_map { |x| x.is_a?(Array) ? flatten_moves(x) : [x] }
end

puts factorial(5)                                  # 120
p flatten_moves(["e4", ["e5", ["Nf3", "Nc6"]]])    # ["e4", "e5", "Nf3", "Nc6"]
~~~

Very deep recursion raises «SystemStackError» (stack level too deep), so for huge inputs use a loop.

### Memoisation
Remember answers you have already worked out. A Hash with a default block is the classic Ruby trick:

~~~ruby
fib = Hash.new { |memo, n| memo[n] = n < 2 ? n : memo[n - 1] + memo[n - 2] }
puts fib[40]      # 102334155, instantly

def slow_fib(n) = n < 2 ? n : slow_fib(n - 1) + slow_fib(n - 2)
puts slow_fib(20) # 6765, but grows exponentially slower
~~~

Inside methods, «@cache ||= {}» is a common memoisation pattern: «||=» assigns only if the variable is nil or false.

### Sorting
Ruby's «sort» uses an efficient algorithm (a quicksort variant), so you rarely write your own. Writing one is still good practice:

~~~ruby
def merge_sort(list)
  return list if list.size <= 1
  mid = list.size / 2
  left = merge_sort(list[0...mid])
  right = merge_sort(list[mid..])
  result = []
  result << (left.first <= right.first ? left.shift : right.shift) until left.empty? || right.empty?
  result + left + right
end

p merge_sort([5, 2, 9, 1, 5, 6])   # [1, 2, 5, 5, 6, 9]
~~~

### Breadth-first search
To find the shortest number of moves (for example, a knight's path), explore level by level with a queue: take from the front with «shift», add to the back with «push», and keep a Set of visited squares.`,
        m: ['Running binary search (or «bsearch») on an unsorted list, which gives wrong answers.', 'Writing recursion without a base case, ending in SystemStackError.', 'Using «@x ||= value» to memoise a value that can be «false» or «nil»: it recalculates every time.', 'Calculating «(low + high) / 2» is fine in Ruby (Integers never overflow), but in other languages it can overflow; know why people write «low + (high - low) / 2».'],
        s: 'Binary search halves a sorted list each step (Ruby has «bsearch»). Recursion needs a base case and can overflow the stack. Memoise with a defaulting Hash or «@cache ||= {}». Merge sort splits, sorts and merges; breadth-first search uses a queue and a visited set.',
        p: {
          task: 'Write «knight_distance(from, to)» using breadth-first search that returns the minimum number of knight moves between two squares (for example, «"a1"» to «"h8"» is 6).',
          code: R`require "set"

def knight_distance(from, to)
  jumps = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
  start = [from[0].ord - 97, from[1].to_i - 1]
  goal = [to[0].ord - 97, to[1].to_i - 1]
  queue = [[start, 0]]
  seen = Set[start]
  until queue.empty?
    (x, y), d = queue.shift
    return d if [x, y] == goal
    jumps.each do |dx, dy|
      nxt = [x + dx, y + dy]
      next unless nxt.all? { |v| v.between?(0, 7) } && !seen.include?(nxt)
      seen << nxt
      queue << [nxt, d + 1]
    end
  end
end

puts knight_distance("a1", "h8")`
        },
        q: [
          {
            k: 'out',
            code: R`def sum_to(n)
  return 0 if n == 0
  n + sum_to(n - 1)
end
puts sum_to(4)`,
            o: ['10', '4', '0', '24'],
            a: 0,
            e: '4 + 3 + 2 + 1 + 0 = 10. The base case stops at 0.'
          },
          {
            k: 'out',
            code: R`p [10, 20, 30, 40].bsearch { |x| x >= 25 }
p [10, 20, 30, 40].bsearch { |x| x >= 99 }`,
            o: ['30\nnil', '20\nnil', '30\n40', '2\nnil'],
            a: 0,
            e: '«bsearch» in find-minimum mode returns the first value meeting the condition, or nil.'
          },
          { k: 'mc', q: 'What must a list be before you can binary-search it?', o: ['Sorted', 'Unique', 'Short', 'Made of strings'], a: 0, e: 'Binary search relies on order to discard half the list each step.' },
          { k: 'fill', q: 'Memoise: only compute the table the first time.', code: '@table ___ build_table', a: ['||='], e: '«||=» assigns only when the variable is nil or false.' },
          { k: 'mc', q: 'Which error means a recursion went too deep?', o: ['SystemStackError', 'RecursionError', 'StackOverflowError', 'DepthError'], a: 0, e: 'Ruby raises SystemStackError: stack level too deep.' },
          {
            k: 'bug',
            code: R`def countdown(n)
  return if n.zero?
  puts n
  countdown(n + 1)
end
countdown(3)`,
            a: 4,
            e: 'The argument grows (4, 5, 6 …) so it never reaches the base case, and the program ends in SystemStackError. Count down.',
            fix: '  countdown(n - 1)'
          }
        ]
      },
      {
        t: 'Big O and choosing the right structure',
        b: R`
**Big O notation** describes how the work a program does grows as its input grows. It ignores small details and asks: if the input doubles, what happens?

- **O(1)** constant: the same work whatever the size. Hash lookup, «array[i]», «push».
- **O(log n)** logarithmic: halving each step. Binary search.
- **O(n)** linear: look at everything once. «array.include?», «sum», one loop.
- **O(n log n)**: good sorting algorithms, including «sort».
- **O(n²)** quadratic: a loop inside a loop over the same data.

### Same answer, very different cost
~~~ruby
require "set"

banned = (1..5_000).map { |i| "player#{i}" }
entrants = (4_000..9_000).map { |i| "player#{i}" }

# O(n * m): include? walks the whole array for each entrant
slow = entrants.select { |e| banned.include?(e) }

# O(n + m): build a Set once, then each lookup is O(1) on average
banned_set = banned.to_set
fast = entrants.select { |e| banned_set.include?(e) }

puts slow.size == fast.size   # true (1001 each), but fast is far quicker
~~~

### Measuring with Benchmark
Do not guess; measure. «Benchmark» is in the standard library:

~~~ruby
require "benchmark"
require "set"

list = (1..100_000).to_a
set = list.to_set

Benchmark.bm(8) do |x|
  x.report("array:") { 1_000.times { list.include?(99_999) } }
  x.report("set:")   { 1_000.times { set.include?(99_999) } }
end
# The array line takes far longer than the set line.
~~~

For serious comparisons the **benchmark-ips** gem reports iterations per second with error margins.

### Cheat sheet for Ruby collections
- Array: index O(1), «push»/«pop» O(1), «shift»/«unshift» amortised O(1) in modern Ruby, «include?» O(n), «sort» O(n log n).
- Hash and Set: lookup, insert and delete O(1) on average.
- String «+=» in a loop copies the string each time; build with «<<» or «join».

### Space matters too
«(1..1_000_000).to_a» builds a million-element array; the Range alone uses almost no memory. Lazy enumerators (Queen rank) let you process big streams without holding everything at once.

### In interviews
State the complexity of your first idea, then improve it: "This is O(n²) because of the nested loop; with a Hash of seen values it becomes O(n)."`,
        m: ['Calling «include?» on a big array inside a loop, giving O(n²). Convert to a Set or Hash first.', 'Optimising code without measuring. Use Benchmark (or benchmark-ips) to confirm.', 'Building a string with «s = s + piece» in a loop instead of «<<» or «join».'],
        s: 'Big O describes growth: O(1) hash lookups, O(log n) binary search, O(n) scans, O(n log n) sorting, O(n²) nested loops. Swap repeated «Array#include?» for a Set or Hash, measure with Benchmark or benchmark-ips, and consider memory as well as time.',
        p: {
          task: 'Write two versions of «has_pair_with_sum?(list, target)»: one with nested loops (O(n²)) and one with a Set (O(n)). Check they agree, then time both on 5,000 numbers with Benchmark.',
          code: R`require "set"
require "benchmark"

def pair_slow?(list, target)
  list.each_with_index.any? do |a, i|
    list[(i + 1)..].any? { |b| a + b == target }
  end
end

def pair_fast?(list, target)
  seen = Set.new
  list.any? { |x| seen.include?(target - x) || (seen << x && false) }
end

nums = (1..5_000).to_a
puts pair_slow?(nums, 3) == pair_fast?(nums, 3)
puts Benchmark.realtime { pair_slow?(nums, -1) }
puts Benchmark.realtime { pair_fast?(nums, -1) }`
        },
        q: [
          { k: 'mc', q: 'What is the average time to look up a key in a Hash?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], a: 0, e: 'Hashes jump straight to the bucket for a key.' },
          { k: 'mc', q: 'What is the complexity of a loop over a list that calls «include?» on another list of the same size?', o: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], a: 0, e: 'Each of the n turns does an O(n) scan.' },
          {
            k: 'out',
            code: R`require "set"
a = [3, 1, 3, 2, 1]
s = a.to_set
puts s.size
puts s.include?(2)`,
            o: ['3\ntrue', '5\ntrue', '3\nfalse', '2\ntrue'],
            a: 0,
            e: 'The set keeps 3, 1 and 2 once each.'
          },
          { k: 'fill', q: 'Complete the standard-library name used to time code.', code: 'require "___"\nputs Benchmark.realtime { work }', a: ['benchmark'], e: 'The Benchmark module comes from «require "benchmark"».' },
          { k: 'mc', q: 'Which sorting complexity does Ruby\'s «sort» have on average?', o: ['O(n log n)', 'O(n)', 'O(n²)', 'O(1)'], a: 0, e: 'Efficient comparison sorts run in O(n log n).' },
          {
            k: 'bug',
            code: R`ids = (1..100_000).to_a
wanted = (50_000..150_000).to_a
lookup = ids
found = wanted.count { |w| lookup.include?(w) }`,
            a: 3,
            e: 'Using the array for lookups makes each «include?» O(n), so the whole count is O(n²). Use a Set (or Hash).',
            fix: 'lookup = ids.to_set  # after require "set"'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`class Piece
  def initialize(name)
    @name = name
  end
  def to_s
    "Piece(#{@name})"
  end
end
puts Piece.new("rook")
puts "#{Piece.new("king")}!"`,
        o: ['Piece(rook)\nPiece(king)!', 'rook\nking!', 'Piece(rook)\nking!', 'Error'],
        a: 0,
        e: 'Both «puts» and interpolation use «to_s».'
      },
      {
        k: 'out',
        code: R`module Loud
  def speak
    super.upcase
  end
end
class Pawn
  prepend Loud
  def speak
    "march"
  end
end
puts Pawn.new.speak`,
        o: ['MARCH', 'march', 'Error', 'Loud'],
        a: 0,
        e: 'A prepended module runs first; its «super» reaches Pawn#speak, and the result is upcased.'
      },
      {
        k: 'out',
        code: R`class A
  def who
    "A"
  end
end
class B < A; end
class C < B
  def who
    "C" + super
  end
end
puts C.new.who`,
        o: ['CA', 'C', 'CB', 'CBA'],
        a: 0,
        e: 'B does not define «who», so «super» continues up to A.'
      },
      {
        k: 'out',
        code: R`memo = Hash.new { |h, n| h[n] = n <= 1 ? 1 : n * h[n - 1] }
puts memo[5]
puts memo.size`,
        o: ['120\n5', '120\n1', '5\n5', '120\n6'],
        a: 0,
        e: '5! is 120, and computing it stores the entries for 5, 4, 3, 2 and 1.'
      },
      { k: 'mc', q: 'You need «<», «>» and «between?» on your Rating class. What is the Ruby way?', o: ['Define «<=>» and include Comparable', 'Define each operator by hand', 'Inherit from Integer', 'Include Enumerable'], a: 0, e: 'Comparable derives all of them from «<=>».' },
      { k: 'mc', q: 'Why does a project commit Gemfile.lock?', o: ['So every machine installs exactly the same gem versions', 'To prevent anyone adding gems', 'Because RubyGems.org requires it to publish', 'To speed up Ruby'], a: 0, e: 'The lockfile makes installs reproducible.' },
      { k: 'mc', q: 'Which RSpec line checks that a block raises an error?', o: ['«expect { move!("z9") }.to raise_error(IllegalMoveError)»', '«expect(move!("z9")).to raise_error»', '«assert_raises move!("z9")»', '«expect.raise(IllegalMoveError)»'], a: 0, e: 'Errors must be checked with a block so RSpec can catch them.' },
      { k: 'mc', q: 'What does duck typing mean for a «report(io)» method that calls «io.write»?', o: ['Any object with a «write» method works, such as a File, $stdout or a test fake', 'Only File objects work', 'io must inherit from IO', 'io must be a String'], a: 0, e: 'The method needs behaviour, not a particular class.' },
      { k: 'fill', q: 'Make all methods below this line callable only from inside the object.', code: 'class Engine\n  def best_move = evaluate\n  ___\n  def evaluate = "e4"\nend', a: ['private'], e: '«private» hides the methods that follow.' },
      { k: 'fill', q: 'Generate a reader method for «@colour».', code: 'class Piece\n  ___ :colour\nend', a: ['attr_reader'], e: '«attr_reader» creates a getter.' },
      {
        k: 'bug',
        code: R`class Rating
  include Comparable
  attr_reader :pts
  def initialize(pts)
    @pts = pts
  end
  def <=>(other) = pts > other.pts
end
puts Rating.new(5) > Rating.new(3)`,
        a: 7,
        e: '«<=>» must return -1, 0 or 1, not true or false; Comparable then fails. Use the spaceship on the points.',
        fix: '  def <=>(other) = pts <=> other.pts'
      },
      {
        k: 'bug',
        code: R`class Piece
  def initialize(colour)
    @colour = colour
  end
end
class Queen < Piece
  def initialize(colour)
    super()
    @promoted = false
  end
end
Queen.new("white")`,
        a: 8,
        e: '«super()» passes no arguments, but Piece#initialize needs the colour, so ArgumentError is raised.',
        fix: '    super(colour)'
      },
      {
        k: 'bug',
        code: R`def search(list, target)
  low, high = 0, list.size - 1
  while low <= high
    mid = (low + high) / 2
    return mid if list[mid] == target
    list[mid] < target ? low = mid : high = mid - 1
  end
end`,
        a: 6,
        e: 'Setting «low = mid» can loop for ever when low and mid are equal. Move past the middle.',
        fix: '    list[mid] < target ? low = mid + 1 : high = mid - 1'
      },
      {
        k: 'out',
        code: R`class Shelf
  include Enumerable
  def each
    %w[pgn fen uci].each { |x| yield x }
  end
end
s = Shelf.new
p s.sort
p s.include?("fen")`,
        o: ['["fen", "pgn", "uci"]\ntrue', '["pgn", "fen", "uci"]\ntrue', '["fen", "pgn", "uci"]\nfalse', 'Error'],
        a: 0,
        e: 'Enumerable provides «sort» and «include?» from «each».'
      }
    ]
  });
})();
