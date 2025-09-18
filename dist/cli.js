#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const lexer_js_1 = require("./lexer/lexer.js");
const parser_js_1 = require("./parser/parser.js");
const interpreter_js_1 = require("./interpreter/interpreter.js");
function printUsage() {
    console.log('Usage: typelang [file.tl]');
    console.log('  file.tl    TypeLang source file to execute');
    console.log('');
    console.log('If no file is provided, TypeLang will run in REPL mode.');
}
function runFile(filename) {
    if (!fs.existsSync(filename)) {
        console.error(`Error: File '${filename}' does not exist.`);
        process.exit(1);
    }
    const source = fs.readFileSync(filename, 'utf-8');
    run(source, filename);
}
async function run(source, filename) {
    try {
        // Lexical analysis
        const lexer = new lexer_js_1.Lexer(source);
        const tokens = lexer.tokenize();
        // Parsing
        const parser = new parser_js_1.Parser(tokens);
        const ast = parser.parse();
        // Interpretation
        const interpreter = new interpreter_js_1.Interpreter();
        await interpreter.interpret(ast);
    }
    catch (error) {
        if (error instanceof parser_js_1.ParseError) {
            console.error(`Parse Error in ${filename || '<input>'}:${error.line}:${error.column}: ${error.message}`);
            process.exit(1);
        }
        else if (error instanceof interpreter_js_1.RuntimeError) {
            console.error(`Runtime Error in ${filename || '<input>'}:${error.line}:${error.column}: ${error.message}`);
            process.exit(1);
        }
        else {
            console.error(`Error: ${error}`);
            process.exit(1);
        }
    }
}
async function repl() {
    console.log('TypeLang REPL v1.0.0');
    console.log('Type your TypeLang code and press Enter. Type "exit" to quit.');
    console.log('');
    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '> '
    });
    rl.prompt();
    rl.on('line', async (input) => {
        const trimmed = input.trim();
        if (trimmed === 'exit' || trimmed === 'quit') {
            console.log('Goodbye!');
            process.exit(0);
        }
        if (trimmed === '') {
            rl.prompt();
            return;
        }
        try {
            await run(input);
        }
        catch (error) {
            // Error handling is done in the run function
        }
        rl.prompt();
    });
    rl.on('close', () => {
        console.log('\nGoodbye!');
        process.exit(0);
    });
}
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        await repl();
        return;
    }
    if (args.length === 1) {
        const filename = args[0];
        if (filename === '--help' || filename === '-h') {
            printUsage();
            return;
        }
        if (!filename.endsWith('.tl')) {
            console.error('Error: TypeLang files must have a .tl extension.');
            process.exit(1);
        }
        runFile(filename);
        return;
    }
    console.error('Error: Too many arguments.');
    printUsage();
    process.exit(1);
}
if (require.main === module) {
    main().catch(console.error);
}
//# sourceMappingURL=cli.js.map