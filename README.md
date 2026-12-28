# Portfolio — Chinta Vijaya Kumar

Terminal-inspired engineering portfolio for Chinta Vijaya Kumar, a
Backend & Data Engineer working with Python, SQL, PostgreSQL, REST
APIs, IIoT telemetry, data pipelines, analytics, and RAG applications.

- **Live site:** <https://vijayakumarchinta.github.io/Portfolio/>
- **Repository:** <https://github.com/VijayaKumarchinta/Portfolio>
- **Deployment:** GitHub Pages from `main` through GitHub Actions
- **Current status:** Latest commit is on `main` and not yet live. The
  six-project showcase now matches the brief exactly: six verified
  projects, two featured cards, and four cards, with the original
  Jay pixel-art guided tour.

## Overview

This is a single-page static portfolio built with Nuxt 4. The page
combines a terminal-inspired visual system with sections for the hero,
About, technical focus, experience, projects, skills, engineering
approach, education and certifications, and contact details. It also
includes a small pixel-art character named Jay who walks through the
pages as a five-chapter guided tour.

All portfolio facts, projects, skills, and contact links live in
`app/data/portfolio.ts`. The engineering blueprint background is
configured separately in `app/data/background.ts`. The terminal in
the hero runs a small set of predefined commands only; it does not
execute shell commands or call a backend.

## Technology

| Area | Implementation |
| --- | --- |
| Framework | Nuxt 4.7.1 with Vue 3.5 and Vue Router |
| Language | TypeScript in strict mode |
| Styling | Tailwind CSS v4 through `@tailwindcss/vite`, plus tokens and component classes in `app/assets/css/main.css` |
| Motion | GSAP and ScrollTrigger, loaded on the client after mount |
| Static output | `nuxt generate` to `.output/public` |
| CI/CD | `.github/workflows/deploy.yml` → GitHub Pages |

The site is dark-only (`color-scheme: dark`). There is no theme toggle
and no runtime database or API server.

## Project structure

```text
.github/workflows/deploy.yml   # typecheck, static build, Pages deploy
app/
  app.vue                      # shell: skip link, header, page, footer, JSON-LD
  pages/index.vue              # section order and reveal-animation root
  assets/css/main.css          # theme tokens, base styles, shared component classes
  assets/jay/                  # original Jay sprite sheets (22x26 logical pixels)
  components/
    SiteHeader.vue             # fixed header, desktop nav, mobile menu, scroll spy
    SiteBackground.vue         # layered grid, glow, blueprint and pointer parallax
    HeroSection.vue            # identity, CTAs and terminal panel
    TerminalPanel.vue          # predefined terminal commands and history
    AboutSection.vue           # bio and Flask code window
    FocusSection.vue           # technical focus cards
    ExperienceSection.vue      # internship accordions
    ProjectsSection.vue        # two featured cards and four supporting cards
    FeaturedProjectCard.vue    # featured card with preview and problem/what I built
    PlantViewPreview.vue       # code-drawn PlantView pipeline schematic
    MachineSensorPreview.vue   # Machine Sensor API schematic with verified dataset metrics
    ProjectCard.vue            # reusable supporting-project card
    SkillsSection.vue          # skill groups
    ApproachSection.vue        # engineering principles
    EducationSection.vue       # education and certifications
    ContactSection.vue         # contact links
    SiteFooter.vue             # footer links with restore-when-skipped control
    SectionHeading.vue         # shared section eyebrow and heading
    AppIcon.vue                # inline SVG icon set
    jay/                       # Jay guided-tour components
      JayJourney.vue           # rail/dock layout and tour state wiring
      JayCharacter.vue         # sprite animation and facing
      JaySpeechBubble.vue      # chapter notes, compact and rail versions
      JayMilestone.vue         # rail milestones and active-node contrast
      JayControls.vue          # pause/resume/restart/skip controls
      JayPath.vue              # vertical path line with progress token
  composables/
    useScrollSpy.ts            # active section for navigation
    useRevealAnimations.ts     # GSAP hero entrance and section reveals
    useBackgroundFocus.ts      # shared section/project focus for the background
    useJayJourney.ts           # Jay tour state, chapter detection, controls
  data/portfolio.ts            # all portfolio content
  data/background.ts           # blueprint nodes, edges, section and project themes
  data/jayStory.ts             # Jay chapters, dialogue, arrival states, durations
  types/portfolio.ts           # content interfaces
  types/background.ts          # background configuration interfaces
public/
  .nojekyll                    # keep GitHub Pages from running Jekyll
  favicon.svg
  robots.txt
  sitemap.xml
  Vijayakumar_chinta_Updated.pdf
  og-image.png                 # Open Graph / Twitter social preview
nuxt.config.ts                 # base URL, SEO tags, fonts, Tailwind, static prerender
package.json
scripts/generate-jay-sprites.py
```

