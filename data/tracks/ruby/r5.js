/* Ruby — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('ruby', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Style guides, RuboCop and Standard',
        b: R`
Professional Ruby code looks consistent across a whole team. The community's shared conventions are collected in the **Ruby Style Guide** (rubystyle.guide), and tools enforce them automatically.

### RuboCop
**RuboCop** is the standard linter *and* formatter for Ruby. It checks layout (indentation, spacing), style (naming, preferred methods) and likely bugs ("Lint" cops), and can fix many problems itself.

~~~bash
bundle add rubocop --group development
bundle exec rubocop            # report offences
bundle exec rubocop -a         # fix the safe ones automatically
bundle exec rubocop -A         # also apply "unsafe" fixes (review the diff!)
bundle exec rubocop --auto-gen-config   # record existing offences in .rubocop_todo.yml
~~~

Configure it in «.rubocop.yml» at the project root:

~~~text
# .rubocop.yml
inherit_from: .rubocop_todo.yml
plugins:
  - rubocop-performance
  - rubocop-rspec
AllCops:
  TargetRubyVersion: 3.3
  NewCops: enable
Style/StringLiterals:
  EnforcedStyle: double_quotes
Metrics/MethodLength:
  Max: 15
~~~

Extensions add cops for specific areas: **rubocop-rails**, **rubocop-rspec**, **rubocop-performance**, **rubocop-minitest**. (Older configs load them with «require:» instead of «plugins:».) New Rails apps (7.2+) come with **rubocop-rails-omakase**, a preset chosen by the Rails team.

### Standard
**Standard** («standardrb») is RuboCop with a fixed, agreed configuration: no arguing about settings. Run «bundle exec standardrb» or «standardrb --fix». Many teams pick Standard simply to end style debates.

### What the style looks like
~~~ruby
# Before: works, but un-idiomatic
def Score(list)
  if list.length == 0 then return 0 end
  total = 0
  for x in list do total = total + x end
  return total
end

# After: what RuboCop nudges you towards
def score(list)
  return 0 if list.empty?   # guard clause

  list.sum                  # implicit return, Enumerable instead of for
end

puts score([1, 0.5, 1])     # 2.5
~~~

Common conventions: two-space indentation, snake_case methods, guard clauses instead of deep nesting, «each»/«map» instead of «for», «empty?» instead of «length == 0», no explicit «return» at the end, and lines under about 120 characters.

### Lint cops find real bugs
RuboCop is not only about looks. Its «Lint» department catches mistakes like this one:

~~~ruby
def winner(result)
  if result = "1-0"        # Lint/AssignmentInCondition: assignment, not comparison
    :white
  else
    :other
  end
end

p winner("0-1")            # :white   <- wrong! RuboCop flags line 2
~~~

When you truly need an exception to a rule, disable it for one line with a reason: «# rubocop:disable Style/GlobalVars -- required by the legacy plugin API».

### Editors
The **Ruby LSP** (by Shopify) brings RuboCop diagnostics, formatting, go-to-definition and completion to VS Code and other editors. Run RuboCop in the editor, in a pre-commit hook and in CI so style never reaches code review.`,
        m: ['Running «rubocop -A» on a big codebase and committing without reviewing; unsafe corrections can change behaviour.', 'Disabling cops inline («# rubocop:disable») everywhere instead of fixing code or agreeing on configuration.', 'Arguing about style in code review instead of encoding the decision in «.rubocop.yml» or adopting Standard.', 'Setting TargetRubyVersion lower or higher than the Ruby you actually run.'],
        s: 'The Ruby Style Guide sets community conventions; RuboCop enforces them (lint + format), with «-a» for safe fixes, «.rubocop.yml» for configuration, a todo file for legacy offences and plugins for Rails, RSpec and performance. Standard is RuboCop with fixed settings. Run it in the editor (Ruby LSP), hooks and CI.',
        p: {
          task: 'Install RuboCop in a small project, run it on the «before» code below, apply safe fixes with «-a», then fix the rest by hand until it reports no offences.',
          code: R`def CountCaptures(moves)
  count=0
  for m in moves
    if m.include?('x') then count=count+1 end
  end
  return count
end
puts CountCaptures(["exd5","Nf3"])`
        },
        q: [
          { k: 'mc', q: 'What is RuboCop?', o: ['A linter and formatter that enforces Ruby style and finds likely bugs', 'A test framework', 'A web server', 'A Ruby version manager'], a: 0, e: 'RuboCop checks style, layout and lint rules and can auto-correct many offences.' },
          { k: 'mc', q: 'What is the main idea behind Standard (standardrb)?', o: ['RuboCop with a fixed configuration so teams stop debating style', 'A faster Ruby interpreter', 'A type checker', 'A replacement for Bundler'], a: 0, e: 'Standard bundles RuboCop with agreed, non-configurable rules.' },
          { k: 'fill', q: 'Run RuboCop and apply only its safe automatic corrections.', code: 'bundle exec rubocop ___', a: ['-a', '--autocorrect'], e: '«-a» applies safe corrections; «-A» also applies unsafe ones.' },
          {
            k: 'out',
            code: R`def label(rating)
  return "unrated" if rating.nil?

  rating >= 2000 ? "expert" : "club"
end
puts label(nil)
puts label(2100)`,
            o: ['unrated\nexpert', 'unrated\nclub', 'expert\nexpert', 'Error'],
            a: 0,
            e: 'The guard clause handles nil first; 2100 is at least 2000, so «expert».'
          },
          { k: 'mc', q: 'Which file configures RuboCop for a project?', o: ['«.rubocop.yml»', '«Gemfile.lock»', '«config.ru»', '«.ruby-version»'], a: 0, e: 'RuboCop reads «.rubocop.yml» from the project root.' },
          {
            k: 'bug',
            code: R`def average(list)
  return 0 if list.length = 0
  list.sum / list.size.to_f
end`,
            a: 2,
            e: '«list.length = 0» tries to call a setter that does not exist (NoMethodError). RuboCop prefers «empty?», which also fixes the bug.',
            fix: '  return 0 if list.empty?'
          }
        ]
      },
      {
        t: 'Types and documentation: RBS, Sorbet and YARD',
        b: R`
Ruby is dynamically typed: types are checked while the program runs. Large teams often add **optional static type checking** and good documentation on top.

### RBS and Steep
**RBS** is Ruby's official type signature language, shipped with Ruby since 3.0. Signatures live in separate «.rbs» files (usually in a «sig/» folder), so your Ruby code does not change:

~~~ruby
# lib/rating.rb
class Rating
  attr_reader :points

  def initialize(points)
    @points = points
  end

  def beats?(other)
    points > other.points
  end
end

puts Rating.new(1800).beats?(Rating.new(1650))   # true
~~~

~~~text
# sig/rating.rbs
class Rating
  attr_reader points: Integer
  def initialize: (Integer points) -> void
  def beats?: (Rating other) -> bool
end
~~~

**Steep** is a type checker that reads RBS files («steep check»). **TypeProf** can infer draft signatures from your code.

### Sorbet
**Sorbet**, created at Stripe, is a fast type checker that uses signatures written *inside* Ruby with «sig» blocks, plus a runtime library that can check types while the code runs. Each file opts in with a sigil comment such as «# typed: true»:

~~~ruby norun
# typed: true
require "sorbet-runtime"

class Clock
  extend T::Sig

  sig { params(seconds: Integer).returns(String) }
  def self.format(seconds)
    "#{seconds / 60}:#{(seconds % 60).to_s.rjust(2, "0")}"
  end
end
# Check with: bundle exec srb tc
~~~

The **Tapioca** gem generates Sorbet signature files («.rbi») for your gems. Shopify and Stripe use Sorbet heavily; many other teams use no static types at all and rely on tests. Both choices are respectable.

### Documentation with YARD
**YARD** is the standard documentation tool. Tags in comments describe parameters, return values and examples, and «yard doc» builds an HTML site. Public gems' docs appear on rubydoc.info.

~~~ruby
# Converts a clock time in seconds into "m:ss" form.
#
# @param seconds [Integer] seconds remaining, 0 or more
# @return [String] the formatted time
# @raise [ArgumentError] if seconds is negative
# @example
#   clock_text(75) #=> "1:15"
def clock_text(seconds)
  raise ArgumentError, "negative time" if seconds.negative?

  format("%d:%02d", seconds / 60, seconds % 60)
end

puts clock_text(75)   # 1:15
~~~

### What to document
A README with installation and a quick example, YARD comments on the public API, a CHANGELOG, and comments that explain *why* tricky code exists.`,
        m: ['Believing Ruby has no type system. Objects are strongly typed at run time; RBS, Steep and Sorbet add optional static checking.', 'Writing YARD «@param» types that no longer match the code. Outdated docs are worse than none.', 'Adding Sorbet or Steep to a small script where a few tests would give more value for less effort.'],
        s: 'Ruby checks types at run time. RBS (official, since 3.0) puts signatures in «.rbs» files checked by Steep; Sorbet (from Stripe) uses inline «sig» blocks, «# typed:» sigils and Tapioca. YARD documents the public API with «@param», «@return» and «@example» tags. Choose static typing for big codebases where it pays off.',
        p: {
          task: 'Write YARD comments for a method «material(pieces)» that takes a String of piece letters and returns an Integer. Then write a matching RBS signature in «sig/material.rbs».',
          code: R`# Adds up the material value of the given pieces.
#
# @param pieces [String] letters such as "QRRBN"
# @return [Integer] total value (P=1, N=3, B=3, R=5, Q=9)
def material(pieces)
  values = { "P" => 1, "N" => 3, "B" => 3, "R" => 5, "Q" => 9 }
  pieces.each_char.sum { |c| values.fetch(c, 0) }
end

puts material("QRR")`
        },
        q: [
          { k: 'mc', q: 'Where do RBS type signatures normally live?', o: ['In separate «.rbs» files, often in a «sig/» folder', 'Inside every method as comments', 'In the Gemfile', 'In «.rubocop.yml»'], a: 0, e: 'RBS keeps signatures beside the code in their own files.' },
          { k: 'mc', q: 'Which company created Sorbet?', o: ['Stripe', 'Shopify', 'GitHub', 'Basecamp'], a: 0, e: 'Sorbet was built at Stripe; Shopify is also a major user.' },
          { k: 'fill', q: 'Complete the YARD tag that describes the return value.', code: '# ___ [String] the formatted time', a: ['@return'], e: '«@return [Type] description» documents the result.' },
          {
            k: 'out',
            code: R`def check(x)
  case x
  when Integer then "int"
  when String then "str"
  else x.class.to_s
  end
end
puts [1, "a", 2.5, nil].map { |v| check(v) }.join(",")`,
            o: ['int,str,Float,NilClass', 'int,str,Float,nil', 'int,str,Integer,NilClass', 'Error'],
            a: 0,
            e: 'Run-time type checks with «case/when» and «class»: 2.5 is a Float and nil is a NilClass.'
          },
          { k: 'mc', q: 'Which tool checks code against RBS signatures?', o: ['Steep', 'YARD', 'Rake', 'Puma'], a: 0, e: 'Steep is a static type checker for RBS.' },
          {
            k: 'bug',
            code: R`# @param seconds [Integer]
# @return [String]
def clock_text(seconds)
  seconds / 60
end`,
            a: 4,
            e: 'The documented return type is String, but the method returns an Integer (and drops the seconds). Make the code match the contract.',
            fix: '  format("%d:%02d", seconds / 60, seconds % 60)'
          }
        ]
      },
      {
        t: 'Continuous integration with GitHub Actions and Rake',
        b: R`
**Continuous integration (CI)** runs your tests and linters automatically on every push and pull request, so problems are caught before they are merged.

### One command to check everything
Give your project a default Rake task that runs the whole suite. Then CI, teammates and you all run the same thing: «bundle exec rake».

~~~ruby
# Rakefile
require "rake/testtask"
require "rubocop/rake_task"

Rake::TestTask.new(:test) do |t|
  t.libs << "test"
  t.pattern = "test/**/*_test.rb"
