import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Nav } from './components/nav/nav';
import { Hero } from './components/hero/hero';
import { About } from './components/about/about';
import { Experience } from './components/experience/experience';
import { Skills } from './components/skills/skills';
import { Projects } from './components/projects/projects';
import { Insights } from './components/insights/insights';
import { Services } from './components/services/services';
import { Certifications } from './components/certifications/certifications';
import { Contact } from './components/contact/contact';
import { SiteFooter } from './components/footer/site-footer';
import { InspectOverlay } from './components/inspect-overlay/inspect-overlay';
import { Manifesto } from './components/manifesto/manifesto';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Nav,
    Hero,
    About,
    Experience,
    Skills,
    Projects,
    Insights,
    Services,
    Certifications,
    Contact,
    SiteFooter,
    InspectOverlay,
    Manifesto,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {}
