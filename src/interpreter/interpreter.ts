import {
  Program, Statement, Expression, VariableDeclaration, FunctionDeclaration,
  BlockStatement, ExpressionStatement, ReturnStatement, IfStatement,
  WhileStatement, Identifier, Literal, BinaryExpression, UnaryExpression,
  CallExpression, AssignmentExpression
} from '../types/ast.js';
import { Environment } from './environment.js';
import { TypeLangFunction, ReturnException } from './function.js';
import { builtinFunctions } from './builtin-functions.js';
import { asyncRuntime } from './async-runtime.js';

export class RuntimeError extends Error {
  constructor(message: string, public line: number, public column: number) {
    super(message);
    this.name = 'RuntimeError';
  }
}

export class Interpreter {
  private globals: Environment;
  private environment: Environment;
  private isAsync: boolean = false;

  constructor() {
    this.globals = new Environment();
    this.environment = this.globals;

    // Built-in functions
    this.defineBuiltins();
  }

  private defineBuiltins(): void {
    // Register all builtin functions
    for (const [name, func] of builtinFunctions) {
      this.globals.define(name, func);
    }
  }

  public stringify(value: any): string {
    if (value === null) return 'null';
    if (typeof value === 'string') return value;
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'number') return value.toString();
    if (value instanceof TypeLangFunction) return `<function ${value.name}>`;
    return String(value);
  }

  public async interpret(program: Program): Promise<void> {
    try {
      for (const statement of program.body) {
        await this.execute(statement);
      }
    } catch (error) {
      if (error instanceof RuntimeError) {
        console.error(`Runtime Error at line ${error.line}, column ${error.column}: ${error.message}`);
      } else {
        console.error(`Error: ${error}`);
      }
    } finally {
      // Clean up async runtime
      asyncRuntime.close();
    }
  }

  private async execute(statement: Statement): Promise<void> {
    switch (statement.type) {
      case 'VariableDeclaration':
        await this.executeVariableDeclaration(statement as VariableDeclaration);
        break;
      case 'FunctionDeclaration':
        this.executeFunctionDeclaration(statement as FunctionDeclaration);
        break;
      case 'BlockStatement':
        await this.executeBlockStatement(statement as BlockStatement);
        break;
      case 'ExpressionStatement':
        await this.evaluate((statement as ExpressionStatement).expression);
        break;
      case 'ReturnStatement':
        await this.executeReturnStatement(statement as ReturnStatement);
        break;
      case 'IfStatement':
        await this.executeIfStatement(statement as IfStatement);
        break;
      case 'WhileStatement':
        await this.executeWhileStatement(statement as WhileStatement);
        break;
      default:
        throw new RuntimeError(
          `Unknown statement type: ${statement.type}`,
          statement.position.line,
          statement.position.column
        );
    }
  }

  private async executeVariableDeclaration(stmt: VariableDeclaration): Promise<void> {
    let value: any = null;
    
    if (stmt.initializer) {
      value = await this.evaluate(stmt.initializer);
    }

    this.environment.define(stmt.identifier.name, value);
  }

  private executeFunctionDeclaration(stmt: FunctionDeclaration): void {
    const func = new TypeLangFunction(stmt, this.environment);
    this.environment.define(stmt.name.name, func);
  }

  private async executeBlockStatement(stmt: BlockStatement): Promise<void> {
    await this.executeBlock(stmt.statements, new Environment(this.environment));
  }

  public async executeBlock(statements: Statement[], environment: Environment): Promise<void> {
    const previous = this.environment;
    
    try {
      this.environment = environment;
      
      for (const statement of statements) {
        await this.execute(statement);
      }
    } finally {
      this.environment = previous;
    }
  }

  private async executeReturnStatement(stmt: ReturnStatement): Promise<void> {
    let value: any = null;
    
    if (stmt.argument) {
      value = await this.evaluate(stmt.argument);
    }

    throw new ReturnException(value);
  }

  private async executeIfStatement(stmt: IfStatement): Promise<void> {
    const condition = await this.evaluate(stmt.test);
    
    if (this.isTruthy(condition)) {
      await this.execute(stmt.consequent);
    } else if (stmt.alternate) {
      await this.execute(stmt.alternate);
    }
  }

  private async executeWhileStatement(stmt: WhileStatement): Promise<void> {
    while (this.isTruthy(await this.evaluate(stmt.test))) {
      await this.execute(stmt.body);
    }
  }

  private async evaluate(expression: Expression): Promise<any> {
    switch (expression.type) {
      case 'Literal':
        return (expression as Literal).value;
      
      case 'Identifier':
        return this.environment.get((expression as Identifier).name);
      
      case 'BinaryExpression':
        return await this.evaluateBinaryExpression(expression as BinaryExpression);
      
      case 'UnaryExpression':
        return await this.evaluateUnaryExpression(expression as UnaryExpression);
      
      case 'CallExpression':
        return await this.evaluateCallExpression(expression as CallExpression);
      
      case 'AssignmentExpression':
        return await this.evaluateAssignmentExpression(expression as AssignmentExpression);
      
      default:
        throw new RuntimeError(
          `Unknown expression type: ${expression.type}`,
          expression.position.line,
          expression.position.column
        );
    }
  }

  private async evaluateBinaryExpression(expr: BinaryExpression): Promise<any> {
    const left = await this.evaluate(expr.left);
    const right = await this.evaluate(expr.right);

    switch (expr.operator) {
      case '+':
        if (typeof left === 'number' && typeof right === 'number') {
          return left + right;
        }
        if (typeof left === 'string' || typeof right === 'string') {
          return this.stringify(left) + this.stringify(right);
        }
        throw new RuntimeError(
          'Operands must be two numbers or at least one string',
          expr.position.line,
          expr.position.column
        );
      
      case '-':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left - right;
      
      case '*':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left * right;
      
      case '/':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        if (right === 0) {
          throw new RuntimeError('Division by zero', expr.position.line, expr.position.column);
        }
        return left / right;
      
      case '%':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left % right;
      
      case '==':
        return this.isEqual(left, right);
      
      case '!=':
        return !this.isEqual(left, right);
      
      case '<':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left < right;
      
      case '<=':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left <= right;
      
      case '>':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left > right;
      
      case '>=':
        this.checkNumberOperands(expr.operator, left, right, expr.position);
        return left >= right;
      
      case '&&':
        return this.isTruthy(left) && this.isTruthy(right);
      
      case '||':
        return this.isTruthy(left) || this.isTruthy(right);
      
      default:
        throw new RuntimeError(
          `Unknown binary operator: ${expr.operator}`,
          expr.position.line,
          expr.position.column
        );
    }
  }

  private async evaluateUnaryExpression(expr: UnaryExpression): Promise<any> {
    const operand = await this.evaluate(expr.argument);

    switch (expr.operator) {
      case '-':
        this.checkNumberOperand(expr.operator, operand, expr.position);
        return -operand;
      
      case '+':
        this.checkNumberOperand(expr.operator, operand, expr.position);
        return +operand;
      
      case '!':
        return !this.isTruthy(operand);
      
      default:
        throw new RuntimeError(
          `Unknown unary operator: ${expr.operator}`,
          expr.position.line,
          expr.position.column
        );
    }
  }

  private async evaluateCallExpression(expr: CallExpression): Promise<any> {
    const callee = await this.evaluate(expr.callee);

    const args = await Promise.all(expr.arguments.map(arg => this.evaluate(arg)));

    if (typeof callee === 'object' && callee !== null && 'call' in callee) {
      // Built-in function
      if (callee.arity !== -1 && args.length !== callee.arity) {
        throw new RuntimeError(
          `Expected ${callee.arity} arguments but got ${args.length}`,
          expr.position.line,
          expr.position.column
        );
      }
      
      // Handle async builtin functions
      if (callee.isAsync) {
        return await callee.call(this, args);
      } else {
        return callee.call(this, args);
      }
    }

    if (callee instanceof TypeLangFunction) {
      if (args.length !== callee.arity) {
        throw new RuntimeError(
          `Expected ${callee.arity} arguments but got ${args.length}`,
          expr.position.line,
          expr.position.column
        );
      }
      return await callee.call(this, args);
    }

    throw new RuntimeError(
      'Can only call functions',
      expr.position.line,
      expr.position.column
    );
  }

  private async evaluateAssignmentExpression(expr: AssignmentExpression): Promise<any> {
    const value = await this.evaluate(expr.right);
    this.environment.set(expr.left.name, value);
    return value;
  }

  private checkNumberOperand(operator: string, operand: any, position: { line: number; column: number }): void {
    if (typeof operand !== 'number') {
      throw new RuntimeError(
        `Operand must be a number for operator ${operator}`,
        position.line,
        position.column
      );
    }
  }

  private checkNumberOperands(operator: string, left: any, right: any, position: { line: number; column: number }): void {
    if (typeof left !== 'number' || typeof right !== 'number') {
      throw new RuntimeError(
        `Operands must be numbers for operator ${operator}`,
        position.line,
        position.column
      );
    }
  }

  private isTruthy(value: any): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') return value.length > 0;
    return true;
  }

  private isEqual(a: any, b: any): boolean {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a === b;
  }
}