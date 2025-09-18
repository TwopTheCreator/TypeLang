"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lexer = void 0;
const token_js_1 = require("../types/token.js");
class Lexer {
    constructor(input) {
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.keywords = new Map([
            ['let', token_js_1.TokenType.LET],
            ['const', token_js_1.TokenType.CONST],
            ['function', token_js_1.TokenType.FUNCTION],
            ['if', token_js_1.TokenType.IF],
            ['else', token_js_1.TokenType.ELSE],
            ['while', token_js_1.TokenType.WHILE],
            ['for', token_js_1.TokenType.FOR],
            ['return', token_js_1.TokenType.RETURN],
            ['true', token_js_1.TokenType.TRUE],
            ['false', token_js_1.TokenType.FALSE],
            ['null', token_js_1.TokenType.NULL],
        ]);
        this.input = input;
    }
    currentChar() {
        if (this.position >= this.input.length) {
            return null;
        }
        return this.input[this.position];
    }
    peekChar(offset = 1) {
        const pos = this.position + offset;
        if (pos >= this.input.length) {
            return null;
        }
        return this.input[pos];
    }
    advance() {
        if (this.currentChar() === '\n') {
            this.line++;
            this.column = 1;
        }
        else {
            this.column++;
        }
        this.position++;
    }
    skipWhitespace() {
        while (this.currentChar() && /\s/.test(this.currentChar()) && this.currentChar() !== '\n') {
            this.advance();
        }
    }
    readNumber() {
        let value = '';
        while (this.currentChar() && /[\d.]/.test(this.currentChar())) {
            value += this.currentChar();
            this.advance();
        }
        return value;
    }
    readString() {
        let value = '';
        const quote = this.currentChar(); // " or '
        this.advance(); // Skip opening quote
        while (this.currentChar() && this.currentChar() !== quote) {
            if (this.currentChar() === '\\') {
                this.advance();
                const escaped = this.currentChar();
                switch (escaped) {
                    case 'n':
                        value += '\n';
                        break;
                    case 't':
                        value += '\t';
                        break;
                    case 'r':
                        value += '\r';
                        break;
                    case '\\':
                        value += '\\';
                        break;
                    case '"':
                        value += '"';
                        break;
                    case "'":
                        value += "'";
                        break;
                    default: value += escaped;
                }
            }
            else {
                value += this.currentChar();
            }
            this.advance();
        }
        if (this.currentChar() === quote) {
            this.advance(); // Skip closing quote
        }
        return value;
    }
    readIdentifier() {
        let value = '';
        while (this.currentChar() && /[a-zA-Z0-9_]/.test(this.currentChar())) {
            value += this.currentChar();
            this.advance();
        }
        return value;
    }
    tokenize() {
        const tokens = [];
        while (this.position < this.input.length) {
            const char = this.currentChar();
            const line = this.line;
            const column = this.column;
            if (!char)
                break;
            // Skip whitespace (except newlines)
            if (/\s/.test(char) && char !== '\n') {
                this.skipWhitespace();
                continue;
            }
            // Newline
            if (char === '\n') {
                tokens.push({ type: token_js_1.TokenType.NEWLINE, value: char, line, column });
                this.advance();
                continue;
            }
            // Numbers
            if (/\d/.test(char)) {
                const value = this.readNumber();
                tokens.push({ type: token_js_1.TokenType.NUMBER, value, line, column });
                continue;
            }
            // Strings
            if (char === '"' || char === "'") {
                const value = this.readString();
                tokens.push({ type: token_js_1.TokenType.STRING, value, line, column });
                continue;
            }
            // Identifiers and keywords
            if (/[a-zA-Z_]/.test(char)) {
                const value = this.readIdentifier();
                const tokenType = this.keywords.get(value) || token_js_1.TokenType.IDENTIFIER;
                tokens.push({ type: tokenType, value, line, column });
                continue;
            }
            // Two-character operators
            if (char === '=' && this.peekChar() === '=') {
                tokens.push({ type: token_js_1.TokenType.EQUALS, value: '==', line, column });
                this.advance();
                this.advance();
                continue;
            }
            if (char === '!' && this.peekChar() === '=') {
                tokens.push({ type: token_js_1.TokenType.NOT_EQUALS, value: '!=', line, column });
                this.advance();
                this.advance();
                continue;
            }
            if (char === '<' && this.peekChar() === '=') {
                tokens.push({ type: token_js_1.TokenType.LESS_THAN_EQUAL, value: '<=', line, column });
                this.advance();
                this.advance();
                continue;
            }
            if (char === '>' && this.peekChar() === '=') {
                tokens.push({ type: token_js_1.TokenType.GREATER_THAN_EQUAL, value: '>=', line, column });
                this.advance();
                this.advance();
                continue;
            }
            if (char === '&' && this.peekChar() === '&') {
                tokens.push({ type: token_js_1.TokenType.AND, value: '&&', line, column });
                this.advance();
                this.advance();
                continue;
            }
            if (char === '|' && this.peekChar() === '|') {
                tokens.push({ type: token_js_1.TokenType.OR, value: '||', line, column });
                this.advance();
                this.advance();
                continue;
            }
            // Single-character tokens
            const singleCharTokens = {
                '+': token_js_1.TokenType.PLUS,
                '-': token_js_1.TokenType.MINUS,
                '*': token_js_1.TokenType.MULTIPLY,
                '/': token_js_1.TokenType.DIVIDE,
                '%': token_js_1.TokenType.MODULO,
                '=': token_js_1.TokenType.ASSIGN,
                '<': token_js_1.TokenType.LESS_THAN,
                '>': token_js_1.TokenType.GREATER_THAN,
                '!': token_js_1.TokenType.NOT,
                ';': token_js_1.TokenType.SEMICOLON,
                ',': token_js_1.TokenType.COMMA,
                '.': token_js_1.TokenType.DOT,
                ':': token_js_1.TokenType.COLON,
                '(': token_js_1.TokenType.LEFT_PAREN,
                ')': token_js_1.TokenType.RIGHT_PAREN,
                '{': token_js_1.TokenType.LEFT_BRACE,
                '}': token_js_1.TokenType.RIGHT_BRACE,
                '[': token_js_1.TokenType.LEFT_BRACKET,
                ']': token_js_1.TokenType.RIGHT_BRACKET,
            };
            if (char in singleCharTokens) {
                tokens.push({ type: singleCharTokens[char], value: char, line, column });
                this.advance();
                continue;
            }
            // Unknown character
            tokens.push({ type: token_js_1.TokenType.UNKNOWN, value: char, line, column });
            this.advance();
        }
        tokens.push({ type: token_js_1.TokenType.EOF, value: '', line: this.line, column: this.column });
        return tokens;
    }
}
exports.Lexer = Lexer;
//# sourceMappingURL=lexer.js.map