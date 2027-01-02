import { defineConfig } from 'oxfmt';

export default defineConfig({
  printWidth: 100,
  singleQuote: true,
  overrides: [
    // Only Markdown prose is rewrapped: in YAML it would fold a long `run:` line.
    { files: ['**/*.md'], options: { printWidth: 80, proseWrap: 'always' } },
  ],
});