end

RuboCop::RakeTask.new

task default: %i[test rubocop]
~~~

For RSpec use «require "rspec/core/rake_task"» and «RSpec::Core::RakeTask.new(:spec)» instead. «rake -T» lists the tasks.

### A GitHub Actions workflow
Save this as «.github/workflows/ci.yml». The official **ruby/setup-ruby** action installs Ruby, and «bundler-cache: true» runs «bundle install» and caches the gems between runs.

~~~text
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        ruby: ["3.2", "3.3", "3.4"]
    steps:
      - uses: actions/checkout@v4
      - uses: ruby/setup-ruby@v1
        with:
          ruby-version: ${"${"}{ matrix.ruby }}
          bundler-cache: true
      - run: bundle exec rake
~~~

The **matrix** runs the job once per Ruby version — important for gems that promise to support several. For an application, test only the version you deploy, which you pin in a «.ruby-version» file (setup-ruby reads it if you leave out «ruby-version»).

### Exit codes
CI decides pass or fail from the **exit status** of each command: 0 means success, anything else is failure. Test runners and RuboCop exit non-zero when something fails. Your own scripts should do the same:

~~~ruby
problems = ["missing CHANGELOG entry"]

if problems.any?
  warn "Release check failed: #{problems.join(", ")}"
  exit 1          # non-zero: CI marks the step as failed
