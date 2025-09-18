"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.builtinFunctions = void 0;
const async_runtime_js_1 = require("./async-runtime.js");
exports.builtinFunctions = new Map([
    // Print function - supports multiple arguments
    ['print', {
            call: (interpreter, args) => {
                const values = args.map(arg => interpreter.stringify(arg));
                console.log(...values);
                return null;
            },
            arity: -1 // Variable number of arguments
        }],
    // Async input function with full implementation
    ['input', {
            call: async (interpreter, args) => {
                const prompt = args.length > 0 ? interpreter.stringify(args[0]) : '';
                try {
                    const result = await async_runtime_js_1.asyncRuntime.getInput(prompt);
                    return result;
                }
                catch (error) {
                    console.error('Input error:', error);
                    return '';
                }
            },
            arity: -1, // 0 or 1 arguments
            isAsync: true
        }],
    // Type checking functions
    ['typeof', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('typeof expects exactly 1 argument');
                }
                const value = args[0];
                if (value === null)
                    return 'null';
                return typeof value;
            },
            arity: 1
        }],
    // String conversion
    ['toString', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('toString expects exactly 1 argument');
                }
                return interpreter.stringify(args[0]);
            },
            arity: 1
        }],
    // Number conversion
    ['toNumber', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('toNumber expects exactly 1 argument');
                }
                const value = args[0];
                if (typeof value === 'number')
                    return value;
                if (typeof value === 'string') {
                    const num = parseFloat(value);
                    return isNaN(num) ? 0 : num;
                }
                if (typeof value === 'boolean')
                    return value ? 1 : 0;
                return 0;
            },
            arity: 1
        }],
    // Array length
    ['length', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('length expects exactly 1 argument');
                }
                const value = args[0];
                if (typeof value === 'string')
                    return value.length;
                if (Array.isArray(value))
                    return value.length;
                return 0;
            },
            arity: 1
        }],
    // Math functions
    ['abs', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('abs expects exactly 1 argument');
                }
                const value = args[0];
                if (typeof value !== 'number') {
                    throw new Error('abs expects a number argument');
                }
                return Math.abs(value);
            },
            arity: 1
        }],
    ['sqrt', {
            call: (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('sqrt expects exactly 1 argument');
                }
                const value = args[0];
                if (typeof value !== 'number') {
                    throw new Error('sqrt expects a number argument');
                }
                return Math.sqrt(value);
            },
            arity: 1
        }],
    ['pow', {
            call: (interpreter, args) => {
                if (args.length !== 2) {
                    throw new Error('pow expects exactly 2 arguments');
                }
                const base = args[0];
                const exponent = args[1];
                if (typeof base !== 'number' || typeof exponent !== 'number') {
                    throw new Error('pow expects number arguments');
                }
                return Math.pow(base, exponent);
            },
            arity: 2
        }],
    // Random number generation
    ['random', {
            call: (interpreter, args) => {
                if (args.length === 0) {
                    return Math.random();
                }
                else if (args.length === 1) {
                    const max = args[0];
                    if (typeof max !== 'number') {
                        throw new Error('random expects a number argument');
                    }
                    return Math.floor(Math.random() * max);
                }
                else if (args.length === 2) {
                    const min = args[0];
                    const max = args[1];
                    if (typeof min !== 'number' || typeof max !== 'number') {
                        throw new Error('random expects number arguments');
                    }
                    return Math.floor(Math.random() * (max - min + 1)) + min;
                }
                else {
                    throw new Error('random expects 0, 1, or 2 arguments');
                }
            },
            arity: -1
        }],
    // Time functions
    ['time', {
            call: (interpreter, args) => {
                return Date.now();
            },
            arity: 0
        }],
    // Sleep function (async)
    ['sleep', {
            call: async (interpreter, args) => {
                if (args.length !== 1) {
                    throw new Error('sleep expects exactly 1 argument');
                }
                const ms = args[0];
                if (typeof ms !== 'number') {
                    throw new Error('sleep expects a number argument (milliseconds)');
                }
                await new Promise(resolve => setTimeout(resolve, ms));
                return null;
            },
            arity: 1,
            isAsync: true
        }]
]);
//# sourceMappingURL=builtin-functions.js.map