import { Token } from '../types/token.js';
export declare class Lexer {
    private input;
    private position;
    private line;
    private column;
    constructor(input: string);
    private readonly keywords;
    private currentChar;
    private peekChar;
    private advance;
    private skipWhitespace;
    private readNumber;
    private readString;
    private readIdentifier;
    tokenize(): Token[];
}
//# sourceMappingURL=lexer.d.ts.map