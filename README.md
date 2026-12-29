# Portfolio — Chinta Vijaya Kumar

An interactive engineering journey for Chinta Vijaya Kumar, a Backend &
Data Engineer working with Python, SQL, PostgreSQL, REST APIs, IIoT
telemetry, data pipelines, analytics, and RAG applications.

Jay is a real 3D robot who walks through a cinematic engineering
workspace as the visitor scrolls. Jay is **Vijayakumar's visual
narrator**: every line of narration is written in the first person as
Vijayakumar and explains the visible chapter, project, or skill group.
The portfolio content stays in regular HTML, so every fact, link, and
section still works without WebGL or motion.

- **Live site:** <https://vijayakumarchinta.github.io/Portfolio/>
- **Repository:** <https://github.com/VijayaKumarchinta/Portfolio>
- **Deployment:** GitHub Pages from `main` through GitHub Actions
- **Current status:** Local working tree. This redesign is built and
  tested locally but is not committed, pushed, or deployed. The live
  site still serves the earlier version.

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
  assets/css/main.css          # Basalt & Copper tokens, base styles, card surfaces
  assets/jay/models/jay.glb    # original rigged Jay model (about 475 KB)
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
    ContactSection.vue         # contact links
    SiteFooter.vue             # footer links with Bring Jay back control
    SectionHeading.vue         # shared eyebrow, chapter badge and heading
    AppIcon.vue                # inline SVG icon set
    jay/
      JayWorld.vue             # mounts scene or fallback, scrim, dialogue, controls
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
scripts/generate-jay-model.mjs # builds and validates jay.glb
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
- Rebuild with `npm run generate:jay`. The script validates the
  exported file and prints clip and node counts.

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
| 01 Welcome and Introduction | `top` | `SYSTEM / INITIALIZATION` | Welcome | "Hi, I'm Vijayakumar." | "Hi, I'm Vijayakumar. I work across backend development, data engineering, and AI-integrated applications. I like turning data and technical ideas into systems people can rely on. Let me show you what I've built." | `Wave` |
| 02 About Me | `about`, `focus`, `experience` | `SYSTEM / PROFILE` | About | "I build what works behind the scenes." | "I enjoy the parts of an application that work behind the scenes: APIs, databases, data processing, and integrations. I also like building interfaces that make that information easier to understand. My degree is in Data Science and Big Data Analytics, and I've worked on backend and IIoT systems in two internships." | `LookAtVisitor` |
| 03 Projects | `projects` | `SYSTEM / PROJECT_DIRECTORY` | Projects | "The work, and how I built it." | "These are the systems I've built. Each one started with a real problem: live factory readings that had to stay reliable, sensor imports that had to be safe to repeat, and documents that needed grounded answers. Hover or focus a project and I'll explain the engineering behind it." | `Point` |
| 04 Technical Skills | `skills`, `approach` | `SYSTEM / TECHNICAL_CAPABILITIES` | Skills | "The tools, and what I build with them." | "I don't think of skills as a list of logos. Python is where most of my backend and data work happens, PostgreSQL keeps structured data consistent, and Flask is how I expose it. Focus a skill group and I'll tell you where I use it and what I've built with it." | `Think` |
| 05 Education & Certifications | `education` | `SYSTEM / ACADEMIC_RECORDS` | Education | "Where the fundamentals came from." | "My degree is a B.Tech in Data Science and Big Data Analytics from KL University, completed with a CGPA of 8.8 out of 10. The certifications in cloud, AI, and automation came alongside the projects, and I try to keep learning close to real building work." | `LookAround`, `LookAtVisitor` |
| 06 Contact | `contact` | `SYSTEM / CONNECTION_ESTABLISHED` | Contact | "Let's build something reliable." | "That was a quick look at what I've been building and the technologies I've been exploring. If something here fits a role or a project you have in mind, I'd be happy to connect and talk about it. My email, GitHub, LinkedIn, phone, and resume are all here." | `Farewell` |

### Structured narration system

- `app/data/jayStory.ts` is the single source of dialogue. It also
  holds `projectNarration` (one technical explanation keyed by project
  id, all six projects) and `skillNarration` (one explanation keyed by
  skill group index `01`–`07`). Each entry has a contextual `heading`
  and first-person `text`. Dialogue can be edited without touching
  animation or scene logic.
- Every string is written in Vijayakumar's voice. Jay never introduces
  Vijayakumar as another person and never calls itself an AI assistant.
- **Focus narration:** hovering, focusing, or tapping a project card
  sets `narrationFocus = { kind: 'project', id }` and the panel shows
  that project's explanation while Jay reacts with `Point`. The same
  works for skill groups with keyboard focus (`tabindex="0"` on each
  card), where Jay reacts with `Think`. Leaving the card, blurring, or
  changing chapter clears the focus.
- **Narration panel (`JayDialogue.vue`):** small narrator identifier
  `VIJAYAKUMAR / NARRATION` with a copper signal dot, contextual
  heading in Fraunces, first-person body text, and a mono meta line
  such as `Ch 03 / 06 · SYSTEM / PROJECT_DIRECTORY` or
  `Project 01 · SYSTEM / PROJECT_DIRECTORY`. Content swaps through a
  keyed 0.22 s fade-in so the panel can never show stale text. The
  panel can be dismissed with its close button and restored with
  "Show narration". Body text uses `aria-live="polite"` and is
  focusable on compact layouts where it scrolls.

