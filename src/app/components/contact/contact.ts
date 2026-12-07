import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PortfolioContentService } from '../../core/services/portfolio-content.service';
import { OPEN_TO_LOCATIONS } from '../../core/data/portfolio-content';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RevealDirective, SpotlightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly content = inject(PortfolioContentService);
  readonly identity = this.content.identity;
  /** "Hyderabad, Dubai or Germany" */
  readonly openTo = OPEN_TO_LOCATIONS.slice(0, -1).join(', ') + ' or ' + OPEN_TO_LOCATIONS.at(-1);

  /** Email gets the big call-to-action; every other profile is its own tile. */
  readonly email = computed(() => this.content.contactLinks().find((l) => l.kind === 'email'));
  readonly others = computed(() => this.content.contactLinks().filter((l) => l.kind !== 'email'));
}
