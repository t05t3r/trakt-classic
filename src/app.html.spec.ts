import appHtml from './app.html?raw';
import { compileStyle } from '#test/beds/css/compileStyle.ts';
import { describe, expect, it } from 'vitest';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

function readViewportContent(html: string) {
  return html.match(/<meta\s+name="viewport"\s+content="([^"]*)"/)?.at(1);
}

function readViewportFlags(html: string) {
  return (
    readViewportContent(html)
      ?.split(',')
      .map((flag) => flag.trim()) ?? []
  );
}

function readIconHref(html: string) {
  return parse(html).querySelector('link[rel="icon"]')?.getAttribute('href');
}

const SCRIPT = '<script>start()</script>';

// The bar when the app's container holds `body`, as SvelteKit fills it.
function loadingBarOver(body: string) {
  return parse(appHtml.replace('%sveltekit.body%', body)).querySelector('.trakt-loading-bar');
}

async function readHideSelector() {
  const css = await compileStyle('loading-bar/index.scss', 'compressed');

  return css.match(/([^{}]+)\{display:none\}/)?.at(1) ?? '';
}

describe('asset: app.html', () => {
  it('should link the favicon from the static assets', () => {
    expect(readIconHref(appHtml)).toBe('%sveltekit.assets%/favicon.svg');
  });

  it('should size the viewport to the device width', () => {
    expect(readViewportFlags(appHtml)).toContain('width=device-width');
  });

  it('should not let the browser scale the initial layout', () => {
    expect(readViewportFlags(appHtml)).toContain('initial-scale=1');
  });

  it('should extend content under the device safe area', () => {
    expect(readViewportFlags(appHtml)).toContain('viewport-fit=cover');
  });

  it('should resize the layout when a virtual keyboard opens', () => {
    expect(readViewportFlags(appHtml)).toContain('interactive-widget=resizes-content');
  });

  it('should not disable pinch zoom', () => {
    expect(appHtml).not.toContain('user-scalable=no');
  });

  it('should draw the loading bar, hidden from a screen reader, while the app has drawn nothing', async () => {
    const bar = loadingBarOver(SCRIPT);

    expect(bar?.getAttribute('aria-hidden')).toBe('true');
    expect(bar?.matches(await readHideSelector())).toBe(false);
  });

  it.each([
    ['the app has drawn', `${SCRIPT}<main></main>`],
    ['the server has rendered the page', `<main></main>${SCRIPT}`],
  ])('should hide the loading bar once %s', async (_, body) => {
    expect(loadingBarOver(body)?.matches(await readHideSelector())).toBe(true);
  });
});
