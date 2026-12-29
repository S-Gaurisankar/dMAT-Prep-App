export type ResourceCategory = 'Official' | 'Free Practice' | 'Guides & Strategy' | 'Open Source';
export type ResourceModule = 'Core' | 'General Academic' | 'Subject Module' | 'Registration';

export type ResourceTag =
  | 'Official'
  | 'PDF'
  | 'Video'
  | 'Free Mock'
  | 'No Login'
  | 'Open Source'
  | 'APS';

export const RESOURCE_TAGS: readonly ResourceTag[] = [
  'Official',
  'PDF',
  'Video',
  'Free Mock',
  'No Login',
  'Open Source',
  'APS',
];

export interface CuratedResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  category: ResourceCategory;
  module: ResourceModule;
  format: 'Portal' | 'Guide' | 'Mock Test' | 'PDF' | 'Video' | 'Repository' | 'Tool';
  tags: ResourceTag[];
  description: string;
  badge?: string;
}

/**
 * Structured catalog of verified external URLs ONLY — zero copyrighted PDFs or copied test questions.
 * Always verify dates, fees, and eligibility rules directly on d-mat.de and aps-india.de.
 */
export const CURATED_RESOURCES: CuratedResource[] = [
  {
    id: 'res-dmat-gen-acad-pdf',
    title: 'Official General Academic Prep PDF',
    provider: 'g.a.s.t. / d-mat.de',
    url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf',
    category: 'Official',
    module: 'General Academic',
    format: 'PDF',
    tags: ['Official', 'PDF'],
    description:
      'Official g.a.s.t. preparatory materials PDF for the dMAT General Academic Module (external link only).',
    badge: 'Primary PDF',
  },
  {
    id: 'res-dmat-india-portal',
    title: 'Official dMAT India Portal & Interface Videos',
    provider: 'g.a.s.t. / d-mat.de',
    url: 'https://www.d-mat.de/en/dmat-in-india/',
    category: 'Official',
    module: 'Registration',
    format: 'Video',
    tags: ['Official', 'Video', 'APS'],
    description:
      'Official India-specific dMAT portal with registration guidance, rules, and CBT interface walkthrough videos.',
    badge: 'India Portal',
  },
  {
    id: 'res-dmat-prep-hub',
    title: 'Official dMAT Preparation Hub',
    provider: 'g.a.s.t. / d-mat.de',
    url: 'https://www.d-mat.de/en/preparation-for-the-exam/',
    category: 'Official',
    module: 'Core',
    format: 'Portal',
    tags: ['Official'],
    description:
      'Central official preparation hub covering Core Module subtests, Subject Modules, and exam-day expectations.',
  },
  {
    id: 'res-dmat-cs-pdf',
    title: 'Official CS Subject Module PDF',
    provider: 'g.a.s.t. / d-mat.de',
    url: 'https://www.d-mat.de/wp-content/uploads/2025/01/250108_dMATInf_Preparatoy-Materials_EN.pdf',
    category: 'Official',
    module: 'Subject Module',
    format: 'PDF',
    tags: ['Official', 'PDF'],
    description:
      'Official g.a.s.t. preparatory materials PDF for the Computer Science (dMATInf) Subject Module.',
  },
  {
    id: 'res-dmat-battery-pdf',
    title: 'Official Battery Science PDF',
    provider: 'g.a.s.t. / d-mat.de',
    url: 'https://www.d-mat.de/wp-content/uploads/2025/02/Feb2025_dMAT_BatterySc_Preparatoy-Materials_EN.pdf',
    category: 'Official',
    module: 'Subject Module',
    format: 'PDF',
    tags: ['Official', 'PDF'],
    description:
      'Official g.a.s.t. preparatory materials PDF for the Battery Science Subject Module.',
  },
  {
    id: 'res-aps-india-dmat',
    title: 'APS India dMAT Rules & FAQs',
    provider: 'APS India',
    url: 'https://aps-india.de/dmat/',
    category: 'Official',
    module: 'Registration',
    format: 'Portal',
    tags: ['Official', 'APS'],
    description:
      'Official APS India page covering dMAT rules, verification FAQs, timelines, and applicant exemptions.',
    badge: 'Official APS',
  },
  {
    id: 'res-aps-leaflet-pdf',
    title: 'APS India Graduate Leaflet PDF',
    provider: 'APS India',
    url: 'https://aps-india.de/wp-content/uploads/2026/06/Leaflet_BA_Graduates_English_dMAT_June2026.pdf',
    category: 'Official',
    module: 'Registration',
    format: 'PDF',
    tags: ['Official', 'PDF', 'APS'],
    description:
      'Official APS India English leaflet for Bachelor’s graduates outlining dMAT requirements and process.',
  },
  {
    id: 'res-testas-prep-hub',
    title: 'Digital TestAS Prep Hub',
    provider: 'g.a.s.t. / testas.de',
    url: 'https://www.testas.de/en/teilnehmende/the-digital-testas/preparing-for-the-digital-testas',
    category: 'Official',
    module: 'Core',
    format: 'Portal',
    tags: ['Official'],
    description:
      'Official preparation hub for the Digital TestAS (sister exam by g.a.s.t.), useful for Core-style cognitive pacing.',
  },
  {
    id: 'res-testas-prep-pdf',
    title: 'Digital TestAS Prep PDF',
    provider: 'g.a.s.t. / testas.de',
    url: 'https://www.testas.de/fileadmin/bilder/4_pdf-video/1-teilnehmende/230531_digitalertestas_preparatory_materials.pdf',
    category: 'Official',
    module: 'Core',
    format: 'PDF',
    tags: ['Official', 'PDF'],
    description:
      'Official Digital TestAS preparatory materials PDF published by g.a.s.t. for Core-style task familiarity.',
  },
  {
    id: 'res-testas-videos',
    title: 'Digital TestAS Interface Videos',
    provider: 'g.a.s.t. / testas.de',
    url: 'https://www.testas.de/en/teilnehmende/the-digital-testas/preparing-for-the-digital-testas/demo-version-tutorial-video-/-extra-preparation-for-each-module',
    category: 'Official',
    module: 'Core',
    format: 'Video',
    tags: ['Official', 'Video'],
    description:
      'Official demo version tutorial videos and extra module preparation resources from g.a.s.t.',
  },
  {
    id: 'res-dmatgrid-mock',
    title: 'dMATGrid (No-Login Free Mocks)',
    provider: 'dMATGrid',
    url: 'https://www.dmatgrid.com/mock-test',
    category: 'Free Practice',
    module: 'Core',
    format: 'Mock Test',
    tags: ['Free Mock', 'No Login'],
    description:
      'Third-party browser-based dMAT mock tests accessible directly without creating an account.',
  },
  {
    id: 'res-leapscholar-mock',
    title: 'LeapScholar (No-Signup 80Q Mock)',
    provider: 'LeapScholar',
    url: 'https://leapscholar.com/exams/dmat/practice-test',
    category: 'Free Practice',
    module: 'Core',
    format: 'Mock Test',
    tags: ['Free Mock', 'No Login'],
    description:
      'Free 80-question third-party dMAT practice test with no signup required.',
  },
  {
    id: 'res-careerwise-mock',
    title: 'Career Wise (972 Academic Qs, OTP for full mocks)',
    provider: 'Career Wise',
    url: 'https://www.careerwiseedu.com/dmat-aps-mock-test',
    category: 'Free Practice',
    module: 'General Academic',
    format: 'Mock Test',
    tags: ['Free Mock'],
    description:
      'Large third-party question bank (972 academic questions); full mocks require OTP verification.',
  },
  {
    id: 'res-msingermany-mock',
    title: 'MS in Germany (6 Full Mocks, free account)',
    provider: 'MS in Germany',
    url: 'https://msingermany.com/dmat/practice-test',
    category: 'Free Practice',
    module: 'Core',
    format: 'Mock Test',
    tags: ['Free Mock'],
    description:
      'Six third-party full-length practice mocks available after creating a free account.',
  },
  {
    id: 'res-eec-cards',
    title: 'EEC Learning (8 Free Cards, no signup)',
    provider: 'EEC Global',
    url: 'https://learning.eecglobal.com/dmat/free-practice-test/',
    category: 'Free Practice',
    module: 'General Academic',
    format: 'Mock Test',
    tags: ['Free Mock', 'No Login'],
    description:
      'Quick set of 8 free third-party practice cards covering mixed Core & Academic tasks with no signup.',
  },
  {
    id: 'res-thinkmile-checker',
    title: 'Think Mile Guides & Eligibility Checker',
    provider: 'Think Mile',
    url: 'https://thinkmile.in/tools/dmat-checker',
    category: 'Guides & Strategy',
    module: 'Registration',
    format: 'Tool',
    tags: ['APS', 'No Login'],
    description:
      'Third-party dMAT guides and quick eligibility checker for APS India applicants. Always double-check against aps-india.de.',
  },
  {
    id: 'res-gh-krish-dmat',
    title: 'Open-Source Reference (KRISH-exe-29/Dmat)',
    provider: 'GitHub · KRISH-exe-29',
    url: 'https://github.com/KRISH-exe-29/Dmat/blob/main/README.md',
    category: 'Open Source',
    module: 'Core',
    format: 'Repository',
    tags: ['Open Source', 'No Login'],
    description:
      'Community open-source dMAT reference notes and preparation overview on GitHub.',
  },
  {
    id: 'res-gh-open-compliance',
    title: 'Open-Source Guide & Pacing CLI (open-compliance-labs)',
    provider: 'GitHub · open-compliance-labs',
    url: 'https://github.com/open-compliance-labs/dmat-exam-practice-test-germany-2026',
    category: 'Open Source',
    module: 'Core',
    format: 'Repository',
    tags: ['Open Source', 'No Login'],
    description:
      'Open-source dMAT preparation guide and command-line pacing tool repository on GitHub.',
  },
];

