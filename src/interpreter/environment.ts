export class Environment {
  private values: Map<string, any> = new Map();
  private parent: Environment | null = null;

  constructor(parent?: Environment) {
    this.parent = parent || null;
  }

  public define(name: string, value: any): void {
    this.values.set(name, value);
  }

  public get(name: string): any {
    if (this.values.has(name)) {
      return this.values.get(name);
    }

    if (this.parent) {
      return this.parent.get(name);
    }

    throw new Error(`Undefined variable '${name}'`);
  }

  public set(name: string, value: any): void {
    if (this.values.has(name)) {
      this.values.set(name, value);
      return;
    }

    if (this.parent) {
      this.parent.set(name, value);
      return;
    }

    throw new Error(`Undefined variable '${name}'`);
  }

  public has(name: string): boolean {
    return this.values.has(name) || (this.parent ? this.parent.has(name) : false);
  }
}