# Portfolio Design Review & Migration Plan

Date: 2026-12-26. Reviewed file: `index.html` (static, 1875 lines), `assets/`, `lcheck.js`.

---

## Part A — Design / Accessibility Review

### What works well (keep in migration)

- Single-page structure with landmark elements (`header`, `nav`, `main`, sections, `footer`) and one `h1`.
- Section headings use `h2` and cards use `h3`.
- `lang="en"`, skip-friendly anchor IDs, and `aria-labelledby` on sections.
- All external links use `target="_blank"` with `rel="noopener noreferrer"`.
- Status uses text + dot (not color alone). Project KPIs have text values next to the chart.
- `prefers-reduced-motion` media query and JS checks are present.
- Palette, typography and terminal motif are distinctive and match the requested direction.

### Issues (severity, location, impact, smallest fix)

#### High

1. **No navigation on mobile**
   - Location: `index.html` line 1078 — `@media (max-width:720px){ .nav{display:none} }`; no menu button in HTML.
   - Impact: visitors on phones cannot jump to sections; the 9 nav links disappear.
   - Fix: add a menu button with `aria-expanded` / `aria-controls` that opens the same link list, or keep a compact scrollable nav bar.

2. **Theme toggle has no effect**
   - Location: `:root` tokens (line ~12, always dark, `color-scheme: dark`) vs. JS (line ~1792): toggles `body.dark`, saves `demo-theme`, swaps `aria-label`/`aria-pressed`.
   - Impact: there are no light-theme CSS rules, so clicking changes nothing visually while the label and state claim a theme switched ("Switch to dark mode" while page is dark). Saved state is misleading.
   - Fix: either implement a real light token set (class on `<html>`, initialise before paint) or remove the button until a light theme exists.

3. **Hero "whoami" terminal panel is hidden behind an empty summary**
   - Location: `<details class="hero-identity">` (line ~1265). No `open` attribute; `<summary>` is empty with `padding:0` and zero height.
   - Impact: the terminal introduction card is collapsed by default and has no visible or reliably clickable target; keyboard users can focus an invisible control.
   - Fix: give the `summary` visible content (title bar) and default to open, or render the card visible without `details`.

#### Medium

4. **Low-contrast small text (`--faint`)**
   - Location: `--faint: #6b7b70` used at 10–11.5px in `.eyebrow .path`, `.hero-meta`, `.line-no`, `.editor-lang`, `.axis`, `.site-footer .ffingerprint`, `.pp-tag`.
   - Measured contrast: 3.72:1 on `--bg #161f28`, 3.39:1 on `--surface #1c2732`, 4.00:1 on `--bg-2 #10181f`. WCAG AA needs 4.5:1 for normal text.
   - Fix: lighten the faint token (aim ≥4.5:1 on all used backgrounds) or raise the text size.

5. **Focus styles missing on some controls**
   - Location: focus selector list (line ~1063) includes `.exp:focus-visible`, but focus lands on `summary`, so that rule never matches. `.brand-row` and `<summary>` have no custom ring.
   - Impact: keyboard focus is inconsistent or invisible (hero summary).
   - Fix: add `a:focus-visible, summary:focus-visible` and remove the dead `.exp:focus-visible`.

6. **Fixed header can crowd/overflow on narrow screens**
   - Location: `header` row with brand mark, uppercase brand name, brand tag, status label and 38px toggle. Only `.nav` is hidden ≤720px.
   - Impact: at ~360–480px wide, items compete for space; `body{overflow-x:hidden}` clips overflow instead of fixing it.
   - Fix: hide `.brand-tag` and `.status-label` below 560–640px, or allow wrapping.

7. **Experience chevron state is unsynced**
   - Location: JS click handler reads `d.open` before toggle completes; CSS rotates only on `.exp:hover`.
   - Impact: arrow does not reliably show open/closed; hover-driven state misleads.
   - Fix: drive rotation from `details[open]` in CSS; drop the JS rotation.

