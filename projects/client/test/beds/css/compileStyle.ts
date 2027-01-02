import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileAsync } from 'sass-embedded';

const STYLE_ROOT = join(import.meta.dirname, '../../../src/style');

// Compiles a global stylesheet, given by its path under `src/style/`, as the app does.
export async function compileStyle(
  path: string,
  style: 'expanded' | 'compressed' = 'expanded',
): Promise<string> {
  const { css } = await compileAsync(join(STYLE_ROOT, path), {
    style,
    importers: [{
      findFileUrl: (url) =>
        url.startsWith('$style/')
          ? pathToFileURL(join(STYLE_ROOT, url.slice('$style/'.length)))
          : null,
    }],
  });

  return css;
}
