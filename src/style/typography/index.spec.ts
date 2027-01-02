import { compileStyle } from '$test/beds/css/compileStyle.ts';
import { describe, expect, it } from 'vitest';

const RULE = /([^{}]+)\{([^{}]*)\}/g;

const propertiesDeclaredOn = async (selector: string) => {
  const css = await compileStyle('typography/index.scss', 'compressed');

  return [...css.matchAll(RULE)]
    .filter(([, selectors = '']) =>
      selectors.split(',').some((each) => each.trim() === selector)
    )
    .flatMap(([, , body = '']) =>
      body.split(';').map((declaration) =>
        declaration.split(':').at(0)?.trim() ?? ''
      )
    );
};

describe('style: typography', () => {
  it('should leave every font property of a bare span to inheritance', async () => {
    const properties = await propertiesDeclaredOn('span');

    expect(properties).toContain('margin');
    expect(properties.filter((property) => /^font\b/.test(property)))
      .toEqual([]);
  });
});
