/**
 * Draws the laptop's screen — a code editor typing out an Angular + GenAI
 * component, then a terminal running the build — onto a 2D canvas that the
 * 3D scene uses as a texture. Pure canvas drawing, no Three.js here.
 */

const CODE: readonly string[] = [
  `@Component({`,
  `  selector: 'app-ai-assistant',`,
  '  template: `<chat [messages]="messages()" />`,',
  `})`,
  `export class AiAssistant {`,
  `  private llm = inject(GenAiService);`,
  `  messages = signal<Message[]>([]);`,
  ``,
  `  async ask(prompt: string) {`,
  `    const reply = await this.llm.complete(prompt);`,
  `    this.messages.update((m) => [...m, reply]);`,
  `  }`,
  `}`,
];

interface TermLine {
  readonly text: string;
  readonly color: string;
}

const TERMINAL: readonly TermLine[] = [
  { text: '$ ng build', color: '#e6e1d6' },
  { text: '✔ Application bundle generated in 2.1s', color: '#7fd99a' },
  { text: '$ dotnet ef database update', color: '#e6e1d6' },
  { text: '✔ SQL Server schema up to date', color: '#7fd99a' },
  { text: '$ dotnet run --project Api', color: '#e6e1d6' },
  { text: '✔ Now listening on http://localhost:5000', color: '#7fd99a' },
  { text: '✦ AI agent online · 3 tools registered', color: '#f2c14e' },
];

const COLORS = {
  keyword: '#ff7a59',
  string: '#f2c14e',
  decorator: '#c792ea',
  type: '#7dd3fc',
  fn: '#a5e075',
  punct: '#8f8a7e',
  text: '#e6e1d6',
};

const KEYWORDS = new Set(['export', 'class', 'const', 'async', 'await', 'private', 'return', 'this']);

interface Token {
  readonly text: string;
  readonly color: string;
}

/** Minimal TS highlighter: good enough to read as real code at a glance. */
function tokenize(line: string): Token[] {
  const re = /('[^']*'|`[^`]*`)|(@\w+)|(\w+)(?=\s*[(<])|([A-Za-z_]\w*)|(\s+)|([^\w\s])/g;
  const out: Token[] = [];
  for (const m of line.matchAll(re)) {
    const [text, str, deco, fn, word, space] = m;
    let color = COLORS.punct;
    if (str) color = COLORS.string;
    else if (deco) color = COLORS.decorator;
    else if (fn) color = KEYWORDS.has(fn) ? COLORS.keyword : /^[A-Z]/.test(fn) ? COLORS.type : COLORS.fn;
    else if (word) color = KEYWORDS.has(word) ? COLORS.keyword : /^[A-Z]/.test(word) ? COLORS.type : COLORS.text;
    else if (space) color = COLORS.text;
    out.push({ text, color });
  }
  return out;
}

const TOKENS = CODE.map(tokenize);
const TOTAL_CHARS = CODE.reduce((n, l) => n + l.length, 0);

export const SCREEN_W = 1024;
export const SCREEN_H = 640;

/**
 * Owns the typing timeline. Call `advance(dt)` every frame; it returns true
 * when the picture changed and the texture needs re-uploading.
 */
export class LaptopScreen {
  readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;

  private typed = 0;
  private termShown = 0;
  private phaseTime = 0;
  private phase: 'typing' | 'terminal' | 'hold' = 'typing';
  private blinkOn = true;
  private blinkTime = 0;

  constructor() {
    this.canvas.width = SCREEN_W;
    this.canvas.height = SCREEN_H;
    this.ctx = this.canvas.getContext('2d')!;
  }

  /** Jump to the finished state (used under reduced motion). */
  finish(): void {
    this.typed = TOTAL_CHARS;
    this.termShown = TERMINAL.length;
    this.phase = 'hold';
    this.draw();
  }

