import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { PortfolioContentService } from '../../core/services/portfolio-content.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { TechIcon } from '../../shared/components/tech-icon/tech-icon';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RevealDirective, SpotlightDirective, SectionHeading, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  private readonly content = inject(PortfolioContentService);
  readonly featuredList = this.content.featuredCaseStudies;
  readonly others = this.content.otherCaseStudies;

  readonly openId = signal<string | null>(null);

  toggle(id: string): void {
    this.openId.update((current) => (current === id ? null : id));
  }

  constructor() {
    const host: ElementRef<HTMLElement> = inject(ElementRef);
    const destroyRef = inject(DestroyRef);

    // Stacking cards: as each pinned featured card is covered by the next,
    // write how far it's covered (0–1) into --stack-p so CSS can shrink and
    // dim it.
    afterNextRender(() => {
      let raf = 0;
      const update = () => {
        raf = 0;
        const cards = [...host.nativeElement.querySelectorAll<HTMLElement>('.feature')];
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const a = card.getBoundingClientRect();
          const b = next.getBoundingClientRect();
          const p = 1 - (b.top - a.top) / a.height;
          card.style.setProperty('--stack-p', Math.min(Math.max(p, 0), 1).toFixed(3));
        });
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
