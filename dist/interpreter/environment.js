"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Environment = void 0;
class Environment {
    constructor(parent) {
        this.values = new Map();
        this.parent = null;
        this.parent = parent || null;
    }
    define(name, value) {
        this.values.set(name, value);
    }
    get(name) {
        if (this.values.has(name)) {
            return this.values.get(name);
        }
        if (this.parent) {
            return this.parent.get(name);
        }
        throw new Error(`Undefined variable '${name}'`);
    }
    set(name, value) {
        if (this.values.has(name)) {
            this.values.set(name, value);
            return;
        }
        if (this.parent) {
            this.parent.set(name, value);
            return;
        }
        throw new Error(`Undefined variable '${name}'`);
    }
    has(name) {
        return this.values.has(name) || (this.parent ? this.parent.has(name) : false);
    }
}
exports.Environment = Environment;
//# sourceMappingURL=environment.js.map