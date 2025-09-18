import * as readline from 'readline';

export class AsyncRuntime {
  private rl: readline.Interface;
  private inputQueue: Array<{ resolve: (value: string) => void; prompt: string }> = [];
  private isProcessing = false;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  public async getInput(prompt: string = ''): Promise<string> {
    return new Promise((resolve) => {
      this.inputQueue.push({ resolve, prompt });
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.inputQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.inputQueue.length > 0) {
      const { resolve, prompt } = this.inputQueue.shift()!;
      
      const input = await new Promise<string>((resolveInput) => {
        this.rl.question(prompt, (answer) => {
          resolveInput(answer);
        });
      });

      resolve(input);
    }

    this.isProcessing = false;
  }

  public close(): void {
    this.rl.close();
  }
}

// Global async runtime instance
export const asyncRuntime = new AsyncRuntime();