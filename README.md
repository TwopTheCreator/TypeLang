# TypeLang

A programming language implementation built with TypeScript. TypeLang is a dynamically typed language with familiar syntax that supports variables, functions, control flow, and basic data types.

## Features

- **Variables**: `let` and `const` declarations
- **Data Types**: Numbers, strings, booleans, and null
- **Functions**: First-class function support with parameters and return values
- **Control Flow**: `if/else` statements and `while` loops
- **Operators**: Arithmetic, comparison, logical, and assignment operators
- **Built-ins**: Comprehensive set of builtin functions including async I/O
- **Async Support**: Full async/await support for I/O operations
- **Math Functions**: Built-in mathematical operations
- **Type System**: Runtime type checking and conversion functions

## Syntax Examples

### Variables
```typelang
let x = 42;
const name = "TypeLang";
let isTrue = true;
```

### Functions
```typelang
function add(a, b) {
    return a + b;
}

let result = add(5, 3);
print(result); // Output: 8
```

### Async Input/Output
```typelang
let name = input("What's your name? ");
print("Hello, " + name + "!");

let age = toNumber(input("How old are you? "));
if (age >= 18) {
    print("You are an adult!");
}
```

### Built-in Functions
```typelang
print("Type:", typeof(42));
print("Length:", length("Hello"));
print("Random:", random(1, 10));
print("Square root:", sqrt(16));
```

### Control Flow
```typelang
if (x > 10) {
    print("x is greater than 10");
} else {
    print("x is 10 or less");
}

let i = 0;
while (i < 5) {
    print(i);
    i = i + 1;
}
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Build the project
```bash
npm run build
```

### Run a TypeLang file
```bash
npm run dev examples/hello.tl
# or after building:
npm start examples/hello.tl
```

### Try async input
```bash
npm run dev examples/async-input.tl
```

### Test builtin functions
```bash
npm run dev examples/builtin-functions.tl
```

### REPL Mode
```bash
npm run dev
# or after building:
npm start
```

### Run Tests
```bash
npm test
```

## Project Structure

```
src/
├── types/          # Type definitions
│   ├── token.ts    # Token types and interfaces
│   └── ast.ts      # AST node definitions
├── lexer/          # Lexical analysis
│   └── lexer.ts    # Tokenizer implementation
├── parser/         # Syntactic analysis  
│   └── parser.ts   # Recursive descent parser
├── interpreter/    # Runtime execution
│   ├── environment.ts  # Variable scoping
│   ├── function.ts     # Function objects
│   └── interpreter.ts  # AST evaluation
├── cli.ts          # Command-line interface
└── test-runner.ts  # Test framework

examples/           # Sample TypeLang programs
├── hello.tl
├── functions.tl
├── loops.tl
└── conditionals.tl
```

## Language Grammar

```
program        → statement* EOF
## Built-in Functions

TypeLang includes a comprehensive set of built-in functions:

### I/O Functions
- `print(...args)` - Output values to console
- `input(prompt?)` - Get user input (async)

### Type Functions
- `typeof(value)` - Get type of value
- `toString(value)` - Convert to string
- `toNumber(value)` - Convert to number
- `length(value)` - Get length of string or array

### Math Functions
- `abs(x)` - Absolute value
- `sqrt(x)` - Square root
- `pow(base, exp)` - Power function
- `random()` - Random number 0-1
- `random(max)` - Random integer 0 to max-1
- `random(min, max)` - Random integer min to max

### Utility Functions
- `time()` - Current timestamp
- `sleep(ms)` - Sleep for milliseconds (async)

statement      → varDecl | funDecl | statement | block
varDecl        → ( "let" | "const" ) IDENTIFIER ( "=" expression )? ";"
funDecl        → "function" IDENTIFIER "(" parameters? ")" block
parameters     → IDENTIFIER ( "," IDENTIFIER )*
block          → "{" statement* "}"
statement      → exprStmt | ifStmt | whileStmt | returnStmt
ifStmt         → "if" "(" expression ")" statement ( "else" statement )?
whileStmt      → "while" "(" expression ")" statement
returnStmt     → "return" expression? ";"
exprStmt       → expression ";"
expression     → assignment
assignment     → IDENTIFIER "=" assignment | logic_or
logic_or       → logic_and ( "||" logic_and )*
logic_and      → equality ( "&&" equality )*
equality       → comparison ( ( "!=" | "==" ) comparison )*
comparison     → term ( ( ">" | ">=" | "<" | "<=" ) term )*
term           → factor ( ( "-" | "+" ) factor )*
factor         → unary ( ( "/" | "*" | "%" ) unary )*
unary          → ( "!" | "-" | "+" ) unary | call
call           → primary ( "(" arguments? ")" )*
primary        → NUMBER | STRING | "true" | "false" | "null" | IDENTIFIER | "(" expression ")"
```

## Async Support

TypeLang has full async support built into the interpreter. Functions like `input()` and `sleep()` are truly asynchronous and won't block the event loop. The interpreter automatically handles Promise resolution and async function calls.

## License

MIT License