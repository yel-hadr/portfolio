// The resume with a photo, for the owner to hand over or send by message (not on the site):
//
//   node resume/photo/build.mjs          # writes the six PDFs beside this file
//
// The words come from the LaTeX resumes (../Youssef_Elhadraoui_CV_FR.tex, _Resume_EN.tex) and the
// contact line of ../preamble.tex, so edit those, then run this again. Only the few labels in
// LABELS live here. qr.svg opens https://yel-hadr.github.io/ from a printed copy.
//
// Playwright is not a project dependency: see scripts/og/generate.mjs for the ways to provide it
// (node_modules, or the folder named by PLAYWRIGHT_DIR).
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const HERE = import.meta.dirname;
const ROOT = resolve(HERE, '../..');
const CONTRACTS = ['', '_Stage', '_Alternance'];
const DOCS = {
  fr: { source: 'Youssef_Elhadraoui_CV_FR', out: 'CV_Youssef_El_Hadraoui_FR' },
  en: { source: 'Youssef_Elhadraoui_Resume_EN', out: 'CV_Youssef_El_Hadraoui_EN' },
};
const LABELS = {
  fr: { contact: 'Contact', scan: 'Mon portfolio, avec les projets en ligne', photo: 'Portrait' },
  en: { contact: 'Contact', scan: 'My portfolio, with the projects online', photo: 'Portrait' },
};

const loadPlaywright = () => {
  const bases = [import.meta.url];
  if (process.env.PLAYWRIGHT_DIR) bases.push(resolve(process.env.PLAYWRIGHT_DIR, 'package.json'));
  for (const base of bases) {
    try {
      return createRequire(base)('playwright');
    } catch {
      // Try the next location
    }
  }
  throw new Error('Playwright not found: see the comment at the top of this file');
};

// ------------------------------------------------------------------ reading the LaTeX source

/** The `count` brace groups that follow `at`, and where they end. */
const readArgs = (text, at, count) => {
  const args = [];
  let i = at;
  while (args.length < count) {
    while (/\s/.test(text[i])) i += 1;
    if (text[i] !== '{') throw new Error(`Expected "{" in: ${text.slice(at, at + 60)}`);
    const start = i + 1;
    let depth = 0;
    do {
      if (text[i] === '{' && text[i - 1] !== '\\') depth += 1;
      if (text[i] === '}' && text[i - 1] !== '\\') depth -= 1;
      i += 1;
    } while (depth > 0);
    args.push(text.slice(start, i - 1));
  }
  return { args, end: i };
};

/** Every `\name{…}…` in `text`, replaced by what `write` makes of its arguments. */
const replaceMacro = (text, name, count, write) => {
  let rest = text;
  for (let at = rest.indexOf(`\\${name}{`); at >= 0; at = rest.indexOf(`\\${name}{`, at)) {
    const { args, end } = readArgs(rest, at + name.length + 1, count);
    rest = rest.slice(0, at) + write(...args) + rest.slice(end);
  }
  return rest;
};

const macros = (text, name, count) => {
  const found = [];
  replaceMacro(text, name, count, (...args) => {
    found.push(args);
    return '';
  });
  return found;
};

