export interface ASTNode {
    type: string;
    position: {
        line: number;
        column: number;
    };
}
export interface Program extends ASTNode {
    type: 'Program';
    body: Statement[];
}
export interface Statement extends ASTNode {
}
export interface Expression extends ASTNode {
}
export interface VariableDeclaration extends Statement {
    type: 'VariableDeclaration';
    kind: 'let' | 'const';
    identifier: Identifier;
    initializer?: Expression;
}
export interface FunctionDeclaration extends Statement {
    type: 'FunctionDeclaration';
    name: Identifier;
    parameters: Identifier[];
    body: BlockStatement;
}
export interface BlockStatement extends Statement {
    type: 'BlockStatement';
    statements: Statement[];
}
export interface ExpressionStatement extends Statement {
    type: 'ExpressionStatement';
    expression: Expression;
}
export interface ReturnStatement extends Statement {
    type: 'ReturnStatement';
    argument?: Expression;
}
export interface IfStatement extends Statement {
    type: 'IfStatement';
    test: Expression;
    consequent: Statement;
    alternate?: Statement;
}
export interface WhileStatement extends Statement {
    type: 'WhileStatement';
    test: Expression;
    body: Statement;
}
export interface Identifier extends Expression {
    type: 'Identifier';
    name: string;
}
export interface Literal extends Expression {
    type: 'Literal';
    value: any;
    raw: string;
}
export interface BinaryExpression extends Expression {
    type: 'BinaryExpression';
    left: Expression;
    operator: string;
    right: Expression;
}
export interface UnaryExpression extends Expression {
    type: 'UnaryExpression';
    operator: string;
    argument: Expression;
}
export interface CallExpression extends Expression {
    type: 'CallExpression';
    callee: Expression;
    arguments: Expression[];
}
export interface AssignmentExpression extends Expression {
    type: 'AssignmentExpression';
    left: Identifier;
    operator: string;
    right: Expression;
}
//# sourceMappingURL=ast.d.ts.map