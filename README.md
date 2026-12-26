# Portfolio — Chinta Vijaya Kumar

Terminal-inspired developer portfolio for Chinta Vijaya Kumar, Backend & Data Engineer.
Built with Nuxt 4, Vue 3, TypeScript (strict), Tailwind CSS v4, and GSAP. Deployed as a
static site to GitHub Pages.

Live site: https://vijayakumarchinta.github.io/Portfolio/

## Stack

- **Framework:** Nuxt 4 (static generation)
- **UI:** Vue 3 Composition API, `<script setup lang="ts">`
- **Language:** TypeScript, strict mode
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` and design tokens in `app/assets/css/main.css`
- **Animation:** GSAP + ScrollTrigger, client-side only, disabled with `prefers-reduced-motion`
- **Deployment:** GitHub Actions → GitHub Pages

## Local development

Requires Node.js 20 or newer (CI uses Node 22).

```bash
npm install
npm run dev       # http://localhost:3000/Portfolio/
npm run typecheck # Nuxt + Vue TypeScript check
npm run generate  # static build to .output/public
npm run preview   # preview the generated build
```

The site uses the base path `/Portfolio/` for GitHub Pages. To preview at `/`, set
`NUXT_APP_BASE_URL=/` before `npm run dev` or `npm run generate`.

## Project structure

```
.github/workflows/deploy.yml   # typecheck + static build + Pages deploy
app/
  app.vue                      # shell: skip link, header, page, footer, JSON-LD
  assets/css/main.css          # Tailwind import, theme tokens, base + component styles
  components/
    SiteHeader.vue             # fixed header, desktop nav, mobile menu, scroll spy
    SiteBackground.vue         # resume-driven layered background (grid, blueprint, glow)
    HeroSection.vue            # name, headline, CTAs, terminal panel
    TerminalPanel.vue          # interactive terminal with predefined commands only
    AboutSection.vue           # bio + Flask code window
    FocusSection.vue           # technical focus cards
    ExperienceSection.vue      # internship accordions
    ProjectsSection.vue        # featured project + supporting projects
    PlantViewPreview.vue       # schematic architecture preview for PlantView
    ProjectCard.vue            # reusable project card
    SkillsSection.vue          # skill categories
    ApproachSection.vue        # engineering principles
    EducationSection.vue       # education + certifications
    ContactSection.vue         # contact terminal
    SiteFooter.vue             # footer
    SectionHeading.vue         # shared eyebrow + heading
    AppIcon.vue                # inline SVG icons
  composables/
    useScrollSpy.ts            # active section for navigation
    useRevealAnimations.ts     # GSAP entrance + section reveals with cleanup
    useBackgroundFocus.ts      # shared section / project focus for the background
  data/portfolio.ts            # all portfolio content (single source of truth)
  data/background.ts           # verified background nodes, edges, section focus
  pages/index.vue              # single-page section composition
  types/portfolio.ts           # content types
  types/background.ts          # background configuration types
public/
  Vijayakumar_chinta_Updated.pdf  # resume download
  favicon.svg
  robots.txt
  sitemap.xml
nuxt.config.ts                 # base URL, SEO meta, Tailwind Vite plugin
```

## Updating content

All content lives in `app/data/portfolio.ts` with types in `app/types/portfolio.ts`.
Edit that file to update text, projects, skills, experience, education, certifications,
or contact links. To replace the resume, overwrite `public/Vijayakumar_chinta_Updated.pdf`
(keep the same file name, or update `site.resumeFile`).

Content rules used in this repo:

- Every fact comes from the resume or the public GitHub repositories.
- Project entries use the verified repository README as the source.
- Live demo links exist only where a working deployment was verified.
- Terminal commands are predefined in `TerminalPanel.vue`; no shell is executed.

## Background system

The fixed background is built from verified project architectures, not decorative
noise. It has five parallax layers: base gradient, ambient glow, technical grid,
engineering blueprint (SVG), and foreground markers. The blueprint is drawn from
four clusters around a shared PostgreSQL hub:

- **PlantView · Line 30 (IIoT):** Excel source → Parquet preprocess → MQTT replay →
  Flask + Socket.IO → PostgreSQL, plus the Vue 3 dashboard.
- **Machine Sensor API / OrderSync (backend):** Client request → Flask REST API →
  validation + services → PostgreSQL, with JWT · role checks and the SHA-256 import
  ledger.
- **Doc RAG Bot (AI):** PDF · Excel · CSV → parse + chunk → Qwen3 embeddings →
  PostgreSQL + pgvector; user question → LlamaIndex retriever → pgvector; retriever →
  Ollama qwen3:1.7b.
- **Customer Segmentation (data):** UCI transactions → pandas · RFM → K-Means
  segments → Streamlit dashboard.

Editing rules:

- `app/data/background.ts` holds the nodes, edges, section focus, and project themes.
- Project themes map each project id to a domain: PlantView → IoT, the API projects →
  backend, Doc RAG Bot → AI, the analytics projects → data. Unmapped ids fall back to
  the shared hub.
- Section focus comes from `sectionVisuals`: the active section's domain stays bright,
  other domains dim; hovered or focused project cards override the section focus.
- Only add a node or edge when the matching repository confirms it.

Behaviour:

- Pointer parallax runs only on desktop and tablet with a fine pointer
  (`(hover: hover) and (pointer: fine)`, 768px and wider) and is skipped for
  `prefers-reduced-motion`. Movement stays inside 0–2px (base), 3–5px (glow),
  2–4px (grid), 4–7px (blueprint), and 5–9px (foreground).
- Tablet hides secondary nodes, connections, and signal pulses and halves parallax.
- Mobile hides the desktop blueprint and uses a compact static composition, a
  simplified grid, and fewer nodes. No pointer tracking runs below 768px.
- Education and certifications dim the blueprint to a minimal view.
- The whole layer stack is `aria-hidden="true"`, `pointer-events: none`, and does not
  take part in layout.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`:

1. Install dependencies with `npm ci`.
2. Run `npm run typecheck`.
3. Run `npm run generate`.
4. Upload `.output/public` and deploy it to GitHub Pages.

Pull requests run the type check and static build only; they do not deploy. A failed
build stops the workflow, so the last good deployment stays live.

Repository Pages setting: **Settings → Pages → Source: GitHub Actions**.

Local changes do not go live until they are committed and pushed to `main`.
