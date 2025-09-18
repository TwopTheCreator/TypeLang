import { Token, TokenType } from '../types/token.js';
import {
  Program, Statement, Expression, VariableDeclaration, FunctionDeclaration,
  BlockStatement, ExpressionStatement, ReturnStatement, IfStatement,
  WhileStatement, Identifier, Literal, BinaryExpression, UnaryExpression,
  CallExpression, AssignmentExpression
} from '../types/ast.js';

export class ParseError extends Error {
  constructor(message: string, public line: number, public column: number) {
    super(message);
    this.name = 'ParseError';
  }
}

export class Parser {
  private tokens: Token[];
  private position: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens.filter(token => token.type !== TokenType.NEWLINE);
  }

  private currentToken(): Token {
    return this.tokens[this.position] || this.tokens[this.tokens.length - 1];
  }

  private peekToken(offset: number = 1): Token {
    const pos = this.position + offset;
    return this.tokens[pos] || this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const token = this.currentToken();
    if (this.position < this.tokens.length - 1) {
      this.position++;
    }
    return token;
  }

  private expect(tokenType: TokenType): Token {
    const token = this.currentToken();
    if (token.type !== tokenType) {
      throw new ParseError(
        `Expected ${tokenType}, got ${token.type}`,
        token.line,
        token.column
      );
    }
    return this.advance();
  }

  private match(...tokenTypes: TokenType[]): boolean {
    return tokenTypes.includes(this.currentToken().type);
  }

  public parse(): Program {
    const statements: Statement[] = [];
    
    while (!this.match(TokenType.EOF)) {
      statements.push(this.parseStatement());
    }

    return {
      type: 'Program',
      body: statements,
      position: { line: 1, column: 1 }
    };
  }

  private parseStatement(): Statement {
    const token = this.currentToken();

    switch (token.type) {
      case TokenType.LET:
      case TokenType.CONST:
        return this.parseVariableDeclaration();
      case TokenType.FUNCTION:
        return this.parseFunctionDeclaration();
      case TokenType.IF:
        return this.parseIfStatement();
      case TokenType.WHILE:
        return this.parseWhileStatement();
      case TokenType.RETURN:
        return this.parseReturnStatement();
      case TokenType.LEFT_BRACE:
        return this.parseBlockStatement();
      default:
        return this.parseExpressionStatement();
    }
  }

  private parseVariableDeclaration(): VariableDeclaration {
    const token = this.advance();
    const kind = token.value as 'let' | 'const';
    
    const identifier = this.parseIdentifier();
    
    let initializer: Expression | undefined;
    if (this.match(TokenType.ASSIGN)) {
      this.advance(); // consume '='
      initializer = this.parseExpression();
    }
    
    if (this.match(TokenType.SEMICOLON)) {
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

  private parseFunctionDeclaration(): FunctionDeclaration {
    const token = this.advance(); // consume 'function'
    const name = this.parseIdentifier();
    
    this.expect(TokenType.LEFT_PAREN);
    const parameters: Identifier[] = [];
    
    while (!this.match(TokenType.RIGHT_PAREN)) {
      parameters.push(this.parseIdentifier());
      if (this.match(TokenType.COMMA)) {
        this.advance();
      }
    }
    
    this.expect(TokenType.RIGHT_PAREN);
    const body = this.parseBlockStatement();

    return {
      type: 'FunctionDeclaration',
      name,
      parameters,
      body,
      position: { line: token.line, column: token.column }
    };
  }

  private parseBlockStatement(): BlockStatement {
    const token = this.expect(TokenType.LEFT_BRACE);
    const statements: Statement[] = [];
    
    while (!this.match(TokenType.RIGHT_BRACE) && !this.match(TokenType.EOF)) {
      statements.push(this.parseStatement());
    }
    
    this.expect(TokenType.RIGHT_BRACE);

    return {
      type: 'BlockStatement',
      statements,
      position: { line: token.line, column: token.column }
    };
  }

  private parseIfStatement(): IfStatement {
    const token = this.advance(); // consume 'if'
    
    this.expect(TokenType.LEFT_PAREN);
    const test = this.parseExpression();
    this.expect(TokenType.RIGHT_PAREN);
    
    const consequent = this.parseStatement();
    
    let alternate: Statement | undefined;
    if (this.match(TokenType.ELSE)) {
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

  private parseWhileStatement(): WhileStatement {
    const token = this.advance(); // consume 'while'
    
    this.expect(TokenType.LEFT_PAREN);
    const test = this.parseExpression();
    this.expect(TokenType.RIGHT_PAREN);
    
    const body = this.parseStatement();

    return {
      type: 'WhileStatement',
      test,
      body,
      position: { line: token.line, column: token.column }
    };
  }

  private parseReturnStatement(): ReturnStatement {
    const token = this.advance(); // consume 'return'
    
    let argument: Expression | undefined;
    if (!this.match(TokenType.SEMICOLON)) {
      argument = this.parseExpression();
    }
    
    if (this.match(TokenType.SEMICOLON)) {
      this.advance();
    }

    return {
      type: 'ReturnStatement',
      argument,
      position: { line: token.line, column: token.column }
    };
  }

  private parseExpressionStatement(): ExpressionStatement {
    const expression = this.parseExpression();
    
    if (this.match(TokenType.SEMICOLON)) {
      this.advance();
    }

    return {
      type: 'ExpressionStatement',
      expression,
      position: expression.position
    };
  }

  private parseExpression(): Expression {
    return this.parseAssignment();
  }

  private parseAssignment(): Expression {
    let expr = this.parseLogicalOr();
    
    if (this.match(TokenType.ASSIGN)) {
      const operator = this.advance();
      const right = this.parseAssignment();
      
      if (expr.type !== 'Identifier') {
        throw new ParseError(
          'Invalid assignment target',
          operator.line,
          operator.column
        );
      }

      return {
        type: 'AssignmentExpression',
        left: expr as Identifier,
        operator: operator.value,
        right,
        position: expr.position
      };
    }
    
    return expr;
  }

  private parseLogicalOr(): Expression {
    let expr = this.parseLogicalAnd();
    
    while (this.match(TokenType.OR)) {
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

  private parseLogicalAnd(): Expression {
    let expr = this.parseEquality();
    
    while (this.match(TokenType.AND)) {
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

  private parseEquality(): Expression {
    let expr = this.parseComparison();
    
    while (this.match(TokenType.EQUALS, TokenType.NOT_EQUALS)) {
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

  private parseComparison(): Expression {
    let expr = this.parseTerm();
    
    while (this.match(TokenType.LESS_THAN, TokenType.LESS_THAN_EQUAL, TokenType.GREATER_THAN, TokenType.GREATER_THAN_EQUAL)) {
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

  private parseTerm(): Expression {
    let expr = this.parseFactor();
    
    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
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

  private parseFactor(): Expression {
    let expr = this.parseUnary();
    
    while (this.match(TokenType.MULTIPLY, TokenType.DIVIDE, TokenType.MODULO)) {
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

  private parseUnary(): Expression {
    if (this.match(TokenType.NOT, TokenType.MINUS, TokenType.PLUS)) {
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

  private parseCall(): Expression {
    let expr = this.parsePrimary();
    
    while (this.match(TokenType.LEFT_PAREN)) {
      this.advance(); // consume '('
      
      const args: Expression[] = [];
      while (!this.match(TokenType.RIGHT_PAREN)) {
        args.push(this.parseExpression());
        if (this.match(TokenType.COMMA)) {
          this.advance();
        }
      }
      
      this.expect(TokenType.RIGHT_PAREN);
      
      expr = {
        type: 'CallExpression',
        callee: expr,
        arguments: args,
        position: expr.position
      };
    }
    
    return expr;
  }

  private parsePrimary(): Expression {
    const token = this.currentToken();
    
    switch (token.type) {
      case TokenType.TRUE:
        this.advance();
        return {
          type: 'Literal',
          value: true,
          raw: token.value,
          position: { line: token.line, column: token.column }
        };
        
      case TokenType.FALSE:
        this.advance();
        return {
          type: 'Literal',
          value: false,
          raw: token.value,
          position: { line: token.line, column: token.column }
        };
        
      case TokenType.NULL:
        this.advance();
        return {
          type: 'Literal',
          value: null,
          raw: token.value,
          position: { line: token.line, column: token.column }
        };
        
      case TokenType.NUMBER:
        this.advance();
        return {
          type: 'Literal',
          value: parseFloat(token.value),
          raw: token.value,
          position: { line: token.line, column: token.column }
        };
        
      case TokenType.STRING:
        this.advance();
        return {
          type: 'Literal',
          value: token.value,
          raw: `"${token.value}"`,
          position: { line: token.line, column: token.column }
        };
        
      case TokenType.IDENTIFIER:
        return this.parseIdentifier();
        
      case TokenType.LEFT_PAREN:
        this.advance(); // consume '('
        const expr = this.parseExpression();
        this.expect(TokenType.RIGHT_PAREN);
        return expr;
        
      default:
        throw new ParseError(
          `Unexpected token ${token.type}`,
          token.line,
          token.column
        );
    }
  }

  private parseIdentifier(): Identifier {
    const token = this.expect(TokenType.IDENTIFIER);
    
    return {
      type: 'Identifier',
      name: token.value,
      position: { line: token.line, column: token.column }
    };
  }
}