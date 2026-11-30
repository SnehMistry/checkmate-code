/* =========================================================
   DAILY CODING PUZZLES — "White to move: fix the bug in 1 move."
   bug: the 1-based line number with the mistake.
   fixes: candidate replacement lines; a: index of the right one.
   rank: 0-5 (Pawn … King) — sets the ELO difficulty.
   To add a puzzle: copy one object and edit it.
   ========================================================= */
(function () {
  var R = String.raw;
  CC.PUZZLES = [
    { lang: 'python', rank: 0, title: 'The silent greeting', goal: 'Should print: Hello, Ada',
      code: R`name = "Ada"
print("Hello, " + Name)`, bug: 2,
      fixes: [R`print("Hello, " + name)`, R`print("Hello, ", + name)`, R`print(Hello, + name)`], a: 0,
      e: 'Python names are case-sensitive: «name» and «Name» are different variables, so «Name» raises a NameError.' },
    { lang: 'javascript', rank: 1, title: 'Off-by-one rook', goal: 'Should log 1, 2, 3, 4, 5',
      code: R`for (let i = 1; i < 5; i++) {
  console.log(i);
}`, bug: 1,
      fixes: [R`for (let i = 1; i <= 5; i++) {`, R`for (let i = 0; i < 5; i++) {`, R`for (let i = 1; i < 5; i--) {`], a: 0,
      e: 'With «i < 5» the loop stops after 4. Using «<=» includes 5. (Starting at 0 would print 0 to 4.)' },
    { lang: 'python', rank: 1, title: 'The missing return', goal: 'double(4) should give 8',
      code: R`def double(n):
    n * 2

print(double(4))`, bug: 2,
      fixes: [R`    return n * 2`, R`    print n * 2`, R`    n = n * 2`], a: 0,
      e: 'A Python function without «return» gives back «None». The result must be returned.' },
    { lang: 'sql', rank: 0, title: 'Strict ratings', goal: 'Players rated at least 2700',
      code: R`SELECT name, rating
FROM players
WHERE rating => 2700;`, bug: 3,
      fixes: [R`WHERE rating >= 2700;`, R`WHERE rating == 2700;`, R`WHERE rating > = 2700;`], a: 0,
      e: 'The "greater than or equal" operator is written «>=». «=>» is not a SQL comparison operator.' },
    { lang: 'java', rank: 1, title: 'String equality trap', goal: 'Should print "Match!" when the strings have the same text',
      code: R`String a = new String("e4");
String b = new String("e4");
if (a == b) {
    System.out.println("Match!");
}`, bug: 3,
      fixes: [R`if (a.equals(b)) {`, R`if (a = b) {`, R`if (a === b) {`], a: 0,
      e: 'In Java, «==» compares object references. Two separate String objects are different references, so use «.equals()» to compare text.' },
    { lang: 'c', rank: 2, title: 'The runaway string', goal: 'Copy "rook" safely into word',
      code: R`#include <string.h>
char word[4];
strcpy(word, "rook");`, bug: 2,
      fixes: [R`char word[5];`, R`char word[3];`, R`char *word;`], a: 0,
      e: '"rook" needs 5 bytes: four letters plus the terminating «\\0». A 4-byte array overflows.' },
    { lang: 'javascript', rank: 1, title: 'Loose comparison', goal: 'Only the number 0 should count as "empty board"',
      code: R`function isEmpty(pieces) {
  return pieces == 0;
}
console.log(isEmpty(""));`, bug: 2,
      fixes: [R`  return pieces === 0;`, R`  return pieces = 0;`, R`  return !pieces;`], a: 0,
      e: '«==» converts types, so «"" == 0» is true. Strict equality «===» compares type and value.' },
    { lang: 'python', rank: 2, title: 'The shared default', goal: 'Each call should start with an empty list',
      code: R`def add_move(move, moves=[]):
    moves.append(move)
    return moves`, bug: 1,
      fixes: [R`def add_move(move, moves=None):`, R`def add_move(move, moves=list):`, R`def add_move(moves=[], move):`], a: 0,
      e: 'Default values are created once, so the same list is shared between calls. Use «None» and create the list inside (the function would also need «if moves is None: moves = []»).' },
    { lang: 'go', rank: 1, title: 'Unused import', goal: 'Program should compile and print 3',
      code: R`package main

import ("fmt"; "os")

func main() {
    fmt.Println(1 + 2)
}`, bug: 3,
      fixes: [R`import "fmt"`, R`import ("fmt", "os")`, R`include "fmt"`], a: 0,
      e: 'Go refuses to compile when an imported package is unused. Remove «os».' },
    { lang: 'rust', rank: 2, title: 'Borrowed after move', goal: 'Print the opening twice',
      code: R`fn main() {
    let opening = String::from("Sicilian");
    let copy = opening;
    println!("{} {}", opening, copy);
}`, bug: 3,
      fixes: [R`    let copy = opening.clone();`, R`    let copy = &mut opening;`, R`    let copy == opening;`], a: 0,
      e: 'Assigning a String moves ownership, so «opening» can no longer be used. «.clone()» makes an independent copy.' },
    { lang: 'sql', rank: 1, title: 'Grouping gambit', goal: 'Count players per country',
      code: R`SELECT country, COUNT(*)
FROM players
ORDER BY country;`, bug: 3,
      fixes: [R`GROUP BY country;`, R`WHERE country;`, R`HAVING country;`], a: 0,
      e: 'Without «GROUP BY», «COUNT(*)» collapses every row into one. Grouping by country gives one count per country.' },
    { lang: 'cpp', rank: 2, title: 'Dangling reference', goal: 'Return the name safely',
      code: R`#include <string>
const std::string& name() {
    std::string n = "Carlsen";
    return n;
}`, bug: 2,
      fixes: [R`std::string name() {`, R`std::string& name() {`, R`const std::string* name() {`], a: 0,
      e: 'Returning a reference to a local variable leaves it dangling once the function ends. Return by value instead.' },
    { lang: 'typescript', rank: 1, title: 'Type mismatch', goal: 'Compile without errors',
      code: R`function rating(elo: number): string {
  return elo;
}`, bug: 2,
      fixes: [R`  return String(elo);`, R`  return elo as number;`, R`  return;`], a: 0,
      e: 'The function promises a «string» but returns a «number». Convert it with «String(elo)».' },
    { lang: 'kotlin', rank: 1, title: 'Null safety', goal: 'Print the length, or 0 when there is no name',
      code: R`val name: String? = null
println(name.length)`, bug: 2,
      fixes: [R`println(name?.length ?: 0)`, R`println(name.length())`, R`println(name!!length)`], a: 0,
      e: '«name» may be null, so Kotlin will not compile «name.length». The safe call «?.» plus the Elvis operator «?:» handles null.' },
    { lang: 'csharp', rank: 1, title: 'Integer division', goal: 'Should print 2.5',
      code: R`int wins = 5;
int games = 2;
double avg = wins / games;
Console.WriteLine(avg);`, bug: 3,
      fixes: [R`double avg = (double)wins / games;`, R`double avg = wins // games;`, R`int avg = wins / games;`], a: 0,
      e: 'Dividing two ints throws away the fraction (5 / 2 is 2). Cast one side to double first.' },
    { lang: 'htmlcss', rank: 0, title: 'The invisible image', goal: 'Image must be accessible to screen readers',
      code: R`<figure>
  <img src="knight.svg">
  <figcaption>A knight</figcaption>
</figure>`, bug: 2,
      fixes: [R`  <img src="knight.svg" alt="A white knight chess piece">`, R`  <img href="knight.svg">`, R`  <img src="knight.svg" title>`], a: 0,
      e: 'Every meaningful image needs «alt» text so screen-reader users know what it shows.' },
    { lang: 'python', rank: 1, title: 'Indentation blunder', goal: 'Print "check" only when attacked is True',
      code: R`attacked = True
if attacked:
print("check")`, bug: 3,
      fixes: [R`    print("check")`, R`print("check"):`, R`{print("check")}`], a: 0,
      e: 'Python uses indentation to show which lines belong to the «if». The body must be indented.' },
    { lang: 'javascript', rank: 2, title: 'Forgotten await', goal: 'Log the parsed data, not a Promise',
      code: R`async function load() {
  const res = await fetch("/data.json");
  const data = res.json();
  console.log(data.moves);
}`, bug: 3,
      fixes: [R`  const data = await res.json();`, R`  const data = res.json;`, R`  const data = JSON(res);`], a: 0,
      e: '«res.json()» returns a Promise. Without «await», «data» is a Promise and «data.moves» is undefined.' },
    { lang: 'java', rank: 2, title: 'Index out of bounds', goal: 'Sum every element',
      code: R`int[] scores = {3, 1, 4};
int sum = 0;
for (int i = 0; i <= scores.length; i++) {
    sum += scores[i];
}`, bug: 3,
      fixes: [R`for (int i = 0; i < scores.length; i++) {`, R`for (int i = 1; i <= scores.length; i++) {`, R`for (int i = 0; i <= scores.length(); i++) {`], a: 0,
      e: 'Valid indexes go from 0 to length − 1. «<=» reaches index 3 and throws ArrayIndexOutOfBoundsException.' },
    { lang: 'sql', rank: 2, title: 'NULL is not equal', goal: 'Find players with no country recorded',
      code: R`SELECT name
FROM players
WHERE country = NULL;`, bug: 3,
      fixes: [R`WHERE country IS NULL;`, R`WHERE country == NULL;`, R`WHERE country = 'NULL';`], a: 0,
      e: 'Comparing anything to NULL with «=» gives unknown, never true. Use «IS NULL».' },
    { lang: 'go', rank: 3, title: 'Ignored error', goal: 'Stop when the file cannot be opened',
      code: R`f, err := os.Open("games.pgn")
if err == nil {
    return err
}
defer f.Close()`, bug: 2,
      fixes: [R`if err != nil {`, R`if err = nil {`, R`if !err {`], a: 0,
      e: 'The check is reversed: return when there *is* an error, «err != nil».' },
    { lang: 'rust', rank: 1, title: 'Immutable by default', goal: 'Count up to 3',
      code: R`fn main() {
    let count = 0;
    count += 3;
    println!("{}", count);
}`, bug: 2,
      fixes: [R`    let mut count = 0;`, R`    var count = 0;`, R`    let count: mut = 0;`], a: 0,
      e: 'Rust variables are immutable unless declared with «mut».' },
    { lang: 'c', rank: 1, title: 'Assignment in the condition', goal: 'Print "mate" only when moves equals 0',
      code: R`int moves = 3;
if (moves = 0) {
    printf("mate\n");
}`, bug: 2,
      fixes: [R`if (moves == 0) {`, R`if (moves === 0) {`, R`if moves == 0 {`], a: 0,
      e: '«=» assigns 0 (which is false). Comparison needs «==».' },
    { lang: 'python', rank: 3, title: 'Mutating while iterating', goal: 'Remove every captured piece',
      code: R`pieces = ["p", "x", "x", "n"]
for p in pieces:
    if p == "x":
        pieces.remove(p)`, bug: 2,
      fixes: [R`for p in pieces[:]:`, R`for p in range(pieces):`, R`for p of pieces:`], a: 0,
      e: 'Removing items from a list while looping over it skips elements. Loop over a copy («pieces[:]») instead (or build a new list with a comprehension).' },
    { lang: 'javascript', rank: 3, title: 'Lost this', goal: 'Log "Board ready" after one second',
      code: R`const board = {
  name: "Board",
  start() {
    setTimeout(function () { console.log(this.name + " ready"); }, 1000);
  }
};`, bug: 4,
      fixes: [R`    setTimeout(() => { console.log(this.name + " ready"); }, 1000);`, R`    setTimeout(function () { console.log(name + " ready"); }, 1000);`, R`    setTimeout(this.function () { console.log(this.name); }, 1000);`], a: 0,
      e: 'A regular «function» gets its own «this». An arrow function keeps the «this» of «start()».' },
    { lang: 'csharp', rank: 3, title: 'Async void', goal: 'Let callers await the save',
      code: R`public async void SaveGameAsync(Game g)
{
    await _repo.SaveAsync(g);
}`, bug: 1,
      fixes: [R`public async Task SaveGameAsync(Game g)`, R`public void async SaveGameAsync(Game g)`, R`public async SaveGameAsync(Game g)`], a: 0,
      e: '«async void» cannot be awaited and its exceptions crash the process. Return «Task».' },
    { lang: 'sql', rank: 4, title: 'Injection threat', goal: 'Query safely with user input (Python + sqlite3)',
      code: R`name = input("Player: ")
sql = "SELECT * FROM players WHERE name = '" + name + "'"
rows = db.execute(sql).fetchall()`, bug: 2,
      fixes: [R`rows = db.execute("SELECT * FROM players WHERE name = ?", (name,)).fetchall()`, R`sql = "SELECT * FROM players WHERE name = " + name`, R`sql = f"SELECT * FROM players WHERE name = '{name}'"`], a: 0,
      e: 'Gluing user input into SQL allows SQL injection. Use a parameter placeholder («?») and pass values separately (line 3 then becomes unnecessary).' },
    { lang: 'kotlin', rank: 2, title: 'Read-only list', goal: 'Add a move to the list',
      code: R`val moves = listOf("e4", "e5")
moves.add("Nf3")
println(moves)`, bug: 1,
      fixes: [R`val moves = mutableListOf("e4", "e5")`, R`var moves = listOf("e4", "e5")`, R`val moves = arrayOf("e4", "e5")`], a: 0,
      e: '«listOf» creates a read-only list with no «add». Use «mutableListOf». (Changing «val» to «var» does not help.)' },
    { lang: 'typescript', rank: 3, title: 'Possibly undefined', goal: 'Compile under strict mode',
      code: R`const ratings = new Map<string, number>();
ratings.set("magnus", 2830);
const r: number = ratings.get("magnus");`, bug: 3,
      fixes: [R`const r: number = ratings.get("magnus") ?? 0;`, R`const r: string = ratings.get("magnus");`, R`const r: number = ratings["magnus"];`], a: 0,
      e: '«Map.get» returns «number | undefined». Provide a fallback with «??» (or check before using it).' },
    { lang: 'htmlcss', rank: 1, title: 'Centering failure', goal: 'Center the piece horizontally and vertically',
      code: R`.square {
  display: block;
  justify-content: center;
  align-items: center;
}`, bug: 2,
      fixes: [R`  display: flex;`, R`  display: center;`, R`  position: center;`], a: 0,
      e: '«justify-content» and «align-items» only work on flex (or grid) containers.' }
  ];
})();
