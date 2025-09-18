"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncRuntime = exports.AsyncRuntime = void 0;
const readline = __importStar(require("readline"));
class AsyncRuntime {
    constructor() {
        this.inputQueue = [];
        this.isProcessing = false;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }
    async getInput(prompt = '') {
        return new Promise((resolve) => {
            this.inputQueue.push({ resolve, prompt });
            this.processQueue();
        });
    }
    async processQueue() {
        if (this.isProcessing || this.inputQueue.length === 0) {
            return;
        }
        this.isProcessing = true;
        while (this.inputQueue.length > 0) {
            const { resolve, prompt } = this.inputQueue.shift();
            const input = await new Promise((resolveInput) => {
                this.rl.question(prompt, (answer) => {
                    resolveInput(answer);
                });
            });
            resolve(input);
        }
        this.isProcessing = false;
    }
    close() {
        this.rl.close();
    }
}
exports.AsyncRuntime = AsyncRuntime;
// Global async runtime instance
exports.asyncRuntime = new AsyncRuntime();
//# sourceMappingURL=async-runtime.js.map