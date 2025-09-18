export declare class AsyncRuntime {
    private rl;
    private inputQueue;
    private isProcessing;
    constructor();
    getInput(prompt?: string): Promise<string>;
    private processQueue;
    close(): void;
}
export declare const asyncRuntime: AsyncRuntime;
//# sourceMappingURL=async-runtime.d.ts.map