export interface PrepChecklistItem {
  id: string;
  title: string;
  module: ResourceModule;
  detail: string;
}

export const PREP_CHECKLIST: PrepChecklistItem[] = [
  {
    id: 'chk-aps',
    title: 'Verify APS India dMAT requirement for your degree',
    module: 'Registration',
    detail: 'Confirm on aps-india.de/dmat/ and d-mat.de whether your Bachelor’s field requires the General Academic Module.',
  },
  {
    id: 'chk-portal',
    title: 'Create a g.a.s.t. participant account on d-mat.de',
    module: 'Registration',
    detail: 'Register early to access official exam dates, center availability, and test-day ID rules.',
  },
  {
    id: 'chk-booklet',
    title: 'Download & study the official g.a.s.t. prep PDFs & videos',
    module: 'Core',
    detail: 'Work through the official General Academic PDF and watch the interface tutorial videos linked in the Vault.',
  },
  {
    id: 'chk-no-notes',
    title: 'Practice solving Core drills mentally (no scratch paper)',
    module: 'Core',
    detail: 'Use dMAT Prep Lab’s mental-only Practice Lab to adapt to the real exam’s strict no-notes rule.',
  },
  {
    id: 'chk-fig-pace',
    title: 'Hit ≤ 75s average on Figure Sequences (high tier)',
    module: 'Core',
    detail: 'Master boundary bounces, 90° rotations, color cycles, and x+1 acceleration rules.',
  },
  {
    id: 'chk-math-pace',
    title: 'Hit ≤ 75s average on Mathematical Equations',
    module: 'Core',
    detail: 'Get fluent with the on-screen numeric keypad and mental substitution checks for [1, 20].',
  },
  {
    id: 'chk-latin-pace',
    title: 'Hit ≤ 75s average on 5×5 Latin Squares',
    module: 'Core',
    detail: 'Spot naked singles and 2–3 step hidden-single chains without guessing.',
  },
  {
    id: 'chk-academic',
    title: 'Complete all 8 original General Academic passages',
    module: 'General Academic',
    detail: 'Practice reading SVGs, tables, formulas, and causal logic across all 8 domains.',
  },
  {
    id: 'chk-full-mock',
    title: 'Complete at least one Full Timed Exam Simulation',
    module: 'Core',
    detail: 'Experience the full strict sequence: 3 × 25m Core subtests, optional break, and 90m General Academic.',
  },
  {
    id: 'chk-mistakes',
    title: 'Clear your Mistake Bank replay queue',
    module: 'General Academic',
    detail: 'Re-solve every missed or flagged item until you can explain the underlying rule cleanly.',
  },
];