  advance(dt: number): boolean {
    let changed = false;
    this.phaseTime += dt;
    this.blinkTime += dt;
    if (this.blinkTime > 0.5) {
      this.blinkTime = 0;
      this.blinkOn = !this.blinkOn;
      changed = true;
    }

    if (this.phase === 'typing') {
      const next = Math.min(TOTAL_CHARS, this.typed + dt * 34);
      if (Math.floor(next) !== Math.floor(this.typed)) changed = true;
      this.typed = next;
      if (this.typed >= TOTAL_CHARS) this.setPhase('terminal');
    } else if (this.phase === 'terminal') {
      if (this.phaseTime > 0.7) {
        this.phaseTime = 0;
        this.termShown++;
        changed = true;
        if (this.termShown >= TERMINAL.length) this.setPhase('hold');
      }
    } else if (this.phaseTime > 4) {
      this.typed = 0;
      this.termShown = 0;
      this.setPhase('typing');
      changed = true;
    }

    if (changed) this.draw();
    return changed;
  }

  private setPhase(p: 'typing' | 'terminal' | 'hold'): void {
    this.phase = p;
    this.phaseTime = 0;
  }

  draw(): void {
    const c = this.ctx;
    const mono = '"Geist Mono", "JetBrains Mono", Consolas, monospace';

    // Window
    c.fillStyle = '#0e0f13';
    c.fillRect(0, 0, SCREEN_W, SCREEN_H);

    // Title bar with traffic lights and tabs
    c.fillStyle = '#16171d';
    c.fillRect(0, 0, SCREEN_W, 44);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(24 + i * 22, 22, 7, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = '#0e0f13';
    c.fillRect(100, 6, 300, 38);
    c.fillStyle = '#f2c14e';
    c.fillRect(100, 6, 300, 2);
    c.font = `17px ${mono}`;
    c.fillStyle = '#e6e1d6';
    c.fillText('ai-assistant.component.ts', 116, 31);
    c.fillStyle = '#6c695f';
    c.fillText('chat.controller.cs', 424, 31);
    c.fillText('messages.sql', 640, 31);

    // Code
    const lineH = 27;
    const top = 84;
    const gutter = 64;
    c.font = `21px ${mono}`;
    // Characters still to draw; each line consumes its length until we reach
    // the line the "typist" is on, where the cursor sits.
    let remaining = Math.floor(this.typed);
    let cursor: { x: number; y: number } | null = null;

    for (let i = 0; i < TOKENS.length; i++) {
      const y = top + i * lineH;
      c.fillStyle = '#4a4840';
      c.textAlign = 'right';
      c.fillText(String(i + 1), gutter - 12, y);
      c.textAlign = 'left';

      let x = gutter + 20;
      let budget = Math.min(remaining, CODE[i].length);
      for (const tok of TOKENS[i]) {
        if (budget <= 0) break;
        const part = tok.text.slice(0, budget);
        c.fillStyle = tok.color;
        c.fillText(part, x, y);
        x += c.measureText(part).width;
        budget -= part.length;
      }

      if (remaining <= CODE[i].length) {
        cursor = { x, y };
        break;
      }
      remaining -= CODE[i].length;
    }

    if (cursor && this.phase === 'typing' && this.blinkOn) {
      c.fillStyle = '#f2c14e';
      c.fillRect(cursor.x + 2, cursor.y - 20, 11, 25);
    }

    // Terminal panel
    const termTop = 428;
    c.fillStyle = '#0a0b0e';
    c.fillRect(0, termTop, SCREEN_W, SCREEN_H - termTop);
    c.fillStyle = '#25241f';
    c.fillRect(0, termTop, SCREEN_W, 2);
    c.font = `15px ${mono}`;
    c.fillStyle = '#6c695f';
    c.fillText('TERMINAL', 24, termTop + 28);
    c.font = `18px ${mono}`;
    for (let i = 0; i < this.termShown; i++) {
      const line = TERMINAL[i];
      c.fillStyle = line.color;
      c.fillText(line.text, 24, termTop + 56 + i * 22);
    }
    if (this.phase === 'hold' && this.blinkOn) {
      c.fillStyle = '#e6e1d6';
      c.fillRect(24, termTop + 56 + this.termShown * 22 - 16, 10, 20);
    }
  }
}
