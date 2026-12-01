/* Java — rank 1 of 6 (Pawn): First moves. Format: data/tracks/README.md */
(function () {
  var R = String.raw;
  CC.registerRank('java', 0, {
    title: 'First moves',
    lessons: [
      {
        t: 'Meet Java',
        b: R`
**Java** is a general-purpose programming language created by James Gosling's team at Sun Microsystems and released in 1995. Today it is developed in the open as **OpenJDK**, with Oracle and many other companies taking part.

Its big idea was "write once, run anywhere". Java code is not turned straight into machine code for one kind of computer. Instead it becomes **bytecode**, which runs on the **Java Virtual Machine (JVM)**. Any computer with a JVM can run the same program.

### Where is Java used today?
- **Back-end services** for banks, shops, airlines and governments, often built with the Spring Boot framework.
- **Android**: the Android platform is built on Java libraries. New Android apps are mostly written in Kotlin, which also runs on the JVM.
- **Big data and messaging** tools such as Apache Kafka and Apache Hadoop.
- **Games**: Minecraft: Java Edition.
- **Developer tools**: IntelliJ IDEA itself is largely written in Java.

### A first look
Every Java program lives inside a **class**, and it starts running at a method called «main»:

~~~java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Welcome to the board!");
    }
}
~~~

Java is **statically typed**: you say what kind of value each variable holds, and the compiler checks it before the program runs.

~~~java
int moves = 40;                 // a whole number
String opening = "Ruy Lopez";   // some text
System.out.println(opening + " after " + moves + " moves");
// prints: Ruy Lopez after 40 moves
~~~

### Versions
A new Java version comes out every six months. Every two years one of them is a **long-term support (LTS)** release that companies stay on for years: 17, 21 and 25 are LTS versions. This course targets **Java 21** and points out when a feature is recent.

### Java is not JavaScript
The names are similar for marketing reasons only. JavaScript runs in web browsers; Java is a different language with a different design.`,
        m: ['Thinking Java and JavaScript are the same language. They only share part of a name.', 'Believing Java is only for old "legacy" systems. Modern Java (17, 21, 25) gets new features every six months.', 'Learning from very old tutorials (Java 6 or 7). Much of the language has improved since then.'],
        s: 'Java is a statically typed, class-based language that compiles to bytecode and runs on the JVM. It powers back-end services, Android libraries, big-data tools and games, and gets an LTS release every two years (this course uses Java 21).',
        q: [
          { k: 'mc', q: 'What does the Java compiler turn your code into?', o: ['Bytecode for the JVM', 'HTML', 'Python code', 'A web page'], a: 0, e: 'javac produces bytecode, which the Java Virtual Machine runs.' },
          { k: 'mc', q: 'How are Java and JavaScript related?', o: ['They are different languages with similar names', 'JavaScript is the new version of Java', 'Java is JavaScript for servers', 'They are the same language'], a: 0, e: 'The similar name was a marketing choice in the 1990s.' },
          { k: 'mc', q: 'Which of these is a long-term support (LTS) Java version?', o: ['21', '22', '23', '20'], a: 0, e: 'LTS versions include 17, 21 and 25; the others are short-lived feature releases.' },
          {
            k: 'out',
            code: R`String lang = "Java";
int version = 21;
System.out.println(lang + " " + version + " LTS");`,
            o: ['Java 21 LTS', 'Java21LTS', 'lang version LTS', 'Java 21'],
            a: 0,
            e: 'The + operator joins the text and the number, including the spaces written in quotes.'
          },
          { k: 'fill', q: 'Print a line of text.', code: 'System.out.___("Welcome!");', a: ['println', 'print'], e: '«println» prints and ends the line; «print» prints without a line break.' },
          {
            k: 'bug',
            code: R`public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello")
    }
}`,
            a: 3,
            e: 'Every Java statement must end with a semicolon.',
            fix: '        System.out.println("Hello");'
          }
        ],
        p: { task: 'Write down three apps or services you think might use Java behind the scenes, then copy the Hello program and change the message to your own greeting.', code: R`public class Hello {
    public static void main(String[] args) {
        System.out.println("Welcome to the board!");
    }
}` }
      },
      {
        t: 'Installing the JDK and JShell',
        b: R`
To write Java you need the **JDK** (Java Development Kit). It contains the compiler «javac», the launcher «java» and other tools. (The older word **JRE** meant "just enough to run Java"; developers always want the full JDK.)

### Getting a JDK
OpenJDK is free and comes in several builds that work the same way:
- **Eclipse Temurin** from adoptium.net (a popular default)
- **Oracle OpenJDK** from jdk.java.net
- **Amazon Corretto** and the **Microsoft Build of OpenJDK**

You can also install it with a package manager, such as «brew install openjdk@21» on macOS with Homebrew, or **SDKMAN!** («sdk install java») on macOS and Linux. Choose version **21** (or newer).

Check that it worked:

~~~bash
java -version
javac -version
~~~

### No install? Use a playground
Online playgrounds, such as the Java Playground on dev.java, let you run small programs in a browser. They are great for a quick try, but you will want a real JDK soon.

### JShell: try code one line at a time
The JDK includes **JShell** (Java 9+), a **REPL**: Read, Evaluate, Print, Loop. Type «jshell» in a terminal and experiment. You can leave out the semicolon on a single line.

~~~java
// typed into jshell, one line at a time
int rating = 1500
rating + 100
"e" + 4
~~~

JShell shows each result:

~~~text
rating ==> 1500
$2 ==> 1600
$3 ==> "e4"
~~~

Type «/exit» to leave JShell.

### A real program file
For anything longer, save a file and run it. Since Java 11 you can run a single source file without compiling it first:

~~~java
// Save as Main.java, then run:  java Main.java
public class Main {
    public static void main(String[] args) {
        int rating = 1500;
        rating = rating + 100;
        System.out.println("New rating: " + rating);   // New rating: 1600
    }
}
~~~

### Editors
**IntelliJ IDEA** (the free Community Edition), **VS Code** with the Extension Pack for Java, and **Eclipse** are the common choices. They highlight errors as you type.`,
        m: ['Installing only a runtime and then finding there is no «javac» command. Install a full JDK.', 'Having two Java versions installed and running the wrong one. Check with «java -version».', 'Expecting JShell to keep your work. Save real programs in «.java» files.'],
        s: 'Install a JDK (for example Eclipse Temurin 21), check it with «java -version», experiment line by line in JShell, and run single files with «java Main.java».',
        q: [
          { k: 'mc', q: 'What is JShell?', o: ['An interactive tool that runs Java one line at a time', 'A Java web browser', 'A Java game engine', 'A text editor'], a: 0, e: 'JShell is the Java REPL, included with the JDK since Java 9.' },
          { k: 'mc', q: 'Why do developers install the JDK and not just a runtime?', o: ['The JDK includes the compiler and developer tools', 'The JDK is smaller', 'The runtime cannot print text', 'The JDK runs only in browsers'], a: 0, e: 'You need «javac» and friends to build programs.' },
          { k: 'mc', q: 'Which of these is a build of OpenJDK?', o: ['Eclipse Temurin', 'npm', 'PyPI', 'Xcode'], a: 0, e: 'Temurin is the Adoptium project\'s OpenJDK build.' },
          {
            k: 'out',
            code: R`int rating = 1500;
rating = rating + 100;
System.out.println(rating);`,
            o: ['1600', '1500', '1500100', 'rating'],
            a: 0,
            e: 'The variable is updated to 1600 before it is printed.'
          },
          { k: 'fill', q: 'Complete the command that shows your Java version.', code: 'java ___', a: ['-version', '--version'], e: 'Both «-version» and «--version» (Java 9+) print the installed version.' },
          {
            k: 'bug',
            code: R`int a = 5;
int b = 10;
System.out.println(a + b);
System.out.println(A);`,
            a: 4,
            e: 'Java is case-sensitive: «A» is not the same variable as «a», so this does not compile.',
            fix: 'System.out.println(a);'
          }
        ],
        p: { task: 'Install a JDK 21, run «java -version», then open JShell and work out how many squares are on 3 chessboards (3 * 64).' }
      },
      {
        t: 'Your first Java program',
        b: R`
Java code lives inside **classes**. Every program starts running at a special method called «main».

~~~java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        System.out.println(2 + 3);      // 5
        // a single-line comment
        /* a multi-line
           comment */
    }
}
~~~

### How Java runs
1. You write «Main.java».
2. The compiler «javac» turns it into **bytecode** («Main.class»).
3. The **Java Virtual Machine (JVM)** runs the bytecode on any operating system.

~~~bash
javac Main.java
java Main
# Java 11+ can also run a single file directly:
java Main.java
~~~

Statements end with «;» and blocks use «{ }». The file name must match the public class name.

### Statements run in order
Inside «main», statements run from top to bottom, like moves in a game record:

~~~java
public class Opening {
    public static void main(String[] args) {
        System.out.println("1. e4 e5");
        System.out.println("2. Nf3 Nc6");
        System.out.println("3. Bb5");      // the Ruy Lopez
    }
}
~~~`,
        m: ['Naming the file differently from the public class (class Main must be in Main.java).', 'Forgetting a semicolon at the end of a statement.', 'Writing «system.out.println» — Java is case-sensitive: «System».'],
        s: 'Java programs are classes with a «main» method. «javac» compiles to bytecode, the JVM runs it, and «System.out.println» prints a line.',
        q: [
          {
            k: 'out',
            code: R`System.out.println("e4");
System.out.println(1 + 2 + "3");`,
            o: ['e4\n33', 'e4\n123', 'e4\n6', 'e4 33'],
            a: 0,
            e: 'Left to right: 1 + 2 = 3, then 3 + "3" joins to "33".'
          },
          { k: 'mc', q: 'What runs Java bytecode?', o: ['The JVM', 'The browser', 'javac', 'The CPU directly'], a: 0, e: 'The Java Virtual Machine executes bytecode.' },
          { k: 'fill', q: 'Complete the entry-point signature.', code: 'public static void ___(String[] args) {', a: ['main'], e: 'The JVM looks for «main».' },
          { k: 'mc', q: 'What file does «javac Main.java» create?', o: ['Main.class', 'Main.exe', 'Main.jar', 'Main.txt'], a: 0, e: 'The compiler writes the bytecode for class Main into «Main.class».' },
          {
            k: 'bug',
            code: R`public class Main {
    public static void main(String[] args) {
        system.out.println("Check!");
    }
}`,
            a: 3,
            e: 'The class is «System» with a capital S; Java is case-sensitive.',
            fix: '        System.out.println("Check!");'
          }
        ],
        p: { task: 'Write a program that prints your name and your favourite opening on two lines, then run it with «java Main.java».' }
      },
      {
        t: 'Variables and primitive types',
        b: R`
Java is **statically typed**: every variable has a type that never changes.

~~~java
int rating = 1450;           // whole number (32-bit)
long games = 3_000_000_000L; // big whole number (64-bit)
double winRate = 0.62;       // decimal
boolean isChampion = false;
char file = 'e';             // a single character (single quotes)
String player = "Ada";       // text (a class, not a primitive)

var opening = "Sicilian";    // 'var' infers the type (Java 10+)
final int BOARD_SIZE = 8;    // final = cannot be reassigned
~~~

### The 8 primitives
«byte», «short», «int», «long», «float», «double», «char», «boolean». Everything else (like «String») is an **object**.

### Casting
~~~java
double d = 7.9;
int i = (int) d;             // 7 (the decimal part is cut off)
int fromText = Integer.parseInt("42");
String back = String.valueOf(42);
~~~`,
        m: ['Using double quotes for a char: «char c = "e";» is an error.', 'Integer overflow: an int maxes out at about 2.1 billion.', 'Expecting «(int) 7.9» to round — it truncates to 7.'],
        s: 'Java has 8 primitive types plus objects like String. Use «var» for inference and «final» for constants.',
        q: [
          {
            k: 'out',
            code: R`int a = 7;
int b = 2;
System.out.println(a / b);
System.out.println((double) a / b);`,
            o: ['3\n3.5', '3.5\n3.5', '3\n3', '3.5\n3'],
            a: 0,
            e: 'int / int gives an int; casting one side first gives a double.'
          },
          { k: 'mc', q: 'Which is NOT a primitive type?', o: ['String', 'int', 'boolean', 'char'], a: 0, e: 'String is a class.' },
          {
            k: 'bug',
            code: R`final int MAX = 8;
int moves = 0;
MAX = 9;`,
            a: 3,
            e: 'A final variable cannot be reassigned.',
            fix: 'Remove the reassignment (or drop final).'
          },
          {
            k: 'out',
            code: R`int big = Integer.MAX_VALUE;
big = big + 1;
System.out.println(big);`,
            o: ['-2147483648', '2147483648', '0', 'An exception is thrown'],
            a: 0,
            e: 'int overflow wraps around silently to the smallest int value. Use long for bigger numbers.'
          },
          { k: 'fill', q: 'Make BOARD_SIZE a constant that cannot change.', code: '___ int BOARD_SIZE = 8;', a: ['final'], e: '«final» stops a variable being reassigned.' },
          { k: 'mc', q: 'Which literal is a valid long holding three billion?', o: ['3_000_000_000L', '3,000,000,000', '3_000_000_000', '"3000000000"'], a: 0, e: 'Without the L suffix the number is an int literal, which is too big and will not compile.' }
        ],
        p: { task: 'Declare variables for a player\'s name, rating and win rate, then print them in one sentence.' }
      },
      {
        t: 'Operators and strings',
        b: R`
~~~java
int x = 17;
System.out.println(x / 5);   // 3
System.out.println(x % 5);   // 2
x += 3;                      // 20
x++;                         // 21

String piece = "queen";
System.out.println(piece.toUpperCase());     // QUEEN
System.out.println(piece.length());          // 5  (a method, with brackets)
System.out.println(piece.charAt(0));         // q
System.out.println(piece.substring(1, 3));   // ue
System.out.println(piece.contains("ee"));    // true

String msg = String.format("%s is worth %d points", "Rook", 5);
System.out.println(msg);
~~~

### Comparing strings
Use «.equals()», never «==». «==» checks whether two references point to the same object.

~~~java
String a = new String("e4");
String b = new String("e4");
System.out.println(a == b);       // false
System.out.println(a.equals(b));  // true
~~~

### Text blocks (Java 15+)
~~~java
String pgn = """
    1. e4 e5
    2. Nf3 Nc6
    """;
~~~`,
        m: ['Comparing strings with «==».', 'Calling «length» without brackets on a String (it is «length()»; arrays use «length» without brackets).', 'Forgetting that Strings are immutable — «s.toUpperCase()» returns a new string.'],
        s: 'Arithmetic works like maths with integer division; Strings have methods like length(), charAt(), substring(); compare them with equals().',
        q: [
          {
            k: 'out',
            code: R`String s = "knight";
System.out.println(s.substring(1, 4).toUpperCase());`,
            o: ['NIG', 'KNI', 'NIGH', 'nig'],
            a: 0,
            e: 'substring(1, 4) is "nig", uppercased "NIG".'
          },
          { k: 'mc', q: 'How should you check if two Strings have the same text?', o: ['«a.equals(b)»', '«a == b»', '«a = b»', '«a.same(b)»'], a: 0, e: 'equals compares content.' },
          { k: 'fill', q: 'Get the number of characters in s.', code: 'int n = s.___();', a: ['length'], e: 'Strings use the method length().' },
          {
            k: 'out',
            code: R`int x = 5;
x += 2;
x *= 3;
System.out.println(x % 4);`,
            o: ['1', '21', '5', '3'],
            a: 0,
            e: 'x becomes 7, then 21, and 21 % 4 leaves a remainder of 1.'
          },
          {
            k: 'bug',
            code: R`String a = "rook";
String b = "ROOK".toLowerCase();
if (a == b) {
    System.out.println("same");
}`,
            a: 3,
            e: '«toLowerCase» builds a new String object, so «==» is false even though the text matches. Compare content with equals.',
            fix: 'if (a.equals(b)) {'
          }
        ],
        p: { task: 'Given 95 minutes, print it as "1h 35m" using / and %.' }
      },
      {
        t: 'Printing and formatting output',
        b: R`
### print and println
«System.out.println» prints and then moves to a new line. «System.out.print» prints without the line break, so the next output carries on the same line.

~~~java
System.out.print("e4 ");
System.out.print("e5");
System.out.println();                        // just ends the line
System.out.println("Tab:\tafter a tab");
System.out.println("She said \"check!\"");
System.out.println("C:\\games\\club.pgn");
~~~

~~~text
e4 e5
Tab:	after a tab
She said "check!"
C:\games\club.pgn
~~~

### Escape sequences
Inside a string, a backslash starts an **escape sequence**: «\n» new line, «\t» tab, «\"» a double quote, «\\» a single backslash.

### Formatting with printf
«printf» fills **format specifiers** with values: «%s» for any value as text, «%d» for whole numbers, «%.2f» for a decimal with 2 places, and «%n» for a new line.

~~~java
String name = "Ada";
int rating = 2810;
double score = 6.5;
System.out.printf("%s is rated %d%n", name, rating);
System.out.printf("Score: %.1f / 9%n", score);
System.out.println(String.format("%-6s|%5d|", name, rating));
System.out.println("%s plays %s".formatted("Ada", "white"));   // Java 15+
~~~

~~~text
Ada is rated 2810
Score: 6.5 / 9
Ada   | 2810|
Ada plays white
~~~

A number before the letter sets a **width**: «%5d» pads to 5 characters on the left, and «%-6s» pads to 6 characters on the right. «String.format» and «.formatted» build the text without printing it.

One detail: «%f» follows your computer's language settings, so some machines print «6,5» with a comma.`,
        m: ['Forgetting «%n» or «\\n» at the end of a printf, so the next output sticks to the same line.', 'Using the wrong specifier, like «%d» for a double. Java throws an IllegalFormatConversionException at run time.', 'Writing a single backslash in a Windows path; use «\\\\» inside the string.'],
        s: '«println» ends the line, «print» does not. Escape sequences such as «\\n», «\\t» and «\\"» put special characters in strings. «printf», «String.format» and «.formatted» fill «%s», «%d» and «%.2f» specifiers.',
        q: [
          {
            k: 'out',
            code: R`System.out.print("a");
System.out.println("b");
System.out.print("c");
System.out.println();`,
            o: ['ab\nc', 'a\nb\nc', 'abc', 'a b c'],
            a: 0,
            e: '«print» stays on the line, so "a" and "b" share the first line before «println» ends it; "c" is on the second line.'
          },
          { k: 'mc', q: 'Which format specifier prints an int?', o: ['%d', '%c', '%i', '%f'], a: 0, e: '«%d» means a decimal whole number. «%c» is for a char, «%f» for decimals, and Java has no «%i».' },
          { k: 'fill', q: 'Complete the format so 5 is printed as a whole number.', code: 'System.out.printf("%s has ___ points%n", "Rook", 5);', a: ['%d', '%s'], e: '«%d» formats an integer («%s» would also print 5 as text).' },
          {
            k: 'bug',
            code: R`double avg = 1612.5;
System.out.printf("Average: %d%n", avg);`,
            a: 2,
            e: '«%d» is only for whole numbers. Passing a double throws IllegalFormatConversionException.',
            fix: 'System.out.printf("Average: %.1f%n", avg);'
          },
          {
            k: 'out',
            code: R`System.out.println(String.format("[%4d]", 42));`,
            o: ['[  42]', '[42  ]', '[0042]', '[42]'],
            a: 0,
            e: '«%4d» pads the number with spaces on the left to a width of 4.'
          },
          { k: 'mc', q: 'What does «\\t» put in a string?', o: ['A tab', 'The letter t', 'A new line', 'A backslash'], a: 0, e: '«\\t» is the escape sequence for a tab character.' }
        ],
        p: { task: 'Print a small score table for three players using printf so the names line up in a 10-character column and the ratings line up on the right.', code: R`System.out.printf("%-10s%6d%n", "Ada", 2810);` }
      },
      {
        t: 'Reading input with Scanner',
        b: R`
Programs get more interesting when they react to the user. The easiest way to read from the keyboard is the «Scanner» class from «java.util».

~~~java
import java.util.Scanner;

public class Greeter {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("What is your name? ");
        String name = in.nextLine();          // the whole line
        System.out.print("Your rating? ");
        int rating = in.nextInt();            // one whole number
        System.out.println("Welcome, " + name + " (" + rating + ")");
    }
}
~~~

### Useful Scanner methods
- «nextLine()» reads everything up to the Enter key.
- «next()» reads one word.
- «nextInt()» and «nextDouble()» read numbers.
- «hasNextInt()» checks whether the next thing typed is a whole number, so you can avoid a crash.

### The nextInt trap
«nextInt()» reads the number but leaves the Enter key behind. A «nextLine()» straight after it returns an empty string. Read and throw away the rest of the line first:

~~~java
int age = in.nextInt();
in.nextLine();                 // eat the leftover Enter
String city = in.nextLine();   // now this works
~~~

### Command-line arguments
The «args» array in «main» holds words typed after the program name:

~~~java
public class Args {
    public static void main(String[] args) {
        System.out.println("You gave " + args.length + " arguments");
        if (args.length > 0) {
            System.out.println("First: " + args[0]);
        }
    }
}
~~~

~~~bash
java Args.java e4 e5
# You gave 2 arguments
# First: e4
~~~

### Text to numbers
Input often arrives as text. «Integer.parseInt("42")» turns it into the int 42, and «Double.parseDouble("6.5")» gives a double.`,
        m: ['Calling «nextLine()» right after «nextInt()» and getting an empty string.', 'Typing letters when «nextInt()» expects a number: it throws InputMismatchException. Check with «hasNextInt()» first.', 'Forgetting «import java.util.Scanner;» at the top of the file.'],
        s: 'Create «new Scanner(System.in)» to read keyboard input with nextLine, next and nextInt; remember to clear the leftover newline after nextInt. «args» holds command-line words, and «Integer.parseInt» converts text to numbers.',
        q: [
          { k: 'mc', q: 'Which Scanner method reads a whole line of text?', o: ['nextLine()', 'next()', 'nextInt()', 'readAll()'], a: 0, e: '«next()» reads one word; «nextLine()» reads up to the Enter key.' },
          { k: 'mc', q: 'What does the «args» parameter of main contain?', o: ['Words typed after the program name on the command line', 'Every variable in the program', 'The source code', 'Keyboard input typed while running'], a: 0, e: '«java Args.java e4 e5» gives args = ["e4", "e5"].' },
          {
            k: 'out',
            code: R`String text = "42";
int n = Integer.parseInt(text);
System.out.println(n + 8);
System.out.println(text + 8);`,
            o: ['50\n428', '428\n50', '50\n50', '428\n428'],
            a: 0,
            e: 'n is the number 42, so n + 8 is 50. text is a String, so + joins "42" and "8".'
          },
          { k: 'fill', q: 'Create a Scanner that reads from the keyboard.', code: 'Scanner in = new Scanner(System.___);', a: ['in'], e: '«System.in» is the standard input stream (the keyboard).' },
          {
            k: 'bug',
            code: R`Scanner in = new Scanner(System.in);
System.out.print("Rating? ");
String rating = in.nextInt();
System.out.println(rating);`,
            a: 3,
            e: '«nextInt()» returns an int, which cannot be stored in a String variable.',
            fix: 'int rating = in.nextInt();'
          }
        ],
        p: { task: 'Ask for two players\' names and ratings, then print who is the favourite (the higher rating).', code: R`import java.util.Scanner;

public class Favourite {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        // your code here
    }
}` }
      },
      {
        t: 'Comments and reading error messages',
        b: R`
### Comments
Comments are notes for people; the compiler ignores them.
- «//» comments to the end of the line.
- «/* ... */» can cover several lines.
- «/** ... */» is a **Javadoc** comment. The «javadoc» tool turns these into HTML documentation.

~~~java
/**
 * Returns the value of a piece in pawns.
 * @param piece a letter such as 'Q'
 * @return the value, for example 9 for a queen
 */
static int value(char piece) {
    // Simplified: only the queen is special here
    return piece == 'Q' ? 9 : 3;   /* knights and bishops are about 3 */
}
~~~

Good comments explain **why**, not what. «i++; // add one to i» adds nothing.

### Two kinds of errors
1. **Compile errors** are found by «javac» before the program runs: typos, missing semicolons, wrong types.
2. **Runtime exceptions** happen while the program runs: dividing by zero, using a missing array index, calling a method on «null».

### Reading a compile error
~~~java
public class Main {
    public static void main(String[] args) {
        int score = 10
        System.out.println(score);
    }
}
~~~

~~~text
Main.java:3: error: ';' expected
        int score = 10
                      ^
1 error
~~~

It gives the **file**, the **line number** (3), the **problem** and a caret «^» pointing at the spot. Another common one is «cannot find symbol», which means a name is misspelt or was never declared.

### Reading a stack trace
~~~java
public class Divide {
    public static void main(String[] args) {
        int games = 0;
        System.out.println(10 / games);
    }
}
~~~

~~~text
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Divide.main(Divide.java:4)
~~~

The first line names the exception and a message. The «at» lines are the **stack trace**: the chain of method calls, most recent first. Find the first line that points into your own code.

### Tips
- Fix the **first** compile error first; later errors are often caused by it.
- Read the whole message slowly. It usually tells you exactly what is wrong.`,
        m: ['Fixing errors from the bottom of the list. The first error often causes the others.', 'Writing comments that repeat the code instead of explaining the reason behind it.', 'Ignoring the line number in a stack trace and guessing where the problem is.'],
        s: 'Use «//», «/* */» and Javadoc «/** */» comments to explain why. Compile errors come from javac with a file, line and caret; runtime exceptions print a stack trace whose «at» lines lead you to the failing line.',
        q: [
          { k: 'mc', q: 'Which comment style is read by the javadoc tool?', o: ['/** ... */', '// ...', '/* ... */', '# ...'], a: 0, e: 'Javadoc comments start with two stars.' },
          { k: 'mc', q: 'What is the difference between a compile error and a runtime exception?', o: ['Compile errors are found before running; exceptions happen while running', 'They are the same thing', 'Exceptions are found by javac', 'Compile errors only happen on Windows'], a: 0, e: 'javac checks the code first; exceptions occur during execution.' },
          {
            k: 'out',
            code: R`// System.out.println("one");
System.out.println("two"); // System.out.println("three");
/* System.out.println("four"); */`,
            o: ['two', 'one\ntwo', 'two\nthree', 'one\ntwo\nthree\nfour'],
            a: 0,
            e: 'Only the second line has real code before its comment.'
          },
          { k: 'fill', q: 'Name the exception thrown by 10 / 0 with ints.', code: 'java.lang.___: / by zero', a: ['ArithmeticException'], e: 'Integer division by zero throws ArithmeticException.' },
          {
            k: 'bug',
            code: R`int pawns = 8;
int knights = 2;
System.out.println(pawns + knigths);`,
            a: 3,
            e: '«knigths» is misspelt, so javac reports "cannot find symbol".',
            fix: 'System.out.println(pawns + knights);'
          },
          { k: 'mc', q: 'In a stack trace, which «at» line is usually most useful to look at first?', o: ['The first one that points into your own code', 'The very last line', 'Any line from java.base', 'None; stack traces are random'], a: 0, e: 'Lines are listed most recent call first; the first line in your code shows where your program went wrong.' }
        ],
        p: { task: 'Write a program with a deliberate typo, read the compiler error, and write down which line and which problem it reports. Then fix it and add one helpful «why» comment.' }
      }
    ],
    exam: [
      {
        k: 'out',
        code: R`int x = 10;
x %= 4;
System.out.println(x);`,
        o: ['2', '2.5', '0', '4'],
        a: 0,
        e: '10 % 4 = 2.'
      },
      { k: 'mc', q: 'Which keyword makes a variable a constant?', o: ['final', 'const', 'static', 'let'], a: 0, e: 'Java uses final (const is reserved but unused).' },
      { k: 'mc', q: 'What does LTS stand for in "Java 21 LTS"?', o: ['Long-term support', 'Latest test snapshot', 'Lightweight thread system', 'Linked type system'], a: 0, e: 'LTS releases get updates for many years, so companies standardise on them.' },
      { k: 'mc', q: 'Which JDK tool turns «Main.java» into bytecode?', o: ['javac', 'java', 'jshell', 'javadoc'], a: 0, e: '«javac» is the compiler; «java» runs the result.' },
      {
        k: 'out',
        code: R`System.out.println("Move " + 1 + 1);
System.out.println(1 + 1 + " moves");`,
        o: ['Move 11\n2 moves', 'Move 2\n2 moves', 'Move 11\n11 moves', 'Move 2\n11 moves'],
        a: 0,
        e: 'Evaluation goes left to right. Once a String is on the left, + joins text; when two ints come first they are added.'
      },
      {
        k: 'out',
        code: R`char file = 'a';
file++;
System.out.println(file);`,
        o: ['b', 'a1', '98', 'a'],
        a: 0,
        e: 'A char is stored as a number, so ++ moves to the next character.'
      },
      { k: 'fill', q: 'Cast the double to an int.', code: 'int i = (___) 7.9;', a: ['int'], e: 'A cast in brackets converts the value, cutting off the decimal part.' },
      {
        k: 'bug',
        code: R`char piece = "N";
System.out.println(piece);`,
        a: 1,
        e: 'A char literal uses single quotes; double quotes make a String.',
        fix: "char piece = 'N';"
      },
      {
        k: 'out',
        code: R`System.out.println("queen".length() + "rook".length());`,
        o: ['9', 'queenrook', '54', '8'],
        a: 0,
        e: 'Both lengths are ints (5 and 4), so they are added.'
      },
      {
        k: 'out',
        code: R`System.out.printf("%d-%d%n", 1, 0);`,
        o: ['1-0', '%d-%d', '10', '1 - 0'],
        a: 0,
        e: 'Each «%d» is replaced by the next argument; «%n» ends the line.'
      },
      { k: 'fill', q: 'Read a whole number with a Scanner.', code: 'int r = in.___();', a: ['nextInt'], e: '«nextInt()» reads the next token as an int.' },
      {
        k: 'bug',
        code: R`String s = "Bishop";
System.out.println(s.charAt(6));`,
        a: 2,
        e: '"Bishop" has indexes 0 to 5, so charAt(6) throws StringIndexOutOfBoundsException.',
        fix: 'System.out.println(s.charAt(5));'
      },
      { k: 'mc', q: 'The compiler says «cannot find symbol». What is the most likely cause?', o: ['A name is misspelt or was never declared', 'The computer is out of memory', 'The JVM is not installed', 'A string is too long'], a: 0, e: 'javac cannot find a variable, method or class with that exact name.' },
      { k: 'mc', q: 'Which delimiters start and end a text block (Java 15+)?', o: ['Three double quotes «"""»', 'Backticks', 'Single quotes', '«<<<» and «>>>»'], a: 0, e: 'Text blocks use «"""» and can span several lines.' }
    ]
  });
})();
