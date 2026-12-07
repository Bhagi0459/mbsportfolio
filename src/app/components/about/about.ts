import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PortfolioContentService } from '../../core/services/portfolio-content.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RevealDirective, SpotlightDirective, SectionHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  private readonly content = inject(PortfolioContentService);
  readonly paragraphs = this.content.aboutParagraphs;
  readonly education = this.content.education;

  /** Three domains the work keeps coming back to — drawn from the experience data. */
  readonly focus = [
    { emoji: '🩺', title: 'Healthcare', text: 'EMR modules and HIPAA-aware data views for US providers.', hue: 'var(--accent)' },
    { emoji: '📈', title: 'Finance', text: 'Legacy VB/.NET portfolio systems rebuilt in modern Angular.', hue: 'var(--accent-2)' },
    { emoji: '📊', title: 'Analytics', text: 'Power BI dashboards and DAX embedded right inside the app.', hue: '#f59e0b' },
  ];
}
