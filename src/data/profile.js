import RESUME from '../assets/NicholasSmith_Resume.pdf';

/**
 * Single source of truth for identity, contact details and headline copy.
 * Previously these were re-typed in BusinessCard, DrawerAppBar, Contact and
 * AboutMe, which is how the experience claim drifted out of sync.
 */
export const profile = {
  name: 'Nicholas Smith',
  /**
   * Both roles, because both are being applied for.
   *
   * This read "Software Engineer" while the site was being used to look for
   * data work as well, and the only place the second half was ever stated was
   * the Contact blurb at the very bottom of a ~9,700px page. A data hiring
   * manager scanning the first screen had nothing to match on and no reason to
   * keep scrolling. The thesis below covers both readings of the same habit -
   * an audit script for an engineer, a confidence interval for an analyst - so
   * naming both here is a claim the rest of the page already substantiates.
   */
  role: 'Software engineer and data analyst',
  location: 'Port of Spain, Trinidad & Tobago',
  available: true,
  /** Said plainly wherever availability shows - hero, file card, contact. */
  availability: 'Open to software engineering, data and ML roles, and to contract work.',

  tagline: 'Full-stack web, data analysis and machine learning',

  /**
   * The hero framing line. Read the projects in this repo end to end and the
   * same concern appears in most of them - a separate audit script, an eval
   * harness, an arithmetic check, a circuit breaker, a fourth "ambiguous"
   * outcome where three would have done. This sentence names that concern,
   * and `heroLedger` below gives three specific instances of it.
   *
   * Written plainly and in the first person, describing an approach rather
   * than making a claim about it. Earlier drafts personified the systems
   * ("check their own work and say so when they aren't sure"), which read as
   * a slogan rather than as a description of how the work is done.
   */
  thesis:
    'Most of my projects have a layer of verification: code that checks the ' +
    "system's output and flags the cases it could not confirm.",

  /**
   * The hero proof line. Every claim here is drawn from the work-experience and
   * project data in this repo - keep it that way.
   */
  proof:
    'I work on full-stack web apps, data analysis and machine learning from Port of ' +
    'Spain. Recent work includes multi-agent systems built with LangGraph and Pinecone, a ' +
    'fraud-detection study reported with bootstrap confidence intervals and cost ' +
    'curves, and a document extraction pipeline that combines OCR with computer vision.',

  /**
   * Names the ledger below as examples of the framing line above it. Without
   * this the three rows read as an unexplained list rather than as the
   * evidence for the sentence they sit under.
   */
  heroLedgerLabel: 'Three examples, from the projects below',

  /**
   * Three instances of the framing line, shown in the hero as its supporting
   * evidence. Each `id` must match a project in src/data/projects.js so the row
   * can link to the case study that substantiates it - the hero's boldest
   * element is also its most useful navigation.
   *
   * Short forms of the `evidence` field on those projects. State the mechanism
   * and stop; the flourish belongs in neither. Keep them under roughly 90
   * characters or the two-column row wraps badly on a tablet.
   *
   * One row per audience, deliberately. All three used to be engineering
   * instances - an audit script, an eval harness, and python_ocr's arithmetic
   * reconciliation - which made a sentence that describes both halves of the
   * job read as if it only described one. python_ocr made way for
   * fraud-analysis because it was also the most redundant of the three: it and
   * handbooks-parser are both "re-check the extraction independently", where
   * choosing a threshold from a cost function is the same habit doing a
   * different job.
   */
  heroLedger: [
    {
      id: 'handbooks-parser',
      name: 'handbooks-parser',
      claim: 'A separate audit script reads the source PDFs again and compares them with the parser output.',
    },
    {
      id: 'fraud-detection',
      name: 'fraud-analysis',
      claim: 'The alert threshold is set by a cost function that weighs missed fraud against false alerts.',
    },
    {
      id: 'bi-automatic-reporting',
      name: 'bi-reporting',
      claim: 'Prompt changes have to pass an eval harness, including a canary test for hallucinations.',
    },
  ],

  /**
   * When Nicholas started building software: 2015, during his diploma - years
   * before the earliest paid role on the Experience timeline (January 2022).
   * Stated as a start year rather than a running total so it never needs
   * updating.
   */
  since: 2015,

  personal: {
    // Kept off the app bar and shown in the footer instead.
    motto: 'Born to dilly dally, forced to lock in',
  },

  email: 'nicholas122008@hotmail.com',
  whatsapp: { display: '686-4906', href: 'https://api.whatsapp.com/send?phone=+18686864906' },
  resume: RESUME,

  links: {
    github: 'https://github.com/firepenguindisopanda',
    linkedin: 'https://www.linkedin.com/in/nicholas-smith-933125148/',
    codewars: 'https://www.codewars.com/users/firepenguindisopanda',
    leetcode: 'https://leetcode.com/NickSmith/',
    codeforces: 'https://codeforces.com/profile/nicosmith.smith3',
  },

  skills: [
    'React',
    'TypeScript',
    'Node.js',
    'Python',
    'Rust',
    'C# / .NET',
    'Data Science',
    'Machine Learning',
    'LLMs & Multi-Agent Systems',
  ],
};

/**
 * Where each part of the site lives. Every one of these was a section of the
 * home page until the ride took it over; `path` is the page it moved to, and
 * the section keeps its id there. Home sends old `/#id` links on through
 * `sectionHref`, and the 404 page lists them all.
 */
export const sections = [
  { id: 'story', label: 'Four cases', path: '/case-file' },
  { id: 'try-it', label: 'Try it', path: '/try-it' },
  { id: 'index', label: 'All projects', path: '/work' },
  { id: 'experience', label: 'Experience', path: '/experience' },
  { id: 'clients', label: 'Client work', path: '/experience' },
  { id: 'skills', label: 'Skills', path: '/work' },
  { id: 'recognition', label: 'Recognition', path: '/experience' },
  { id: 'contact', label: 'Contact', path: '/contact' },
];

/** `/experience#clients` for 'clients'; undefined for anything that is not a section. */
export const sectionHref = (id) => {
  const s = sections.find((x) => x.id === id);
  if (!s) return undefined;
  // The first section of a page is the page: no need to scroll to it.
  return sections.find((x) => x.path === s.path) === s && s.id !== 'story' ? s.path : `${s.path}#${s.id}`;
};

/** The pages the header links to. */
export const mainPages = [
  { label: 'Work', path: '/work' },
  { label: 'Experience', path: '/experience' },
  { label: 'Try it', path: '/try-it' },
  { label: 'Contact', path: '/contact' },
];

/** Deep-dive pages, grouped under one menu rather than seven top-level links. */
export const portfolioPages = [
  { label: 'Case File', path: '/case-file' },
  { label: 'Full-Stack Web', path: '/fullstack' },
  { label: 'Desktop Tools', path: '/desktop' },
  { label: 'Android', path: '/android' },
  { label: 'Machine Learning', path: '/ml' },
  { label: 'Background', path: '/background' },
  { label: 'About the Panda', path: '/about-panda' },
];

export default profile;
