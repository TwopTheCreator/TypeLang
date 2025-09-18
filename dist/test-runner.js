"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const lexer_js_1 = require("./lexer/lexer.js");
const parser_js_1 = require("./parser/parser.js");
const interpreter_js_1 = require("./interpreter/interpreter.js");
const testCases = [
    {
        name: 'Basic variable declaration',
        source: `
      let x = 42;
      print(x);
    `,
        expectedOutput: ['42']
    },
    {
        name: 'Arithmetic operations',
        source: `
      let a = 10;
      let b = 5;
      print(a + b);
      print(a - b);
      print(a * b);
      print(a / b);
    `,
        expectedOutput: ['15', '5', '50', '2']
    },
    {
        name: 'String operations',
        source: `
      let greeting = "Hello";
      let name = "World";
      print(greeting + " " + name + "!");
    `,
        expectedOutput: ['Hello World!']
    },
    {
        name: 'Boolean operations',
        source: `
      let a = true;
      let b = false;
      print(a && b);
      print(a || b);
      print(!a);
    `,
        expectedOutput: ['false', 'true', 'false']
    },
    {
        name: 'Function declaration and call',
        source: `
      function add(x, y) {
        return x + y;
      }
      
      let result = add(3, 4);
      print(result);
    `,
        expectedOutput: ['7']
    },
    {
        name: 'If statement',
        source: `
      let x = 10;
      if (x > 5) {
        print("x is greater than 5");
      } else {
        print("x is not greater than 5");
      }
    `,
        expectedOutput: ['x is greater than 5']
    },
    {
        name: 'While loop',
        source: `
      let i = 0;
      while (i < 3) {
        print(i);
        i = i + 1;
      }
    `,
        expectedOutput: ['0', '1', '2']
    }
];
async function runTest(testCase) {
    console.log(`Running test: ${testCase.name}`);
    const originalLog = console.log;
    const capturedOutput = [];
    console.log = (...args) => {
        capturedOutput.push(args.join(' '));
    };
    try {
        const lexer = new lexer_js_1.Lexer(testCase.source);
        const tokens = lexer.tokenize();
        const parser = new parser_js_1.Parser(tokens);
        const ast = parser.parse();
        const interpreter = new interpreter_js_1.Interpreter();
        await interpreter.interpret(ast);
        if (testCase.shouldError) {
            console.log = originalLog;
            console.log(`  ❌ Expected error but test passed`);
            return false;
        }
        if (testCase.expectedOutput) {
            const matches = JSON.stringify(capturedOutput) === JSON.stringify(testCase.expectedOutput);
            console.log = originalLog;
            if (matches) {
                console.log(`  ✅ Passed`);
                return true;
            }
            else {
                console.log(`  ❌ Output mismatch`);
                console.log(`     Expected: ${JSON.stringify(testCase.expectedOutput)}`);
                console.log(`     Actual:   ${JSON.stringify(capturedOutput)}`);
                return false;
            }
        }
        console.log = originalLog;
        console.log(`  ✅ Passed (no output expected)`);
        return true;
    }
    catch (error) {
        console.log = originalLog;
        if (testCase.shouldError) {
            console.log(`  ✅ Expected error: ${error}`);
            return true;
        }
        else {
            console.log(`  ❌ Unexpected error: ${error}`);
            return false;
        }
    }
}
async function main() {
    console.log('Running TypeLang tests...\n');
    let passed = 0;
    let total = testCases.length;
    for (const testCase of testCases) {
        if (await runTest(testCase)) {
            passed++;
        }
        console.log('');
    }
    console.log(`Results: ${passed}/${total} tests passed`);
    if (passed === total) {
        console.log('🎉 All tests passed!');
        process.exit(0);
    }
    else {
        console.log('❌ Some tests failed');
        process.exit(1);
    }
}
if (require.main === module) {
    main().catch(console.error);
}
//# sourceMappingURL=test-runner.js.map