## Content and source rules

`app/data/portfolio.ts` is the single source of truth for page content.
`navItems` also drives the section order used by the background scroll
tracker and by the Jay tour.

Content rules used in this repository:

- Facts come from the resume PDF and the public GitHub repositories.
- Internships are labelled `Internship`; they are not presented as
  full-time experience.
- Project entries use the repositories as their source. Do not add
  projects, metrics, technologies, or live links without evidence.
- Live demo links are included only where a working deployment is
  available.
- Terminal commands are predefined in `TerminalPanel.vue`; no shell is
  executed.
- The resume file is `public/Vijayakumar_chinta_Updated.pdf`. Keep the
  name or update `site.resumeFile` and all references through the
  existing `useRuntimeConfig()`-based links.
- The Jay sprite generator reads the tour palette and writes the sprite
  sheets into `app/assets/jay`, with temporary previews into
  `.preview/`. The generator lives at
  `scripts/generate-jay-sprites.py` and requires Pillow.

To update content, edit `app/data/portfolio.ts` and, if needed,
`app/data/background.ts`. To regenerate Jay sprites, run the Python
script: `python scripts/generate-jay-sprites.py`.

## Published projects

The site publishes six verified projects:

| # | Project | Category | Presentation | Repository | Live demo |
| --- | --- | --- | --- | --- | --- |
| 01 | PlantView — Line 30 Live Dashboard | Industrial IoT / Real-Time Data Engineering | Featured | <https://github.com/VijayaKumarchinta/Plant_view> | Not configured |
| 02 | Machine Sensor API | Backend & API | Featured | <https://github.com/VijayaKumarchinta/Machine_Sensor_API> | Not configured |
| 03 | OrderSync — Order & Sales Management | Full-Stack / Auth & Business Rules | Card | <https://github.com/VijayaKumarchinta/Order-Sales_Management> | Not configured |
| 04 | Document RAG Chatbot | AI / Retrieval-Augmented Generation | Card | <https://github.com/VijayaKumarchinta/Doc_Rag_Bot> | Not configured |
| 05 | Sales Analytics Platform | Data Analytics / Serverless | Card | <https://github.com/VijayaKumarchinta/Sales_analytics> | <https://vijayakumarchinta-sales-analytics.pages.dev> |
| 06 | Customer Segmentation & Reporting | Data Science / Machine Learning | Card | <https://github.com/VijayaKumarchinta/Customer_seg> | Not configured |

Link check on 2026-12-28:

- All six GitHub repository URLs returned HTTP 200.
- The Sales Analytics Platform demo URL returned HTTP 200.
- The Customer Segmentation Streamlit URL was deliberately removed from
  the page. Its public URL returns an unauthenticated 303 redirect loop
  to automated checks, so it is not a usable public demo and was not
  linked.

Each project entry includes a title, category, summary, problem, what
I built, technical highlights, stack, and repository link. The featured
PlantView entry has a code-drawn pipeline schematic, and the featured
Machine Sensor API entry has a schematic with verified dataset metrics
(55,918 readings, 12 machines, 53 pytest tests). Supporting cards use
decorative preview bands, not product screenshots.

## Background, motion, and interaction

The fixed background has five parallax layers: base gradient, ambient
glow, technical grid, engineering blueprint, and foreground markers.
The blueprint is drawn from four verified project clusters around a
shared PostgreSQL hub:

- **PlantView · Line 30 (IIoT):** Excel source → Parquet preprocess →
  MQTT replay → Flask + Socket.IO → PostgreSQL, plus the Vue 3
  dashboard.
- **Backend API (Machine Sensor API / OrderSync):** client request →
  Flask REST API → validation and services → PostgreSQL, with JWT/role
  checks and the SHA-256 import ledger.
- **Doc RAG Bot (AI):** PDF, Excel, and CSV → parse and chunk →
  Qwen3 embeddings → PostgreSQL with pgvector; user question →
  LlamaIndex retriever → pgvector; retriever → Ollama
  `qwen3:1.7b`.
- **Customer Segmentation (Data):** UCI transactions → pandas and RFM
  → K-Means segments → Streamlit dashboard.

The Sales Analytics Platform project maps to the compact blueprint hub
on the desktop solution, so it is visible on the page without adding
new background nodes.

Background behaviour:

- `app/data/background.ts` defines nodes, edges, section visuals, and
  project themes.
- Section focus comes from `sectionVisuals`. Project hover or keyboard
  focus overrides it temporarily; clearing the project focus returns to
  the section focus.
- Pointer parallax runs only with a fine pointer,
  `(hover: hover) and (pointer: fine)`, at 768 px and wider, and is
  skipped when `prefers-reduced-motion: reduce` is set. Movement is
  limited to roughly 0–9 px depending on the layer.
