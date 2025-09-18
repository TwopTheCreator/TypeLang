import { Interpreter } from './interpreter.js';
export interface BuiltinFunction {
    call: (interpreter: Interpreter, args: any[]) => any;
    arity: number;
    isAsync?: boolean;
}
export declare const builtinFunctions: Map<string, BuiltinFunction>;
//# sourceMappingURL=builtin-functions.d.ts.map