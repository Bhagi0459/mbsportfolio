import type {
  CaseStudy,
  Certification,
  ContactLink,
  ExperienceEntry,
  InsightPost,
  MarketplaceProfile,
  ServiceOffer,
  SkillGroup,
} from '../models/portfolio.models';

export const RESUME_URL = '/resumes/resume.pdf';
/** Shown on the résumé tile — change it whenever you replace public/resumes/resume.pdf. */
export const RESUME_UPDATED = 'Dec 2026';
/** Places you're actively looking for roles in — shown in the hero and contact section. */
export const OPEN_TO_LOCATIONS: readonly string[] = ['Hyderabad', 'Dubai', 'Germany'];

export const IDENTITY = {
  name: 'Bhagya Sankar Maddela',
  role: 'AI Full Stack Developer',
  positioning: 'AI full-stack developer — Generative AI and agentic AI features inside enterprise Angular and .NET applications over SQL Server, plus Power BI dashboards and legacy modernization across healthcare, financial services, and business administration.',
  location: 'Hyderabad, India',
  availability: 'Open to new opportunities',
  yearsExperience: 5,
} as const;

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "I'm an AI Full Stack Developer at AvenDATA with 5+ years building enterprise web applications across US healthcare, financial-services, and business administration organizations. Today I bring Generative AI and agentic AI — LLM agents that reason, call tools and act on data — into enterprise products on an Angular, .NET, and SQL Server stack; my core strength is still Angular — including Signals and Standalone Components — paired with TypeScript, RxJS, and Angular Material/PrimeNG for polished, data-heavy interfaces.",
  'Recent work includes large Electronic Medical Record (EMR) modules, metadata-driven dynamic form builders that render forms and validation logic directly from database configuration, and Power BI dashboards embedded inside Angular applications. I also develop and integrate .NET REST APIs, write SQL Server queries and stored procedures, and have migrated legacy .NET and VB-based interfaces to modern Angular.',
  'Outside of client work, I ship personal projects end to end — Angular 19 on ASP.NET Core and PostgreSQL, containerized and deployed to the cloud — see Nimbus AI and CareerPilot below — and write about the Angular internals I use day to day.',
];

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    role: 'AI Full Stack Developer',
    org: 'AvenDATA',
    period: 'Oct 2026 — Present',
    current: true,
    summary:
      'Building AI-powered enterprise applications end to end — Angular front ends, .NET services, SQL Server, and Generative AI features. Remote, from Hyderabad.',
    highlights: [
      'Full-stack delivery across Angular, .NET, and SQL Server',
      'Integrating Generative AI capabilities into enterprise applications',
    ],
    stack: ['Angular', '.NET', 'SQL Server', 'Generative AI'],
  },
  {
    role: 'Senior Software Programmer',
    org: 'CommerzTech India Pvt Ltd',
    period: 'Sep 2024 — Sep 2026',
    current: false,
    summary:
      'Sole frontend engineer for a US-based client (Caduceus USA) — owning Angular architecture and developing the .NET REST APIs, SQL Server procedures, and Power BI reporting behind it.',
    highlights: [
      'Built and maintain Electronic Medical Record (EMR) modules used by healthcare providers',
      'Designed Power BI dashboards and DAX measures, embedded directly inside Angular applications',
      'Developed SQL Server stored procedures supporting operational and reporting requirements',
      'Developed and integrated .NET REST APIs consumed by the Angular front end',
    ],
    stack: ['Angular', 'TypeScript', 'Power BI', 'DAX', 'SQL Server', '.NET REST API'],
  },
  {
    role: 'Software Programmer',
    org: 'Sorano Technologies Pvt Ltd',
    period: 'May 2021 — Jul 2024',
    current: false,
    summary:
      'Built enterprise Angular applications spanning healthcare administration and financial systems modernization.',
    highlights: [
      'Designed metadata-driven dynamic form builders using Angular Reactive Forms — controls, validation, and workflow rendered from database configuration',
      'Migrated a legacy VB-based financial/stock portfolio system (PRISM) to a modern Angular front end',
      'Built reusable component libraries with Angular Material and PrimeNG',
      'Participated in modernization initiatives migrating legacy .NET interfaces to Angular',
      'Contributed to React and Next.js based internal applications',
    ],
    stack: ['Angular', 'Reactive Forms', 'Angular Material', 'PrimeNG', 'REST APIs', 'React', 'Next.js'],
  },
];

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'ai',
    title: 'AI & LLMs',
    items: [
      { name: 'Generative AI', weight: 5 },
      { name: 'Agentic AI', weight: 4 },
      { name: 'LLM API integration', weight: 4 },
      { name: 'AI agents & tool calling', weight: 3 },
      { name: 'Groq API', weight: 3 },
      { name: 'AI-driven reporting', weight: 3 },
    ],
  },
  {
    id: 'frontend',
    title: 'Core Frontend',
    items: [
      { name: 'Angular', weight: 5 },
      { name: 'TypeScript', weight: 5 },
      { name: 'RxJS', weight: 4 },
      { name: 'Signals', weight: 4 },
      { name: 'Standalone Components', weight: 4 },
      { name: 'HTML5', weight: 4 },
      { name: 'SCSS', weight: 4 },
    ],
  },
  {
    id: 'ui',
    title: 'UI Engineering',
    items: [
      { name: 'Angular Material', weight: 4 },
      { name: 'PrimeNG', weight: 4 },
      { name: 'Reactive / Dynamic Forms', weight: 5 },
    ],
  },
  {
    id: 'data',
    title: 'Data & Analytics',
    items: [
      { name: 'Power BI', weight: 4 },
      { name: 'DAX', weight: 4 },
      { name: 'SQL Server', weight: 4 },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Full-Stack',
    items: [
      { name: '.NET REST APIs', weight: 4 },
      { name: 'ASP.NET Core', weight: 3 },
      { name: 'C#', weight: 3 },
      { name: 'Entity Framework Core', weight: 3 },
      { name: 'PostgreSQL', weight: 3 },
      { name: 'JWT Auth', weight: 3 },
      { name: 'Docker', weight: 3 },
      { name: 'Node.js / Express', weight: 3 },
    ],
  },
  {
    id: 'also',
    title: 'Also Building In',
    items: [
      { name: 'React', weight: 2 },
      { name: 'Next.js', weight: 2 },
    ],
  },
  {
    id: 'workflow',
    title: 'Workflow',
    items: [
      { name: 'Git', weight: 4 },
      { name: 'GitHub Actions', weight: 4 },
      { name: 'Agile / Scrum', weight: 3 },
      { name: 'Postman', weight: 3 },
    ],
  },
];

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: 'nimbus-ai',
    title: 'Nimbus AI',
    tagline: 'AI-powered weather intelligence platform',
    kind: 'Personal project',
    status: 'Live',
    problem:
      'Build a self-directed, production-grade Angular application from scratch — architecture, backend middleware, and deployment — to prove out the newest Angular patterns beyond client work.',
    contribution:
      'Designed and built the full stack: an Angular 19 frontend using Standalone Components and Signals-based state management, and an Express.js middleware layer handling secure communication with the Groq API for AI-generated weather insights.',
    stack: ['Angular 19', 'Signals', 'Standalone Components', 'Express.js', 'Groq API', 'Vercel', 'Render', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://nimbus-ai-phi.vercel.app/' },
      { label: 'Source', href: 'https://github.com/Bhagi0459/nimbus-ai' },
    ],
    featured: true,
  },
  {
    id: 'careerpilot',
    title: 'CareerPilot',
    tagline: 'Full-stack job application tracking platform',
    kind: 'Personal project',
    status: 'Live',
    problem:
      'Job seekers often track applications, recruiters, and interview stages across scattered spreadsheets and notes, with no single, secure place to see progress at a glance.',
    contribution:
      'Designed and built a full-stack platform end to end: an Angular 19 frontend (Standalone Components, Signals, computed state, an RxJS-driven search pipeline) talking to an ASP.NET Core .NET 10 REST API secured with JWT authentication, backed by PostgreSQL via EF Core. Shipped with a secure password-reset token architecture, a Dockerized API, and 54 automated frontend/backend tests, deployed across Vercel, Render, and Neon.',
    stack: ['Angular 19', 'Signals', 'RxJS', 'ASP.NET Core', 'PostgreSQL', 'EF Core', 'Docker', 'JWT Auth'],
    links: [
      { label: 'Live demo', href: 'https://career-pilot-brown.vercel.app/' },
      { label: 'Source', href: 'https://github.com/Bhagi0459/career-pilot' },
    ],
    featured: true,
  },
  {
    id: 'gold-coast-health-plan',
    title: 'Gold Coast Health Plan',
    tagline: 'Healthcare administration platform, Angular 16',
    kind: 'Enterprise',
    org: 'Sorano Technologies',
    status: 'Internal',
    problem:
      "The health plan's administration workflows needed a modern, maintainable Angular front end.",
    contribution:
      'Built and maintained Angular 16 modules supporting the platform\'s day-to-day administration workflows.',
    stack: ['Angular 16', 'Administration'],
    links: [],
    featured: false,
  },
  {
    id: 'custom-point',
    title: 'Custom Point',
    tagline: 'Legacy .NET UI migrated to Angular 16',
    kind: 'Enterprise',
    org: 'Sorano Technologies',
    status: 'Internal',
    problem:
      'A legacy .NET user interface in the administration domain needed modernizing without disrupting existing workflows.',
    contribution:
      'Migrated the legacy .NET UI to Angular 16, modernizing the front end for the administration domain.',
    stack: ['Angular 16', 'Legacy Migration', '.NET'],
    links: [],
    featured: false,
  },
  {
    id: 'ca-life-line',
    title: 'CA Life Line',
    tagline: 'Healthcare administration modules, Angular 14',
    kind: 'Enterprise',
    org: 'Sorano Technologies',
    status: 'Internal',
    problem:
      'Workflow management for a healthcare administration application needed dedicated, maintainable Angular modules.',
    contribution: 'Built Angular 14 modules for healthcare administration and workflow management.',
    stack: ['Angular 14', 'Administration'],
    links: [],
    featured: false,
  },
  {
    id: 'prism',
    title: 'PRISM',
    tagline: 'VB-based stock/portfolio system migrated to Angular 12',
    kind: 'Enterprise',
    org: 'Sorano Technologies',
    status: 'Internal',
    problem:
      'A legacy VB-based stock/portfolio information system in the financial domain needed a modern interface without disrupting the underlying business logic it relied on.',
    contribution:
      'Migrated the interface layer to Angular 12 while preserving existing business logic, modernizing the UI/UX without a ground-up rebuild.',
    stack: ['Angular 12', 'Legacy Migration', 'Financial Domain'],
    links: [],
    featured: false,
  },
  {
    id: 'online-exam-portal',
    title: 'Online Exam Portal',
    tagline: 'Internal skill-assessment platform, React & Next.js',
    kind: 'Enterprise',
    org: 'Sorano Technologies',
    status: 'Internal',
    problem: 'Sorano needed an internal platform to run skill assessments for candidates and employees.',
    contribution: 'Built the internal assessment platform using React and Next.js.',
    stack: ['React', 'Next.js'],
    links: [],
    featured: false,
  },
  {
    id: 'emr5',
    title: 'EMR5',
    tagline: "Enterprise EMR platform for corporate & workers' compensation workflows",
    kind: 'Enterprise',
    org: 'CommerzTech',
    status: 'Internal',
    problem:
      "The EMR platform needed secure, role-based patient and provider data handling across corporate health and workers' compensation workflows.",
    contribution:
      'Built Angular modules for patient and provider workflows, Power BI dashboards with DAX measures, SQL Server stored procedures, and .NET REST APIs, with role-based dashboard visibility.',
    stack: ['Angular', 'Power BI', 'DAX', 'SQL Server', '.NET REST API'],
    links: [],
    featured: false,
  },
  {
    id: 'acme-health',
    title: 'Acme Health',
    tagline: "CommerzTech's own HIPAA-compliant AI medical-reporting product",
    kind: 'Enterprise',
    org: 'CommerzTech',
    status: 'Internal',
    problem:
      "Acme Health is CommerzTech's own product, not a client engagement — it needed a HIPAA-compliant front end for an AI-driven medical reporting platform, with secure visualization of sensitive clinical data.",
    contribution:
      "Built the product's Angular frontend, focused on secure data visualization and HIPAA-compliant handling of patient data.",
    stack: ['Angular', 'HIPAA', 'Data Visualization'],
    links: [],
    featured: false,
  },
];