end
puts "All good"
~~~

«abort("message")» prints to stderr and exits with status 1 in one step.

### More to run in CI
- **bundler-audit** («bundle exec bundle-audit check --update») checks Gemfile.lock against a database of known vulnerable gem versions.
- **Brakeman** scans Rails apps for security problems.
- **SimpleCov** measures test coverage.
- **Dependabot** (or Renovate) opens pull requests to update gems.
- Branch protection: require the CI check to pass before merging.`,
        m: ['Running different commands locally and in CI. Make «bundle exec rake» the single source of truth.', 'Forgetting «bundler-cache: true», so every run reinstalls all gems slowly.', 'Writing check scripts that print an error but exit 0, so CI shows green anyway.', 'Testing on a Ruby version you do not deploy, or not pinning it with «.ruby-version».'],
        s: 'Give the project a default Rake task (tests plus RuboCop) and run «bundle exec rake» in CI. On GitHub Actions use «ruby/setup-ruby@v1» with «bundler-cache: true», and a version matrix for gems. Failure is a non-zero exit status («exit 1», «abort»). Add bundler-audit, Brakeman, SimpleCov and Dependabot.',
        p: {
          task: 'Add a Rakefile with a default task that runs Minitest and RuboCop, then write a GitHub Actions workflow that runs it on Ruby 3.3 for every push. Break a test on purpose and watch the build fail.',
          code: R`# Rakefile
require "rake/testtask"
require "rubocop/rake_task"

Rake::TestTask.new(:test) { |t| t.pattern = "test/**/*_test.rb" }
RuboCop::RakeTask.new
task default: %i[test rubocop]`
        },
        q: [
          { k: 'mc', q: 'Which GitHub Action is the standard way to install Ruby in a workflow?', o: ['«ruby/setup-ruby»', '«actions/setup-ruby-latest»', '«rbenv/action»', '«rubygems/install»'], a: 0, e: '«ruby/setup-ruby@v1» is maintained by the Ruby community and supports «bundler-cache».' },
          { k: 'mc', q: 'How does CI know a step failed?', o: ['The command exits with a non-zero status', 'It prints the word "error"', 'It runs longer than a minute', 'It writes to stderr'], a: 0, e: 'Exit status 0 means success; anything else fails the step.' },
          { k: 'fill', q: 'Make «test» and «rubocop» the tasks that run with a plain «rake».', code: 'task ___: %i[test rubocop]', a: ['default'], e: '«task default: [...]» defines what «rake» runs with no arguments.' },
          {
            k: 'out',
            code: R`results = { "unit" => true, "lint" => false, "audit" => true }
failed = results.reject { |_name, ok| ok }.keys
puts failed.empty? ? "green" : "red: #{failed.join(", ")}"`,
            o: ['red: lint', 'green', 'red: unit, audit', 'red: lint, audit'],
            a: 0,
            e: 'Only «lint» is false, so it is the one failed step.'
          },
          { k: 'mc', q: 'Which tool checks Gemfile.lock for gem versions with known vulnerabilities?', o: ['bundler-audit', 'YARD', 'Puma', 'IRB'], a: 0, e: 'bundler-audit compares your locked versions against a public advisory database.' },
          {
            k: 'bug',
            code: R`errors = ["CHANGELOG missing"]
unless errors.empty?
  warn "Check failed: #{errors.first}"
  exit 0
end`,
            a: 4,
            e: 'Exiting with status 0 tells CI that everything passed. Use a non-zero status.',
            fix: '  exit 1'
          }
        ]
      },
      {
        t: 'Code review for Ruby teams',
        b: R`
**Code review** means another developer reads your change before it is merged. It catches bugs, spreads knowledge and keeps the codebase consistent. Let tools handle style (RuboCop, CI) so humans can focus on what matters.

### What reviewers look for in Ruby
1. **Correctness**: does it do what the ticket says? Are nil, empty and error cases handled?
2. **Tests**: is the new behaviour tested, including edge cases?
3. **Naming and clarity**: would a newcomer understand it?
4. **Ruby idioms**: Enumerable instead of manual loops, guard clauses, «fetch» for required keys.
5. **Performance traps**: N+1 database queries, «include?» on big arrays inside loops.
6. **Security**: user input reaching SQL, shell commands, «send», file paths or YAML loading.
7. **Size**: small pull requests get better reviews. Split big ones.

### Spot the problems
~~~ruby
# Under review:
def top_players(players)
  result = []
  players.each do |p|
    if p[:rating] != nil
      if p[:rating] > 2000
        result.push(p[:name])
      end
    end
  end
  return result
end

# After review: same behaviour, idiomatic, clearer name for the block variable
def top_players(players)
  players
    .select { |player| player[:rating]&.> 2000 }
    .map { |player| player[:name] }
end

players = [{ name: "Ada", rating: 2100 }, { name: "Bo", rating: nil }, { name: "Cy", rating: 1900 }]
p top_players(players)   # ["Ada"]
~~~