- Below 1024 px, desktop-only nodes and pulses are hidden and parallax
  is halved. Below 768 px, the desktop blueprint is replaced by a
  compact static composition and no pointer tracking runs.
- Education reduces the blueprint to a minimal view.
- The background stack is `aria-hidden="true"` and
  `pointer-events: none`. The terminal respects reduced motion, and all
  reveal animations are skipped when reduced motion is requested.

### The Jay guided tour

Jay is a pixel-art engineering guide created specifically for this
portfolio. The sprites are original and generated from a small Python
script with the tour palette:

- `#9FE870`, `#171B1A`, `#252E2A`, `#E8EDE5`, `#547A54`, `#E6B65C`

Sprites are 22x26 logical pixels per frame and displayed at 44x52 with
`image-rendering: pixelated`. The generator produces six sprite sheets
under `scripts/` and `app/assets/jay/`:

- `jay-idle.png` — 8 frames
- `jay-walk.png` — 4 frames
- `jay-curious.png` — 4 frames
- `jay-pointing.png` — 4 frames
- `jay-wave.png` — 4 frames
- `jay-celebrate.png` — 4 frames

The tour has five chapters and six animation states
(idle, walk, curious, pointing, wave, celebrate):

| Chapter | Sections | Title | Dialogue | Arrival states |
| --- | --- | --- | --- | --- |
| 01 | top | A Curious Beginning | Hey! I'm Jay. Let's explore the person behind this engineering workspace. | wave |
| 02 | about, focus, experience | Learning the Tools | Python, databases, APIs... looks like there's a lot to explore here! | curious |
| 03 | projects | From Ideas to Engineering | This is where the interesting stuff happens. Let's see how these systems were built! | pointing |
| 04 | skills, approach, education | The Journey So Far | Every project adds another piece to the journey. | curious |
| 05 | contact | What's Next? | You've reached the end of this tour. Maybe our next project starts here? | celebrate, wave |

Jay lives in an ordered rail on the right above 1280 px and in a compact
dock below that breakpoint. The desktop rail reserves a 248 px gutter so
content and the footer are never covered. The compact dock reserves a
small bottom band on tablet and phones so the footer and content stay
reachable. Jay walks left or right on the desktop, stays put on mobile,
and matches the chapter the visitor is reading.

Controls:

- Pause and resume freeze or resume chapter tracking.
- Skip hides the tour decoration and shows a restore control in the
  footer so the page can still be used without Jay.
- Restart returns Jay to the start of the tour.
- Chapter notes on the rail or dock can be dismissed; they can also be
  reopened.

Direct deep links now land correctly. Visiting
`/Portfolio/#projects` starts the page on chapter 03, and the 390 px
mobile test places the dock and chapter content on the right section
without leaving horizontal overflow.

### Accessibility and motion

- The tour uses ScrollTrigger for chapter detection and runs the GSAP
  vertical movement on the top:
- The terminal respects reduced motion.
- Reveal animations are skipped when reduced motion is requested.
- The deck passes the following verification for a dev build of the
  latest commit:
  - `npm run typecheck` exited cleanly.
  - `npm run generate` exited cleanly and produced static output in
    `.output/public`.
  - Jay desktop tests: 40 of 40 checks passed.
  - Jay mobile checks: 37 of 37 checks passed.
  - Accessibility checks: 46 of 47 checks passed, with the only
    remaining failure being the live OG image before deployment.
  - Accessibility audits used axe-core and a focused CLI review, not a
    screen-reader or real-device audit.
- Hero anchor, brand link, and terminal input labels avoid
  accessible-name mismatches.

This implementation does not add interactive mouse-following, chatbot,
or otherwise hidden control behaviour. Jay is section-aware, never
continues without the visitor controlling pause/skip/restart, and never
hijacks scrolling.

## Local development

Requires Node.js per the installed Nuxt 4.7.1 engine range:
`^22.22.3 || ^24.15.0 || >=26.0.0`. CI uses Node 22. Use the committed
lockfile:

```bash
npm ci
npm run dev       # expected base URL: http://localhost:3000/Portfolio/
npm run typecheck # Nuxt + Vue TypeScript check
npm run generate  # static output in .output/public
```

The Pages base path is `/Portfolio/`. To build or run against `/`,
set `NUXT_APP_BASE_URL=/` before the command.

Preview caveat: `npm run preview` runs `nuxt preview`, which expects a
Node server build at `.output/server/index.mjs`. After `npm run
generate`, that file does not exist, so `npm run preview` fails with
`MODULE_NOT_FOUND`. Serve `.output/public` with any static file server
that maps it to `/Portfolio/` for local review, or use the deployed URL.
`npm run build` creates the Node server build, not the static artifact
used by GitHub Pages.

