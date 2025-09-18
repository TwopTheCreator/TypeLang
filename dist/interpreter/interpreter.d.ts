import { Program, Statement } from '../types/ast.js';
import { Environment } from './environment.js';
export declare class RuntimeError extends Error {
    line: number;
    column: number;
    constructor(message: string, line: number, column: number);
}
export declare class Interpreter {
    private globals;
    private environment;
    private isAsync;
    constructor();
    private defineBuiltins;
    stringify(value: any): string;
    interpret(program: Program): Promise<void>;
    private execute;
    private executeVariableDeclaration;
    private executeFunctionDeclaration;
    private executeBlockStatement;
    executeBlock(statements: Statement[], environment: Environment): Promise<void>;
    private executeReturnStatement;
    private executeIfStatement;
    private executeWhileStatement;
    private evaluate;
    private evaluateBinaryExpression;
    private evaluateUnaryExpression;
    private evaluateCallExpression;
    private evaluateAssignmentExpression;
    private checkNumberOperand;
    private checkNumberOperands;
    private isTruthy;
    private isEqual;
}
//# sourceMappingURL=interpreter.d.ts.map