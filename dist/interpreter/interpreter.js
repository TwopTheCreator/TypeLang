"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Interpreter = exports.RuntimeError = void 0;
const environment_js_1 = require("./environment.js");
const function_js_1 = require("./function.js");
const builtin_functions_js_1 = require("./builtin-functions.js");
const async_runtime_js_1 = require("./async-runtime.js");
class RuntimeError extends Error {
    constructor(message, line, column) {
        super(message);
        this.line = line;
        this.column = column;
        this.name = 'RuntimeError';
    }
}
exports.RuntimeError = RuntimeError;
class Interpreter {
    constructor() {
        this.isAsync = false;
        this.globals = new environment_js_1.Environment();
        this.environment = this.globals;
        // Built-in functions
        this.defineBuiltins();
    }
    defineBuiltins() {
        // Register all builtin functions
        for (const [name, func] of builtin_functions_js_1.builtinFunctions) {
            this.globals.define(name, func);
        }
    }
    stringify(value) {
        if (value === null)
            return 'null';
        if (typeof value === 'string')
            return value;
        if (typeof value === 'boolean')
            return value.toString();
        if (typeof value === 'number')
            return value.toString();
        if (value instanceof function_js_1.TypeLangFunction)
            return `<function ${value.name}>`;
        return String(value);
    }
    async interpret(program) {
        try {
            for (const statement of program.body) {
                await this.execute(statement);
            }
        }
        catch (error) {
            if (error instanceof RuntimeError) {
                console.error(`Runtime Error at line ${error.line}, column ${error.column}: ${error.message}`);
            }
            else {
                console.error(`Error: ${error}`);
            }
        }
        finally {
            // Clean up async runtime
            async_runtime_js_1.asyncRuntime.close();
        }
    }
    async execute(statement) {
        switch (statement.type) {
            case 'VariableDeclaration':
                await this.executeVariableDeclaration(statement);
                break;
            case 'FunctionDeclaration':
                this.executeFunctionDeclaration(statement);
                break;
            case 'BlockStatement':
                await this.executeBlockStatement(statement);
                break;
            case 'ExpressionStatement':
                await this.evaluate(statement.expression);
                break;
            case 'ReturnStatement':
                await this.executeReturnStatement(statement);
                break;
            case 'IfStatement':
                await this.executeIfStatement(statement);
                break;
            case 'WhileStatement':
                await this.executeWhileStatement(statement);
                break;
            default:
                throw new RuntimeError(`Unknown statement type: ${statement.type}`, statement.position.line, statement.position.column);
        }
    }
    async executeVariableDeclaration(stmt) {
        let value = null;
        if (stmt.initializer) {
            value = await this.evaluate(stmt.initializer);
        }
        this.environment.define(stmt.identifier.name, value);
    }
    executeFunctionDeclaration(stmt) {
        const func = new function_js_1.TypeLangFunction(stmt, this.environment);
        this.environment.define(stmt.name.name, func);
    }
    async executeBlockStatement(stmt) {
        await this.executeBlock(stmt.statements, new environment_js_1.Environment(this.environment));
    }
    async executeBlock(statements, environment) {
        const previous = this.environment;
        try {
            this.environment = environment;
            for (const statement of statements) {
                await this.execute(statement);
            }
        }
        finally {
            this.environment = previous;
        }
    }
    async executeReturnStatement(stmt) {
        let value = null;
        if (stmt.argument) {
            value = await this.evaluate(stmt.argument);
        }
        throw new function_js_1.ReturnException(value);
    }
    async executeIfStatement(stmt) {
        const condition = await this.evaluate(stmt.test);
        if (this.isTruthy(condition)) {
            await this.execute(stmt.consequent);
        }
        else if (stmt.alternate) {
            await this.execute(stmt.alternate);
        }
    }
    async executeWhileStatement(stmt) {
        while (this.isTruthy(await this.evaluate(stmt.test))) {
            await this.execute(stmt.body);
        }
    }
    async evaluate(expression) {
        switch (expression.type) {
            case 'Literal':
                return expression.value;
            case 'Identifier':
                return this.environment.get(expression.name);
            case 'BinaryExpression':
                return await this.evaluateBinaryExpression(expression);
            case 'UnaryExpression':
                return await this.evaluateUnaryExpression(expression);
            case 'CallExpression':
                return await this.evaluateCallExpression(expression);
            case 'AssignmentExpression':
                return await this.evaluateAssignmentExpression(expression);
            default:
                throw new RuntimeError(`Unknown expression type: ${expression.type}`, expression.position.line, expression.position.column);
        }
    }
    async evaluateBinaryExpression(expr) {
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
                throw new RuntimeError('Operands must be two numbers or at least one string', expr.position.line, expr.position.column);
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
                throw new RuntimeError(`Unknown binary operator: ${expr.operator}`, expr.position.line, expr.position.column);
        }
    }
    async evaluateUnaryExpression(expr) {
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
                throw new RuntimeError(`Unknown unary operator: ${expr.operator}`, expr.position.line, expr.position.column);
        }
    }
    async evaluateCallExpression(expr) {
        const callee = await this.evaluate(expr.callee);
        const args = await Promise.all(expr.arguments.map(arg => this.evaluate(arg)));
        if (typeof callee === 'object' && callee !== null && 'call' in callee) {
            // Built-in function
            if (callee.arity !== -1 && args.length !== callee.arity) {
                throw new RuntimeError(`Expected ${callee.arity} arguments but got ${args.length}`, expr.position.line, expr.position.column);
            }
            // Handle async builtin functions
            if (callee.isAsync) {
                return await callee.call(this, args);
            }
            else {
                return callee.call(this, args);
            }
        }
        if (callee instanceof function_js_1.TypeLangFunction) {
            if (args.length !== callee.arity) {
                throw new RuntimeError(`Expected ${callee.arity} arguments but got ${args.length}`, expr.position.line, expr.position.column);
            }
            return await callee.call(this, args);
        }
        throw new RuntimeError('Can only call functions', expr.position.line, expr.position.column);
    }
    async evaluateAssignmentExpression(expr) {
        const value = await this.evaluate(expr.right);
        this.environment.set(expr.left.name, value);
        return value;
    }
    checkNumberOperand(operator, operand, position) {
        if (typeof operand !== 'number') {
            throw new RuntimeError(`Operand must be a number for operator ${operator}`, position.line, position.column);
        }
    }
    checkNumberOperands(operator, left, right, position) {
        if (typeof left !== 'number' || typeof right !== 'number') {
            throw new RuntimeError(`Operands must be numbers for operator ${operator}`, position.line, position.column);
        }
    }
    isTruthy(value) {
        if (value === null || value === undefined)
            return false;
        if (typeof value === 'boolean')
            return value;
        if (typeof value === 'number')
            return value !== 0;
        if (typeof value === 'string')
            return value.length > 0;
        return true;
    }
    isEqual(a, b) {
        if (a === null && b === null)
            return true;
        if (a === null || b === null)
            return false;
        return a === b;
    }
}
exports.Interpreter = Interpreter;
//# sourceMappingURL=interpreter.js.map