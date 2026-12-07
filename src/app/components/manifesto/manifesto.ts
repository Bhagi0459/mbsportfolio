import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';

interface Word {
  readonly text: string;
  /** 'gold' | 'ember' highlight, or none */
  readonly tone?: 'gold' | 'ember';
}

/**
 * Editorial statement band between the hero and About. Each word starts dim
 * and lights up as the section scrolls through the viewport, so the sentence
 * "reads itself" as you scroll. Under reduced motion every word is lit.
 */
@Component({
  selector: 'app-manifesto',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="manifesto" aria-label="Statement">
      <div class="section-inner">
        <p class="kicker">Manifesto</p>
        <p class="statement">
          @for (w of words; track $index) {
            <span
              class="w"
              [class.lit]="$index < litCount()"
              [class.gold]="w.tone === 'gold'"
              [class.ember]="w.tone === 'ember'"
            >{{ w.text }}</span>
            {{ ' ' }}
          }
        </p>
      </div>
    </section>
  `,
  styles: `
    .manifesto {
      padding-block: clamp(64px, 12vw, 160px);
    }
    .kicker {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      margin: 0 0 1.5rem;
      font-family: var(--font-mono);
      font-size: 0.75rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-faint);
    }
    .kicker::before {
      content: '';
      width: 36px;
      height: 1px;
      background: var(--accent);
    }
    .statement {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(2.2rem, 6.4vw, 5.6rem);
      font-weight: 800;
      line-height: 0.98;
      letter-spacing: -0.045em;
      text-transform: uppercase;
      color: var(--text);
    }
    .w {
      display: inline-block;
      opacity: 0.12;
      transform: translateY(0.12em);
      transition:
        opacity 500ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 600ms cubic-bezier(0.16, 1, 0.3, 1),
        color 500ms ease;
    }
    .w.lit {
      opacity: 1;
      transform: none;
    }
    .w.gold.lit {
      color: var(--accent);
    }
    .w.ember.lit {
      color: var(--accent-2);
      font-style: italic;
    }
  `,
})
export class Manifesto {
  readonly words: readonly Word[] = [
    { text: "I don't" },
    { text: 'just' },
    { text: 'ship' },
    { text: 'screens.' },
    { text: 'I' },
    { text: 'ship' },
    { text: 'systems' },
    { text: 'that', tone: 'gold' },
    { text: 'think', tone: 'ember' },
    { text: '—' },
    { text: 'Angular' },
    { text: 'up' },
    { text: 'front,' },
    { text: '.NET' },
    { text: 'and' },
    { text: 'SQL', tone: 'gold' },
    { text: 'underneath,' },
    { text: 'and' },
    { text: 'Generative', tone: 'gold' },
    { text: 'AI', tone: 'gold' },
    { text: 'wired' },
    { text: 'in' },
    { text: 'between.' },
  ];

  readonly litCount = signal(0);

  private readonly host = inject(ElementRef<HTMLElement>);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.litCount.set(this.words.length);
        return;
      }
      let raf = 0;
      const update = () => {
        raf = 0;
        const rect = this.host.nativeElement.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the band's top enters the lower part of the screen,
        // 1 when its bottom has climbed to the upper third.
        const progress = (vh * 0.85 - rect.top) / (rect.height + vh * 0.2);
        const clamped = Math.min(Math.max(progress, 0), 1);
        this.litCount.set(Math.round(clamped * this.words.length));
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(update);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      update();
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('scroll', onScroll);
      });
    });
  }
}
