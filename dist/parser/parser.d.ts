import { Token } from '../types/token.js';
import { Program } from '../types/ast.js';
export declare class ParseError extends Error {
    line: number;
    column: number;
    constructor(message: string, line: number, column: number);
}
export declare class Parser {
    private tokens;
    private position;
    constructor(tokens: Token[]);
    private currentToken;
    private peekToken;
    private advance;
    private expect;
    private match;
    parse(): Program;
    private parseStatement;
    private parseVariableDeclaration;
    private parseFunctionDeclaration;
    private parseBlockStatement;
    private parseIfStatement;
    private parseWhileStatement;
    private parseReturnStatement;
    private parseExpressionStatement;
    private parseExpression;
    private parseAssignment;
    private parseLogicalOr;
    private parseLogicalAnd;
    private parseEquality;
    private parseComparison;
    private parseTerm;
    private parseFactor;
    private parseUnary;
    private parseCall;
    private parsePrimary;
    private parseIdentifier;
}
//# sourceMappingURL=parser.d.ts.map