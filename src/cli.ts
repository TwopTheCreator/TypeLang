#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import { Lexer } from './lexer/lexer.js';
import { Parser, ParseError } from './parser/parser.js';
import { Interpreter, RuntimeError } from './interpreter/interpreter.js';

function printUsage(): void {
  console.log('Usage: typelang [file.tl]');
  console.log('  file.tl    TypeLang source file to execute');
  console.log('');
  console.log('If no file is provided, TypeLang will run in REPL mode.');
}

function runFile(filename: string): void {
  if (!fs.existsSync(filename)) {
    console.error(`Error: File '${filename}' does not exist.`);
    process.exit(1);
  }

  const source = fs.readFileSync(filename, 'utf-8');
  run(source, filename);
}

async function run(source: string, filename?: string): Promise<void> {
  try {
    // Lexical analysis
    const lexer = new Lexer(source);
    const tokens = lexer.tokenize();

    // Parsing
    const parser = new Parser(tokens);
    const ast = parser.parse();

    // Interpretation
    const interpreter = new Interpreter();
    await interpreter.interpret(ast);
  } catch (error) {
    if (error instanceof ParseError) {
      console.error(`Parse Error in ${filename || '<input>'}:${error.line}:${error.column}: ${error.message}`);
      process.exit(1);
    } else if (error instanceof RuntimeError) {
      console.error(`Runtime Error in ${filename || '<input>'}:${error.line}:${error.column}: ${error.message}`);
      process.exit(1);
    } else {
      console.error(`Error: ${error}`);
      process.exit(1);
    }
  }
}

async function repl(): Promise<void> {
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

  rl.on('line', async (input: string) => {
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
    } catch (error) {
      // Error handling is done in the run function
    }

    rl.prompt();
  });

  rl.on('close', () => {
    console.log('\nGoodbye!');
    process.exit(0);
  });
}

async function main(): Promise<void> {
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