/** Real posts, verbatim titles from LinkedIn — no engagement metrics shown since not independently verifiable at build time. */
export const INSIGHTS: readonly InsightPost[] = [
  {
    title: '7 Techniques for Faster Angular Apps',
    excerpt:
      'Angular Performance Series #6 — closing out the series: OnPush, lazy loading, the async pipe, pure pipes, Signals, trackBy, and debounceTime + switchMap, tied together with one idea: performance is many small habits, not one big fix.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-typescript-share-7485917440774868992-fyyU/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Why Signals Make Angular Apps Faster',
    excerpt:
      'Angular Performance Series #5 — notifying only the components that depend on an updated Signal, instead of triggering change detection across the whole tree.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-signals-share-7484832285725478912-J-GK/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Why Pure Pipes Are Better Than Calling Functions in Templates',
    excerpt:
      'Angular Performance Series #4 — reusing a pipe\'s cached result instead of recalculating an expensive function on every change detection cycle.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-typescript-share-7483740844492066816--cLX/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Async Pipe vs Manual Subscription: Who Handles the Cleanup?',
    excerpt:
      'Angular Performance Series #3 — letting the async pipe own template subscriptions, and when manually subscribing with proper lifecycle management is the right call.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-rxjs-share-7482661017030762496-UZkA/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Why Lazy Loading Makes Angular Apps Faster',
    excerpt:
      'Angular Performance Series #2 — loading only what the user needs first, and deferring the rest until they navigate there.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-lazyloading-activity-7480919236702322689-FRw6/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Why OnPush Change Detection Makes Angular Faster',
    excerpt:
      'Angular Performance Series #1 — checking a component only when something it actually depends on changes.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angularperformance-typescript-activity-7479768776474030081-yVLI/',
    publishedLabel: 'Angular Performance Series',
  },
  {
    title: 'Why trackBy Can Make Your Angular App Faster',
    excerpt:
      'Identifying list items by a stable key so Angular updates only what changed, instead of recreating the DOM.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-typescript-frontenddevelopment-activity-7478328435879100416-PuJa/',
    publishedLabel: 'Angular internals',
  },
  {
    title: 'Why is switchMap() a Superhero for Search APIs?',
    excerpt:
      'Cancelling stale requests as new ones come in, so a fast typist never sees an out-of-order search result.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-rxjs-typescript-activity-7477242287027302400-VffX/',
    publishedLabel: 'RxJS',
  },
  {
    title: 'Subject vs BehaviorSubject',
    excerpt:
      'The practical difference between the two, and when each one is the right choice for shared state.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-rxjs-typescript-activity-7475135656743292928-QlHh/',
    publishedLabel: 'RxJS',
  },
  {
    title: 'Standalone Components vs NgModules',
    excerpt:
      'Less boilerplate and simpler structure for new projects — while NgModules stay a completely valid choice for existing enterprise codebases.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-angulardeveloper-frontenddevelopment-activity-7474320511829864448-Mi4-/',
    publishedLabel: 'Angular Architecture',
  },
  {
    title: 'Angular Signals vs RxJS: Do We Still Need RxJS?',
    excerpt:
      'Signals own local state and UI reactivity; RxJS still owns async streams and request cancellation — they complement each other rather than compete.',
    url: 'https://www.linkedin.com/posts/bhagyasankarmaddela_angular-typescript-rxjs-activity-7473634082208358400-c2Ls/',
    publishedLabel: 'Signals',
  },
];

