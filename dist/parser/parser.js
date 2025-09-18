"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = exports.ParseError = void 0;
const token_js_1 = require("../types/token.js");
class ParseError extends Error {
    constructor(message, line, column) {
        super(message);
        this.line = line;
        this.column = column;
        this.name = 'ParseError';
    }
}
exports.ParseError = ParseError;
class Parser {
    constructor(tokens) {
        this.position = 0;
        this.tokens = tokens.filter(token => token.type !== token_js_1.TokenType.NEWLINE);
    }
    currentToken() {
        return this.tokens[this.position] || this.tokens[this.tokens.length - 1];
    }
    peekToken(offset = 1) {
        const pos = this.position + offset;
        return this.tokens[pos] || this.tokens[this.tokens.length - 1];
    }
    advance() {
        const token = this.currentToken();
        if (this.position < this.tokens.length - 1) {
            this.position++;
        }
        return token;
    }
    expect(tokenType) {
        const token = this.currentToken();
        if (token.type !== tokenType) {
            throw new ParseError(`Expected ${tokenType}, got ${token.type}`, token.line, token.column);
        }
        return this.advance();
    }
    match(...tokenTypes) {
        return tokenTypes.includes(this.currentToken().type);
    }
    parse() {
        const statements = [];
        while (!this.match(token_js_1.TokenType.EOF)) {
            statements.push(this.parseStatement());
        }
        return {
            type: 'Program',
            body: statements,
            position: { line: 1, column: 1 }
        };
    }
    parseStatement() {
        const token = this.currentToken();
        switch (token.type) {
            case token_js_1.TokenType.LET:
            case token_js_1.TokenType.CONST:
                return this.parseVariableDeclaration();
            case token_js_1.TokenType.FUNCTION:
                return this.parseFunctionDeclaration();
            case token_js_1.TokenType.IF:
                return this.parseIfStatement();
            case token_js_1.TokenType.WHILE:
                return this.parseWhileStatement();
            case token_js_1.TokenType.RETURN:
                return this.parseReturnStatement();
            case token_js_1.TokenType.LEFT_BRACE:
                return this.parseBlockStatement();
            default:
                return this.parseExpressionStatement();
        }
    }
    parseVariableDeclaration() {
        const token = this.advance();
        const kind = token.value;
        const identifier = this.parseIdentifier();
        let initializer;
        if (this.match(token_js_1.TokenType.ASSIGN)) {
            this.advance(); // consume '='
            initializer = this.parseExpression();
        }
        if (this.match(token_js_1.TokenType.SEMICOLON)) {
            this.advance();
        }
        return {
            type: 'VariableDeclaration',
            kind,
            identifier,
            initializer,
            position: { line: token.line, column: token.column }
        };
    }
    parseFunctionDeclaration() {
        const token = this.advance(); // consume 'function'
        const name = this.parseIdentifier();
        this.expect(token_js_1.TokenType.LEFT_PAREN);
        const parameters = [];
        while (!this.match(token_js_1.TokenType.RIGHT_PAREN)) {
            parameters.push(this.parseIdentifier());
            if (this.match(token_js_1.TokenType.COMMA)) {
                this.advance();
            }
        }
        this.expect(token_js_1.TokenType.RIGHT_PAREN);
        const body = this.parseBlockStatement();
        return {
            type: 'FunctionDeclaration',
            name,
            parameters,
            body,
            position: { line: token.line, column: token.column }
        };
    }
    parseBlockStatement() {
        const token = this.expect(token_js_1.TokenType.LEFT_BRACE);
        const statements = [];
        while (!this.match(token_js_1.TokenType.RIGHT_BRACE) && !this.match(token_js_1.TokenType.EOF)) {
            statements.push(this.parseStatement());
        }
        this.expect(token_js_1.TokenType.RIGHT_BRACE);
        return {
            type: 'BlockStatement',
            statements,
            position: { line: token.line, column: token.column }
        };
    }
    parseIfStatement() {
        const token = this.advance(); // consume 'if'
        this.expect(token_js_1.TokenType.LEFT_PAREN);
        const test = this.parseExpression();
        this.expect(token_js_1.TokenType.RIGHT_PAREN);
        const consequent = this.parseStatement();
        let alternate;
        if (this.match(token_js_1.TokenType.ELSE)) {
            this.advance();
            alternate = this.parseStatement();
        }
        return {
            type: 'IfStatement',
            test,
            consequent,
            alternate,
            position: { line: token.line, column: token.column }
        };
    }
    parseWhileStatement() {
        const token = this.advance(); // consume 'while'
        this.expect(token_js_1.TokenType.LEFT_PAREN);
        const test = this.parseExpression();
        this.expect(token_js_1.TokenType.RIGHT_PAREN);
        const body = this.parseStatement();
        return {
            type: 'WhileStatement',
            test,
            body,
            position: { line: token.line, column: token.column }
        };
    }
    parseReturnStatement() {
        const token = this.advance(); // consume 'return'
        let argument;
        if (!this.match(token_js_1.TokenType.SEMICOLON)) {
            argument = this.parseExpression();
        }
        if (this.match(token_js_1.TokenType.SEMICOLON)) {
            this.advance();
        }
        return {
            type: 'ReturnStatement',
            argument,
            position: { line: token.line, column: token.column }
        };
    }
    parseExpressionStatement() {
        const expression = this.parseExpression();
        if (this.match(token_js_1.TokenType.SEMICOLON)) {
            this.advance();
        }
        return {
            type: 'ExpressionStatement',
            expression,
            position: expression.position
        };
    }
    parseExpression() {
        return this.parseAssignment();
    }
    parseAssignment() {
        let expr = this.parseLogicalOr();
        if (this.match(token_js_1.TokenType.ASSIGN)) {
            const operator = this.advance();
            const right = this.parseAssignment();
            if (expr.type !== 'Identifier') {
                throw new ParseError('Invalid assignment target', operator.line, operator.column);
            }
            return {
                type: 'AssignmentExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseLogicalOr() {
        let expr = this.parseLogicalAnd();
        while (this.match(token_js_1.TokenType.OR)) {
            const operator = this.advance();
            const right = this.parseLogicalAnd();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseLogicalAnd() {
        let expr = this.parseEquality();
        while (this.match(token_js_1.TokenType.AND)) {
            const operator = this.advance();
            const right = this.parseEquality();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseEquality() {
        let expr = this.parseComparison();
        while (this.match(token_js_1.TokenType.EQUALS, token_js_1.TokenType.NOT_EQUALS)) {
            const operator = this.advance();
            const right = this.parseComparison();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseComparison() {
        let expr = this.parseTerm();
        while (this.match(token_js_1.TokenType.LESS_THAN, token_js_1.TokenType.LESS_THAN_EQUAL, token_js_1.TokenType.GREATER_THAN, token_js_1.TokenType.GREATER_THAN_EQUAL)) {
            const operator = this.advance();
            const right = this.parseTerm();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseTerm() {
        let expr = this.parseFactor();
        while (this.match(token_js_1.TokenType.PLUS, token_js_1.TokenType.MINUS)) {
            const operator = this.advance();
            const right = this.parseFactor();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseFactor() {
        let expr = this.parseUnary();
        while (this.match(token_js_1.TokenType.MULTIPLY, token_js_1.TokenType.DIVIDE, token_js_1.TokenType.MODULO)) {
            const operator = this.advance();
            const right = this.parseUnary();
            expr = {
                type: 'BinaryExpression',
                left: expr,
                operator: operator.value,
                right,
                position: expr.position
            };
        }
        return expr;
    }
    parseUnary() {
        if (this.match(token_js_1.TokenType.NOT, token_js_1.TokenType.MINUS, token_js_1.TokenType.PLUS)) {
            const operator = this.advance();
            const argument = this.parseUnary();
            return {
                type: 'UnaryExpression',
                operator: operator.value,
                argument,
                position: { line: operator.line, column: operator.column }
            };
        }
        return this.parseCall();
    }
    parseCall() {
        let expr = this.parsePrimary();
        while (this.match(token_js_1.TokenType.LEFT_PAREN)) {
            this.advance(); // consume '('
            const args = [];
            while (!this.match(token_js_1.TokenType.RIGHT_PAREN)) {
                args.push(this.parseExpression());
                if (this.match(token_js_1.TokenType.COMMA)) {
                    this.advance();
                }
            }
            this.expect(token_js_1.TokenType.RIGHT_PAREN);
            expr = {
                type: 'CallExpression',
                callee: expr,
                arguments: args,
                position: expr.position
            };
        }
        return expr;
    }
    parsePrimary() {
        const token = this.currentToken();
        switch (token.type) {
            case token_js_1.TokenType.TRUE:
                this.advance();
                return {
                    type: 'Literal',
                    value: true,
                    raw: token.value,
                    position: { line: token.line, column: token.column }
                };
            case token_js_1.TokenType.FALSE:
                this.advance();
                return {
                    type: 'Literal',
                    value: false,
                    raw: token.value,
                    position: { line: token.line, column: token.column }
                };
            case token_js_1.TokenType.NULL:
                this.advance();
                return {
                    type: 'Literal',
                    value: null,
                    raw: token.value,
                    position: { line: token.line, column: token.column }
                };
            case token_js_1.TokenType.NUMBER:
                this.advance();
                return {
                    type: 'Literal',
                    value: parseFloat(token.value),
                    raw: token.value,
                    position: { line: token.line, column: token.column }
                };
            case token_js_1.TokenType.STRING:
                this.advance();
                return {
                    type: 'Literal',
                    value: token.value,
                    raw: `"${token.value}"`,
                    position: { line: token.line, column: token.column }
                };
            case token_js_1.TokenType.IDENTIFIER:
                return this.parseIdentifier();
            case token_js_1.TokenType.LEFT_PAREN:
                this.advance(); // consume '('
                const expr = this.parseExpression();
                this.expect(token_js_1.TokenType.RIGHT_PAREN);
                return expr;
            default:
                throw new ParseError(`Unexpected token ${token.type}`, token.line, token.column);
        }
    }
    parseIdentifier() {
        const token = this.expect(token_js_1.TokenType.IDENTIFIER);
        return {
            type: 'Identifier',
            name: token.value,
            position: { line: token.line, column: token.column }
        };
    }
}
exports.Parser = Parser;
//# sourceMappingURL=parser.js.map