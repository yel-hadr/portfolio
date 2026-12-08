import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// The resume's address before it came in two languages: links already shared (applications,
// profiles, bookmarks) point here. GitHub Pages cannot redirect, and the deploy replaces every file,
// so the build writes the English PDF under the old name too, rather than a second copy in public/
// that could fall out of step with it.
const OLD_NAME = 'Youssef_Elhadraoui_Resume.pdf';
const SOURCE = 'public/Youssef_Elhadraoui_Resume_EN.pdf';

export default function resumeAlias() {
  let root;
  return {
    name: 'resume-alias',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    async generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: OLD_NAME,
        source: await readFile(resolve(root, SOURCE)),
      });
    },
  };
}
