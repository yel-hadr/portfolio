# Resume refresh and bilingual download control

## Why

The owner is looking for a work-study contract in Paris and wants the resume to say so, to list
everything on the site, and to read stronger. Visitors must clearly see that the resume exists in
English and in French and pick one: today's split button shows the other language as a small
"FR"/"EN" tab that people miss.

## Part 1: resume content (resume/*.tex; EN and FR kept identical)

- Header: "Paris, France" first in the contact line; a line under the title: "Seeking a work-study
  contract, available now" / "Recherche une alternance, disponible immédiatement".
- Profile ends with that goal.
- Academic projects: add Cloud-1 (AWS, Terraform, Ansible, WordPress/MariaDB), BADASS (VXLAN,
  BGP EVPN, FRRouting) and this portfolio (CI with dependency audit and Lighthouse gates, a status
  monitor in GitHub Actions every 30 min with Grafana metrics, a serverless contact API). Order by
  relevance to backend/DevOps; Cub3D shortened. Stays one page.
- Experience: sharper wording from facts already on the site. No invented numbers; the owner may
  send real ones (tenants, coverage, deploy time) later.
- Fixes: "2022 – 2027 (expected)"; "Coordinated 3 agile teams" becomes its own bullet; languages
  stay native / fluent / professional (no certificate levels known).
- Legaliox title: the resume's "Project Manager & Backend / DevOps Engineer" is used on the site too
  (`experience.items.legaliox.title`, both locales). *My call; the owner can prefer the site's.*
- Rebuild both PDFs (Tectonic) into public/; update `RESUME_KB`-dependent copy only if sizes change.

## Part 2: download control (approach C, chosen)

Approaches considered: A, two full buttons (clearest, but three buttons crowd the hero on a phone);
B, a language toggle then one download button (two steps, the toggle's effect is easy to miss);
C, one bar naming both languages, picked: both visible and equal, one click, as compact as today.

```
[ ⬇ Resume · PDF │ English │ Français ]
```

- One 48 px bar (the ghost button's border, glass fill, `rounded-xl`), the same in Hero and About.
- Left: a non-interactive label (download icon + "Resume · PDF" / "CV · PDF"). Then two links,
  "English" and "Français", each written in its own language (`lang`, `hrefLang`, `download`).
- The page's language comes first and is marked as the suggested one (filled `surface-raised`
  plus a non-color cue); the other has the same size and weight, never a tab.
- Accessible names start with the visible text (WCAG 2.5.3): "English, resume PDF, 31 KB" /
  "Français, CV PDF, 31 Ko"; the group is `role="group"` named by the label. Sizes stay in the
  accessible name; visible only where they fit (*builder's call*).
- Must fit 320–1536 px in the Hero's CTA row without wrapping (below `xs` the label may shrink
  to the icon with its text kept for screen readers). Tokens only, AA in both themes, `pressable`
  hover/press, `track('resume-download', { lang })` on each link.
- Unchanged: the terminal's `resume [en|fr]`, Game Mode, the old-URL alias.
- Docs: CLAUDE.md's ResumeLink description updated.

## Left to the builder

Exact copy keys (replace `resume.other*`), paddings per breakpoint, the suggested-language cue.