8. **Contact / content inconsistencies**
   - Projects lead and hero badge say "6 projects", but only 2 project cards exist (PlantView, Machine Sensor API). Unused assets hint at more (`rag-chat.png`, `research-desk.png`, `talkhive-bee.png`, `farmlokal-logo.png`), and Approach text names OrderSync and Doc RAG Bot.
   - Education card is duplicated in Experience (`#education-inline`) and Education section.
   - Footer email is plain text, not a `mailto:` link.
   - Impact: credibility gap and redundancy.
   - Fix: decide during content migration — add missing project cards from real data, or correct copy to match; keep education in one section; link the email.

9. **SEO metadata missing**
   - Location: `<head>` has only title, viewport, theme-color, fonts.
   - Missing: meta description, Open Graph/Twitter tags, canonical URL, favicon.
   - Impact: poor link previews and search snippets.
   - Fix: add via Nuxt `useSeoMeta` / `app.head` in migration.

#### Low

10. **Unused assets**: `assets/` holds 4 images and 16 skill SVGs; no `<img>` exists in the page. Use them (with alt text) or remove them in migration.
11. **Decorative text read aloud**: `.eyebrow` paths (`/home/vijaya/...`), "↗" badges in links. Mark decorative spans `aria-hidden="true"`.
12. **Small touch targets**: nav links ~36px tall, theme toggle 38px (below 44px). Enlarge during header rebuild.
13. **Obsolete code**: `document.write` override near line 1868 blocks a build string; remove.
14. **Sample code window**: `.code-content` is `aria-hidden="true"` inside an `aside` labelled "Sample Flask ingestion API code". Acceptable as decoration; keep the label.

---

## Part B — Migration Plan

### 1. Target stack

| Area | Choice |
|---|---|
| Framework | Nuxt 4 + Vue 3 (Composition API, `<script setup lang="ts">`) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS (v4 via `@tailwindcss/vite`) + CSS custom properties for theme tokens |
| Animation | GSAP + ScrollTrigger, client-side only |
| 3D | Three.js — optional, only if a small element adds value |
| Deploy | Cloudflare Pages or Vercel, connected to GitHub, preview on PR |

### 2. Proposed structure

```
nuxt.config.ts            # ssr, nitro preset, head defaults, fonts
app/
  app.vue
  layouts/default.vue     # header, background, footer
  pages/index.vue         # single page, same 9 section anchors
  components/
    SiteHeader.vue        # desktop nav + mobile menu + theme toggle
    HeroSection.vue
    AboutSection.vue      # bio + code window
    FocusSection.vue      # 4 cards
    ExperienceSection.vue # 2 accordions + chevron
    ProjectsSection.vue   # featured PlantView + supporting cards
    SkillsSection.vue     # 8 categories
    ApproachSection.vue   # 6 principles
    EducationSection.vue
    ContactSection.vue
    SiteFooter.vue
    TerminalWindow.vue    # reusable title bar / output block
  composables/
    useTheme.ts           # only if light theme is kept
    useScrollSpy.ts       # active nav link
    useReducedMotion.ts
  data/portfolio.ts       # all existing content, verbatim
  types/portfolio.ts      # typed interfaces
  assets/css/main.css     # Tailwind import + tokens
public/                   # images, resume PDF, favicon
```

### 3. Design system migration

- Convert existing CSS tokens to Tailwind theme variables; keep the current palette identity (`#161f28` base, `#b9cfa8` accent, `#7fa67e` accent-2) and consider subtle terminal green / cyan / amber accents per the new brief.
- Keep fonts: Space Grotesk (display), Inter (body), JetBrains Mono (mono). Consider self-hosting via `@nuxt/fonts`.
- Keep the terminal motif: prompt lines, title bars, window dots, status dot, code window, mono labels. Do not turn every section into a window.
- Fix from review: mobile menu, real theme or removal, lighten `--faint`, visible hero terminal card, focus rings on links/summaries, header wrap, reduce motion.

