import { FunctionDeclaration, Identifier } from '../types/ast.js';
import { Environment } from './environment.js';
import { Interpreter } from './interpreter.js';

export class TypeLangFunction {
  private declaration: FunctionDeclaration;
  private closure: Environment;

  constructor(declaration: FunctionDeclaration, closure: Environment) {
    this.declaration = declaration;
    this.closure = closure;
  }

  public call(interpreter: Interpreter, args: any[]): any {
  }
  public async call(interpreter: Interpreter, args: any[]): Promise<any> {
    const environment = new Environment(this.closure);

    // Bind parameters to arguments
    for (let i = 0; i < this.declaration.parameters.length; i++) {
      environment.define(
        this.declaration.parameters[i].name,
        args[i] || null
      );
    }

    try {
      await interpreter.executeBlock(this.declaration.body.statements, environment);
    } catch (error) {
      if (error instanceof ReturnException) {
        return error.value;
      }
      throw error;
    }

    return null;
  }

  public get name(): string {
    return this.declaration.name.name;
  }

  public get arity(): number {
    return this.declaration.parameters.length;
  }
}

export class ReturnException extends Error {
  public value: any;

  constructor(value: any) {
    super();
    this.value = value;
  }
}