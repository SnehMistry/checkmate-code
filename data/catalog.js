/* =========================================================
   LANGUAGE CATALOG — one profile per language.
   To add a language: copy one entry, change the fields.
   Set track: true only if data/languages/<id>.js exists.
   difficulty: 1 (gentle) … 5 (very hard)
   ========================================================= */
(function () {
  var R = String.raw;
  window.CC = window.CC || {};

  CC.FAMILIES = [
    { id: 'web', name: 'Web', glyph: '♘' },
    { id: 'systems', name: 'Systems', glyph: '♖' },
    { id: 'scripting', name: 'Scripting', glyph: '♙' },
    { id: 'functional', name: 'Functional', glyph: '♗' },
    { id: 'mobile', name: 'Mobile', glyph: '♘' },
    { id: 'data', name: 'Data & Science', glyph: '♕' },
    { id: 'enterprise', name: 'Enterprise', glyph: '♔' },
    { id: 'query', name: 'Query', glyph: '♗' },
    { id: 'specialty', name: 'Games, Hardware & Chains', glyph: '♖' },
    { id: 'historic', name: 'Esoteric & Historic', glyph: '♙' }
  ];
  CC.USES = ['web', 'mobile', 'games', 'data', 'ai', 'systems', 'scripting', 'enterprise', 'science', 'education', 'embedded', 'cloud', 'finance', 'hardware', 'blockchain', 'fun'];

  CC.CATALOG = [
    /* ------------------------------ WEB ------------------------------ */
    { id: 'javascript', name: 'JavaScript', family: 'web', year: 1995, creator: 'Brendan Eich', paradigm: 'multi-paradigm (event-driven, functional, object-oriented)', difficulty: 2, uses: ['web', 'mobile', 'cloud', 'games'], hl: 'javascript', track: true,
      summary: 'is the language of the web browser. Every modern browser runs it, and with Node.js it also runs on servers.',
      why: 'It is the only language that runs natively in every web browser, so it powers almost every interactive website you use.',
      hello: R`console.log("Hello, World!");`, tryName: 'MDN JavaScript Guide', tryUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
    { id: 'typescript', name: 'TypeScript', family: 'web', year: 2012, creator: 'Anders Hejlsberg (Microsoft)', paradigm: 'multi-paradigm, statically typed superset of JavaScript', difficulty: 3, uses: ['web', 'cloud', 'enterprise'], hl: 'typescript', track: true,
      summary: 'is JavaScript with types. It catches many mistakes before your code ever runs, then compiles to plain JavaScript.',
      why: 'Types act like labels on every box in your program, so editors can autocomplete and warn you about bugs while you type.',
      hello: R`const message: string = "Hello, World!";
console.log(message);`, tryName: 'TypeScript Playground', tryUrl: 'https://www.typescriptlang.org/play' },
    { id: 'htmlcss', name: 'HTML & CSS', family: 'web', year: 1993, creator: 'Tim Berners-Lee (HTML) & Håkon Wium Lie (CSS)', paradigm: 'declarative markup and style sheets', difficulty: 1, uses: ['web', 'education'], hl: 'html', track: true,
      summary: 'are the building blocks of every web page: HTML gives the page its structure and CSS gives it its looks.',
      why: 'They are not "programming" languages in the strict sense, but every web developer must know them, and you can see results instantly.',
      hello: R`<!doctype html>
<html lang="en">
  <body>
    <h1 style="color: goldenrod">Hello, World!</h1>
  </body>
</html>`, tryName: 'MDN Learn Web Development', tryUrl: 'https://developer.mozilla.org/en-US/docs/Learn' },
    { id: 'php', name: 'PHP', family: 'web', year: 1995, creator: 'Rasmus Lerdorf', paradigm: 'imperative, object-oriented', difficulty: 2, uses: ['web', 'cloud'], hl: 'php',
      summary: 'is a server-side language that builds web pages on the fly. It runs WordPress, which powers a huge share of websites.',
      why: 'Cheap hosting supports it almost everywhere, and frameworks like Laravel make it modern and pleasant.',
      hello: R`<?php
echo "Hello, World!";`, tryName: 'php.net', tryUrl: 'https://www.php.net/manual/en/getting-started.php' },
    { id: 'elm', name: 'Elm', family: 'web', year: 2012, creator: 'Evan Czaplicki', paradigm: 'purely functional', difficulty: 3, uses: ['web'], hl: 'elm',
      summary: 'is a friendly functional language that compiles to JavaScript for building web apps with no runtime exceptions.',
      why: 'Its compiler error messages are famous for being kind and helpful, like a patient chess coach.',
      hello: R`module Main exposing (main)

import Html exposing (text)

main =
    text "Hello, World!"`, tryName: 'Elm Online Editor', tryUrl: 'https://elm-lang.org/try' },
    { id: 'coffeescript', name: 'CoffeeScript', family: 'web', year: 2009, creator: 'Jeremy Ashkenas', paradigm: 'multi-paradigm, compiles to JavaScript', difficulty: 2, uses: ['web'], hl: 'coffeescript',
      summary: 'is a small language with a short, Ruby-like syntax that compiles into JavaScript.',
      why: 'Many of its ideas (arrow functions, classes, destructuring) were later adopted into JavaScript itself.',
      hello: R`console.log "Hello, World!"`, tryName: 'coffeescript.org', tryUrl: 'https://coffeescript.org/' },
    { id: 'hack', name: 'Hack', family: 'web', year: 2014, creator: 'Meta (Facebook)', paradigm: 'object-oriented, gradually typed', difficulty: 3, uses: ['web', 'enterprise'], hl: 'php',
      summary: 'is a PHP dialect with a type system, created at Facebook and run on the HHVM virtual machine.',
      why: 'It showed how a huge dynamic codebase can move step by step toward static types.',
      hello: R`<<__EntryPoint>>
function main(): void {
  echo "Hello, World!\n";
}`, tryName: 'hacklang.org', tryUrl: 'https://docs.hhvm.com/hack/' },

    /* ---------------------------- SYSTEMS ---------------------------- */
    { id: 'c', name: 'C', family: 'systems', year: 1972, creator: 'Dennis Ritchie (Bell Labs)', paradigm: 'imperative, procedural', difficulty: 4, uses: ['systems', 'embedded', 'games'], hl: 'c', track: true,
      summary: 'is the small, fast language that operating systems like Linux and Windows are largely written in.',
      why: 'It shows you how a computer really works: memory, pointers and bytes. Many other languages borrow its syntax.',
      hello: R`#include <stdio.h>

int main(void) {
    printf("Hello, World!\n");
    return 0;
}`, tryName: 'GCC (GNU Compiler Collection)', tryUrl: 'https://gcc.gnu.org/' },
    { id: 'cpp', name: 'C++', family: 'systems', year: 1985, creator: 'Bjarne Stroustrup', paradigm: 'multi-paradigm (procedural, object-oriented, generic)', difficulty: 5, uses: ['systems', 'games', 'finance', 'embedded'], hl: 'cpp', track: true,
      summary: 'adds classes, templates and much more to C. Game engines, browsers and trading systems rely on it for speed.',
      why: 'It gives you very high performance and control, with powerful abstractions that cost nothing at run time.',
      hello: R`#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
    return 0;
}`, tryName: 'isocpp.org — Get Started', tryUrl: 'https://isocpp.org/get-started' },
    { id: 'rust', name: 'Rust', family: 'systems', year: 2010, creator: 'Graydon Hoare (later Mozilla & the Rust Foundation)', paradigm: 'multi-paradigm, memory-safe systems language', difficulty: 5, uses: ['systems', 'web', 'cloud', 'embedded'], hl: 'rust', track: true,
      summary: 'is a fast systems language whose compiler guarantees memory safety without a garbage collector. Version 1.0 shipped in 2015.',
      why: 'Its "borrow checker" stops whole families of crashes and security bugs before the program even runs.',
      hello: R`fn main() {
    println!("Hello, World!");
}`, tryName: 'Rust Playground', tryUrl: 'https://play.rust-lang.org/' },
    { id: 'go', name: 'Go', family: 'systems', year: 2009, creator: 'Robert Griesemer, Rob Pike & Ken Thompson (Google)', paradigm: 'imperative, concurrent', difficulty: 2, uses: ['cloud', 'systems', 'web'], hl: 'go', track: true,
      summary: 'is a simple, fast, compiled language designed at Google for building reliable network services.',
      why: 'Goroutines and channels make concurrency easy, and the whole language fits in your head.',
      hello: R`package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`, tryName: 'Go Playground', tryUrl: 'https://go.dev/play/' },
    { id: 'zig', name: 'Zig', family: 'systems', year: 2016, creator: 'Andrew Kelley', paradigm: 'imperative, systems', difficulty: 4, uses: ['systems', 'embedded', 'games'], hl: 'rust',
      summary: 'is a modern systems language that aims to be a simpler, safer replacement for C with no hidden control flow.',
      why: 'Its "comptime" feature lets ordinary code run at compile time, replacing macros and many generics.',
      hello: R`const std = @import("std");

pub fn main() void {
    std.debug.print("Hello, World!\n", .{});
}`, tryName: 'ziglang.org', tryUrl: 'https://ziglang.org/learn/' },
    { id: 'nim', name: 'Nim', family: 'systems', year: 2008, creator: 'Andreas Rumpf', paradigm: 'multi-paradigm, compiled', difficulty: 3, uses: ['systems', 'games', 'scripting'], hl: 'nim',
      summary: 'reads a bit like Python but compiles to fast C, C++ or JavaScript.',
      why: 'You get scripting-language comfort with systems-language speed, plus powerful macros.',
      hello: R`echo "Hello, World!"`, tryName: 'Nim Playground', tryUrl: 'https://play.nim-lang.org/' },
    { id: 'd', name: 'D', family: 'systems', year: 2001, creator: 'Walter Bright', paradigm: 'multi-paradigm, compiled', difficulty: 4, uses: ['systems', 'games'], hl: 'c',
      summary: 'is a systems language that keeps C-style speed while adding garbage collection, modules and modern features.',
      why: 'It was one of the first to make compile-time code execution practical.',
      hello: R`import std.stdio;

void main() {
    writeln("Hello, World!");
}`, tryName: 'dlang.org', tryUrl: 'https://dlang.org/' },
    { id: 'assembly', name: 'Assembly (x86-64)', family: 'systems', year: 1947, creator: 'Kathleen Booth (first assembly language)', paradigm: 'low-level, imperative', difficulty: 5, uses: ['systems', 'embedded', 'hardware'], hl: 'asm',
      summary: 'is a family of languages where each line maps almost directly to one CPU instruction.',
      why: 'Reading assembly shows exactly what the processor does; it is used in compilers, drivers and security research.',
      hello: R`; Linux x86-64, NASM syntax
section .data
    msg db "Hello, World!", 10
    len equ $ - msg

section .text
    global _start
_start:
    mov rax, 1          ; write
    mov rdi, 1          ; stdout
    mov rsi, msg
    mov rdx, len
    syscall
    mov rax, 60         ; exit
    xor rdi, rdi
    syscall`, tryName: 'NASM', tryUrl: 'https://www.nasm.us/' },
    { id: 'ada', name: 'Ada', family: 'systems', year: 1980, creator: 'Jean Ichbiah (for the U.S. Department of Defense)', paradigm: 'imperative, object-oriented, strongly typed', difficulty: 4, uses: ['embedded', 'systems'], hl: 'ada',
      summary: 'is a very strict, safety-focused language used in aircraft, trains and spacecraft.',
      why: 'When a bug could crash a plane, Ada\'s strong typing and checks are worth their weight in gold.',
      hello: R`with Ada.Text_IO; use Ada.Text_IO;

procedure Hello is
begin
   Put_Line ("Hello, World!");
end Hello;`, tryName: 'learn.adacore.com', tryUrl: 'https://learn.adacore.com/' },
    { id: 'odin', name: 'Odin', family: 'systems', year: 2016, creator: 'Ginger Bill (Bill Hall)', paradigm: 'imperative, data-oriented', difficulty: 4, uses: ['games', 'systems'], hl: 'go',
      summary: 'is a C alternative designed for the joy of programming, popular for games and graphics tools.',
      why: 'It focuses on data-oriented design: organising data so the CPU can process it quickly.',
      hello: R`package main

import "core:fmt"

main :: proc() {
    fmt.println("Hello, World!")
}`, tryName: 'odin-lang.org', tryUrl: 'https://odin-lang.org/' },

    /* --------------------------- SCRIPTING --------------------------- */
    { id: 'python', name: 'Python', family: 'scripting', year: 1991, creator: 'Guido van Rossum', paradigm: 'multi-paradigm (imperative, object-oriented, functional)', difficulty: 1, uses: ['data', 'ai', 'web', 'scripting', 'education', 'science'], hl: 'python', track: true,
      summary: 'is a clear, readable language loved by beginners and experts. It leads in AI, data science and automation.',
      why: 'Code reads almost like English, and a giant library ecosystem means someone has already built the tool you need.',
      hello: R`print("Hello, World!")`, tryName: 'python.org', tryUrl: 'https://www.python.org/about/gettingstarted/' },
    { id: 'ruby', name: 'Ruby', family: 'scripting', year: 1995, creator: 'Yukihiro "Matz" Matsumoto', paradigm: 'object-oriented, dynamic', difficulty: 2, uses: ['web', 'scripting'], hl: 'ruby',
      summary: 'is designed to make programmers happy. Ruby on Rails made it famous for building web apps quickly.',
      why: 'Everything is an object, and the syntax is elegant and expressive.',
      hello: R`puts "Hello, World!"`, tryName: 'ruby-lang.org', tryUrl: 'https://www.ruby-lang.org/en/documentation/quickstart/' },
    { id: 'perl', name: 'Perl', family: 'scripting', year: 1987, creator: 'Larry Wall', paradigm: 'multi-paradigm, dynamic', difficulty: 3, uses: ['scripting', 'systems'], hl: 'perl',
      summary: 'is a text-processing powerhouse, long called "the duct tape of the Internet".',
      why: 'Its regular-expression support influenced nearly every language that came after.',
      hello: R`print "Hello, World!\n";`, tryName: 'perl.org', tryUrl: 'https://www.perl.org/get.html' },
    { id: 'lua', name: 'Lua', family: 'scripting', year: 1993, creator: 'Roberto Ierusalimschy, Luiz Henrique de Figueiredo & Waldemar Celes', paradigm: 'multi-paradigm, lightweight, embeddable', difficulty: 1, uses: ['games', 'embedded', 'scripting'], hl: 'lua',
      summary: 'is a tiny, fast scripting language that is embedded inside games and apps (Roblox uses a Lua dialect called Luau).',
      why: 'The whole interpreter is small enough to put almost anywhere.',
      hello: R`print("Hello, World!")`, tryName: 'lua.org demo', tryUrl: 'https://www.lua.org/demo.html' },
    { id: 'bash', name: 'Bash', family: 'scripting', year: 1989, creator: 'Brian Fox (GNU Project)', paradigm: 'command language, imperative', difficulty: 2, uses: ['scripting', 'systems', 'cloud'], hl: 'bash',
      summary: 'is the command shell on most Linux systems, used to automate tasks by gluing programs together.',
      why: 'Knowing a little Bash makes you faster at everything else you do on a computer.',
      hello: R`#!/usr/bin/env bash
echo "Hello, World!"`, tryName: 'GNU Bash manual', tryUrl: 'https://www.gnu.org/software/bash/manual/' },
    { id: 'powershell', name: 'PowerShell', family: 'scripting', year: 2006, creator: 'Jeffrey Snover (Microsoft)', paradigm: 'object-oriented command shell', difficulty: 2, uses: ['scripting', 'enterprise', 'cloud'], hl: 'powershell',
      summary: 'is a shell and scripting language where commands pass objects (not just text) to each other.',
      why: 'It is the standard way to automate Windows and Azure administration, and it also runs on macOS and Linux.',
      hello: R`Write-Output "Hello, World!"`, tryName: 'Microsoft Learn', tryUrl: 'https://learn.microsoft.com/powershell/' },
    { id: 'tcl', name: 'Tcl', family: 'scripting', year: 1988, creator: 'John Ousterhout', paradigm: 'multi-paradigm, "everything is a string"', difficulty: 2, uses: ['scripting', 'hardware'], hl: 'tcl',
      summary: 'is a simple scripting language still widely used to drive chip-design and testing tools.',
      why: 'Its Tk toolkit was one of the easiest ways to build desktop windows.',
      hello: R`puts "Hello, World!"`, tryName: 'tcl-lang.org', tryUrl: 'https://www.tcl-lang.org/' },
    { id: 'awk', name: 'AWK', family: 'scripting', year: 1977, creator: 'Alfred Aho, Peter Weinberger & Brian Kernighan', paradigm: 'data-driven, pattern-action', difficulty: 2, uses: ['scripting', 'data'], hl: 'awk',
      summary: 'is a small language for scanning text files line by line and pulling out columns.',
      why: 'One line of AWK can replace a whole script for summing a column or filtering a log file.',
      hello: R`BEGIN { print "Hello, World!" }`, tryName: 'GNU Awk manual', tryUrl: 'https://www.gnu.org/software/gawk/manual/' },
    { id: 'raku', name: 'Raku', family: 'scripting', year: 2015, creator: 'Larry Wall and the Raku community', paradigm: 'multi-paradigm', difficulty: 3, uses: ['scripting'], hl: 'raku',
      summary: 'is a sister language of Perl (formerly called Perl 6) with grammars, gradual typing and much more.',
      why: 'Its built-in grammars make parsing complicated text surprisingly pleasant.',
      hello: R`say 'Hello, World!';`, tryName: 'raku.org', tryUrl: 'https://raku.org/' },
    { id: 'crystal', name: 'Crystal', family: 'scripting', year: 2014, creator: 'Ary Borenszweig, Juan Wajnerman & Brian Cardiff', paradigm: 'object-oriented, statically typed with inference', difficulty: 3, uses: ['web', 'scripting'], hl: 'ruby',
      summary: 'looks like Ruby but compiles to fast native code with static types inferred for you.',
      why: 'You keep Ruby\'s friendliness and gain the speed and safety of a compiled language.',
      hello: R`puts "Hello, World!"`, tryName: 'crystal-lang.org', tryUrl: 'https://crystal-lang.org/' },
    { id: 'groovy', name: 'Groovy', family: 'scripting', year: 2003, creator: 'James Strachan', paradigm: 'object-oriented, dynamic (JVM)', difficulty: 2, uses: ['scripting', 'enterprise'], hl: 'java',
      summary: 'is a dynamic language for the Java Virtual Machine, famous as the language of Gradle and Jenkins build scripts.',
      why: 'It works with any Java library while letting you write much shorter code.',
      hello: R`println "Hello, World!"`, tryName: 'groovy-lang.org', tryUrl: 'https://groovy-lang.org/' },

    /* --------------------------- FUNCTIONAL -------------------------- */
    { id: 'haskell', name: 'Haskell', family: 'functional', year: 1990, creator: 'A committee of researchers (incl. Simon Peyton Jones, Philip Wadler, Paul Hudak)', paradigm: 'purely functional, lazy', difficulty: 5, uses: ['science', 'finance', 'education'], hl: 'haskell',
      summary: 'is a purely functional language with a powerful type system and lazy evaluation.',
      why: 'Learning it changes how you think about programs, even in other languages.',
      hello: R`main :: IO ()
main = putStrLn "Hello, World!"`, tryName: 'haskell.org', tryUrl: 'https://www.haskell.org/get-started/' },
    { id: 'ocaml', name: 'OCaml', family: 'functional', year: 1996, creator: 'Xavier Leroy, Jérôme Vouillon, Damien Doligez & others (INRIA)', paradigm: 'functional, imperative, object-oriented', difficulty: 4, uses: ['finance', 'systems', 'science'], hl: 'haskell',
      summary: 'is a fast, practical functional language used in finance, compilers and proof assistants.',
      why: 'Strong type inference means you rarely write types, yet the compiler checks everything.',
      hello: R`let () = print_endline "Hello, World!"`, tryName: 'ocaml.org', tryUrl: 'https://ocaml.org/' },
    { id: 'fsharp', name: 'F#', family: 'functional', year: 2005, creator: 'Don Syme (Microsoft Research)', paradigm: 'functional-first, multi-paradigm (.NET)', difficulty: 3, uses: ['finance', 'data', 'enterprise'], hl: 'generic',
      summary: 'is a functional-first language for .NET, great for data processing and domain modelling.',
      why: 'It mixes concise functional code with full access to the .NET ecosystem.',
      hello: R`printfn "Hello, World!"`, tryName: 'dotnet.microsoft.com/languages/fsharp', tryUrl: 'https://dotnet.microsoft.com/en-us/languages/fsharp' },
    { id: 'elixir', name: 'Elixir', family: 'functional', year: 2012, creator: 'José Valim', paradigm: 'functional, concurrent (BEAM VM)', difficulty: 3, uses: ['web', 'cloud'], hl: 'elixir',
      summary: 'runs on the Erlang virtual machine and is built for fault-tolerant, highly concurrent web systems.',
      why: 'Millions of tiny processes can run at once, and crashed ones are restarted automatically.',
      hello: R`IO.puts("Hello, World!")`, tryName: 'elixir-lang.org', tryUrl: 'https://elixir-lang.org/install.html' },
    { id: 'erlang', name: 'Erlang', family: 'functional', year: 1986, creator: 'Joe Armstrong, Robert Virding & Mike Williams (Ericsson)', paradigm: 'functional, concurrent', difficulty: 4, uses: ['cloud', 'systems'], hl: 'erlang',
      summary: 'was built for telephone switches that must never go down. WhatsApp famously ran on it.',
      why: 'Its "let it crash" philosophy and supervisors make systems that heal themselves.',
      hello: R`-module(hello).
-export([main/0]).

main() -> io:format("Hello, World!~n").`, tryName: 'erlang.org', tryUrl: 'https://www.erlang.org/' },
    { id: 'clojure', name: 'Clojure', family: 'functional', year: 2007, creator: 'Rich Hickey', paradigm: 'functional Lisp (JVM)', difficulty: 3, uses: ['web', 'data', 'enterprise'], hl: 'clojure',
      summary: 'is a modern Lisp for the Java Virtual Machine with immutable data at its heart.',
      why: 'Code is data: programs are written as lists, which makes powerful macros possible.',
      hello: R`(println "Hello, World!")`, tryName: 'clojure.org', tryUrl: 'https://clojure.org/guides/getting_started' },
    { id: 'scheme', name: 'Scheme', family: 'functional', year: 1975, creator: 'Guy L. Steele & Gerald Jay Sussman', paradigm: 'functional, minimalist Lisp', difficulty: 3, uses: ['education', 'science'], hl: 'scheme',
      summary: 'is a tiny, elegant Lisp dialect used in the classic MIT textbook "Structure and Interpretation of Computer Programs".',
      why: 'With very few rules, it teaches the deep ideas of computing: recursion, closures and interpreters.',
      hello: R`(display "Hello, World!")
(newline)`, tryName: 'scheme.org', tryUrl: 'https://www.scheme.org/' },
    { id: 'lisp', name: 'Lisp (Common Lisp)', family: 'functional', year: 1958, creator: 'John McCarthy', paradigm: 'multi-paradigm, homoiconic', difficulty: 4, uses: ['ai', 'science'], hl: 'lisp',
      summary: 'is the second-oldest high-level language still in use, and the home of early artificial-intelligence research.',
      why: 'It invented garbage collection, the REPL and code-as-data. Common Lisp is its standardised modern form.',
      hello: R`(format t "Hello, World!~%")`, tryName: 'lisp-lang.org', tryUrl: 'https://lisp-lang.org/' },
    { id: 'racket', name: 'Racket', family: 'functional', year: 1995, creator: 'Matthias Felleisen and the PLT group', paradigm: 'multi-paradigm Lisp, language-oriented', difficulty: 3, uses: ['education', 'science'], hl: 'racket',
      summary: 'is a Scheme descendant made for building new languages, and a favourite for teaching (see "How to Design Programs").',
      why: 'Its DrRacket editor is beginner friendly, and you can even make your own mini-languages.',
      hello: R`#lang racket
(displayln "Hello, World!")`, tryName: 'racket-lang.org', tryUrl: 'https://racket-lang.org/' },
    { id: 'gleam', name: 'Gleam', family: 'functional', year: 2016, creator: 'Louis Pilfold', paradigm: 'functional, statically typed (BEAM & JavaScript)', difficulty: 3, uses: ['web', 'cloud'], hl: 'rust',
      summary: 'is a friendly, type-safe functional language that runs on the Erlang VM or compiles to JavaScript.',
      why: 'It brings static types to the battle-tested Erlang world, with a very small, readable syntax.',
      hello: R`import gleam/io

pub fn main() {
  io.println("Hello, World!")
}`, tryName: 'Gleam Language Tour', tryUrl: 'https://tour.gleam.run/' },
    { id: 'scala', name: 'Scala', family: 'functional', year: 2004, creator: 'Martin Odersky (EPFL)', paradigm: 'functional and object-oriented (JVM)', difficulty: 4, uses: ['data', 'enterprise', 'cloud'], hl: 'java',
      summary: 'blends object-oriented and functional programming on the JVM. Apache Spark is written in it.',
      why: 'It shows how two paradigms can live in one language, with a very expressive type system.',
      hello: R`@main def hello(): Unit =
  println("Hello, World!")`, tryName: 'Scastie (online Scala)', tryUrl: 'https://scastie.scala-lang.org/' },

    /* ----------------------------- MOBILE ---------------------------- */
    { id: 'kotlin', name: 'Kotlin', family: 'mobile', year: 2011, creator: 'JetBrains (led by Andrey Breslav)', paradigm: 'multi-paradigm, statically typed (JVM, native, JS)', difficulty: 2, uses: ['mobile', 'enterprise', 'web'], hl: 'kotlin', track: true,
      summary: 'is Google\'s preferred language for Android apps, and a modern, concise alternative to Java everywhere.',
      why: 'Null-safety is built into the type system, which stamps out the most common Java crash.',
      hello: R`fun main() {
    println("Hello, World!")
}`, tryName: 'Kotlin Playground', tryUrl: 'https://play.kotlinlang.org/' },
    { id: 'swift', name: 'Swift', family: 'mobile', year: 2014, creator: 'Chris Lattner (Apple)', paradigm: 'multi-paradigm, protocol-oriented', difficulty: 2, uses: ['mobile', 'systems'], hl: 'generic',
      summary: 'is Apple\'s modern language for iPhone, iPad, Mac and Apple Watch apps.',
      why: 'It is fast, safe and friendly, and Swift Playgrounds makes it fun for beginners.',
      hello: R`print("Hello, World!")`, tryName: 'swift.org', tryUrl: 'https://www.swift.org/getting-started/' },
    { id: 'objc', name: 'Objective-C', family: 'mobile', year: 1984, creator: 'Brad Cox & Tom Love', paradigm: 'object-oriented, message passing', difficulty: 4, uses: ['mobile'], hl: 'c',
      summary: 'adds Smalltalk-style messaging to C. It was the main language for Apple apps before Swift.',
      why: 'Many older iOS and macOS apps (and parts of Apple\'s frameworks) are still written in it.',
      hello: R`#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSLog(@"Hello, World!");
    }
    return 0;
}`, tryName: 'Apple Developer Archive', tryUrl: 'https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/' },
    { id: 'dart', name: 'Dart', family: 'mobile', year: 2011, creator: 'Lars Bak & Kasper Lund (Google)', paradigm: 'object-oriented, statically typed', difficulty: 2, uses: ['mobile', 'web'], hl: 'javascript',
      summary: 'is the language behind Flutter, which builds apps for phones, web and desktop from one codebase.',
      why: 'Hot reload lets you see code changes in your running app in under a second.',
      hello: R`void main() {
  print('Hello, World!');
}`, tryName: 'DartPad', tryUrl: 'https://dartpad.dev/' },

    /* ------------------------- DATA & SCIENCE ------------------------ */
    { id: 'r', name: 'R', family: 'data', year: 1993, creator: 'Ross Ihaka & Robert Gentleman', paradigm: 'functional, array-oriented, statistical', difficulty: 2, uses: ['data', 'science'], hl: 'r',
      summary: 'is built by statisticians for statistics, data analysis and beautiful charts.',
      why: 'Thousands of free packages on CRAN cover almost every statistical method ever published.',
      hello: R`print("Hello, World!")`, tryName: 'r-project.org', tryUrl: 'https://www.r-project.org/' },
    { id: 'julia', name: 'Julia', family: 'data', year: 2012, creator: 'Jeff Bezanson, Stefan Karpinski, Viral B. Shah & Alan Edelman', paradigm: 'multi-paradigm, multiple dispatch', difficulty: 3, uses: ['science', 'data', 'ai'], hl: 'julia',
      summary: 'is designed for fast numerical and scientific computing with easy, Python-like code.',
      why: 'It solves the "two-language problem": you can prototype and run at full speed in the same language.',
      hello: R`println("Hello, World!")`, tryName: 'julialang.org', tryUrl: 'https://julialang.org/learning/' },
    { id: 'matlab', name: 'MATLAB', family: 'data', year: 1984, creator: 'Cleve Moler (MathWorks)', paradigm: 'array-oriented, imperative', difficulty: 2, uses: ['science', 'data', 'hardware'], hl: 'matlab',
      summary: 'is a numerical computing environment used heavily in engineering and university labs. (GNU Octave is a free, mostly compatible alternative.)',
      why: 'Matrices are its native data type, which makes maths-heavy code short and readable.',
      hello: R`disp('Hello, World!')`, tryName: 'GNU Octave (free)', tryUrl: 'https://octave.org/' },
    { id: 'fortran', name: 'Fortran', family: 'data', year: 1957, creator: 'John Backus (IBM)', paradigm: 'imperative, array-oriented', difficulty: 3, uses: ['science'], hl: 'generic',
      summary: 'is the first widely used high-level language and is still king of weather and physics simulations.',
      why: 'Decades of tuned numerical libraries make it extremely fast on supercomputers.',
      hello: R`program hello
  print *, "Hello, World!"
end program hello`, tryName: 'fortran-lang.org', tryUrl: 'https://fortran-lang.org/learn/' },
    { id: 'sas', name: 'SAS', family: 'data', year: 1976, creator: 'Anthony Barr, James Goodnight & colleagues (NC State / SAS Institute)', paradigm: 'procedural, data-step', difficulty: 2, uses: ['data', 'enterprise', 'science'], hl: 'generic',
      summary: 'is a statistics language and software suite widely used in pharma, banking and government.',
      why: 'Many regulated industries rely on its validated, audited procedures.',
      hello: R`data _null_;
  put "Hello, World!";
run;`, tryName: 'SAS OnDemand for Academics (free)', tryUrl: 'https://www.sas.com/en_us/software/on-demand-for-academics.html' },
    { id: 'wolfram', name: 'Wolfram Language', family: 'data', year: 1988, creator: 'Stephen Wolfram', paradigm: 'symbolic, multi-paradigm', difficulty: 3, uses: ['science', 'education', 'data'], hl: 'generic',
      summary: 'is the symbolic language behind Mathematica, with enormous built-in knowledge and maths abilities.',
      why: 'It can solve equations symbolically, draw plots and query real-world data in a single line.',
      hello: R`Print["Hello, World!"]`, tryName: 'Wolfram Language', tryUrl: 'https://www.wolfram.com/language/' },
    { id: 'mojo', name: 'Mojo', family: 'data', year: 2023, creator: 'Chris Lattner (Modular)', paradigm: 'multi-paradigm, Python-family systems language', difficulty: 4, uses: ['ai', 'systems'], hl: 'python',
      summary: 'is a young language with Python-like syntax aimed at very fast AI and hardware programming.',
      why: 'It aims to give Python programmers C-level speed and direct access to GPUs.',
      hello: R`def main():
    print("Hello, World!")`, tryName: 'Modular docs', tryUrl: 'https://docs.modular.com/mojo/' },

    /* --------------------------- ENTERPRISE -------------------------- */
    { id: 'java', name: 'Java', family: 'enterprise', year: 1995, creator: 'James Gosling (Sun Microsystems)', paradigm: 'object-oriented, class-based (JVM)', difficulty: 3, uses: ['enterprise', 'mobile', 'cloud', 'web'], hl: 'java', track: true,
      summary: 'runs on the Java Virtual Machine. Banks, big companies and classic Android apps rely on it.',
      why: '"Write once, run anywhere": the same compiled code runs on any device that has a JVM.',
      hello: R`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`, tryName: 'dev.java — Learn', tryUrl: 'https://dev.java/learn/' },
    { id: 'csharp', name: 'C#', family: 'enterprise', year: 2000, creator: 'Anders Hejlsberg (Microsoft)', paradigm: 'multi-paradigm, object-oriented (.NET)', difficulty: 3, uses: ['enterprise', 'games', 'web', 'cloud'], hl: 'csharp', track: true,
      summary: 'is Microsoft\'s flagship language for .NET, used for business software, web APIs and Unity games.',
      why: 'It is modern, fast and well-designed, with LINQ and async/await making hard things simple.',
      hello: R`Console.WriteLine("Hello, World!");`, tryName: 'Learn .NET', tryUrl: 'https://dotnet.microsoft.com/en-us/learn/csharp' },
    { id: 'vbnet', name: 'Visual Basic .NET', family: 'enterprise', year: 2002, creator: 'Microsoft', paradigm: 'object-oriented (.NET)', difficulty: 2, uses: ['enterprise', 'education'], hl: 'generic',
      summary: 'is the .NET descendant of classic Visual Basic, with an English-like syntax.',
      why: 'Lots of business tools and Office automations are still built with it.',
      hello: R`Imports System

Module Hello
    Sub Main()
        Console.WriteLine("Hello, World!")
    End Sub
End Module`, tryName: 'Microsoft Learn — Visual Basic', tryUrl: 'https://learn.microsoft.com/dotnet/visual-basic/' },
    { id: 'cobol', name: 'COBOL', family: 'enterprise', year: 1959, creator: 'CODASYL committee (inspired by Grace Hopper\'s FLOW-MATIC)', paradigm: 'imperative, procedural', difficulty: 3, uses: ['enterprise', 'finance'], hl: 'generic',
      summary: 'is a 1959 business language that still processes a large share of the world\'s banking transactions.',
      why: 'Programs written decades ago still run payroll and payments, so COBOL skills remain in demand.',
      hello: R`       IDENTIFICATION DIVISION.
       PROGRAM-ID. HELLO.
       PROCEDURE DIVISION.
           DISPLAY "Hello, World!".
           STOP RUN.`, tryName: 'GnuCOBOL (free)', tryUrl: 'https://gnucobol.sourceforge.io/' },
    { id: 'abap', name: 'ABAP', family: 'enterprise', year: 1983, creator: 'SAP', paradigm: 'procedural, object-oriented', difficulty: 3, uses: ['enterprise', 'finance'], hl: 'generic',
      summary: 'is SAP\'s language for customising the business software that runs many of the world\'s largest companies.',
      why: 'If a company runs SAP, ABAP is how its reports and business rules get written.',
      hello: R`REPORT zhello.
WRITE 'Hello, World!'.`, tryName: 'SAP Developers', tryUrl: 'https://developers.sap.com/topics/abap-platform.html' },
    { id: 'delphi', name: 'Delphi (Object Pascal)', family: 'enterprise', year: 1995, creator: 'Borland (chief architect Anders Hejlsberg)', paradigm: 'object-oriented, imperative', difficulty: 2, uses: ['enterprise'], hl: 'generic',
      summary: 'is an Object Pascal environment for fast desktop app development (Free Pascal/Lazarus is a free alternative).',
      why: 'Its visual form designer let people build Windows apps astonishingly quickly.',
      hello: R`program Hello;
{$APPTYPE CONSOLE}
begin
  WriteLn('Hello, World!');
end.`, tryName: 'Lazarus / Free Pascal (free)', tryUrl: 'https://www.lazarus-ide.org/' },

    /* ----------------------------- QUERY ----------------------------- */
    { id: 'sql', name: 'SQL', family: 'query', year: 1974, creator: 'Donald D. Chamberlin & Raymond F. Boyce (IBM)', paradigm: 'declarative, relational', difficulty: 2, uses: ['data', 'enterprise', 'web'], hl: 'sql', track: true,
      summary: 'is how you ask questions of databases. Almost every app stores its data in a SQL database.',
      why: 'You describe *what* you want and the database figures out *how* to get it, like telling a librarian which book you need.',
      hello: R`SELECT 'Hello, World!' AS greeting;`, tryName: 'SQLite', tryUrl: 'https://www.sqlite.org/' },
    { id: 'graphql', name: 'GraphQL', family: 'query', year: 2015, creator: 'Lee Byron, Nick Schrock & Dan Schafer (Facebook)', paradigm: 'declarative query language for APIs', difficulty: 2, uses: ['web', 'mobile'], hl: 'generic',
      summary: 'lets apps ask an API for exactly the fields they need — no more, no less.',
      why: 'One request can fetch nested data that would take many REST calls.',
      hello: R`# Query (assumes the server defines a "hello" field)
query {
  hello
}
# Response: { "data": { "hello": "Hello, World!" } }`, tryName: 'graphql.org', tryUrl: 'https://graphql.org/learn/' },
    { id: 'cypher', name: 'Cypher', family: 'query', year: 2011, creator: 'Andrés Taylor (Neo4j)', paradigm: 'declarative graph query', difficulty: 2, uses: ['data'], hl: 'sql',
      summary: 'is a query language for graph databases, where you draw patterns of connected data with ASCII-art arrows.',
      why: 'Questions like "friends of friends who like chess" become one short pattern.',
      hello: R`RETURN "Hello, World!" AS greeting`, tryName: 'Neo4j Cypher Manual', tryUrl: 'https://neo4j.com/docs/cypher-manual/current/' },
    { id: 'sparql', name: 'SPARQL', family: 'query', year: 2008, creator: 'W3C RDF Data Access Working Group', paradigm: 'declarative, graph/RDF query', difficulty: 3, uses: ['data', 'science'], hl: 'sql',
      summary: 'queries linked data stored as subject-predicate-object triples, such as Wikidata.',
      why: 'You can ask the whole of Wikidata questions like "chess grandmasters born in Norway".',
      hello: R`SELECT ?greeting WHERE {
  BIND("Hello, World!" AS ?greeting)
}`, tryName: 'Wikidata Query Service', tryUrl: 'https://query.wikidata.org/' },
    { id: 'jq', name: 'jq', family: 'query', year: 2012, creator: 'Stephen Dolan', paradigm: 'functional JSON processor', difficulty: 2, uses: ['scripting', 'data', 'cloud'], hl: 'bash',
      summary: 'is "sed for JSON": a tiny language for slicing, filtering and reshaping JSON data on the command line.',
      why: 'It is the quickest way to explore an API response in a terminal.',
      hello: R`jq -n '"Hello, World!"'`, tryName: 'jq playground', tryUrl: 'https://jqlang.org/' },
    { id: 'xquery', name: 'XQuery', family: 'query', year: 2007, creator: 'W3C XML Query Working Group', paradigm: 'functional, declarative XML query', difficulty: 3, uses: ['data', 'enterprise'], hl: 'generic',
      summary: 'queries and transforms XML documents the way SQL queries tables.',
      why: 'Publishing and document-heavy systems use it to search huge collections of XML.',
      hello: R`"Hello, World!"`, tryName: 'BaseX (free XQuery engine)', tryUrl: 'https://basex.org/' },

    /* -------------------- GAMES, HARDWARE & CHAINS ------------------- */
    { id: 'gdscript', name: 'GDScript', family: 'specialty', year: 2014, creator: 'Juan Linietsky & Ariel Manzur (Godot)', paradigm: 'object-oriented, gradually typed', difficulty: 1, uses: ['games', 'education'], hl: 'python',
      summary: 'is the Python-like scripting language of the free Godot game engine.',
      why: 'It is built right into the engine, so making a character jump takes just a few lines.',
      hello: R`extends Node

func _ready():
    print("Hello, World!")`, tryName: 'godotengine.org', tryUrl: 'https://docs.godotengine.org/' },
    { id: 'haxe', name: 'Haxe', family: 'specialty', year: 2005, creator: 'Nicolas Cannasse', paradigm: 'object-oriented, cross-compiling', difficulty: 3, uses: ['games', 'web'], hl: 'java',
      summary: 'compiles one codebase into many targets (JavaScript, C++, C#, Python, and more). Popular with indie game developers.',
      why: 'Write once, target many platforms — handy for games that ship everywhere.',
      hello: R`class Main {
    static function main() {
        trace("Hello, World!");
    }
}`, tryName: 'Try Haxe', tryUrl: 'https://try.haxe.org/' },
    { id: 'solidity', name: 'Solidity', family: 'specialty', year: 2014, creator: 'Gavin Wood (proposed), Christian Reitwiessner and the Ethereum team', paradigm: 'object-oriented, contract-oriented', difficulty: 4, uses: ['blockchain'], hl: 'javascript',
      summary: 'is used to write smart contracts that run on the Ethereum blockchain.',
      why: 'Code that controls real money must be correct: Solidity teaches careful, security-first thinking.',
      hello: R`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Hello {
    string public greeting = "Hello, World!";
}`, tryName: 'Remix IDE', tryUrl: 'https://remix.ethereum.org/' },
    { id: 'verilog', name: 'Verilog', family: 'specialty', year: 1984, creator: 'Phil Moorby & Prabhu Goel (Gateway Design Automation)', paradigm: 'hardware description', difficulty: 4, uses: ['hardware', 'embedded'], hl: 'c',
      summary: 'describes digital circuits. Chips and FPGAs are designed with it instead of drawn by hand.',
      why: 'Every line describes wires and gates working in parallel, a very different way of thinking.',
      hello: R`module hello;
  initial begin
    $display("Hello, World!");
    $finish;
  end
endmodule`, tryName: 'EDA Playground', tryUrl: 'https://www.edaplayground.com/' },
    { id: 'vhdl', name: 'VHDL', family: 'specialty', year: 1983, creator: 'U.S. Department of Defense (VHSIC program)', paradigm: 'hardware description, strongly typed', difficulty: 4, uses: ['hardware', 'embedded'], hl: 'vhdl',
      summary: 'is a strongly typed hardware description language, common in aerospace and European industry.',
      why: 'Its strictness (inspired by Ada) catches hardware design mistakes early.',
      hello: R`entity hello is
end hello;

architecture sim of hello is
begin
  process
  begin
    report "Hello, World!";
    wait;
  end process;
end sim;`, tryName: 'EDA Playground', tryUrl: 'https://www.edaplayground.com/' },
    { id: 'scratch', name: 'Scratch', family: 'specialty', year: 2007, creator: 'Mitchel Resnick and the MIT Media Lab', paradigm: 'visual, block-based, event-driven', difficulty: 1, uses: ['education', 'games', 'fun'], hl: 'text',
      summary: 'is a visual language where you snap coloured blocks together instead of typing code. Millions of kids learn with it.',
      why: 'You cannot make a typo in Scratch, so you focus on logic: events, loops and conditions.',
      hello: R`when green flag clicked
say [Hello, World!]`, tryName: 'scratch.mit.edu', tryUrl: 'https://scratch.mit.edu/' },

    /* ---------------------- ESOTERIC & HISTORIC ---------------------- */
    { id: 'pascal', name: 'Pascal', family: 'historic', year: 1970, creator: 'Niklaus Wirth', paradigm: 'imperative, structured', difficulty: 2, uses: ['education'], hl: 'generic',
      summary: 'was designed to teach good, structured programming and became the classroom language of the 1980s.',
      why: 'Its clear structure influenced Ada, Delphi and many teaching languages.',
      hello: R`program Hello;
begin
  writeln('Hello, World!');
end.`, tryName: 'Free Pascal', tryUrl: 'https://www.freepascal.org/' },
    { id: 'basic', name: 'BASIC', family: 'historic', year: 1964, creator: 'John G. Kemeny & Thomas E. Kurtz (Dartmouth)', paradigm: 'imperative', difficulty: 1, uses: ['education', 'fun'], hl: 'generic',
      summary: 'was built so every student could program. Home computers of the 1980s booted straight into it.',
      why: 'A whole generation of programmers typed their first line as «10 PRINT».',
      hello: R`10 PRINT "HELLO, WORLD!"
20 END`, tryName: 'Applesoft BASIC in JavaScript', tryUrl: 'https://www.calormen.com/jsbasic/' },
    { id: 'smalltalk', name: 'Smalltalk', family: 'historic', year: 1972, creator: 'Alan Kay, Dan Ingalls, Adele Goldberg & team (Xerox PARC)', paradigm: 'pure object-oriented', difficulty: 3, uses: ['education'], hl: 'generic',
      summary: 'is where modern object-oriented programming and graphical development environments were pioneered.',
      why: 'Everything — even numbers and classes — is an object that you send messages to.',
      hello: R`Transcript showCr: 'Hello, World!'.`, tryName: 'Pharo (free Smalltalk)', tryUrl: 'https://pharo.org/' },
    { id: 'prolog', name: 'Prolog', family: 'historic', year: 1972, creator: 'Alain Colmerauer & Philippe Roussel', paradigm: 'logic programming', difficulty: 4, uses: ['ai', 'education'], hl: 'prolog',
      summary: 'lets you state facts and rules, then ask questions; Prolog searches for the answers itself.',
      why: 'Logic puzzles (and even some chess endgame problems) can be described rather than solved step by step.',
      hello: R`:- initialization(main).

main :- write('Hello, World!'), nl.`, tryName: 'SWISH (SWI-Prolog online)', tryUrl: 'https://swish.swi-prolog.org/' },
    { id: 'logo', name: 'Logo', family: 'historic', year: 1967, creator: 'Wally Feurzeig, Seymour Papert & Cynthia Solomon', paradigm: 'functional, educational', difficulty: 1, uses: ['education', 'fun'], hl: 'generic',
      summary: 'is famous for its "turtle" that draws pictures as you give it commands like FORWARD 100.',
      why: 'It turned geometry into a game and inspired Scratch and Python\'s turtle module.',
      hello: R`print [Hello, World!]`, tryName: 'Turtle Academy', tryUrl: 'https://turtleacademy.com/' },
    { id: 'apl', name: 'APL', family: 'historic', year: 1966, creator: 'Kenneth E. Iverson', paradigm: 'array-oriented', difficulty: 5, uses: ['finance', 'data', 'science'], hl: 'generic',
      summary: 'uses special symbols like ⍴ and ⌽ to manipulate whole arrays at once, often in a single line.',
      why: 'Programs are incredibly short; its ideas live on in NumPy and other array libraries.',
      hello: R`'Hello, World!'`, tryName: 'TryAPL', tryUrl: 'https://tryapl.org/' },
    { id: 'simula', name: 'Simula', family: 'historic', year: 1967, creator: 'Ole-Johan Dahl & Kristen Nygaard', paradigm: 'object-oriented (the first)', difficulty: 3, uses: ['science', 'education'], hl: 'generic',
      summary: 'introduced classes and objects for running simulations — the first object-oriented language.',
      why: 'C++, Java, C# and almost every OOP language trace their family tree back to Simula.',
      hello: R`Begin
   OutText ("Hello, World!");
   OutImage;
End;`, tryName: 'GNU Cim (Simula compiler)', tryUrl: 'https://www.gnu.org/software/cim/' },
    { id: 'forth', name: 'Forth', family: 'historic', year: 1970, creator: 'Charles H. Moore', paradigm: 'stack-based, concatenative', difficulty: 4, uses: ['embedded', 'hardware'], hl: 'generic',
      summary: 'is a tiny stack-based language that once ran telescopes and spacecraft.',
      why: 'You build the language upward by defining new "words", so the whole system stays tiny.',
      hello: R`: HELLO  ." Hello, World!" CR ;
HELLO`, tryName: 'Gforth', tryUrl: 'https://gforth.org/' },
    { id: 'brainfuck', name: 'Brainf*ck', family: 'historic', year: 1993, creator: 'Urban Müller', paradigm: 'esoteric, minimalist (8 commands)', difficulty: 5, uses: ['fun'], hl: 'text',
      summary: 'has only eight commands, yet can compute anything a normal computer can. It is a puzzle, not a tool.',
      why: 'It is a fun way to understand memory cells, pointers and Turing completeness.',
      hello: R`++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+.>++.`, tryName: 'Esolang wiki', tryUrl: 'https://esolangs.org/wiki/Brainfuck' },
    { id: 'befunge', name: 'Befunge', family: 'historic', year: 1993, creator: 'Chris Pressey', paradigm: 'esoteric, two-dimensional stack-based', difficulty: 5, uses: ['fun'], hl: 'text',
      summary: 'is a 2D language: the instruction pointer moves up, down, left and right across a grid of characters, like a rook.',
      why: 'It was designed to be as hard to compile as possible. Reading it feels like solving a maze.',
      hello: R`"!dlroW ,olleH">:#,_@`, tryName: 'Esolang wiki', tryUrl: 'https://esolangs.org/wiki/Befunge' },
    { id: 'lolcode', name: 'LOLCODE', family: 'historic', year: 2007, creator: 'Adam Lindsay', paradigm: 'esoteric, imperative', difficulty: 1, uses: ['fun'], hl: 'text',
      summary: 'is a joke language written in "lolcat" internet speak.',
      why: 'It proves that keywords are just words — the ideas (variables, loops) are the same everywhere.',
      hello: R`HAI 1.2
CAN HAS STDIO?
VISIBLE "HAI WORLD!"
KTHXBYE`, tryName: 'Esolang wiki', tryUrl: 'https://esolangs.org/wiki/LOLCODE' },
    { id: 'whitespace', name: 'Whitespace', family: 'historic', year: 2003, creator: 'Edwin Brady & Chris Morris', paradigm: 'esoteric, stack-based', difficulty: 5, uses: ['fun'], hl: 'text',
      summary: 'uses only spaces, tabs and line breaks. Every other character is ignored, so its programs look completely blank!',
      why: 'You could hide a Whitespace program inside the spaces of a normal-looking source file.',
      hello: R`(A real Whitespace program is invisible —
 it is made only of spaces, tabs and newlines,
 so we cannot show it here!)`, tryName: 'Esolang wiki', tryUrl: 'https://esolangs.org/wiki/Whitespace' }
  ];
})();
