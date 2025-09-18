export declare class Environment {
    private values;
    private parent;
    constructor(parent?: Environment);
    define(name: string, value: any): void;
    get(name: string): any;
    set(name: string, value: any): void;
    has(name: string): boolean;
}
//# sourceMappingURL=environment.d.ts.map