export const SERVICES: readonly ServiceOffer[] = [
  { title: 'Angular application development', description: 'New features, components, and full modules built on modern Angular.' },
  { title: 'Angular modernization', description: 'Migrating legacy .NET/VB interfaces and older Angular versions to Standalone Components and Signals.' },
  { title: 'Power BI integration', description: 'Dashboards and DAX measures embedded directly inside Angular applications.' },
  { title: '.NET / REST API development', description: 'Building .NET and Node REST APIs and wiring them cleanly to Angular front ends.' },
  { title: 'Dynamic form systems', description: 'Metadata-driven forms that render controls and validation from configuration, not hardcoded templates.' },
  { title: 'Bug fixing & performance', description: 'Debugging existing Angular codebases and improving change-detection performance.' },
];

export const MARKETPLACE_PROFILES: readonly MarketplaceProfile[] = [
  { platform: 'Upwork', handle: 'View profile', href: 'https://www.upwork.com/freelancers/~01056abc7e49d396f7' },
  { platform: 'Fiverr', handle: '@bhagyasankar_m', href: 'https://www.fiverr.com/bhagyasankar_m' },
  { platform: 'Freelancer.com', handle: '@bhagyasankarm', href: 'https://www.freelancer.com/u/bhagyasankarm' },
];