### 4. Content preservation

- Move all current text into `app/data/portfolio.ts` with types:
  `SiteMeta`, `FocusArea`, `Experience`, `Project`, `SkillGroup`, `Principle`, `Education`, `ContactMethod`.
- Keep all existing links unchanged: Drive resume, AWS credential PDF, GitHub `VijayaKumarchinta`, LinkedIn, `mailto`, `tel`.
- Optional: copy `Vijayakumar_chinta_Updated.pdf` to `public/` so the resume does not depend on Google Drive.
- Resolve the "6 projects vs 2 cards" mismatch with the user — do not invent project data.
- Do not add achievements, metrics or claims not present in the current site.

### 5. Phase sequence

1. **Git baseline**: if local folder is the source, `git init`, commit current state on `main`; if a GitHub repo exists, clone/confirm it and branch `migration/nuxt4`. Preserve uncommitted work; no force-push.
2. **Scaffold**: install `nuxt@4`, `typescript`, Tailwind, `gsap` (and `three` only if approved). Set `ssr: true` and the correct Nitro preset for the chosen host.
3. **Migrate sections** one by one into components, tying animations and state together; verify each section visually against the old page.
4. **Interactions**: GSAP hero entrance and section reveals, scroll-spy, mobile menu, resume/terminal card visible by default, reduced-motion fallbacks (content must be visible without waiting for animation).
5. **Three.js (conditional)**: only a small hero accent if the user wants it; otherwise skip.
6. **Validation**: `npx nuxt typecheck`, `npm run build`, preview, check all 9 anchors and external links, 360/768/1280 layouts, keyboard-only pass, contrast check, reduced motion, console errors, SEO tags, Lighthouse.
7. **Deployment**: connect GitHub repo to Cloudflare Pages or Vercel. Build command `npm run build`. For Cloudflare Pages: set preset `cloudflare-pages`, Node 22. Production branch = `main`. Preview deployments for PRs. Failed builds never replace the last good deployment (platform default). Add `.env` to `.gitignore`; no secrets in the repo.
8. **Final report**: architecture, dependency changes, test results, deploy settings, live URL, update instructions.

### 6. Risks

- **Live URL mismatch (blocker)**: `https://akhil30748.github.io/` shows a different person's portfolio. Exact target site/repo must be confirmed.
- **URL preservation**: if the current live site is a `github.io` URL, Cloudflare Pages/Vercel cannot serve that same URL without a custom domain. Keeping the URL means staying on GitHub Pages, or adding a custom domain.
- **No local git repo**: remote repo, branch and whether GitHub is ahead are unknown.
- **Truncated brief**: the pasted master prompt stops after "AI and Machine Learning"; remaining section specs are missing.
- **Tailwind v4 + Nuxt 4**: use the Vite plugin, not older `@nuxtjs/tailwindcss` patterns; confirm during scaffold.
- **GSAP + SSR**: register plugins and query DOM only in `onMounted`; avoid hydration mismatch.
- **External Drive PDFs**: may block previews or access; local copy is safer.
- **Content gaps**: unused images and "6 projects" copy mismatch need a decision before content migration.

### 7. Blocking questions

1. Which site is the target: the local `index.html` portfolio (Chinta Vijaya Kumar), the live `akhil30748.github.io` site, or both?
2. What is the exact GitHub repository and production branch for this portfolio? Is the local folder current or behind the repo?
3. What exact production URL/domain must stay the same?
4. Hosting: Cloudflare Pages or Vercel?
5. Theme: keep dark-only and remove the broken toggle, or build a real light theme?
6. Projects: add the missing 4 cards with real details, or change "6 projects" copy to match the 2 existing cards?
7. Three.js: include one small interactive element, or skip it?
8. Can you send the rest of the pasted master prompt (it was cut off)?
