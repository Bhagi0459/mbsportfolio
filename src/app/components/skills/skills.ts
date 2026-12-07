import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PortfolioContentService } from '../../core/services/portfolio-content.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { SectionHeading } from '../../shared/components/section-heading/section-heading';
import { TechIcon } from '../../shared/components/tech-icon/tech-icon';
import { SkillGlobe } from '../skill-globe/skill-globe';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [RevealDirective, SpotlightDirective, SectionHeading, TechIcon, SkillGlobe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  private readonly content = inject(PortfolioContentService);
  readonly groups = this.content.skillGroups;

  /** Every skill across all groups, for the 3D globe tile. */
  readonly allSkills = computed(() => this.groups().flatMap((g) => g.items.map((i) => i.name)));
}
