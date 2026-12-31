# Portfolio — Chinta Vijaya Kumar

An interactive engineering journey for Chinta Vijaya Kumar, a Backend &
Data Engineer working with Python, SQL, PostgreSQL, REST APIs, IIoT
telemetry, data pipelines, analytics, and RAG applications.

Jay is a real 3D robot who walks through an engineering workspace as the
visitor scrolls. Jay is **Vijayakumar's visual narrator**: every line of
narration is written in the first person as Vijayakumar and explains the
visible chapter. The portfolio content stays in regular HTML, so every
fact, link, and section still works without WebGL or motion.

- **Live site:** <https://vijayakumarchinta.github.io/Portfolio/>
- **Repository:** <https://github.com/VijayaKumarchinta/Portfolio>
- **Current branch:** `main` (pushed, includes the V10 redesign and this
  pass's camera and furniture fixes)
- **Deployment:** The GitHub Actions deploy workflow builds from `main`
  and publishes to GitHub Pages. A push to `main` updates the live site.

## Design system: Porcelain & Mineral

The previous dark “Basalt & Copper” shell was replaced with a light,
quiet “Porcelain & Mineral” shell. Porcelain surfaces keep long reading
sessions calm; terracotta is the single primary accent for actions and
active states; mineral tones are the restrained secondary accents for
chapter identity and technical labels. Jay's materials and the 3D
station lighting were rebuilt to match this palette, so the interface and
the scene read as one place.

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#f7f4ef` | Page background (porcelain) |
| `bg-2` | `#f1ede4` | Deeper surfaces, panels, and cards |
| `surface` / `surface-2` | `#ffffff` / `#f1ede4` | Cards and raised surfaces |
| `ink` / `ink-soft` | `#1d1a16` / `#4a443c` | Headings and body text |
| `muted` / `faint` | `#8a8275` / `#b3ab9a` | Secondary and tertiary text |
| `accent` | `#c8704a` | Primary accent (terracotta): actions, focus, active chapter |
| `accent-2` | `#6f8a78` | Secondary accent (mineral): technical labels, architecture |
| `good` / `warn` / `bad` | `#5f8a72` / `#c89a5a` / `#c4706a` | Status colours |
| `line` / `line-2` | `rgba(29,26,22,.16)` / `.08` | Hairline borders and dividers |

- **Typography:** Fraunces (display serif) for headings and the narration
  heading, Manrope for body copy, JetBrains Mono for identifiers, labels,
  commands, and metrics. Loaded from Google Fonts in `nuxt.config.ts`,
  with system fallbacks. Headings use restrained negative tracking.
- **Surfaces:** calm light cards with a subtle vertical tonal gradient and
  fine borders, no backdrop blur. The featured project card gets a
  terracotta hairline. Buttons are squared at 10 px; the primary button
  is solid terracotta. Gradients are limited to depth scrims and small
  tonal fills.
- **Chapter accents:** Welcome `#c8704a`, Personal `#6f8a78`, Experience
  `#c89a5a`, Projects `#9c6a4a`, Engineering `#6f9690`, Contact
  `#6f8a78`. Each station keeps its own landmark and lighting tint.
- **Theme colour:** `#f7f4ef`. The site is light-only (`color-scheme:
  light`); there is no theme toggle.

## Design system: Basalt & Copper

The previous black-and-neon-green developer theme was replaced with a
warm mineral palette. Basalt surfaces keep long reading sessions
comfortable; copper is the single primary accent for actions and active
states; verdigris is the restrained secondary accent for technical
labels. Both accents are reused in Jay's materials and the 3D station
lighting so the interface and the scene read as one place.

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#14120f` | Page background (basalt) |
| `bg-2` | `#0f0d0b` | Deeper recesses, terminal and code backgrounds |
| `surface` / `surface-2` | `#1e1a15` / `#29241d` | Cards and raised surfaces |
| `ink` / `ink-soft` | `#f2ecdf` / `#e3dac9` | Headings and body text |
| `muted` / `faint` | `#b9ad9a` / `#9a8e7b` | Secondary and tertiary text |
| `accent` | `#d79262` | Primary accent (copper): actions, focus, active chapter |
| `accent-2` | `#8fb4ab` | Secondary accent (verdigris): technical labels, architecture |
| `good` / `warn` / `bad` | `#93b89b` / `e0b673` / `cf8d7d` | Status colours |
| `line` / `line-2` | `rgba(236,224,204,.16)` / `.08` | Hairline borders and dividers |

- **Typography:** Fraunces (display serif) for headings and the
  narration heading, Manrope for body copy, JetBrains Mono for
  identifiers, labels, commands, and metrics. Loaded from Google Fonts
  in `nuxt.config.ts`, with system fallbacks. Headings use restrained
  negative tracking instead of the old tight tracking.
- **Surfaces:** solid warm cards with a subtle vertical tonal gradient
  and fine borders, no backdrop blur. The featured project card gets a
  copper hairline. Buttons are squared at 10 px; the primary button is
  solid copper. Gradients are limited to depth scrims and small tonal
  fills.
- **Chapter accents:** Welcome `#d79262`, About `#86b0a8`, Projects
  `#e0b673`, Skills `#a9b8b4`, Education `#c9b08a`, Contact `#d79262`.
- **Theme colour:** `#14120f`. The site is dark-only
  (`color-scheme: dark`); there is no theme toggle.

## Technology

| Area | Implementation |
| --- | --- |
| Framework | Nuxt 4.7.1 with Vue 3.5 and Vue Router |
| Language | TypeScript in strict mode |
| 3D | Three.js 0.188 (WebGL renderer, `GLTFLoader`, `AnimationMixer`) |
| Character | `app/assets/jay/models/jay.glb`, original rigged model with 13 clips |
| Scroll sync | GSAP 3.15 ScrollTrigger (one trigger from `0` to `max`) |
| Styling | Tailwind CSS v4 through `@tailwindcss/vite`, plus tokens and shared classes in `app/assets/css/main.css` |
| Static output | `nuxt generate` to `.output/public` |
| CI/CD | `.github/workflows/deploy.yml` → GitHub Pages |

There is no runtime database, API server, or external AI service.
Narration is verified, locally stored content.

## Project structure

```text
.github/workflows/deploy.yml   # typecheck, static build, Pages deploy
app/
  app.vue                      # shell: skip link, header, page, footer, JSON-LD
  pages/index.vue              # section order and reveal-animation root
  assets/css/main.css          # Porcelain & Mineral tokens, base styles, card surfaces
  assets/jay/models/jay.glb    # original rigged Jay model (about 486 KB)
  components/
    SiteHeader.vue             # fixed header, 6-chapter nav, progress, mobile menu
    SiteBackground.vue         # CSS/SVG blueprint and grid background
    HeroSection.vue            # chapter badge, editorial name, CTAs, terminal
    TerminalPanel.vue          # predefined terminal commands and history
    AboutSection.vue           # bio and Flask code window
    FocusSection.vue           # technical focus cards
    ExperienceSection.vue      # internship accordions
    ProjectsSection.vue        # two featured case studies and four supporting cards
    FeaturedProjectCard.vue    # featured case study: problem, architecture, decisions, evidence
    PlantViewPreview.vue       # code-drawn PlantView pipeline schematic
    MachineSensorPreview.vue   # Machine Sensor API schematic with verified metrics
    ProjectCard.vue            # supporting-project card with expandable case study
    SkillsSection.vue          # 7 skill groups with "Seen in" project evidence
    ApproachSection.vue        # engineering principles
    EducationSection.vue       # education and certifications
    CertificationsSection.vue  # certifications table
    ContactSection.vue         # contact links
    SiteFooter.vue             # footer links with Bring Jay back control
    SectionHeading.vue         # shared eyebrow, chapter badge and heading
    AppIcon.vue                # inline SVG icon set
    jay/
      JayWorld.vue             # mounts scene or fallback, dialogue, controls
      JayScene.client.vue      # Three.js renderer, camera, movement, animation, lifecycle
      JayDialogue.vue          # narrator panel anchored to Jay's projected position
      JayJourneyControls.vue   # chapter/progress HUD with pause, restart, hide
      JayFallback.vue          # static SVG Jay when WebGL is unavailable
  composables/
    useJayJourney.ts           # shared journey state, narration focus, actions
    useJayScrollSync.ts        # GSAP ScrollTrigger sync with fallback listener
    useJayAnimation.ts         # AnimationMixer clip controller and fades (13 states)
    useScrollSpy.ts            # active section for header navigation
    useRevealAnimations.ts     # GSAP hero entrance and section reveals
    useBackgroundFocus.ts      # shared section/project focus for the background
  data/
    portfolio.ts               # all portfolio content, case-study fields, skill evidence
    background.ts              # blueprint nodes, edges, section and project themes
    jayStory.ts                # 6 chapters, first-person narration, project/skill narration
  utils/
    jayPath.ts                 # 6 station positions, path sampling, chapter progress
    jayWorld.ts                # floor, rings, stations, panels, racks, particles
  types/portfolio.ts
  types/background.ts
public/
  .nojekyll
  favicon.svg
  robots.txt
  sitemap.xml
  Vijayakumar_chinta_Updated.pdf
  og-image.png
nuxt.config.ts                 # base URL, SEO tags, fonts, theme colour, Tailwind, static prerender
package.json
scripts/
  generate-jay-model.mjs       # builds and validates jay.glb
```

## The 3D Jay journey

### Character model

`scripts/generate-jay-model.mjs` builds Jay from scratch with Three.js
geometry and a small hierarchical rig made of joint groups: torso,
head/helmet with visor and illuminated eyes, antenna, backpack, chest
indicator, articulated arms and legs. Materials use the warm palette:
smoked basalt shell, copper joints and chest indicator, verdigris eye
accents. No third-party model, sprite, or art asset is used.

- Output: `app/assets/jay/models/jay.glb` (486,228 bytes, no textures).
- Structure: 60 nodes, 46 meshes, 8 materials.
- Clips (all present in the file): `Idle`, `Walk`, `WalkBackward`,
  `TurnLeft`, `TurnRight`, `LookAround`, `Wave`, `Point`, `Celebrate`,
  `Entrance`, `LookAtVisitor`, `Think`, `Farewell`.
- Rebuild and validate the model with
  `node scripts/generate-jay-model.mjs`. The script checks the exported
  file and prints clip and node counts.

The model is loaded lazily on the client with `GLTFLoader` and the
`?url` import, so it is emitted under the correct base path. The scene
component is wrapped in `<ClientOnly>`, which prevents hydration
mismatches and keeps all browser and WebGL access out of server
rendering.

### Animation states

| Requirement | Clip / behaviour |
| --- | --- |
| Initial entrance | `Entrance` plays once when the scene boots, followed by the chapter arrival reaction |
| Idle | `Idle` loop; every ~8 s one variant plays: `LookAround`, `LookAtVisitor`, `Think` |
| Forward walking | `Walk`, driven by scroll direction |
| Reverse walking | `WalkBackward` with a turn toward the new heading |
| Left / right turning | `TurnLeft` / `TurnRight` while rotating toward the target |
| Looking around | `LookAround` (arrival for Education, idle variant) |
| Looking towards the visitor | `LookAtVisitor` (arrival for About, idle variant) |
| Pointing towards content | `Point` (arrival for Projects and hovered/focused project cards) |
| Waving | `Wave` (arrival for Welcome) |
| Thinking / considering | `Think` (arrival for Skills and focused skill groups, idle variant) |
| Chapter reaction | `arrivalStates` per chapter (see table below) |
| Final farewell | `Farewell` (arrival for Contact) |

`Celebrate` remains in the model and controller as a general one-shot
clip but is not triggered by the six chapters. `useJayAnimation.ts`
wraps one `AnimationMixer`; clips cross-fade, and zero-duration switches
are used for static frames in reduced motion.

### Scroll behaviour

`useJayJourney.ts` holds one shared state: `progress`, `direction`,
`moving`, `chapter`, `scrollChapter`, `paused`, `skipped`,
`reducedMotion`, `renderStatus`, `animationState`, `anchor`,
`narrationFocus`, and `dismissedChapter`.

`useJayScrollSync.ts` creates one GSAP ScrollTrigger with
`start: 0, end: 'max'`. Each update writes scroll progress and
direction into the shared state. A light window scroll listener is used
only if GSAP fails to load. Native scrolling is never hijacked. A
150 ms debounce marks when scrolling has stopped.

Jay's target position comes directly from scroll progress along a
gentle S-curve of six stations (`app/utils/jayPath.ts`): x = −13, −7.8,
−2.6, 2.6, 7.8, 13. He moves toward the target each frame with a capped
speed and damping, so fast jumps across several chapters never make him
skip, stack transitions, or get stuck: he walks toward the latest
destination and the chapter, navigation, and narration update at once.
Chapter changes clear any project or skill narration focus.

| Scroll | Jay's behaviour |
| --- | --- |
| Down while not facing the path | Plays `TurnLeft` or `TurnRight` while rotating, then `Walk` |
| Down while facing the path | Plays `Walk` along the path |
| Up while the facing error is large | Plays `WalkBackward` while turning toward the new direction, then `Walk` |
| Scrolling stops | Plays the arrival reaction for the chapter, then loops `Idle` with a variant every ~8 s |
| At a chapter station | Plays the chapter's arrival reaction once: `Wave`, `LookAtVisitor`, `Point`, `Think`, `LookAround`, or `Farewell` |
| Paused | Freezes rendering and keeps the current chapter; Resume catches up |
| Hidden or skipped | Loop stops; scene is unmounted and disposed when skipped |

### Chapters and narration

Chapters, identifiers, headings, first-person dialogue, arrival
reactions, and accents live in `app/data/jayStory.ts`.

| Chapter | Sections | Identifier | Nav | Heading | Dialogue | Arrival |
| --- | --- | --- | --- | --- | --- | --- |
| 01 Welcome and Introduction | `top` | `SYSTEM / INITIALIZATION` | Welcome | "Hi, I'm Vijayakumar." | "Hi, I'm Vijayakumar. Welcome." | `Wave` |
| 02 Personal | `about`, `focus`, `education` | `SYSTEM / PROFILE` | Personal | "I build what works behind the scenes." | "I'm a Data Science graduate focused on backend systems." | `LookAtVisitor` |
| 03 Experience | `experience` | `SYSTEM / PROFESSIONAL_WORK` | Experience | "I build APIs, data pipelines and IIoT systems." | "I build APIs, data pipelines and IIoT systems." | `LookAtVisitor` |
| 04 Projects | `projects` | `SYSTEM / PROJECT_DIRECTORY` | Projects | "Here are a few systems I've built." | "Here are a few systems I've built." | `Point` |
| 05 Engineering | `skills`, `approach`, `certifications` | `SYSTEM / ENGINEERING` | Engineering | "I connect reliable data, backend and application layers." | "I connect reliable data, backend and application layers." | `Think` |

| 06 Contact | `contact` | `SYSTEM / CONNECTION_ESTABLISHED` | Contact | "Thanks for exploring. Let's connect." | "Thanks for exploring. Let's connect." | `Farewell` |


### Structured narration system

- `app/data/jayStory.ts` is the single source of dialogue. It also
  holds `projectNarration` (one technical explanation keyed by project
  id, all six projects) and `skillNarration` (one explanation keyed by
  skill group index `01`–`07`). Each entry has a contextual `heading`
  and first-person `text`. Dialogue can be edited without touching
  animation or scene logic.
- Every string is written in Vijayakumar's voice. Jay never introduces
  Vijayakumar as another person and never calls itself an AI assistant.
- **Focus narration is retired.** Project hover and project focus no
  longer trigger per-project narration, and skill hover or skill focus no
  longer trigger per-skill narration. Jay still reacts to some chapters
  and arrival states with `Point`, `Think`, `LookAtVisitor`, and
  similar clips, but the dialogue panel only changes on chapter entry.
  `narrationFocus` still exists in the journey state and is still watched
  by the scene for `reactToNarration`, but it is no longer used by the
  project or skill cards.
- **Narration panel (`JayDialogue.vue`):** small narrator identifier
  `VIJAYAKUMAR / NARRATION` with a terracotta signal dot, contextual
  heading in Fraunces, first-person body text, and a mono meta line such
  as `Ch 03 / 06 · SYSTEM / PROFESSIONAL_WORK`. Content swaps through a
  keyed fade-in so the panel can never show stale text. The panel can be
  dismissed with its close button and restored with "Show narration".
  Body text uses `aria-live="polite"` and is focusable on compact
  layouts where it scrolls.

### 3D environment

`app/utils/jayWorld.ts` builds one connected V10 architectural building
from `app/data/v10-layout.ts`: six rooms (Entrance, Studio, Experience,
Workshop, Lab, Courtyard) joined by five doorways with real wall cutouts,
an inlaid floor runner that follows Jay's walking path, and a station
panel in each room. Rooms declare `wallModes` so camera-facing walls can
be low cutaway, parapet, partial, or open; shared walls with doorways
stay full height. Swapping the active chapter changes the room lighting
and panel state, and adjacent rooms stay visible, so the building reads
as one continuous place.

### Dialogue panel placement

`JayScene.client.vue` projects Jay's head position to viewport pixels
and writes it to the shared `anchor`; `JayDialogue.vue` keeps the
narration panel in a fixed corner (below the header on the right on
desktop, above the HUD on phone and tablet) so it does not cover page
headings. The panel scrolls its body when the text is long.

### Camera framing

Each room in `v10-layout.ts` has a `cameraOffset` and `lookOffset`. The
camera sits inside the room behind the content column and frames the
whole Jay figure to the right of the hero text on desktop. On phone and
tablet the camera pulls back, aims slightly left of Jay, and the canvas
opacity is lowered so text over the scene stays readable.

### Layout and responsive behaviour

- **One layer:** the 3D canvas fills the viewport behind the content
  on every screen size. There is no separate side stage, bottom strip,
  or dark reading scrim. Content uses the single light porcelain theme.
  On widths under 1024 px the canvas is drawn at 0.6 opacity (0.5
  under 768 px) so small-screen text stays readable.
- **Low detail:** below 768 px the scene uses fewer particles, fewer
  racks, no antialiasing, and a lower pixel-ratio cap.
- **Hidden journey:** pressing Hide Jay removes the scene. The light
  blueprint background shows through. The footer then offers "Bring
  Jay back", which remounts the scene at the current scroll chapter.
- Deep links such as `/Portfolio/#projects` and `/Portfolio/#contact`
  start on the matching chapter.

### Controls and accessibility

- HUD controls: Pause/Resume, Restart journey, and Hide Jay. All are
  44 px buttons with labels and `aria-pressed` where relevant.
- The skip link is the first keyboard stop. Focus styles are visible.
  Headings, landmarks, lists, buttons, and links are semantic. Project
  case-study details use native `<details>` elements; skill and project
  narration hooks work with keyboard focus as well as pointer hover.
- `prefers-reduced-motion`: `useJayScrollSync` reports the setting.
  The scene then renders a single static idle frame at the chapter
  station, renders again only on scroll, chapter, or resize changes,
  and never runs the animation loop. The narration panel, chapter
  navigation, chapter HUD, and pause control still work. CSS reveal,
  panel fade, and background animations are also disabled.
- WebGL unavailable, context lost, or model load failure: the scene
  reports `failed`, and `JayFallback.vue` shows a static SVG Jay in the
  same stage position with a DOM anchor for the narration panel. All
  portfolio content and links remain usable.
- `aria-label` on the scene describes Jay's current state.

### Performance and stability

- One WebGL renderer for the whole page; the scene mounts once and is
  disposed on unmount.
- Model and the Three.js runtime are loaded with dynamic imports.
- Device pixel ratio is capped at 1.6 on desktop and 1.25 on low-detail
  views.
- The render loop is throttled to about 30 fps when Jay is idle, stops
  when the document is hidden, and stops when paused.
- Delta time is clamped to 0.1 s to avoid jumps after tab switches.
- Resize work is throttled with `requestAnimationFrame`.
- Context loss on `webglcontextlost` switches the scene to the static
  Jay fallback; the scene is disposed and restored when the visitor
  brings Jay back.
- Geometries, materials, textures, renderer, mixer, and listeners are
  disposed on unmount. GSAP ScrollTrigger and its fallback listeners are
  cleaned up in `destroyJayScrollSync`.
- `JayWorld` reloads the scene when "Bring Jay back" is used and keeps
  the current chapter.

## Content and source rules

`app/data/portfolio.ts` is the single source of truth for page content.
`navItems` also drives the section order used by the background tracker
and the chapter mapping.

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
- Chapter, project, and skill narration is original first-person copy
  in `app/data/jayStory.ts`, checked against the project entries in
  `app/data/portfolio.ts`.

To update content, edit `app/data/portfolio.ts` and, when narration
should change, `app/data/jayStory.ts`.

## Published projects

The site publishes six verified projects as short engineering case
studies:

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

Each project entry in `app/data/portfolio.ts` now carries case-study
fields: `summary`, `problem`, `purpose`, `contribution`, `architecture`
(ordered components), `decisions` (engineering decisions),
`highlights`, `evidence`, `demonstrates`, `stack`, `repoUrl`, and an
optional `demoUrl`. Featured cards show the problem, why it matters,
what was built, architecture, decisions, evidence, and outcome
directly; supporting cards show the problem and purpose and place the
rest in a "Case study details" disclosure. Each project also has its
own first-person narration in `projectNarration`.

The featured PlantView entry has a code-drawn pipeline schematic, and
the featured Machine Sensor API entry has a schematic with verified
dataset metrics (55,918 readings, 12 machines, 53 pytest tests).
Supporting cards use decorative preview bands, not product screenshots.

## Skills with evidence

`app/data/portfolio.ts` lists seven skill groups (Languages; Backend &
APIs; Databases; Data & Messaging; Frontend; AI & Machine Learning;
Cloud, DevOps & Testing). There are no percentages, progress bars, or
years-of-experience claims. Each group adds a `usedIn` line naming the
projects or work where it was used, and each group has its own
first-person explanation in `skillNarration` describing what was used,
where, and how it connects to the other tools. Cards are keyboard
focusable (`tabindex="0"`) and trigger that narration when focused,
hovered, or tapped.

## Background, motion, and interaction

A CSS/SVG blueprint background sits behind the 3D canvas. It has five
parallax layers: base gradient, ambient glow, technical grid, engineering
blueprint, and foreground markers. The blueprint is drawn from four
verified project clusters around a shared PostgreSQL hub:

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
on the desktop solution. Background colours were updated to the warm
palette.

Background behaviour:

- `app/data/background.ts` defines nodes, edges, section visuals, and
  project themes.
- Pointer parallax runs only with a fine pointer,
  `(hover: hover) and (pointer: fine)`, at 768 px and wider, and is
  skipped when `prefers-reduced-motion: reduce` is set.
- The blueprints and section visuals were updated to the light palette,
  and the compact blueprint hub and desktop solution card now use the same
  mineral tones as the rest of the page.
- Below 1024 px, desktop-only nodes and pulses are hidden. Below 768 px,
  the desktop blueprint is replaced by a compact static composition.
- The background stack is `aria-hidden="true"` and
  `pointer-events: none`. Reveal animations are skipped when reduced
  motion is requested.

## Local development

Requires Node.js per the installed Nuxt 4.7.1 engine range:
`^22.22.3 || ^24.15.0 || >=26.0.0`. CI uses Node 22. Use the committed
lockfile:

```bash
npm ci
npm run dev          # http://localhost:3000/Portfolio/
npm run typecheck    # Nuxt + Vue TypeScript check
npm run generate     # static output in .output/public
node scripts/generate-jay-model.mjs # optional: rebuild and validate jay.glb
```

The Pages base path is `/Portfolio/`. To build or run against `/`,
set `NUXT_APP_BASE_URL=/` before the command.

There is no `lint` script and no automated test script in
`package.json`. The only checks configured in the repository are
`typecheck` and `generate`.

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
- On 2026-12-31, run `52915536933` for commit `d3b0b6d` completed with
  conclusion `success`, and the live URL returned HTTP 200.

The deploy workflow builds from `main` when changes are pushed.

## Verification status

Checks run on 2026-12-31 against the generated static build, served
locally at `/Portfolio/`, and against the live site:

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed; exit code 0 |
| `npm run generate` | Passed; build complete, 4 routes prerendered |
| Section order and IDs | Passed; 10 sections render once in order, no duplicate IDs |
| Six-chapter journey (desktop and mobile) | Passed; chapters activate 01 → 06 on scroll down and 06 → 01 on scroll up; Projects is chapter 04 |
| Pause/resume and narration hide/show | Passed |
| Keyboard skip link and pause toggle | Passed |
| Reduced-motion mode | Passed; static idle frame, chapter and narration follow scroll |
| Doorway and exhibit pointer interaction (desktop) | Passed; hover cursor, doorway transition, and both exhibit panels with matching content |
| WebGL unavailable and GLB load failure | Passed; static fallback shown, page content stays usable |
| Browser console and local asset requests | Passed; no console errors, page errors, or failed local asset requests |

The model script was verified earlier on 2026-12-29 (`node
scripts/generate-jay-model.mjs`; all 13 clips verified); the model file
was not changed in this pass.

- `npm run typecheck` passed and the build completed
- Live site (2026-12-31): HTTP 200 at desktop 1440×900, tablet 768×1024
  and phone 390×844; full-screen canvas present; no console errors or
  warnings; no horizontal overflow

Browser checks used an external Playwright installation, not a project
dependency. No screen-reader or low-end-device audit was done.

## Known limitations

- No `lint` script and no committed test suite exist in the project.
- Some furniture in `jayWorld.ts` was moved into V10 room bounds in
  commit `d3b0b6d`; a final layout pass for seating detail is still open.
- The 3D model is stylised and built from primitives; it is not a
  sculpted character with textures.
- Scene lighting uses simple standard materials and a follow light, not
  environment maps or real-time shadows.
- The panel on compact screens is limited to about 140 px of visible
  text height; longer project or skill narration scrolls inside the
  panel.
- No screen-reader or low-end-device performance audit has been done.
