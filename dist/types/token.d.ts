export declare enum TokenType {
    NUMBER = "NUMBER",
    STRING = "STRING",
    BOOLEAN = "BOOLEAN",
    IDENTIFIER = "IDENTIFIER",
    LET = "LET",
    CONST = "CONST",
    FUNCTION = "FUNCTION",
    IF = "IF",
    ELSE = "ELSE",
    WHILE = "WHILE",
    FOR = "FOR",
    RETURN = "RETURN",
    TRUE = "TRUE",
    FALSE = "FALSE",
    NULL = "NULL",
    PLUS = "PLUS",
    MINUS = "MINUS",
    MULTIPLY = "MULTIPLY",
    DIVIDE = "DIVIDE",
    MODULO = "MODULO",
    ASSIGN = "ASSIGN",
    EQUALS = "EQUALS",
    NOT_EQUALS = "NOT_EQUALS",
    LESS_THAN = "LESS_THAN",
    LESS_THAN_EQUAL = "LESS_THAN_EQUAL",
    GREATER_THAN = "GREATER_THAN",
    GREATER_THAN_EQUAL = "GREATER_THAN_EQUAL",
    AND = "AND",
    OR = "OR",
    NOT = "NOT",
    SEMICOLON = "SEMICOLON",
    COMMA = "COMMA",
    DOT = "DOT",
    COLON = "COLON",
    LEFT_PAREN = "LEFT_PAREN",
    RIGHT_PAREN = "RIGHT_PAREN",
    LEFT_BRACE = "LEFT_BRACE",
    RIGHT_BRACE = "RIGHT_BRACE",
    LEFT_BRACKET = "LEFT_BRACKET",
    RIGHT_BRACKET = "RIGHT_BRACKET",
    NEWLINE = "NEWLINE",
    EOF = "EOF",
    UNKNOWN = "UNKNOWN"
}
export interface Token {
    type: TokenType;
    value: string;
    line: number;
    column: number;
}
export interface Position {
    line: number;
    column: number;
}
//# sourceMappingURL=token.d.ts.map