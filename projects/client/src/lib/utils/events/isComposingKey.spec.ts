import { describe, expect, it } from 'vitest';
import { isComposingKey } from './isComposingKey.ts';

const press = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init);

describe('util: isComposingKey', () => {
  it('should be true for a key of a composition in progress', () => {
    expect(isComposingKey(press({ key: 'Enter', isComposing: true })))
      .toBe(true);
  });

  it('should be true for a key marked by the key code 229 alone', () => {
    expect(isComposingKey(press({ key: 'Enter', keyCode: 229 }))).toBe(true);
  });

  it('should be false for a key outside a composition', () => {
    expect(isComposingKey(press({ key: 'Enter', keyCode: 13 }))).toBe(false);
  });
});
