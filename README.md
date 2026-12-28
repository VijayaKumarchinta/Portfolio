# Portfolio — Chinta Vijaya Kumar

Terminal-inspired engineering portfolio for Chinta Vijaya Kumar, a Backend & Data Engineer working with Python, SQL, PostgreSQL, REST APIs, IIoT telemetry, data pipelines, analytics, and RAG applications.

- **Live site:** <https://vijayakumarchinta.github.io/Portfolio/>
- **Repository:** <https://github.com/VijayaKumarchinta/Portfolio>
- **Deployment:** GitHub Pages from `main` through GitHub Actions
- **Current status:** Deployed and verified. The six-project showcase required by the brief is not complete: the site currently publishes seven projects with one featured project. See [Review status and open gaps](#review-status-and-open-gaps).

## Overview

This is a single-page static portfolio built with Nuxt 4. The page combines a terminal-inspired visual system with sections for the hero, About, technical focus, experience, projects, skills, engineering approach, education and certifications, and contact details.

All portfolio facts, projects, skills, and contact links live in `app/data/portfolio.ts`. The engineering blueprint background is configured separately in `app/data/background.ts`. The terminal in the hero runs a small set of predefined commands only; it does not execute shell commands or call a backend.

## Technology

| Area | Implementation |
| --- | --- |
| Framework | Nuxt 4.7.1 with Vue 3.5 and Vue Router |
| Language | TypeScript in strict mode |
| Styling | Tailwind CSS v4 through `@tailwindcss/vite`, plus tokens and component classes in `app/assets/css/main.css` |
| Motion | GSAP and ScrollTrigger, loaded on the client after mount |
| Static output | `nuxt generate` to `.output/public` |
| CI/CD | `.github/workflows/deploy.yml` → GitHub Pages |

The site is dark-only (`color-scheme: dark`). There is no theme toggle and no runtime database or API server.

## Project structure

```text
.github/workflows/deploy.yml   # typecheck, static build, Pages deploy
app/
  app.vue                      # shell: skip link, header, page, footer, JSON-LD
  pages/index.vue              # section order and reveal-animation root
  assets/css/main.css          # theme tokens, base styles, shared component classes
  components/
    SiteHeader.vue             # fixed header, desktop nav, mobile menu, scroll spy
    SiteBackground.vue         # layered grid, glow, blueprint and pointer parallax
    HeroSection.vue            # identity, CTAs and terminal panel
    TerminalPanel.vue          # predefined terminal commands and history
    AboutSection.vue           # bio and Flask code window
    FocusSection.vue           # technical focus cards
    ExperienceSection.vue      # internship accordions
    ProjectsSection.vue        # single featured project and supporting project cards
    PlantViewPreview.vue       # code-drawn PlantView pipeline schematic
    ProjectCard.vue            # reusable supporting-project card
    SkillsSection.vue          # skill groups
    ApproachSection.vue        # engineering principles
    EducationSection.vue       # education and certifications
    ContactSection.vue         # contact links
    SiteFooter.vue             # footer links
    SectionHeading.vue         # shared section eyebrow and heading
    AppIcon.vue                # inline SVG icon set
  composables/
    useScrollSpy.ts            # active section for navigation
    useRevealAnimations.ts     # GSAP hero entrance and section reveals
    useBackgroundFocus.ts      # shared section/project focus for the background
  data/portfolio.ts            # all portfolio content
  data/background.ts           # blueprint nodes, edges, section and project themes
  types/portfolio.ts           # content interfaces
  types/background.ts          # background configuration interfaces
public/
  .nojekyll                    # keep GitHub Pages from running Jekyll
  favicon.svg
  robots.txt
  sitemap.xml
  Vijayakumar_chinta_Updated.pdf
nuxt.config.ts                 # base URL, SEO tags, fonts, Tailwind, static prerender
package.json
```

## Content and source rules

`app/data/portfolio.ts` is the single source of truth for page content. `navItems` also drives the section order used by the background scroll tracker.

Content rules used in this repository:

- Facts come from the resume PDF and the public GitHub repositories.
- Internships are labelled `Internship`; they are not presented as full-time experience.
- Project entries use the repositories as their source. Do not add projects, metrics, technologies, or live links without evidence.
- Live demo links are included only where a working deployment is available.
- Terminal commands are predefined in `TerminalPanel.vue`; no shell is executed.
- The resume file is `public/Vijayakumar_chinta_Updated.pdf`. Keep the name or update `site.resumeFile` and all references through the existing `useRuntimeConfig()`-based links.

To update content, edit `app/data/portfolio.ts` and, if needed, `app/data/background.ts`. TypeScript will catch missing or malformed fields through the interfaces in `app/types/`.

## Published projects

The site currently publishes seven project entries:

| # | Project | Category | Presentation | Repository | Live demo |
| --- | --- | --- | --- | --- | --- |
| 01 | PlantView — Line 30 Live Dashboard | Industrial IoT / Real-Time Data Engineering | Featured | <https://github.com/VijayaKumarchinta/Plant_view> | Not configured |
| 02 | Machine Sensor API | Backend & API | Card | <https://github.com/VijayaKumarchinta/Machine_Sensor_API> | Not configured |
| 03 | Order & Sales Management (OrderSync) | Full-Stack / Auth & Business Rules | Card | <https://github.com/VijayaKumarchinta/Order-Sales_Management> | Not configured |
| 04 | Doc RAG Bot | AI / Retrieval-Augmented Generation | Card | <https://github.com/VijayaKumarchinta/Doc_Rag_Bot> | Not configured |
| 05 | Sales Analytics Platform | Data Analytics / Serverless | Card | <https://github.com/VijayaKumarchinta/Sales_analytics> | <https://vijayakumarchinta-sales-analytics.pages.dev> |
| 06 | Customer Segmentation Dashboard | Data Science / Machine Learning | Card | <https://github.com/VijayaKumarchinta/Customer_seg> | <https://customersegme.streamlit.app/> |
| 07 | AI-Powered Profile Builder | AI Agent / TypeScript | Card | <https://github.com/VijayaKumarchinta/famous-person-profile-agent> | <https://vijayakumarchinta-profile-builder.pages.dev> |

Link check on 2026-12-28:

- All seven GitHub repository URLs returned HTTP 200.
- The Sales Analytics Platform and AI-Powered Profile Builder demo URLs returned HTTP 200.
- The Customer Segmentation Streamlit URL returned an unauthenticated 303 redirect loop to automated `curl` checks. Its live state is unverified and needs a manual browser check.

Each project entry includes a title, category, summary, problem, contribution, technical highlights, stack, and repository link. The featured PlantView entry also has a code-drawn architecture preview. There are no screenshot files for project cards; the cards use decorative preview bands, not product screenshots.

## Background, motion, and interaction

The fixed background has five parallax layers: base gradient, ambient glow, technical grid, engineering blueprint, and foreground markers. The blueprint is drawn from four verified project clusters around a shared PostgreSQL hub:

- **PlantView · Line 30 (IIoT):** Excel source → Parquet preprocess → MQTT replay → Flask + Socket.IO → PostgreSQL, plus the Vue 3 dashboard.
- **Backend API (Machine Sensor API / OrderSync):** client request → Flask REST API → validation and services → PostgreSQL, with JWT/role checks and the SHA-256 import ledger.
- **Doc RAG Bot (AI):** PDF, Excel, and CSV → parse and chunk → Qwen3 embeddings → PostgreSQL with pgvector; user question → LlamaIndex retriever → pgvector; retriever → Ollama `qwen3:1.7b`.
- **Customer Segmentation (Data):** UCI transactions → pandas and RFM → K-Means segments → Streamlit dashboard.

Sales Analytics Platform maps to the `data` background theme, and AI-Powered Profile Builder maps to `ai`; they reuse those existing clusters instead of adding separate blueprint nodes.

Background behaviour:

- `app/data/background.ts` defines nodes, edges, section visuals, and project themes.
- Section focus comes from `sectionVisuals`. Project hover or keyboard focus overrides it temporarily; clearing the project focus returns to the section focus.
- Pointer parallax runs only with a fine pointer (`(hover: hover) and (pointer: fine)`), at 768 px and wider, and is skipped when `prefers-reduced-motion: reduce` is set. Movement is limited to roughly 0–9 px depending on the layer.
- Below 1024 px, desktop-only nodes and pulses are hidden and parallax is halved. Below 768 px, the desktop blueprint is replaced by a compact static composition and no pointer tracking runs.
- Education and certifications reduce the blueprint to a minimal view.
- The background stack is `aria-hidden="true"` and `pointer-events: none`. The terminal respects reduced motion, and all reveal animations are skipped when reduced motion is requested.

## Accessibility and SEO

Implemented:

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1`, and section-level `h2` headings.
- A skip link to `#main` and visible `:focus-visible` outlines.
- A mobile/tablet navigation menu with `aria-expanded`, `aria-controls`, Escape-to-close, and focus return to the menu button.
- Accessible accordion state through native `<details>`/`<summary>` elements, with chevrons rotating when open.
- `aria-hidden` on decorative icons, window dots, background layers, the code sample, and the PlantView schematic. Interactive controls have accessible names.
- Core text tokens meet WCAG AA contrast on the base surfaces. A static check of the darkest surface combinations measured 5.90:1 or higher for `ink`, `muted`, and `faint` in `app/assets/css/main.css`.
- Reduced-motion handling in both CSS and the client-side animation/parallax code.
- Page title, meta description, author, theme color, Open Graph and Twitter text metadata, canonical URL, JSON-LD Person data, `robots.txt`, and `sitemap.xml`.
- Static asset and resume paths resolve under `/Portfolio/`.

Not implemented or incomplete:

- No `og:image` or `twitter:image`.
- Some compact controls are below 44 px in one dimension: desktop nav links measure 36 px high, and the terminal Run button measures 36 px high. The mobile menu button is 44 × 44 px.
- No automated accessibility test or screen-reader audit is configured.

## Local development

Requires Node.js per the installed Nuxt 4.7.1 engine range: `^22.22.3 || ^24.15.0 || >=26.0.0`. CI uses Node 22. Use the committed lockfile:

```bash
npm ci
npm run dev       # expected base URL: http://localhost:3000/Portfolio/
npm run typecheck # Nuxt + Vue TypeScript check
npm run generate  # static output in .output/public
```

The Pages base path is `/Portfolio/`. To build or run against `/`, set `NUXT_APP_BASE_URL=/` before the command.

Preview caveat: `npm run preview` runs `nuxt preview`, which expects a Node server build at `.output/server/index.mjs`. After `npm run generate`, that file does not exist, so `npm run preview` fails with `MODULE_NOT_FOUND`. Serve `.output/public` with any static file server that maps it to `/Portfolio/` for local review, or use the deployed URL. `npm run build` creates the Node server build, not the static artifact used by GitHub Pages.

## Deployment

Pushing to `main` (or starting the workflow manually) runs `.github/workflows/deploy.yml`:

1. Check out the repository and install Node 22 with npm caching.
2. Run `npm ci`.
3. Run `npm run typecheck`.
4. Configure GitHub Pages (non-pull-request runs only).
5. Run `npm run generate`.
6. Upload `.output/public` as the Pages artifact (non-pull-request runs only).
7. Deploy it to GitHub Pages from `main`.

Pull requests targeting `main` run the type check and static build but do not upload or deploy. The Pages repository setting must remain **Settings → Pages → Source: GitHub Actions**. The last successful deployment stays live when a build fails.

Verified deployment evidence:

- GitHub Actions run for commit `5bc6b6d` on `main` completed with conclusion `success` (run 51983737845, 2026-12-26).
- On 2026-12-28, the live portfolio URL returned HTTP 200 and the resume PDF returned HTTP 200 with `application/pdf`.
- Local changes are not live until they are committed and pushed. No push was made during this documentation update.

## Review status and open gaps

All application code and the workflow existed before this review. This review changed `README.md` only. Statuses below distinguish verified implementation from planned work.

| Area | Status | Evidence and notes |
| --- | --- | --- |
| Nuxt 4 / Vue 3 / strict TypeScript baseline | Completed | `nuxt 4.7.1`, `vue 3.5.48`; `npm run typecheck` passed. |
| Terminal-inspired design and section layout | Completed | Hero, About, Focus, Experience, Projects, Skills, Approach, Education, Contact rendered in local browser checks. |
| Hero identity terminal visible | Completed | Terminal input is visible at 390, 820, and 1440 px. `help`, `whoami`, unknown-command handling, and quick command structure work. |
| Mobile navigation | Completed | Menu button visible below 1280 px; 44 × 44 px button; opens a 11-link menu; Escape closes it and returns focus. No horizontal overflow at 390, 820, or 1440 px. |
| Previously broken theme toggle | Completed by removal | No theme toggle remains. The site is intentionally dark-only; confirm dark-only is acceptable if a light theme is required. |
| Muted/faint text contrast | Completed | Static token contrast check measured 5.90:1 or higher on the darkest surface combinations. |
| Keyboard focus and skip link | Completed | First Tab focuses the visible skip link with a 2 px solid outline; global `:focus-visible` styles are present. |
| Narrow/tablet header crowding | Completed | Checked at 390, 820, and 1440 px; no header overflow observed. |
| Accordion chevron state | Completed | `ExperienceSection.vue` and `ProjectCard.vue` rotate chevrons when `[open]`. |
| Six-project showcase (six total, two featured, four cards) | **Partially completed** | Brief requires exactly six projects with two larger featured projects and four cards. Site has seven projects: one featured (`PlantView`) and six cards. `ProjectsSection.vue` only supports one featured entry. |
| Project link verification | Partially completed | Seven repositories returned HTTP 200; two demos returned HTTP 200; Streamlit demo returned an auth redirect loop to automated checks. |
| Project screenshots or illustrations | Partially completed | PlantView has a code-drawn schematic. Supporting cards have decorative preview bands; no real screenshots are stored or displayed. |
| Education duplication | Completed | Education information appears only in `EducationSection.vue`. |
| Email `mailto:` link | Completed | Present in the mobile navigation, contact section, footer, and JSON-LD. |
| SEO metadata | Partially completed | Title, description, canonical, OG/Twitter text, JSON-LD, robots, and sitemap exist. `og:image` and `twitter:image` are absent. |
| Unused tracked assets | Completed | Tracked `public/` assets are `.nojekyll`, `favicon.svg`, `robots.txt`, `sitemap.xml`, and the resume PDF; no unused tracked assets found. |
| Decorative content hidden from assistive technology | Completed | Background, code window, preview schematic, window dots, and icons use `aria-hidden="true"` or equivalent; SVGs are not focusable. |
| Touch-target sizes | Partially completed | Mobile menu and main buttons are 44 px or larger; desktop nav links and the terminal Run button are 36 px high. |
| Obsolete `document.write` override | Completed | No `document.write` references remain in `app/`, `nuxt.config.ts`, or `public/`. |
| Pointer parallax and reduced-motion fallback | Completed | Desktop pointer test produced opposite-direction transforms on background layers; reduced-motion test reported content opacity 1, glow animation `none`, pulses `display: none`, and instant scrolling. |
| Local type check and static build | Completed | Both passed on 2026-12-28; see the verification log. |
| GitHub Pages deployment | Completed | Workflow run for `5bc6b6d` succeeded; live URL and resume returned HTTP 200. |
| Performance audit | Pending | No Lighthouse run, throttled test, or bundle-size budget check was performed. |

## Verification log (2026-12-28)

Passed:

- `npm run typecheck` — exit 0.
- `npm run generate` — exit 0; static files written to `.output/public`. The build printed two non-blocking warnings: a deprecated `css.devSourcemap` option and an unresolved Nitro cache-driver external.
- Local Chrome headless smoke test against `.output/public` served at `/Portfolio/`:
  - Viewports: 1440 × 1000, 820 × 1100, 390 × 844.
  - No console errors and no failed network requests.
  - No horizontal page overflow at any tested viewport.
  - Mobile menu open, Escape close, and focus return worked.
  - Terminal `help`, `whoami`, and unknown-command responses worked.
  - Skip link received the first Tab focus and showed a visible outline.
  - Pointer movement produced different transforms per background layer.
  - Reduced-motion emulation kept content visible and removed glow animation and pulses.
- Link checks: seven GitHub repository URLs returned HTTP 200; Sales Analytics and Profile Builder demos returned HTTP 200; live site and live resume PDF returned HTTP 200.
- GitHub Actions API check: latest push run for `5bc6b6d` completed with `success`.

Failed or unavailable:

- `npm run preview` after `npm run generate` failed with `Cannot find module '.output/server/index.mjs'`; documented as a preview caveat.
- Customer Segmentation Streamlit demo did not complete an automated HTTP check because of an unauthenticated redirect loop.
- Not run: Lighthouse, screen-reader testing, real-device testing, exhaustive keyboard traversal of every control, or direct interactive use of live demo applications.
- No automated unit, integration, or end-to-end test suite is configured in `package.json`.
