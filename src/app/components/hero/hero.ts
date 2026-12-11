import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PortfolioContentService } from '../../core/services/portfolio-content.service';
import { OPEN_TO_LOCATIONS, RESUME_UPDATED } from '../../core/data/portfolio-content';
import { ScrollToDirective } from '../../shared/directives/scroll-to.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { TechIcon } from '../../shared/components/tech-icon/tech-icon';
import { HeroScene } from '../hero-scene/hero-scene';

const IST_FORMAT = new Intl.DateTimeFormat('en-IN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [ScrollToDirective, SpotlightDirective, TechIcon, HeroScene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private readonly content = inject(PortfolioContentService);
  readonly identity = this.content.identity;
  readonly resumeUrl = this.content.resumeUrl;
  readonly current = computed(
    () => this.content.experience().find((e) => e.current) ?? this.content.experience()[0],
  );

  /** "Bhagya Sankar" / "Maddela" — the surname gets the accent treatment. */
  readonly firstName = computed(() => this.identity().name.split(' ').slice(0, -1).join(' '));
  readonly lastName = computed(() => this.identity().name.split(' ').slice(-1)[0]);
  /** One word per line in the hero heading — keeps the name clear of the 3D desk. */
  readonly nameWords = computed(() => this.identity().name.split(' '));
  readonly city = computed(() => this.identity().location.split(',')[0]);
  readonly openTo = OPEN_TO_LOCATIONS;
  readonly resumeUpdated = RESUME_UPDATED;

  /** One mark per year of experience, oldest first (e.g. 2021 … 2025). */
  readonly yearMarks = computed(() => {
    const n = this.identity().yearsExperience;
    const start = new Date().getFullYear() - n;
    return Array.from({ length: n }, (_, i) => start + i);
  });
  /** Counts up from 0 once the hero has entered, filling the year track. */
  readonly yearsShown = signal(0);

  readonly coreStack = ['Generative AI', 'Agentic AI', 'Angular', '.NET', 'SQL Server', 'Power BI'];
  readonly marqueeStack = [
    'Generative AI',
    'Agentic AI',
    'AI Agents',
    'LLM APIs',
    'Angular',
    'Signals',
    'TypeScript',
    'RxJS',
    'Angular Material',
    'PrimeNG',
    'ASP.NET Core',
    'SQL Server',
    'PostgreSQL',
    'Power BI',
    'Docker',
    'GitHub Actions',
  ];

  /** Rotates inside the "I build [ … ]" pill. */
  readonly buildWords = [
    'AI-powered apps',
    'Angular front ends',
    '.NET REST APIs',
    'SQL Server data layers',
    'GenAI features',
    'Agentic AI workflows',
    'Power BI dashboards',
  ];
  readonly wordIndex = signal(0);

  /** Live local time in Hyderabad, refreshed every 30s. */
  readonly localTime = signal(IST_FORMAT.format(new Date()));

  /** Drives the entry sequence — flips true one frame after mount so the
   *  CSS transitions in hero.scss actually animate instead of snapping in. */
  readonly ready = signal(false);

  constructor() {
    requestAnimationFrame(() => this.ready.set(true));
    const timer = setInterval(() => this.localTime.set(IST_FORMAT.format(new Date())), 30_000);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wordTimer = reduceMotion
      ? undefined
      : setInterval(() => this.wordIndex.update((i) => (i + 1) % this.buildWords.length), 2400);
    const total = this.identity().yearsExperience;
    let countTimer: ReturnType<typeof setInterval> | undefined;
    if (reduceMotion) {
      this.yearsShown.set(total);
    } else {
      const startCount = setTimeout(() => {
        countTimer = setInterval(() => {
          this.yearsShown.update((v) => Math.min(total, v + 1));
          if (this.yearsShown() >= total) clearInterval(countTimer);
        }, 160);
      }, 700);
      inject(DestroyRef).onDestroy(() => clearTimeout(startCount));
    }
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      clearInterval(wordTimer);
      clearInterval(countTimer);
    });
  }
}