### 3D environment

`app/utils/jayWorld.ts` builds one persistent scene: a basalt floor with
a perspective grid, a copper/verdigris tube path, six chapter stations,
and low-detail racks, panels, particles, and data packets. Each station
has its own landmark and accent colour: a beacon, stacked blocks, a
holographic panel wall, a node network, an archive plinth, and a portal
gate. Swapping the active chapter changes the station lighting, beam
colour, and panel state. Adjacent stations stay visible, so the world
reads as one continuous place rather than six separate scenes.

### Dialogue panel placement

`JayScene.client.vue` projects Jay's head position from the 3D camera to
viewport pixels and writes it to the shared `anchor`; `JayDialogue.vue`
clamps a fixed HTML panel around that anchor with a tail pointing back
at Jay. On desktop the panel floats above Jay's head in the right
stage and never covers the content column. On tablet and phone it sits
to the left of Jay inside the bottom 3D strip, scrolls its body when
the text is long, and stays clear of the HUD controls.

### Layout and responsive behaviour

- **Desktop (1024 px and wider):** the canvas fills the viewport and a
  right stage of `clamp(300px, 31vw, 450px)` is reserved by padding on
  `main` and `footer`, so content never sits under Jay. A fixed reading
  scrim dims the 3D scene behind the content column for contrast and
  fades out before the stage.
- **Tablet and phone (below 1024 px):** the canvas becomes a fixed
  bottom 3D strip (224 px tall on phones, 232 px on tablets, plus
  safe-area inset). Jay, the environment, the panel, and the controls
  live inside this strip. The page gets matching bottom padding, so the
  footer is never covered. The strip uses lower detail and a smaller
  draw area.
- **Low detail:** below 768 px the scene uses fewer particles, fewer
  racks, no antialiasing, and a lower pixel-ratio cap.
- **Hidden journey:** pressing Hide Jay removes the scene, scrim, band
  reservation, and padding. The footer then offers "Bring Jay back",
  which remounts the scene at the current scroll chapter.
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
npm run generate:jay # optional: rebuild and validate jay.glb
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

Verified deployment evidence (previous version):

- GitHub Actions run for commit `5bc6b6d` on `main` completed with
  conclusion `success` (run 51983737845, 2026-12-26).
- On 2026-12-28, the live portfolio URL returned HTTP 200 and the
  resume PDF returned HTTP 200 with `application/pdf`.

This redesign in the working tree is not committed or pushed, so it is
not deployed. Pushing and checking the deployed Pages build are still
required before the new experience can be called live.

## Verification status

Checks run on this working tree on 2026-12-29:

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed, exit code 0 |
| `npm run generate` | Passed, exit code 0, static output in `.output/public`; the localised model is emitted as `_nuxt/jay.*.glb` and all asset URLs use `/Portfolio/` |
| `npm run generate:jay` | Passed; output has 60 nodes, 46 meshes, 8 materials, 13 clips, 486,228 bytes |
| Browser run on the generated static build | Headed Chrome on a real GPU against `.output/public` served at `http://localhost:4173/Portfolio/` |
| Desktop 1440×900 journey | Passed: entrance then greeting, panel anchored in the stage and off content, panel narrator label, exact narration per chapter, project hover narration with point reaction and restore on leave, skill focus narration with think reaction and restore on blur, direction change with reverse walking, fast jump, idle after stop, pause/resume, dismiss/restore narration, hide and Bring Jay back, restart, links, sections, skip link, clean console |
| Responsive 1280, 1024, 768, 390, 360 | Passed: scene ready, no horizontal overflow, stage or strip layout, narration clamped inside the viewport and away from content or controls, chapter narration on scroll, no runtime errors |
| Reduced motion | Passed: static idle frame, chapter and narration updates, pause control works |
| WebGL unavailable fallback | Passed: static Jay shown, narration anchored, all content present, chapter sync works |
| Automated browser checks | 109 of 109 checks passed |

Notes about the verification:

- The browser checks use a headed Chrome window with GPU rendering.
  Headless Chrome falls back to SwiftShader software rendering at about
  1 fps, which is too slow to judge animation states.
- The verification script was local tooling in a gitignored `.preview/`
  folder and was removed from the working tree after the final run, as
  were the stale `.preview` preview files and the old root
  `mobile-check.mjs` helper. No test suite is committed to the
  repository.
- No screen-reader or real-phone test was done. Mobile and tablet
  layouts were checked in Chrome device emulation at 390×844 and
  360×800.
- The GitHub Pages deployment was not checked because this work is not
  pushed. Build output paths use the `/Portfolio/` base, but live
  asset loading is unverified.
- The build prints two pre-existing warnings: the Nuxt
  `css.devSourcemap` deprecation and an internal Nitro cache-driver
  warning. Both are non-fatal and the build exits with code 0.

## Known limitations

- No `lint` script and no committed test suite exist in the project.
- The live site has not been updated with this redesign.
- The 3D model is stylised and built from primitives; it is not a
  sculpted character with textures.
- Scene lighting uses simple standard materials and a follow light, not
  environment maps or real-time shadows.
- The panel on compact screens is limited to about 140 px of visible
  text height; longer project or skill narration scrolls inside the
  panel.
- No screen-reader or low-end-device performance audit has been done.