const toHtml = (lang) => (tex) => {
  let html = tex.replace(/\s+/g, ' ').trim();
  html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  html = replaceMacro(html, 'Project', 2, (url, name) => `<a href="${url}"><b>${name}</b></a>`);
  html = replaceMacro(html, 'href', 2, (url, name) => `<a href="${url}">${name}</a>`);
  html = replaceMacro(html, 'textbf', 1, (words) => `<b>${words}</b>`);
  html = html
    .replace(/\\oe\{\}/g, 'œ')
    .replace(/\\%/g, '%')
    .replace(/\\,/g, '\u202f')
    .replace(/~/g, '\u00a0')
    .replace(/ -- /g, ' – ')
    .replace(/'/g, '’');
  if (lang === 'fr') html = html.replace(/ ([:;?!])/g, '\u00a0$1');
  if (/[\\{}]/.test(html)) throw new Error(`LaTeX this script does not know: ${html}`);
  return html;
};

const items = (tex, html) =>
  tex.split('\\begin{itemize}')[1].split('\\end{itemize}')[0].split('\\item').slice(1).map(html);

const readResume = (source, preamble, lang, contract) => {
  const html = toHtml(lang);
  const body = replaceMacro(
    source.replace(/(^|[^\\])%.*$/gm, '$1').split('\\begin{document}')[1],
    'ForContract',
    3,
    (...words) => words[contract]
  );
  const [[goal, status]] = macros(body, 'Header', 2);
  const [profile, education, jobs, projects, skills, languages] = body
    .split('\\Section')
    .slice(1)
    .map((part) => {
      const { args, end } = readArgs(part, 0, 1);
      return { title: html(args[0]), tex: part.slice(end) };
    });
  const entries = ({ tex }) =>
    tex
      .split('\\Entry')
      .slice(1)
      .map((part) => {
        const { args, end } = readArgs(part, 0, 4);
        const [role, place, dates, where] = args.map(html);
        return { role, place, dates, where, points: items(part.slice(end), html) };
      });
  const dots = (tex) => tex.split('\\dotsep').map(html);
  return {
    goal: dots(goal),
    status: dots(status),
    contacts: macros(preamble.split('\\newcommand{\\Header}')[1].split('\\Section')[0], 'href', 2),
    profile: { title: profile.title, text: html(profile.tex) },
    education: { title: education.title, entries: entries(education) },
    jobs: { title: jobs.title, entries: entries(jobs) },
    projects: { title: projects.title, points: items(projects.tex, html) },
    skills: {
      title: skills.title,
      groups: macros(skills.tex, 'Skill', 2).map((group) => group.map(html)),
    },
    languages: {
      title: languages.title,
      list: dots(languages.tex.match(/\\small(.*?)\\par/s)[1]).map((language) =>
        language.match(/^(.*?) \((.*)\)$/).slice(1)
      ),
    },
  };
};

// ------------------------------------------------------------------ the page

const entryHtml = ({ role, place, dates, where, points }) => `
  <article>
    <h3>${role}</h3>
    <p class="meta"><b>${place}</b>, <span>${dates}, ${where}</span></p>
    <ul>${points.map((point) => `<li>${point}</li>`).join('')}</ul>
  </article>`;

const page = ({ cv, lang, css, photo, qr }) => `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8" />
<title>Youssef El Hadraoui - ${lang === 'fr' ? 'CV' : 'Resume'}</title>
<style>${css}</style></head>
<body>
  <main>
    <header>
      <h1>Youssef El Hadraoui</h1>
      <p class="job">${cv.goal[1]}</p>
      <p class="goal">${cv.goal[0]}. ${cv.status[2]}.</p>
      <p class="status">${cv.status[0]}, ${cv.status[1]}</p>
    </header>
    <section><h2>${cv.profile.title}</h2><p>${cv.profile.text}</p></section>
    <section><h2>${cv.education.title}</h2>${cv.education.entries.map(entryHtml).join('')}</section>
    <section><h2>${cv.jobs.title}</h2>${cv.jobs.entries.map(entryHtml).join('')}</section>
    <section><h2>${cv.projects.title}</h2>
      <ul>${cv.projects.points.map((point) => `<li>${point}</li>`).join('')}</ul></section>
  </main>
  <aside>
    <img class="photo" src="${photo}" alt="${LABELS[lang].photo}" />
    <section><h2>${LABELS[lang].contact}</h2>
      <ul class="plain contact">${cv.contacts
        .map(([url, name]) => [url, name.replace('/in/', '/in/</span><wbr /><span>')])
        .map(([url, name]) => `<li><a href="${url}"><span>${name}</span></a></li>`)
        .join('')}</ul></section>
    <section><h2>${cv.skills.title}</h2>
      ${cv.skills.groups.map(([name, list]) => `<h4>${name}</h4><p>${list}</p>`).join('')}</section>
    <section><h2>${cv.languages.title}</h2>
      <ul class="plain">${cv.languages.list
        .map(([name, level]) => `<li><b>${name}</b><br />${level}</li>`)
        .join('')}</ul></section>
    <a class="scan" href="https://yel-hadr.github.io/">${qr}<span>${LABELS[lang].scan}</span></a>
  </aside>
</body></html>`;

const main = async () => {
  const read = (path) => readFile(resolve(ROOT, path));
  const data = async (path, type) => `data:${type};base64,${(await read(path)).toString('base64')}`;
  // One file per weight: a variable font reaches the PDF as drawings (Type 3), not as a font
  const weights = [400, 600, 700];
  const [preamble, style, qr, photo, ...fonts] = await Promise.all([
    read('resume/preamble.tex').then(String),
    read('resume/photo/style.css').then(String),
    read('resume/photo/qr.svg').then(String),
    data('src/assets/profile-640.webp', 'image/webp'),
    ...weights.map((weight) => data(`resume/photo/fonts/geist-${weight}.woff2`, 'font/woff2')),
  ]);
  const css = fonts
    .map(
      (url, i) => `@font-face { font-family: Geist; font-weight: ${weights[i]}; src: url(${url}); }`
    )
    .concat(style)
    .join('\n');
  const browser = await loadPlaywright().chromium.launch();
  const pdfs = [];
  let fits = true;
  try {
    for (const [lang, { source, out }] of Object.entries(DOCS)) {
      const tex = String(await read(`resume/${source}.tex`));
      for (const [contract, suffix] of CONTRACTS.entries()) {
        const cv = readResume(tex, preamble, lang, contract);
        const tab = await browser.newPage({ viewport: { width: 794, height: 1123 } });
        await tab.setContent(page({ cv, lang, css, photo, qr }));
        // As a JPEG the photo goes into the PDF as it is; a WebP becomes ten times bigger
        await tab.evaluate(async () => {
          const img = document.querySelector('.photo');
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          canvas.getContext('2d').drawImage(img, 0, 0);
          img.src = canvas.toDataURL('image/jpeg', 0.92);
          await img.decode();
          await document.fonts.ready;
        });
        await tab.emulateMedia({ media: 'print' });
        // One A4 page, with the space left under each column in millimetres
        const left = await tab.evaluate(() =>
          ['main', 'aside'].map((name) => {
            const box = document.querySelector(name).getBoundingClientRect();
            const last = document.querySelector(`${name} > :last-child`).getBoundingClientRect();
            return Math.round(((box.bottom - last.bottom) / 96) * 25.4);
          })
        );
        const file = `${out}${suffix}.pdf`;
        const pdf = await tab.pdf({
          preferCSSPageSize: true,
          printBackground: true,
          tagged: true,
        });
        pdfs.push([file, pdf]);
        console.log(`${file}: ${left[0]} mm left in the text, ${left[1]} mm in the side column`);
        if (Math.min(...left) < 0) {
          console.error('  too long for one page');
          fits = false;
        }
        await tab.close();
      }
    }
  } finally {
    await browser.close();
  }
  // All six or none: a page that overflows, or a failure above, leaves the last good set in place
  if (!fits) throw new Error('Nothing written: shorten the text or tighten style.css');
  await Promise.all(pdfs.map(([file, pdf]) => writeFile(resolve(HERE, file), pdf)));
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