## Deployment

Pushing to `main` (or starting the workflow manually) runs
`.github/workflows/deploy.yml`:

1. Check out the repository and install Node 22 with npm caching.
2. Run `npm ci`.
3. Run `npm run typecheck`.
4. Configure GitHub Pages (non-pull-request runs only).
5. Run `npm run generate`.
6. Upload `.output/public` as the Pages artifact (non-pull-request
   runs only).
7. Deploy it to GitHub Pages from `main`.

Pull requests targeting `main` run the type check and static build but
do not upload or deploy. The Pages repository setting must remain
**Settings → Pages → Source: GitHub Actions**. The last successful
deployment stays live when a build fails.

Verified deployment evidence:

- GitHub Actions run for commit `5bc6b6d` on `main` completed with
  conclusion `success` (run 51983737845, 2026-12-26).
- On 2026-12-28, the live portfolio URL returned HTTP 200 and the
  resume PDF returned HTTP 200 with `application/pdf`.
- Local changes are not live until they are committed and pushed. This
  readme and code change are committed on `main` but not yet verified
  against the deployed URL. See the verification log for what was
  confirmed locally.

## Review status and verification

This commit implements the full six-project showcase and the original
Jay pixel-art tour. The table below separates verified implementation
from work that remains outside this commit.

| Area | Status | Evidence and notes |
| --- | --- | --- |
| Nuxt 4 / Vue 3 / strict TypeScript baseline | Completed | Nuxt 4.7.1, Vue 3.5, and strict TypeScript on `main`; `npm run typecheck` passed. |
| Six-project showcase (six total, two featured, four cards) | Completed | Exactly six verified projects published: two featured and four cards. Profile-builder removed. Customer Segmentation demo link removed because it returns an unauthenticated Streamlit auth redirect. |
| Featured project cards | Completed | PlantView and Machine Sensor API are rendered as larger featured cards with preview schematics. A second Machine Sensor schematic shows verified dataset metrics. |
| Supporting project cards | Completed | OrderSync, Document RAG Chatbot, Sales Analytics Platform, and Customer Segmentation are rendered as supporting cards. Each card keeps a `<details>` implementation block and a semantic stack list. |
| Project facts and live links | Completed | Facts, metrics, and links come from the resume and the six repositories. Only Sales Analytics has a live demo link in the page. |
| Jay pixel-art sprite generator | Completed | `scripts/generate-jay-sprites.py` generates original sprite sheets and a committed palette and sprite count. Sprites written into `app/assets/jay/` on commit; previews written into `.preview/`. |
| Jay guided tour | Completed | Five chapters, six animation states, desktop rail and mobile dock, pause/resume/skip/restart, dismissable notes, reduced-motion fallback, and footer restore when skipped. Desktop and mobile QA both passed. |
| Deep-link landing | Completed | `/Portfolio/#projects` lands on chapter 03 and `/Portfolio/#contact` lands on chapter 05 in local QA. |
| SEO metadata | Completed | Title, description, canonical, OG/Twitter text, `og:image`, JSON-LD, robots, and sitemap are present. |
| Accessibility and reduced motion | Completed | Semantic landmarks, skip link, mobile menu controls, focus returns, `aria-current`, disclosed implementation details, and reduced-motion handling. Local axe and CLI checks passed; the only remaining pre-deployment failure was the live OG image. |
| Touch-target sizes | Completed | Terminal Run and quick-commands targets are at least 44 px; mobile menu, primary buttons, and Jay controls meet the 44 px target. |
| Education duplication | Completed | Education information appears only in `EducationSection.vue`. |
| Email `mailto:` link | Completed | Present in the mobile navigation, contact section, footer, and JSON-LD. |
| Decorative content hidden from assistive technology | Completed | Background, code window, preview schematics, window dots, and icons are hidden from assistive technology; SVGs are not focusable. |
| Local type check and static build | Completed | Both passed on this commit; the only build warnings are the pre-existing Nuxt `css.devSourcemap` deprecation and an internal Nitro warning with exit status 0. |
| GitHub Pages deployment | Not in this commit | The new commit is on `main` and is pending deployment and live verification. The last verified live deployment remains commit `5bc6b6d`. |

What remains outside this commit:

- Pushing this commit, running the GitHub Actions workflow, and
  verifying the deployed URL, the live OG image, and the live Sales
  Analytics demo link.
- A screen-reader, keyboard-only, and real-device audit of the full
  page.
- No automated unit, integration, or end-to-end test suite is
  committed in `package.json`; QA was done with focused ad hoc checks
  and is not replaced by a persistent test suite.
- No product screenshots are stored or displayed for the supporting
  cards; they use decorative preview bands.
