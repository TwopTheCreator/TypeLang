"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnException = exports.TypeLangFunction = void 0;
const environment_js_1 = require("./environment.js");
class TypeLangFunction {
    constructor(declaration, closure) {
        this.declaration = declaration;
        this.closure = closure;
    }
    call(interpreter, args) {
    }
    async call(interpreter, args) {
        const environment = new environment_js_1.Environment(this.closure);
        // Bind parameters to arguments
        for (let i = 0; i < this.declaration.parameters.length; i++) {
            environment.define(this.declaration.parameters[i].name, args[i] || null);
        }
        try {
            await interpreter.executeBlock(this.declaration.body.statements, environment);
        }
        catch (error) {
            if (error instanceof ReturnException) {
                return error.value;
            }
            throw error;
        }
        return null;
    }
    get name() {
        return this.declaration.name.name;
    }
    get arity() {
        return this.declaration.parameters.length;
    }
}
exports.TypeLangFunction = TypeLangFunction;
class ReturnException extends Error {
    constructor(value) {
        super();
        this.value = value;
    }
}
exports.ReturnException = ReturnException;
//# sourceMappingURL=function.js.map