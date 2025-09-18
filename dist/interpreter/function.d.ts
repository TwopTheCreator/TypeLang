import { FunctionDeclaration } from '../types/ast.js';
import { Environment } from './environment.js';
import { Interpreter } from './interpreter.js';
export declare class TypeLangFunction {
    private declaration;
    private closure;
    constructor(declaration: FunctionDeclaration, closure: Environment);
    call(interpreter: Interpreter, args: any[]): any;
    get name(): string;
    get arity(): number;
}
export declare class ReturnException extends Error {
    value: any;
    constructor(value: any);
}
//# sourceMappingURL=function.d.ts.map