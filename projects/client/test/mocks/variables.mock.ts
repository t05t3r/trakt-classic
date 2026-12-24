import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';

const VARIABLES = join(
  import.meta.dirname,
  '../../src/style/scss/variables',
);

const readPairs = (file: string, pair: RegExp) =>
  Array.from(
    readFileSync(join(VARIABLES, file), 'utf8').matchAll(pair),
    ([, name = '', value = '']) => [name, value] as const,
  );

// Vitest empties every `.scss` import, so the module's exports are read from its text.
vi.mock('$style/scss/variables/index.module.scss', () => {
  const widths = new Map(readPairs('index.scss', /^\$([\w-]+): (\w+);$/gm));
  const exported = readPairs(
    'index.module.scss',
    /^ +([\w-]+): \$([\w-]+);$/gm,
  );

  return {
    default: Object.fromEntries(
      exported.map(([key, variable]) => [key, widths.get(variable)]),
    ),
  };
});
