# Portfolio Migration Audit — Stage 1

Date: 2026-12-26

## 1. What I inspected

- Local folder: a single-page portfolio plus assets.
- Files read:
  - index.html
  - lcheck.js
  - assets/experience/farmlokal-logo.png
  - assets/projects/rag-chat.png
  - assets/projects/research-desk.png
  - assets/projects/talkhive-bee.png
  - assets/skills/*.svg

- Live URL you gave: https://akhil30748.github.io/
  - This live site currently shows a different portfolio and a different person's content.

## 2. Current local stack

- Pure static site: one `index.html` file.
- Custom CSS inside `<style>`.
- Vanilla JavaScript inside `<script>`.
- No framework build step is visible in the repo snapshot.
- No `package.json`, no `node_modules`, no bundler config in this folder.
- No `.git` repo here yet.

## 3. Current site identity and content

- Title: Chinta Vijaya Kumar — Backend & Data Engineer
- Sections present:
  - Hero
  - About
  - Technical Focus
  - Experience
  - Projects
  - Skills
  - Engineering Approach
  - Education
  - Contact
  - Footer

- External links present:
  - Resume PDF on Google Drive
  - LinkedIn
  - GitHub profile
  - Project repository links
  - Email and phone

- Assets in use:
  - Project preview images in `assets/projects/`
  - Experience logo in `assets/experience/`
  - Skill icons in `assets/skills/`

## 4. Existing visual design

- Dark terminal-inspired theme.
- Custom color tokens in `:root`.
- Fonts: Space Grotesk, Inter, JetBrains Mono via Google Fonts.
- Detailed CSS: cards, code window, experience rows, featured project card, skills grid, contact methods, footer.
- Interactive details:
  - Theme toggle (dark/light)
  - Active section highlighting in nav
  - Cursor glow on supporting pointer conditions
  - Expandable experience details
  - Reduced-motion support

## 5. What must be preserved

- Site identity and professional positioning.
- All existing content sections and text.
- Existing external links and asset references.
- Existing responsiveness and accessibility patterns.
- Existing theme toggle behavior.
- Existing navigation structure.

## 6. Immediate clarification needed

- The repo in this working folder is the "Chinta Vijaya Kumar" portfolio.
- The live URL you pasted belongs to a different portfolio.
- Before planning migration, I need to know which site is the actual target:
  - Current local repo only
  - The live GitHub Pages site you shared
  - Both, if you want the local repo to match the live deployment

## 7. Next step

- Confirm the target repository/site.
- Then I will produce the migration plan and risk notes.
