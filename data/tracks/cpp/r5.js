/* C++ — rank 6 of 6 (King): Rule the board. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('cpp', 5, {
    title: 'Rule the board',
    lessons: [
      {
        t: 'Best practices and tooling',
        b: R`
Follow the **C++ Core Guidelines**. Highlights:
- No raw «new/delete»; use RAII and smart pointers.
- Prefer «const», «constexpr», value types and «std::span» / «string_view» for views.
- Make interfaces hard to misuse (strong types, «explicit» constructors, «enum class»).
- Warnings on: «-Wall -Wextra -Wpedantic -Werror».

### Toolkit
- **CMake** + **vcpkg/Conan**.
- **clang-format**, **clang-tidy**, **cppcheck**.
- Sanitizers: address, undefined, thread.
- **GoogleTest/Catch2**, **Google Benchmark**.
- Compiler Explorer (godbolt.org) to see generated assembly.`,
        m: ['Mixing C-style casts into C++ (use static_cast and friends).', 'Ignoring sanitizer output.', 'Huge headers included everywhere (slow builds).'],
        s: 'Core Guidelines, RAII, const-correctness, strong types, strict warnings, static analysis and sanitizers define professional C++.',
        q: [
          { k: 'mc', q: 'Which cast should replace most C-style casts?', o: ['static_cast', 'reinterpret_cast', 'const_cast', '(T)x'], a: 0, e: 'static_cast is explicit and checked.' },
          { k: 'mc', q: 'Why use «enum class» over plain enum?', o: ['Scoped names and no implicit int conversion', 'Smaller size', 'Faster switch', 'Required in C++20'], a: 0, e: 'Stronger typing.' },
          { k: 'mc', q: 'Which website shows compiled assembly for C++ snippets?', o: ['Compiler Explorer (godbolt)', 'npm', 'PyPI', 'Stack Overflow'], a: 0, e: 'godbolt.org.' }
        ],
        p: { task: 'Add clang-tidy and sanitizers to a CMake project (sketch the commands/flags).' }
      },
      {
        t: 'Code review and shipping',
        b: R`
### Review checklist
- Ownership and lifetimes clear? Any dangling references/iterators?
- Exception safety: what happens if this line throws?
- Unnecessary copies? Missing «const»? Missing «override»?
- Thread safety?
- Tests and benchmarks for performance claims.

### Shipping
~~~bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build
cpack --config build/CPackConfig.cmake   # installers/packages
~~~
Ship libraries with a stable API, semantic versions and CMake package configs so others can «find_package» them.

### Project idea
Write a small chess engine: board representation, legal move generation (test it with "perft" counts), a minimax search with alpha-beta pruning, and a UCI interface so chess GUIs can play against it.`,
        m: ['Approving code with unclear ownership.', 'Shipping Debug builds.', 'Breaking ABI without bumping the major version.'],
        s: 'Review lifetimes, exception safety, copies and threading; build Release with CMake; package and version carefully.',
        q: [
          { k: 'mc', q: 'What is "perft" in chess programming?', o: ['Counting legal move paths to verify a move generator', 'A rating formula', 'A GUI', 'A compiler flag'], a: 0, e: 'Perft results are compared to known numbers.' },
          { k: 'mc', q: 'Which build type enables optimisations?', o: ['Release', 'Debug', 'Trace', 'Check'], a: 0, e: 'Release turns on -O2/-O3.' },
          { k: 'mc', q: 'Alpha-beta pruning improves…', o: ['Minimax search speed by skipping hopeless branches', 'Graphics', 'Memory safety', 'Compile times'], a: 0, e: 'It avoids exploring moves that cannot matter.' }
        ],
        p: { task: 'Outline the modules of a tiny UCI chess engine.' }
      },
      {
        t: 'Interview preparation',
        b: R`
Frequent C++ topics:
- Value vs reference vs pointer; const correctness.
- RAII, smart pointers, rule of zero/three/five.
- Virtual functions, vtables, virtual destructors.
- Move semantics and rvalue references.
- Templates vs virtual dispatch.
- STL complexity and iterator invalidation.
- Undefined behaviour examples.

~~~cpp
// Reverse a singly linked list (with unique_ptr ownership)
struct Node { int val; std::unique_ptr<Node> next; };
std::unique_ptr<Node> reverse(std::unique_ptr<Node> head) {
    std::unique_ptr<Node> prev;
    while (head) {
        auto next = std::move(head->next);
        head->next = std::move(prev);
        prev = std::move(head);
        head = std::move(next);
    }
    return prev;
}
~~~
Explain lifetimes as you code — interviewers love hearing who owns what.`,
        m: ['Forgetting virtual destructors in examples.', 'Hand-waving about undefined behaviour.', 'Not stating complexity.'],
        s: 'Know memory/ownership, polymorphism, move semantics, templates, STL guarantees and UB — and narrate ownership.',
        q: [
          { k: 'mc', q: 'What is a vtable?', o: ['A table of function pointers used for virtual dispatch', 'A vector of tables', 'A template', 'A debugger view'], a: 0, e: 'Each polymorphic class has one.' },
          { k: 'mc', q: 'The rule of five covers…', o: ['Destructor, copy/move constructors and copy/move assignment', 'Five classes', 'Five threads', 'Five headers'], a: 0, e: 'Special member functions.' },
          { k: 'mc', q: 'Signed integer overflow in C++ is…', o: ['Undefined behaviour', 'Defined to wrap', 'A compile error', 'An exception'], a: 0, e: 'Unsigned wraps; signed overflow is UB.' }
        ],
        p: { task: 'Explain out loud what happens to ownership at each line of the reverse() function.' }
      }
    ],
    exam: [
      { k: 'mc', q: 'Which guideline set is maintained by Stroustrup and Sutter?', o: ['C++ Core Guidelines', 'PEP 8', 'MISRA Java', 'Effective Go'], a: 0, e: 'isocpp.github.io/CppCoreGuidelines.' },
      { k: 'mc', q: 'Iterators to a vector may be invalidated by…', o: ['push_back causing reallocation', 'reading elements', 'calling size()', 'const access'], a: 0, e: 'Reallocation moves the elements.' }
    ]
  });
})();