(Note the original shadowed Ruby's «p» method with a block variable called «p». It works, but it is confusing; reviewers would flag it.)

Even better might be «player[:rating].to_i > 2000» or filtering nils first. Reviewers suggest; authors decide with the team.

### Hidden bugs worth flagging
~~~ruby
# 1. Mutating a default or shared constant
DEFAULT_TAGS = %w[rated]
def tags_for(game) = DEFAULT_TAGS.dup << game[:event]    # dup: do not mutate the constant

# 2. Rescuing too broadly hides real failures
def safe_parse(text)
  Integer(text)
rescue ArgumentError, TypeError    # specific errors, not "rescue Exception"
  nil
end

p tags_for({ event: "blitz" })   # ["rated", "blitz"]
p DEFAULT_TAGS                   # ["rated"]
p safe_parse("12")               # 12
p safe_parse(nil)                # nil
~~~

### Giving and receiving feedback
- Comment on the code, never the person. Ask questions: "Could this be nil when the API times out?"
- Label the weight of a comment: *blocking*, *suggestion*, *nit*.
- Explain why, and link to docs or the style guide.
- As an author, reply to every comment and do not take it personally. Review is how teams improve, like analysing a game together after it ends.`,
        m: ['Spending review time on spacing and quotes that RuboCop could enforce automatically.', 'Approving huge pull requests without really reading them. Ask for smaller changes.', 'Writing vague comments like "this is wrong" without saying why or suggesting an alternative.', 'Naming block variables «p», which hides Kernel#p inside the block and confuses readers.'],
        s: 'Automate style so reviews focus on correctness, tests, clarity, idioms, performance (N+1, slow lookups) and security. Keep pull requests small. Give specific, kind, labelled feedback that explains why; as an author, respond to every comment and learn from it.',
        p: {
          task: 'Review this method as if it were a pull request. Write three review comments (one blocking, one suggestion, one nit), then rewrite it.',
          code: R`def calc(g)
  w = 0
  for x in g
    if x[:result] == "1-0" then w = w + 1 end
  end
  return w * 100 / g.length
end`
        },
        q: [
          { k: 'mc', q: 'Why automate style checks before human review?', o: ['So reviewers can focus on correctness, design and security', 'Because humans cannot read Ruby', 'To make the pull request bigger', 'So tests are not needed'], a: 0, e: 'Linters handle formatting; people handle judgement.' },
          { k: 'mc', q: 'Which change is most likely to get a careful, useful review?', o: ['A small, focused pull request with tests', 'A 3,000-line pull request touching everything', 'A change with no description', 'A change that also reformats every file'], a: 0, e: 'Small, focused changes are easier to understand and check.' },
          {
            k: 'out',
            code: R`def add(x, list = [])
  list << x
end
p add(1)
p add(2)`,
            o: ['[1]\n[2]', '[1]\n[1, 2]', '[1, 2]\n[1, 2]', 'Error'],
            a: 0,
            e: 'Ruby evaluates default arguments on every call, so each call gets a fresh array (unlike Python).'
          },
          { k: 'fill', q: 'A reviewer suggests the idiomatic way to check for an empty list. Complete it.', code: 'return [] if games.___', a: ['empty?'], e: '«empty?» reads better than «length == 0».' },
          { k: 'mc', q: 'Which review comment is the most helpful?', o: ['"This can be nil when the API times out; could we use fetch with a default?"', '"Wrong."', '"I would never write it like this."', '"Rewrite everything."'], a: 0, e: 'Specific, explained and constructive comments help the author fix the issue.' },
          {
            k: 'bug',
            code: R`TAGS = %w[rated]
def tags_for(event)
  TAGS << event
end
tags_for("blitz")
p TAGS  # should still be ["rated"]`,
            a: 3,
            e: '«<<» mutates the shared constant, so every call adds to it. Work on a copy.',
            fix: '  TAGS.dup << event'
          }
        ]
      },
      {
        t: 'Security in Ruby applications',
        b: R`
Most security bugs come from trusting input. Treat everything from users, files, APIs and environment variables as untrusted until it is checked.

### SQL injection
Never build SQL by interpolating input. In Rails' Active Record, pass values separately so the database driver escapes them:

~~~ruby norun
# DANGEROUS: a name like  x' OR '1'='1  returns every row
Player.where("name = '#{params[:name]}'")

# Safe
Player.where(name: params[:name])
Player.where("rating > ?", params[:min].to_i)
~~~

### Shell commands
Passing one string to «system» runs it through a shell, so input like «game.pgn; rm -rf ~» is dangerous. Pass the program and arguments **separately**, and no shell is involved:

~~~ruby
require "shellwords"

file = "my game.pgn; rm -rf ~"
puts Shellwords.escape(file)        # my\ game.pgn\;\ rm\ -rf\ \~
# Unsafe:  system("wc -l #{file}")
# Safe:    system("wc", "-l", file)
# Safe, capturing output:  out, status = Open3.capture2("wc", "-l", file)   # require "open3"
~~~

Also avoid «Kernel#open» with untrusted names: a name starting with «|» runs a command. Use «File.open» or «URI.open» explicitly.

### Regular expressions: \A and \z, not ^ and $
In Ruby, «^» and «$» match at the start and end of **any line**, not the whole string. Validating with them lets attackers sneak in extra lines:

~~~ruby
input = "javascript:alert(1)\ne4"
p input.match?(/^[a-h][1-8]$/)      # true   <- fooled by the second line
p input.match?(/\A[a-h][1-8]\z/)    # false  <- whole string must match
~~~

RuboCop and Brakeman both warn about this. Ruby 3.2 also added «Regexp.timeout» to limit slow, attacker-controlled regex matching (ReDoS).

### Never deserialise untrusted data into objects
- «Marshal.load» on untrusted data can run code. Use JSON.
- Use «YAML.safe_load» (or «YAML.load», which is safe by default since Psych 4 in Ruby 3.1), never «YAML.unsafe_load» on input.
- Never «eval», «instance_eval», «send» or «constantize» user input.

### Secrets, passwords and comparisons
- Keep secrets out of code and Git: use environment variables («ENV.fetch("API_KEY")») or Rails encrypted credentials («bin/rails credentials:edit»).
- Hash passwords with **bcrypt** (Rails: «has_secure_password»). Never store them in plain text or with a fast hash like SHA-256.
- Compare tokens with a constant-time function such as «Rack::Utils.secure_compare» or «ActiveSupport::SecurityUtils.secure_compare», not «==».
- Generate tokens with «SecureRandom», never «rand».

### Rails extras
Rails protects you by default against many attacks: it escapes HTML in views (XSS), adds CSRF tokens to forms, and **strong parameters** («params.require(:player).permit(:name, :rating)») stop mass-assignment of fields like «admin». Run **Brakeman** in CI, keep gems updated, and check them with **bundler-audit**.`,
        m: ['Interpolating user input into SQL strings or shell commands.', 'Validating input with «^» and «$» instead of «\\A» and «\\z».', 'Loading untrusted data with Marshal or unsafe YAML.', 'Comparing secret tokens with «==» or generating them with «rand».', 'Committing API keys or «config/master.key» to Git.'],
        s: 'Never trust input. Use parameterised queries, pass shell arguments separately, validate whole strings with «\\A…\\z», and never deserialise untrusted data with Marshal or unsafe YAML or feed it to eval/send. Keep secrets in ENV or Rails credentials, hash passwords with bcrypt, compare tokens in constant time, generate them with SecureRandom, and scan with Brakeman and bundler-audit.',
        p: {
          task: 'Write «valid_square?(text)» that accepts only strings like «"e4"» (one letter a–h, one digit 1–8, nothing else). Test it with «"e4"», «"e9"», «"e4\\nrm"» and «" e4"».',
          code: R`def valid_square?(text)
  text.match?(/\A[a-h][1-8]\z/)
end

["e4", "e9", "e4\nrm", " e4"].each do |t|
  puts "#{t.inspect}: #{valid_square?(t)}"
end`
        },
        q: [
          {
            k: 'out',
            code: R`s = "a1\nDROP TABLE"
p s.match?(/^[a-h][1-8]$/)
p s.match?(/\A[a-h][1-8]\z/)`,
            o: ['true\nfalse', 'false\nfalse', 'true\ntrue', 'false\ntrue'],
            a: 0,
            e: '«^» and «$» match per line, so the first line passes. «\\A» and «\\z» require the whole string to match.'
          },
          { k: 'mc', q: 'Which Active Record query is safe from SQL injection?', o: ['«Player.where(name: params[:name])»', '«Player.where("name = \'#{params[:name]}\'")»', '«Player.find_by_sql("SELECT * FROM players WHERE name = \'" + params[:name] + "\'")»', '«Player.where("name = " + params[:name])»'], a: 0, e: 'Hash conditions (or «?» placeholders) let the driver escape the value.' },
          { k: 'mc', q: 'Why is «system("convert #{file} out.png")» risky?', o: ['The string goes through a shell, so a crafted file name can run extra commands', 'system is deprecated', 'It is slow', 'It cannot handle PNG files'], a: 0, e: 'Pass arguments separately («system("convert", file, "out.png")») to avoid the shell.' },
          { k: 'fill', q: 'Generate a 32-character hexadecimal token safely.', code: 'token = SecureRandom.___(16)', a: ['hex'], e: '«SecureRandom.hex(16)» gives 16 random bytes as 32 hex characters.' },
          { k: 'mc', q: 'Which is safe for data received from an untrusted source?', o: ['«JSON.parse»', '«Marshal.load»', '«YAML.unsafe_load»', '«eval»'], a: 0, e: 'JSON.parse only builds plain data; the others can create arbitrary objects or run code.' },
          {
            k: 'bug',
            code: R`def valid_rating?(text)
  text.match?(/^\d{3,4}$/)
end
puts valid_rating?("1500\n<script>")`,
            a: 2,
            e: '«^» and «$» match at line boundaries, so the extra line slips through and this prints true. Anchor to the whole string.',
            fix: R`  text.match?(/\A\d{3,4}\z/)`
          }
        ]
      },
      {
        t: 'Shipping: releasing gems and deploying apps',
        b: R`
### Releasing a gem
«bundle gem chess_clock» generates a complete gem skeleton: «lib/», tests, a Rakefile, a README and a **gemspec**, the file that describes your gem:

~~~ruby norun
# chess_clock.gemspec
require_relative "lib/chess_clock/version"

Gem::Specification.new do |spec|
  spec.name          = "chess_clock"
  spec.version       = ChessClock::VERSION
  spec.authors       = ["Ada Lovelace"]
  spec.summary       = "Fischer and Bronstein chess clocks"
  spec.license       = "MIT"
  spec.homepage      = "https://github.com/example/chess_clock"
  spec.required_ruby_version = ">= 3.1"
  spec.files         = Dir["lib/**/*.rb", "exe/*", "README.md", "LICENSE.txt"]
  spec.bindir        = "exe"
  spec.executables   = ["chess_clock"]
  spec.add_dependency "zeitwerk", "~> 2.6"
  spec.metadata["rubygems_mfa_required"] = "true"
end
~~~

Release steps:

~~~bash
gem build chess_clock.gemspec        # creates chess_clock-0.1.0.gem
gem push chess_clock-0.1.0.gem       # uploads it to RubyGems.org
# or, with the generated Rakefile:
bundle exec rake release             # tags the version in git, builds and pushes
~~~

Turn on **multi-factor authentication** for your RubyGems.org account; RubyGems.org also supports **trusted publishing** from CI, so no long-lived API key is needed.

### Semantic versioning
Gems follow **SemVer**: «MAJOR.MINOR.PATCH». Bump PATCH for fixes, MINOR for new backwards-compatible features, MAJOR for breaking changes. That is what makes «~> 2.6» safe for users. Compare versions as versions, never as strings:

~~~ruby
p "1.10.0" > "1.9.2"                                  # false  (string comparison!)
p Gem::Version.new("1.10.0") > Gem::Version.new("1.9.2")   # true
p Gem::Version.new("2.0.0.pre1").prerelease?          # true
~~~

Keep a **CHANGELOG.md** so users know what changed.

### Deploying applications
A Ruby web app runs inside an **application server** — usually **Puma** — behind a web server or load balancer. Common ways to ship:

- **Docker**: Rails 7.1+ generates a production «Dockerfile» for new apps.
- **Kamal**: deploys Docker containers to any servers over SSH; it is the default deployment tool in Rails 8.
- **Platforms (PaaS)** such as Heroku, Render or Fly.io: push code and they build and run it.

Production checklist: set «RAILS_ENV=production» (or «RACK_ENV»), keep secrets in the environment or credentials, run database migrations during deploy, enable YJIT, log to stdout, run background jobs (Sidekiq, Solid Queue or GoodJob) as separate processes, and add error tracking and monitoring.

### Command-line tools
For CLI tools, publish a gem with an executable in «exe/», parse options with the standard library's «OptionParser» (or the Thor gem), and users get it with «gem install your_tool».`,
        m: ['Comparing version strings with «>»; «"1.10" > "1.9"» is false. Use «Gem::Version».', 'Releasing breaking changes in a MINOR or PATCH version, which breaks users who trusted «~>».', 'Publishing a gem without MFA on the RubyGems.org account.', 'Forgetting to list files in «spec.files», so the published gem is missing code.'],
        s: '«bundle gem» scaffolds a gem; the gemspec describes it; «gem build» and «gem push» (or «rake release») publish to RubyGems.org, protected by MFA or trusted publishing. Follow SemVer and compare with «Gem::Version». Apps run on Puma and ship with Docker, Kamal (Rails 8 default) or a PaaS, with secrets in the environment and jobs in separate processes.',
        p: {
          task: 'Generate a gem skeleton with «bundle gem pgn_stats». Implement «PgnStats.count_moves(pgn)», add a test, fill in the gemspec summary, bump the version to 0.1.0 and build it with «gem build» (you do not have to push it).',
          code: R`# lib/pgn_stats.rb
require_relative "pgn_stats/version"

module PgnStats
  def self.count_moves(pgn)
    pgn.scan(/\d+\./).size
  end
end`
        },
        q: [
          {
            k: 'out',
            code: R`p "2.10.0" > "2.9.0"
p Gem::Version.new("2.10.0") > Gem::Version.new("2.9.0")`,
            o: ['false\ntrue', 'true\ntrue', 'false\nfalse', 'true\nfalse'],
            a: 0,
            e: 'Strings compare character by character ("1" < "9"); Gem::Version compares numerically.'
          },
          { k: 'mc', q: 'Under SemVer, a release that removes a public method should bump which part?', o: ['MAJOR', 'MINOR', 'PATCH', 'None'], a: 0, e: 'Breaking changes require a new major version.' },
          { k: 'fill', q: 'Upload a built gem to RubyGems.org.', code: 'gem ___ chess_clock-0.1.0.gem', a: ['push'], e: '«gem push» publishes the .gem file.' },
          { k: 'mc', q: 'Which tool is the default for deploying new Rails 8 apps to your own servers?', o: ['Kamal', 'Capistrano 2', 'Bundler', 'Rake'], a: 0, e: 'Rails 8 ships with Kamal, which deploys Docker containers over SSH.' },
          { k: 'mc', q: 'Which application server runs most Ruby web apps in production?', o: ['Puma', 'IRB', 'RuboCop', 'Minitest'], a: 0, e: 'Puma is the default Rails application server.' },
          {
            k: 'bug',
            code: R`Gem::Specification.new do |spec|
  spec.name = "chess_clock"
  spec.version = "0.2.0"
  spec.files = Dir["README.md"]
end`,
            a: 4,
            e: 'Only the README is packaged, so the published gem has no code. Include the lib files.',
            fix: '  spec.files = Dir["lib/**/*.rb", "README.md"]'
          }
        ]
      },
      {
        t: 'Ruby on Rails and the wider ecosystem',
        b: R`
### Rails, honestly
**Ruby on Rails** was created by David Heinemeier Hansson (DHH), extracted from the project-management app Basecamp, and released in 2004. It made Ruby famous, and it is still where most Ruby jobs are.

Rails is a full-stack web framework built on **convention over configuration**: follow its naming and folder conventions and a lot works without any setup. It follows **MVC**:
- **Models** (Active Record) map classes to database tables.
- **Views** render HTML (ERB templates), often enhanced with **Hotwire** (Turbo and Stimulus) instead of a heavy JavaScript framework.
- **Controllers** handle requests and choose responses.

~~~bash
gem install rails
rails new chess_club                # a complete app skeleton
cd chess_club
bin/rails generate scaffold Game white:string black:string result:string
bin/rails db:migrate
bin/rails server                    # http://localhost:3000/games
~~~

~~~ruby norun
# app/models/game.rb
class Game < ApplicationRecord
  belongs_to :tournament
  validates :white, :black, presence: true
  validates :result, inclusion: { in: %w[1-0 0-1 1/2-1/2] }
  scope :decisive, -> { where.not(result: "1/2-1/2") }
end

Game.decisive.where(white: "Ada").count     # SQL is generated for you
~~~

Rails 8 (released in late 2024) added **Solid Queue**, **Solid Cache** and **Solid Cable** (database-backed jobs, caching and WebSockets, so small apps need no Redis), a built-in authentication generator, and **Kamal 2** for deployment.

**Big Rails users** include GitHub, Shopify, GitLab, Basecamp and HEY, Airbnb (historically and in parts), Zendesk and many start-ups. Shopify runs one of the largest Rails monoliths in the world and funds much core Ruby work, such as YJIT and Prism.

**The honest picture**: Ruby is smaller than Python, JavaScript or Java, and its share of new projects fell from its 2010s peak. But it remains a stable, productive choice; companies with large Rails codebases keep hiring; and small teams still use Rails to ship products quickly.

### Beyond Rails
~~~ruby
# Rack: the tiny interface every Ruby web framework and server shares.
# A Rack app is any object with call(env) returning [status, headers, body].
app = ->(env) { [200, { "content-type" => "text/plain" }, ["Hello from #{env["PATH_INFO"]}"]] }

status, headers, body = app.call({ "PATH_INFO" => "/board" })
puts status        # 200
puts body.join     # Hello from /board
~~~

- **Sinatra** and **Roda**: lightweight web frameworks. **Hanami**: a full framework with a different architecture from Rails.
- **Sidekiq**: background jobs (very widely used). **GoodJob** and **Solid Queue**: database-backed alternatives.
- **Jekyll**: static site generator (powers GitHub Pages). **Homebrew** and **fastlane** (mobile app releases) are Ruby tools.
- Other implementations: **JRuby** (on the Java VM, no GVL), **TruffleRuby** (on GraalVM, very fast for long-running code), and **mruby** (small, embeddable).

### Community
- [ruby-lang.org](https://www.ruby-lang.org/) — downloads, news and documentation; new Ruby versions arrive every **25 December**.
- **RubyKaigi** (Japan, where core development is centred), **RubyConf**, **Rails World** and many local meetups.
- **Ruby Central** supports RubyGems.org and community events; **The Ruby Toolbox** (ruby-toolbox.com) compares gems by category; the **Ruby Weekly** newsletter collects news.
- Matz's motto for the community: "Matz is nice and so we are nice" (MINASWAN).`,
        m: ['Thinking Ruby means only Rails. Ruby is also used for CLIs, scripting, static sites, DevOps and mobile release tooling.', 'Fighting Rails conventions (custom folder structures, table names) and losing the productivity they give.', 'Overstating Ruby\'s popularity, or writing it off. It is a smaller but stable ecosystem with real jobs, especially around Rails.', 'Putting all business logic in controllers ("fat controllers") instead of models or service objects.'],
        s: 'Rails (DHH, 2004) is a convention-over-configuration MVC framework with Active Record, Hotwire and, since Rails 8, the Solid trio and Kamal. It powers GitHub, Shopify and GitLab. Rack underlies all Ruby web servers; Sinatra, Roda and Hanami are alternatives; Sidekiq runs jobs; JRuby, TruffleRuby and mruby are other implementations. The community is friendly (MINASWAN), with a release every Christmas.',
        p: {
          task: 'Write a minimal Rack application as a lambda that responds to «/» with «Welcome to the club» and to any other path with status 404. Call it directly with two fake «env» hashes and print the results. (Bonus: install the «rackup» gem and run it in a browser with a «config.ru».)',
          code: R`app = lambda do |env|
  if env["PATH_INFO"] == "/"
    [200, { "content-type" => "text/plain" }, ["Welcome to the club"]]
  else
    [404, { "content-type" => "text/plain" }, ["Not found"]]
  end
end

[ "/", "/missing" ].each do |path|
  status, _headers, body = app.call({ "PATH_INFO" => path })
  puts "#{path}: #{status} #{body.join}"
end`
        },
        q: [
          { k: 'mc', q: 'Who created Ruby on Rails?', o: ['David Heinemeier Hansson (DHH)', 'Yukihiro Matsumoto', 'Linus Torvalds', 'Guido van Rossum'], a: 0, e: 'DHH extracted Rails from Basecamp; Matz created Ruby itself.' },
          { k: 'mc', q: 'What does "convention over configuration" mean in Rails?', o: ['Following standard names and folders means most things work without setup', 'You must configure every file by hand', 'Rails has no settings', 'Configuration is stored in the database'], a: 0, e: 'Rails infers a lot from conventions, such as the «Game» model using the «games» table.' },
          {
            k: 'out',
            code: R`app = ->(env) { [200, {}, ["Hi #{env["name"]}"]] }
status, _headers, body = app.call({ "name" => "Ada" })
puts status
puts body.first`,
            o: ['200\nHi Ada', '200\nHi', 'Hi Ada\n200', 'Error'],
            a: 0,
            e: 'A Rack app returns [status, headers, body]; destructuring pulls out the status and body.'
          },
          { k: 'fill', q: 'Complete the Rails command that starts the development server.', code: 'bin/rails ___', a: ['server', 's'], e: '«bin/rails server» (or «s») starts Puma on port 3000.' },
          { k: 'mc', q: 'Which gem is widely used for background jobs in Ruby apps?', o: ['Sidekiq', 'Jekyll', 'RuboCop', 'YARD'], a: 0, e: 'Sidekiq processes jobs with threads, backed by Redis.' },
          {
            k: 'bug',
            code: R`app = ->(env) { [200, { "content-type" => "text/plain" }, "OK"] }
status, headers, body = app.call({})
body.each { |part| print part }`,
            a: 1,
            e: 'A Rack body must respond to «each» yielding strings; a plain String has no «each», so this raises NoMethodError. Wrap it in an array.',
            fix: 'app = ->(env) { [200, { "content-type" => "text/plain" }, ["OK"]] }'
          }
        ]
      },
      {
        t: 'Interview practice and your capstone project',
        b: R`
### Questions Ruby interviewers love
**1. «==», «eql?» and «equal?»**: «==» compares value (and allows 1 == 1.0); «eql?» compares value *and* type (used by Hash keys); «equal?» checks it is the very same object.

~~~ruby
p 1 == 1.0           # true
p 1.eql?(1.0)        # false
a = "rook"
p a.equal?(a.dup)    # false (different objects)
p :rook.equal?(:rook)   # true (each symbol exists only once)
~~~

**2. Symbol vs String**: symbols are immutable, unique names (good for keys and identifiers); strings are text that may change.

**3. Proc vs lambda**: lambdas check arguments and «return» from themselves; procs are lenient and «return» from the enclosing method.

**4. include vs extend vs prepend**: instance methods, singleton/class methods, and wrapping the class in the lookup chain.

**5. What is «self»?** The current object: the instance inside instance methods, the class inside a class body and class methods.

**6. How does Ruby find a method?** Singleton class, then the class and its included modules (prepended ones first), then up the superclasses, finally «method_missing».

**7. A coding task**: "Return the first non-repeating character."

~~~ruby
def first_unique(text)
  counts = Hash.new(0)
  text.each_char { |c| counts[c] += 1 }
  text.each_char.find { |c| counts[c] == 1 }
end

p first_unique("knight takes knight")   # "a"
p first_unique("aabb")                  # nil
~~~

Talk through it: O(n) time, two passes, O(k) memory for k distinct characters. Mention edge cases (empty string, all repeated) and how you would test them.

### Your capstone: a PGN statistics gem
Bring the whole course together by building and shipping a real tool:

1. **Scaffold** with «bundle gem pgn_stats» and a «.ruby-version».
2. **Parse** PGN game files: headers like «[White "Ada"]» and the move text. Model games with «Data.define» and use Enumerable for statistics: win rates by colour, most common openings (group by the first moves), average game length.
3. **CLI** in «exe/pgn_stats» using «OptionParser»: «pgn_stats games.pgn --top 5 --json».
4. **Output** as a table or JSON («--json»).
5. **Tests** in Minitest or RSpec, including malformed files and empty input.
6. **Quality**: RuboCop or Standard clean, YARD comments, optional RBS signatures.
7. **CI** on GitHub Actions running «bundle exec rake».
8. **Release** 0.1.0 to RubyGems.org with MFA, with a README and CHANGELOG.

~~~ruby
require "optparse"

options = { top: 3, json: false }
parser = OptionParser.new do |o|
  o.banner = "Usage: pgn_stats FILE [options]"
  o.on("-t", "--top N", Integer, "How many openings to show") { |n| options[:top] = n }
  o.on("--json", "Print JSON") { options[:json] = true }
end
parser.parse!(%w[--top 5 --json games.pgn])   # in a real CLI: parser.parse!(ARGV)

p options[:top]     # 5
p options[:json]    # true
~~~

Stretch goals: a Sinatra or Rails front end, streaming huge PGN files with «File.foreach» and «lazy», or using Ractors to analyse files in parallel.

When it is published, you have a project that shows everything an employer wants to see: idiomatic Ruby, tests, tooling, CI and a real release. Checkmate.`,
        m: ['Answering "Ruby is slow" without nuance. Mention YJIT, I/O-bound web workloads and measuring.', 'Jumping into code in an interview without stating the approach and its complexity first.', 'Building a capstone with no tests, README or CI; those are what show professional skill.', 'Mixing up «eql?» and «equal?».'],
        s: 'Know the classic questions: «==»/«eql?»/«equal?», symbols vs strings, procs vs lambdas, include/extend/prepend, «self» and method lookup. In coding tasks, explain your approach, complexity and edge cases. Finish with a capstone gem — parser, CLI with OptionParser, tests, RuboCop, YARD, CI and a real release.',
        p: {
          task: 'Start the capstone: write «parse_headers(pgn)» that returns a hash of PGN header tags (for example «{"White" => "Ada", "Result" => "1-0"}») from text like the sample below, and add tests for it.',
          code: R`def parse_headers(pgn)
  pgn.scan(/^\[(\w+) "([^"]*)"\]$/).to_h
end

pgn = <<~PGN
  [Event "Club Championship"]
  [White "Ada"]
  [Black "Bo"]
  [Result "1-0"]

  1. e4 e5 2. Nf3 Nc6 3. Bb5 1-0
PGN

headers = parse_headers(pgn)
puts headers["White"]
puts headers["Result"]`
        },
        q: [
          {
            k: 'out',
            code: R`p 2 == 2.0
p 2.eql?(2.0)
p :a.equal?(:a)`,
            o: ['true\nfalse\ntrue', 'true\ntrue\ntrue', 'false\nfalse\ntrue', 'true\nfalse\nfalse'],
            a: 0,
            e: '«==» compares numeric value, «eql?» also requires the same type, and each symbol is a single object.'
          },
          { k: 'mc', q: 'What does «extend SomeModule» inside a class body do?', o: ['Adds the module\'s methods as class (singleton) methods', 'Adds them as instance methods', 'Makes the class inherit from the module', 'Copies the module into a new class'], a: 0, e: '«extend» adds methods to the receiver itself — here, the class.' },
          { k: 'fill', q: 'Complete the standard-library parser for command-line flags.', code: 'require "optparse"\nparser = ___.new', a: ['OptionParser'], e: '«OptionParser» is Ruby\'s built-in command-line option parser.' },
          {
            k: 'out',
            code: R`def first_repeat(list)
  seen = {}
  list.each do |x|
    return x if seen[x]
    seen[x] = true
  end
  nil
end
p first_repeat(%w[e4 d4 c4 d4 e4])
p first_repeat([])`,
            o: ['"d4"\nnil', '"e4"\nnil', '"d4"\n[]', 'nil\nnil'],
            a: 0,
            e: '«d4» is the first value seen twice while scanning left to right. An empty list returns nil.'
          },
          { k: 'mc', q: 'What does «eql?» check that «==» does not?', o: ['That the values have the same type as well as the same value', 'That they are the same object in memory', 'That they are frozen', 'Nothing; they are identical'], a: 0, e: '«1 == 1.0» is true but «1.eql?(1.0)» is false. «equal?» checks identity.' },
          {
            k: 'bug',
            code: R`def first_unique(text)
  counts = Hash.new(0)
  text.each_char { |c| counts[c] += 1 }
  text.each_char.find { |c| counts[c] > 1 }
end`,
            a: 4,
            e: 'The condition finds the first repeated character instead of the first unique one. A unique character has a count of exactly 1.',
            fix: '  text.each_char.find { |c| counts[c] == 1 }'
          }
        ]
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`def tags(game)
  return [] if game.nil?

  game.fetch(:tags, []).map(&:downcase)
end
p tags(nil)
p tags({ tags: %w[Blitz Rated] })
p tags({})`,
        o: ['[]\n["blitz", "rated"]\n[]', 'nil\n["blitz", "rated"]\n[]', '[]\n["Blitz", "Rated"]\n[]', '[]\n["blitz", "rated"]\nnil'],
        a: 0,
        e: 'The guard clause returns [] for nil; «fetch» with a default returns [] when the key is missing.'
      },
      {
        k: 'out',
        code: R`require "shellwords"
p Shellwords.split("wc -l 'my games.pgn'")`,
        o: ['["wc", "-l", "my games.pgn"]', '["wc", "-l", "\'my", "games.pgn\'"]', '["wc -l \'my games.pgn\'"]', '["wc", "-l", "my\\\\ games.pgn"]'],
        a: 0,
        e: '«Shellwords.split» splits like a shell does, honouring the quotes.'
      },
      {
        k: 'out',
        code: R`versions = %w[1.9.0 1.10.0 1.2.0]
p versions.max
p versions.max_by { |v| Gem::Version.new(v) }`,
        o: ['"1.9.0"\n"1.10.0"', '"1.10.0"\n"1.10.0"', '"1.2.0"\n"1.10.0"', '"1.9.0"\n"1.9.0"'],
        a: 0,
        e: 'As strings, "1.9.0" is largest; compared as versions, 1.10.0 is newest.'
      },
      {
        k: 'out',
        code: R`p 3.eql?(3)
p 3 == 3.0
p "a".equal?("a".dup)`,
        o: ['true\ntrue\nfalse', 'true\nfalse\nfalse', 'true\ntrue\ntrue', 'false\ntrue\nfalse'],
        a: 0,
        e: 'Same type and value: eql? is true. «==» allows Integer vs Float. A dup is a different object.'
      },
      { k: 'mc', q: 'A team keeps arguing about style rules in reviews. What is the most effective fix?', o: ['Adopt Standard or agree a .rubocop.yml and enforce it in CI', 'Ban code review', 'Let the most senior developer decide each time', 'Turn off all linting'], a: 0, e: 'Encode decisions in tooling so humans stop debating them.' },
      { k: 'mc', q: 'Which pair of tools would you add to a Rails app\'s CI for security?', o: ['Brakeman and bundler-audit', 'YARD and IRB', 'Puma and Rack', 'Jekyll and Homebrew'], a: 0, e: 'Brakeman scans Rails code; bundler-audit checks gem versions against advisories.' },
      { k: 'mc', q: 'Which statement about Ruby\'s place in industry is accurate?', o: ['It is smaller than Python or JavaScript, but widely used through Rails at companies like Shopify and GitHub', 'It is the most popular language in the world', 'It is no longer maintained', 'It is only used for games'], a: 0, e: 'Ruby is a mature, smaller ecosystem with a real job market centred on Rails.' },
      { k: 'mc', q: 'What does «bundler-cache: true» do in ruby/setup-ruby?', o: ['Runs bundle install and caches the gems between CI runs', 'Skips installing gems', 'Uploads gems to RubyGems.org', 'Enables YJIT'], a: 0, e: 'It installs dependencies and caches them for faster builds.' },
      { k: 'fill', q: 'Run a command without a shell by passing arguments separately.', code: 'system("wc", "-l", ___)', a: ['file'], e: 'Each argument is passed directly to the program, so no shell parses the file name.' },
      { k: 'fill', q: 'Load untrusted YAML safely.', code: 'config = YAML.___(text)', a: ['safe_load'], e: '«safe_load» only creates basic data types.' },
      {
        k: 'bug',
        code: R`def admin_token_valid?(given)
  expected = ENV.fetch("ADMIN_TOKEN")
  given == expected
end`,
        a: 3,
        e: '«==» can leak timing information about how much of the token matched. Use a constant-time comparison.',
        fix: '  Rack::Utils.secure_compare(given, expected)'
      },
      {
        k: 'bug',
        code: R`def find_player(name)
  Player.where("name = '#{name}'").first
end`,
        a: 2,
        e: 'Interpolating input into SQL allows SQL injection. Let Active Record bind the value.',
        fix: '  Player.where(name: name).first'
      },
      {
        k: 'bug',
        code: R`def valid_square?(s)
  s.match?(/^[a-h][1-8]$/)
end
puts valid_square?("e4\nhack")  # must be false`,
        a: 2,
        e: '«^» and «$» match at line boundaries, so the first line passes. Anchor to the whole string.',
        fix: R`  s.match?(/\A[a-h][1-8]\z/)`
      },
      {
        k: 'out',
        code: R`require "optparse"
opts = { depth: 1 }
OptionParser.new { |o| o.on("-d", "--depth N", Integer) { |n| opts[:depth] = n } }.parse!(%w[-d 4])
p opts[:depth] * 2`,
        o: ['8', '2', '"44"', '4'],
        a: 0,
        e: 'OptionParser converts «4» to an Integer, so depth becomes 4 and doubling gives 8.'
      }
    ]
  });
})();