export const CERTIFICATIONS: readonly Certification[] = [
  { name: 'What Is Scrum?', issuer: 'LinkedIn Learning', period: 'Jul 2026' },
  { name: 'Agile Foundations', issuer: 'LinkedIn Learning', period: 'Jul 2026' },
  { name: 'SQL Practice: Basic Queries', issuer: 'LinkedIn Learning', period: 'Jun 2026' },
  { name: 'Generative AI Foundations Certificate Program', issuer: 'upGrad', period: 'Sep 2025' },
  { name: 'ChatGPT for Developers', issuer: 'upGrad', period: '2025' },
  { name: 'Prompt Engineering Fundamentals', issuer: 'Simplilearn', period: '2024' },
  { name: 'SQL Projects for Beginners', issuer: 'Great Learning', period: '2023' },
];

export const EDUCATION = {
  degree: 'B.Tech, Electronics & Communication Engineering',
  school: "St. Mary's Group of Institutions, Guntur",
  period: '2013 — 2017',
} as const;

export const CONTACT_LINKS: readonly ContactLink[] = [
  { label: 'Email', value: 'm.bhagyasankar@gmail.com', href: 'mailto:m.bhagyasankar@gmail.com', kind: 'email' },
  { label: 'LinkedIn', value: '/in/bhagyasankarmaddela', href: 'https://www.linkedin.com/in/bhagyasankarmaddela', kind: 'linkedin' },
  { label: 'GitHub', value: '@Bhagi0459', href: 'https://github.com/Bhagi0459', kind: 'github' },
  { label: 'Upwork', value: 'View profile', href: 'https://www.upwork.com/freelancers/~01056abc7e49d396f7', kind: 'upwork' },
  { label: 'Fiverr', value: '@bhagyasankar_m', href: 'https://www.fiverr.com/bhagyasankar_m', kind: 'fiverr' },
  { label: 'Freelancer.com', value: '@bhagyasankarm', href: 'https://www.freelancer.com/u/bhagyasankarm', kind: 'freelancer' },
];
