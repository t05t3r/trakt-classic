import { describe, expect, it } from 'vitest';
import { hasShortcutModifier } from './hasShortcutModifier.ts';

const pressWith = (init: KeyboardEventInit = {}) =>
  new KeyboardEvent('keydown', { key: 'ArrowLeft', ...init });

describe('util: hasShortcutModifier', () => {
  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)(
    'should be true while %s is held',
    (modifier) => {
      expect(hasShortcutModifier(pressWith({ [modifier]: true }))).toBe(true);
    },
  );

  it('should be false with no modifier held', () => {
    expect(hasShortcutModifier(pressWith())).toBe(false);
  });

  it('should be false while only Shift is held', () => {
    expect(hasShortcutModifier(pressWith({ shiftKey: true }))).toBe(false);
  });
});
