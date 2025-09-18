import { Token, TokenType, Position } from '../types/token.js';

export class Lexer {
  private input: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;

  constructor(input: string) {
    this.input = input;
  }

  private readonly keywords: Map<string, TokenType> = new Map([
    ['let', TokenType.LET],
    ['const', TokenType.CONST],
    ['function', TokenType.FUNCTION],
    ['if', TokenType.IF],
    ['else', TokenType.ELSE],
    ['while', TokenType.WHILE],
    ['for', TokenType.FOR],
    ['return', TokenType.RETURN],
    ['true', TokenType.TRUE],
    ['false', TokenType.FALSE],
    ['null', TokenType.NULL],
  ]);

  private currentChar(): string | null {
    if (this.position >= this.input.length) {
      return null;
    }
    return this.input[this.position];
  }

  private peekChar(offset: number = 1): string | null {
    const pos = this.position + offset;
    if (pos >= this.input.length) {
      return null;
    }
    return this.input[pos];
  }

  private advance(): void {
    if (this.currentChar() === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    this.position++;
  }

  private skipWhitespace(): void {
    while (this.currentChar() && /\s/.test(this.currentChar()!) && this.currentChar() !== '\n') {
      this.advance();
    }
  }

  private readNumber(): string {
    let value = '';
    while (this.currentChar() && /[\d.]/.test(this.currentChar()!)) {
      value += this.currentChar();
      this.advance();
    }
    return value;
  }

  private readString(): string {
    let value = '';
    const quote = this.currentChar(); // " or '
    this.advance(); // Skip opening quote
    
    while (this.currentChar() && this.currentChar() !== quote) {
      if (this.currentChar() === '\\') {
        this.advance();
        const escaped = this.currentChar();
        switch (escaped) {
          case 'n': value += '\n'; break;
          case 't': value += '\t'; break;
          case 'r': value += '\r'; break;
          case '\\': value += '\\'; break;
          case '"': value += '"'; break;
          case "'": value += "'"; break;
          default: value += escaped;
        }
      } else {
        value += this.currentChar();
      }
      this.advance();
    }
    
    if (this.currentChar() === quote) {
      this.advance(); // Skip closing quote
    }
    
    return value;
  }

  private readIdentifier(): string {
    let value = '';
    while (this.currentChar() && /[a-zA-Z0-9_]/.test(this.currentChar()!)) {
      value += this.currentChar();
      this.advance();
    }
    return value;
  }

  public tokenize(): Token[] {
    const tokens: Token[] = [];

    while (this.position < this.input.length) {
      const char = this.currentChar();
      const line = this.line;
      const column = this.column;

      if (!char) break;

      // Skip whitespace (except newlines)
      if (/\s/.test(char) && char !== '\n') {
        this.skipWhitespace();
        continue;
      }

      // Newline
      if (char === '\n') {
        tokens.push({ type: TokenType.NEWLINE, value: char, line, column });
        this.advance();
        continue;
      }

      // Numbers
      if (/\d/.test(char)) {
        const value = this.readNumber();
        tokens.push({ type: TokenType.NUMBER, value, line, column });
        continue;
      }

      // Strings
      if (char === '"' || char === "'") {
        const value = this.readString();
        tokens.push({ type: TokenType.STRING, value, line, column });
        continue;
      }

      // Identifiers and keywords
      if (/[a-zA-Z_]/.test(char)) {
        const value = this.readIdentifier();
        const tokenType = this.keywords.get(value) || TokenType.IDENTIFIER;
        tokens.push({ type: tokenType, value, line, column });
        continue;
      }

      // Two-character operators
      if (char === '=' && this.peekChar() === '=') {
        tokens.push({ type: TokenType.EQUALS, value: '==', line, column });
        this.advance();
        this.advance();
        continue;
      }

      if (char === '!' && this.peekChar() === '=') {
        tokens.push({ type: TokenType.NOT_EQUALS, value: '!=', line, column });
        this.advance();
        this.advance();
        continue;
      }

      if (char === '<' && this.peekChar() === '=') {
        tokens.push({ type: TokenType.LESS_THAN_EQUAL, value: '<=', line, column });
        this.advance();
        this.advance();
        continue;
      }

      if (char === '>' && this.peekChar() === '=') {
        tokens.push({ type: TokenType.GREATER_THAN_EQUAL, value: '>=', line, column });
        this.advance();
        this.advance();
        continue;
      }

      if (char === '&' && this.peekChar() === '&') {
        tokens.push({ type: TokenType.AND, value: '&&', line, column });
        this.advance();
        this.advance();
        continue;
      }

      if (char === '|' && this.peekChar() === '|') {
        tokens.push({ type: TokenType.OR, value: '||', line, column });
        this.advance();
        this.advance();
        continue;
      }

      // Single-character tokens
      const singleCharTokens: { [key: string]: TokenType } = {
        '+': TokenType.PLUS,
        '-': TokenType.MINUS,
        '*': TokenType.MULTIPLY,
        '/': TokenType.DIVIDE,
        '%': TokenType.MODULO,
        '=': TokenType.ASSIGN,
        '<': TokenType.LESS_THAN,
        '>': TokenType.GREATER_THAN,
        '!': TokenType.NOT,
        ';': TokenType.SEMICOLON,
        ',': TokenType.COMMA,
        '.': TokenType.DOT,
        ':': TokenType.COLON,
        '(': TokenType.LEFT_PAREN,
        ')': TokenType.RIGHT_PAREN,
        '{': TokenType.LEFT_BRACE,
        '}': TokenType.RIGHT_BRACE,
        '[': TokenType.LEFT_BRACKET,
        ']': TokenType.RIGHT_BRACKET,
      };

      if (char in singleCharTokens) {
        tokens.push({ type: singleCharTokens[char], value: char, line, column });
        this.advance();
        continue;
      }

      // Unknown character
      tokens.push({ type: TokenType.UNKNOWN, value: char, line, column });
      this.advance();
    }

    tokens.push({ type: TokenType.EOF, value: '', line: this.line, column: this.column });
    return tokens;
  }
}