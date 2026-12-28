# nicksmith.is-a.dev

Nicholas Smith's portfolio: a React single-page app. The home page is a ride on
a red band maxi from Port of Spain to Arima, where every stop is a piece of
work, and each stop leads to a page that tells it in depth.

Live at https://nicksmith.is-a.dev

## Stack

- React 18, React Router 6, Vite 8
- Plain CSS for every page (`src/styles/`). MUI 5 draws only the ML analysis
  blocks and arrives with them in a lazily loaded chunk;
  `src/utilities/themeConfig.js` mirrors the CSS tokens so both paint alike
- GSAP with ScrollTrigger and Flip on the inner pages (pinned case stories, the
  index filter, the hover preview), behind a Motion switch that defaults to `prefers-reduced-motion`
- react-markdown for the case studies in `public/markdowns`, recharts for the
  interactive analysis on the data-science write-ups
- PostHog for analytics, behind a consent banner and cookieless by default
- Vitest and Testing Library; ESLint 9 flat config
- Firebase Hosting

## Design: The Route

Flat, bright Trinidad street scenes, with the maxi's red band running under the
header of every page. Passion One is the lettering, Hanken Grotesk the reading,
IBM Plex Mono the small labels.

The home page is the ride and nothing else:

- **Seven stops** - `src/data/stops.js` holds the words and links. The scrollbar
  drives the maxi, which waits at each stop. Buttons, the route line and Tab
  ride to a stop too, and Back returns to the stop you left from.
- **Two shapes** - phones and upright tablets get the picture on top and the
  card below, in thumb reach. Wider windows get the card on the left and the
  landmark on the right. `components/ride/rideMath.js` decides, from the window
  and the tallest card.
- **A still version** - the same stops as an ordinary page, shown when motion is
  off, or when a card would not fit (a very short window, or enlarged text).
- **The pictures** - drawn in code in `components/ride/art/`, so there are no
  image files to load. `rideEngine.js` moves them, writing only `transform` and
  `opacity` while scrolling.

Everything else has its own page: **Work** (the filterable index and skills),
**Experience** (with client work and recognition), **Try it** (three demos),
**Contact**, **Case File** (four projects told step by step) and the deep dives.
Links to the sections the home page used to have, such as `/#contact`, are sent
on to the right page.

Motion follows the visitor's system setting until they use the header's Motion
switch, which is remembered. CSS transitions are keyed on `html.motion-on`, and
the reduced-motion override on `html.motion-off`, never on a global rule -
a global `transition-duration` corrupts GSAP's `from()` tweens.
`src/__tests__/performance.test.js` enforces this and the other design rules
(gradients and shadows only in `src/styles/`, lazy images below the fold,
three font families) against the source.

## Running it

Requires Node 22.12 or newer.

```sh
npm ci
cp .env.example .env   # optional: PostHog key for local analytics
npm start              # http://localhost:5173
```

```sh
npm test               # vitest, one run
npm run test:watch
npm run lint
npm run build          # writes build/, then runs scripts/generate-seo.mjs
npm run preview        # serves build/
npm run analyze        # bundle breakdown by source map
```

## Build and SEO

The site is client-rendered behind a catch-all rewrite, so the post-build
script writes a real `index.html` per route with that route's title,
description, Open Graph tags and JSON-LD baked in, plus a `sitemap.xml`. Link
previews on LinkedIn, Slack and the rest do not run JavaScript, and this is
what gives each case study its own card. Route metadata lives in
`src/data/routes.js`; case-study routes derive from `src/data/projects.js`.

Vite inlines `VITE_`-prefixed variables at build time, so the PostHog key has
to be present wherever `npm run build` runs. CI reads it from a repository
secret and fails the build if the key is missing from the output.

## Deploying

```sh
npm run build
npx firebase deploy
```

`firebase.json` serves `build/` with clean URLs and rewrites unknown paths to
`index.html`, where the router renders the 404 page.

## Layout of the source

```
src/
  styles/         casefile.css (tokens, header, sections), ride.css, pages.css,
                  tryit.css
  data/           stops, profile, projects, experience, skills, certificates,
                  background, routes, worked example, plot catalogue
  motion/         MotionProvider and the Motion switch's state
  utilities/      themeConfig (the MUI mirror of the tokens), gsapSetup
  hooks/          useSectionSpy, useDocumentMeta, useScrollRestore
  components/
    ride/         the home page: scene, stop cards, layout and engine
    home/         the sections of Work, Experience, Contact and Case File;
                  story/ and tryit/ hold the case stories and the demos
    site/         header and footer
    ...           case-study pieces, the deep-dive layout, ML charts
  pages/          Home, Work, Experience, Contact, Try it, Case File, ProjectDetail, the deep-dive pages, Background, NotFound
public/
  markdowns/      case-study write-ups
  portfolio_data/ metrics and plots for the interactive analyses
scripts/
  generate-seo.mjs
```
