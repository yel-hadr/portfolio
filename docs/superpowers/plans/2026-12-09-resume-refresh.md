# Resume refresh and bilingual download control: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update both resumes' content and rebuild their PDFs, and replace the split download button
with one bar that names both languages.

**Architecture:** LaTeX sources in `resume/` (shared `preamble.tex`), built with Tectonic into
`public/`. The download control is one React component (`src/components/ResumeLink.jsx`) used by
Hero and About; its copy lives in `src/locales/{en,fr}/core.json` under `resume`.

**Tech Stack:** LaTeX (Tectonic/XeTeX), React 19 + React Compiler, Tailwind 4 tokens, framer-motion `m`.

**Spec:** `docs/superpowers/specs/2026-12-08-resume-refresh-design.md`

## Global Constraints

- EN and FR resumes carry the same content; each stays exactly one A4 page.
- No invented facts or numbers; only what is in the current resume, the site's locales or the repo.
- Write œ as `\oe{}` (XeTeX's Utopia lacks it).
- Tokens only, no hex; AA in both themes; the bar is 48 px tall like `styles.buttonGhost`.
- Accessible names start with the visible text (WCAG 2.5.3); en/fr key sets identical.
- `npm run lint`, `npm run format:check`, `npm run compiler:report` ("Skipped: none") and `npm run build` pass.
- No attribution trailers in commits (owner's preference).

## Review Focus

1. Hero CTA row at 320, 360, 375, 640, 768, 1024, 1280, 1536 px in both languages: the bar never wraps or overflows its column.
2. Light theme: the suggested segment's fill and the divider lines stay visible (≥ 3:1 for the boundary).
3. Keyboard: both links reachable in order, focus ring visible on each segment, inside the bar's rounded corners.
4. Screen reader: the group is named "Download resume" / "Télécharger mon CV"; each link reads its language, format and size.
5. Switching the page language swaps which segment comes first without layout jump.

---

### Task 1: Resume content and PDFs

**Files:**
- Modify: `resume/preamble.tex` (`\Header`: "Paris, France" first in the contact line; a second argument for the goal line)
- Modify: `resume/Youssef_Elhadraoui_Resume_EN.tex`, `resume/Youssef_Elhadraoui_CV_FR.tex`
- Modify: `public/Youssef_Elhadraoui_Resume_EN.pdf`, `public/Youssef_Elhadraoui_CV_FR.pdf` (rebuilt)
- Modify: `src/locales/{en,fr}/core.json` (`experience.items.legaliox.title`)

- [ ] **Step 1:** `\Header{#1}{#2}`: #2 is the goal line, set under the subtitle in the accent color, small sans.
  EN: `Seeking a work-study contract\dotsep Available now`; FR: `Recherche une alternance\dotsep Disponible immédiatement`.
- [ ] **Step 2:** Profile ends with one sentence on the goal (EN "Looking for a work-study contract in
  backend or DevOps engineering, available now." / FR equivalent).
- [ ] **Step 3:** Academic projects, in this order: Inception-of-Things (K3s on Vagrant, Traefik
  host-based routing, K3d + Argo CD from Git, Gitea), Cloud-1 (AWS provisioned with Terraform, host
  configured with Ansible, WordPress + MariaDB), BADASS (data-center network: VXLAN overlays, BGP EVPN
  control plane, FRRouting), Transcendence (unchanged), this portfolio (React / Three.js site; CI
  gating on dependency audit, lint and Lighthouse scores; a GitHub Actions status monitor every 30 min
  pushing metrics to Grafana; serverless contact API on Vercel), Cub3D (one line).
- [ ] **Step 4:** Experience wording tightened (verbs first, results), facts unchanged. Education:
  `2022 --- 2027 (expected)` / `(prévu)`; the degree line keeps only the certification; "Coordinated 3
  agile teams (5–7 people)" becomes a bullet.
- [ ] **Step 5:** Site Legaliox title = resume's: EN "Project Manager & Backend / DevOps Engineer",
  FR "Chef de projet & ingénieur Backend / DevOps".
- [ ] **Step 6:** Build: `cd resume && $T --outdir $OUT <file>.tex` for both, copy the PDFs to `public/`.
  Verify: 1 page each (`pdfinfo` or the PDF's `/Count 1`), text extracted shows "Paris, France" and the goal line.
- [ ] **Step 7:** Commit "Resume: work-study goal, Paris, three more projects, sharper wording".

### Task 2: The bilingual download bar

**Files:**
- Modify: `src/components/ResumeLink.jsx` (rewrite), `src/components/Hero.jsx:150-155` (drop `metaClassName`)
- Modify: `src/locales/{en,fr}/core.json` (`resume` keys)
- Modify: `CLAUDE.md` (ResumeLink description)

**Interfaces:**
- Produces: `ResumeLink({ className })`, default export, unchanged call sites apart from Hero's prop.
- Copy keys (replacing `label`, `meta`, `other`, `otherName`, `otherMeta`):
  `resume.label` "Download resume" / "Télécharger mon CV" (group name),
  `resume.short` "Resume" / "CV" (visible label beside the icon), `resume.pdf` "PDF",
  `resume.langs.en` "English", `resume.langs.fr` "Français" (same in both locales, each `lang`-tagged),
  `resume.linkMeta` ", resume PDF, {size} KB" / ", CV PDF, {size} Ko" (sr-only after the language name).

- [ ] **Step 1:** Rewrite: an `m.div role='group' aria-label={t('resume.label')}` bar (border
  `line-strong`, `bg-glass backdrop-blur-md`, `rounded-xl`, `pressable` hover lift only on the links);
  a non-interactive label (download icon + `short` + `· PDF`, `aria-hidden`), then two links in the
  order [page language, other]. Each link: `href`, `download`, `type`, `hrefLang`, `lang`, divider
  `border-l border-line-strong`, `min-h-[2.875rem]`, `track('resume-download', { lang })`. The page's
  language: `bg-surface-raised` plus a small check icon before the name (the non-color cue); the other:
  transparent, `hover:bg-surface-raised`. Focus ring inside the rounded ends (`focus-visible:outline-offset-[-2px]` or ring inset).
- [ ] **Step 2:** Below `xs` the label shows the icon only (text `sr-only` not needed: the group name
  covers it); paddings tuned so the bar fits 288 px (320 minus page padding).
- [ ] **Step 3:** Hero: `<ResumeLink />` without `metaClassName`; About unchanged.
- [ ] **Step 4:** Verify: lint, format:check, compiler:report, build; Playwright screenshots of the
  hero and About at the Review Focus widths, EN/FR, dark/light; bar height 48 px and no wrap
  (`getBoundingClientRect().height === 48` on every link).
- [ ] **Step 5:** Update CLAUDE.md's ResumeLink paragraph; commit "Download: one bar naming English and Français".
