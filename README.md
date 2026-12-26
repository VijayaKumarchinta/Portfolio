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
  data/portfolio.ts            # all portfolio content (single source of truth)
  pages/index.vue              # single-page section composition
  types/portfolio.ts           # content types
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
