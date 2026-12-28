/**
 * Route metadata, in one place.
 *
 * Two things consume this: `useDocumentMeta` at runtime, and
 * `scripts/generate-seo.mjs` at build time, which writes a real HTML file per
 * route with these values baked into the <head>. They have to agree - a link
 * preview showing one description while the page shows another is worse than
 * having neither - so neither is allowed its own copy.
 *
 * Project case-study routes are not listed here. They are derived from
 * src/data/projects.js, since a project and its route are the same fact.
 *
 * `priority` and `changefreq` feed the generated sitemap.
 */
/**
 * The canonical origin. Everything generated - the sitemap, each route's
 * canonical link, og:url and og:image - derives from this one value.
 *
 * Four files outside the bundle spell it out again and cannot import it:
 * `index.html` (canonical, og:url, og:image, twitter:url, twitter:image and the
 * JSON-LD block), `public/robots.txt` (the Sitemap: line), `README.md`, and the
 * portfolio-website case study in `public/markdowns/`. If the domain moves
 * again, grep - it was previously typed in nine places across those files and
 * this one, and they had to be changed together.
 */
export const SITE_URL = 'https://nicksmith.is-a.dev';

/** 1200x630 raster. SVG is rejected by every major link-preview crawler. */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export const staticRoutes = [
  {
    path: '/',
    title: 'Nicholas Smith',
    description:
      'Software engineer and data analyst in Port of Spain, working across full-stack web, data and machine learning. Ride the red band from Port of Spain to Arima: every stop is something he built.',
    changefreq: 'monthly',
    priority: '1.0',
  },
  {
    path: '/work',
    title: 'All Projects',
    description:
      'Every featured project by Nicholas Smith, filterable by category or by skill, each with its case study, live site and source where there is one.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/experience',
    title: 'Experience',
    description:
      'Roles, client work told by sector and problem, and competition placings: software engineering, data work and teaching in Trinidad and Tobago.',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/contact',
    title: 'Contact',
    description: 'How to reach Nicholas Smith about software engineering, data and ML roles, or contract work.',
    changefreq: 'yearly',
    priority: '0.8',
  },
  {
    path: '/try-it',
    title: 'Try It',
    description: 'Three pieces of the work, small enough to use in your browser: a memory test, a timetable builder and a link triage queue.',
    changefreq: 'yearly',
    priority: '0.6',
  },
  {
    path: '/case-file',
    title: 'Case File',
    description:
      'Four projects told step by step, from messy input to output that has been checked: fraud detection, a multi-agent system, a timetable warehouse and more.',
    changefreq: 'yearly',
    priority: '0.6',
  },
  {
    path: '/fullstack',
    title: 'Full-Stack Web Development',
    description:
      'Full-stack projects built with React, Next.js, FastAPI, NestJS and PostgreSQL, including multi-agent AI systems and a cache-aware crawler.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/ml',
    title: 'Machine Learning & Data Science',
    description:
      'Data science and machine learning work: forecasting, fraud detection, customer segmentation, speech recognition and handwriting recognition, with the analysis behind each result.',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/desktop',
    title: 'Desktop Tools',
    description:
      'Desktop tools that keep your files on your own machine: a PDF utility in Rust and Tauri, and a .NET and WPF app with a browser extension that turns 100+ open tabs into a reading queue.',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/android',
    title: 'Android Development',
    description: 'Android apps I have built.',
    changefreq: 'yearly',
    priority: '0.4',
  },
  {
    path: '/background',
    title: 'Background',
    description:
      'About Nicholas Smith, the full credential index (specialisations, professional certificates and competition placings), and mentoring and community work with WiDS, UWI and Rotary.',
    changefreq: 'monthly',
    priority: '0.5',
  },
  {
    path: '/about-panda',
    title: 'About the Panda',
    description: 'The story behind the panda.',
    changefreq: 'yearly',
    priority: '0.3',
  },
];

/** Look up a route's meta by path. Throws loudly rather than silently shipping a blank <title>. */
export const routeMeta = (path) => {
  const match = staticRoutes.find((route) => route.path === path);
  if (!match) throw new Error(`No route metadata registered for "${path}" - add it to src/data/routes.js`);
  return match;
};
