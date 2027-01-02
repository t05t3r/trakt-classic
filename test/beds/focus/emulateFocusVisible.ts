import { answerMatches } from '#test/beds/dom/answerMatches.ts';
import { onTestFinished } from 'vitest';

// Chromium matches `:focus-visible` on focus a key moved, script included, and
// not on focus a pointer moved; jsdom matches it on any focus.
export function emulateFocusVisible(): void {
  let isKeyboard = false;
  const fromKeyboard = () => (isKeyboard = true);
  const fromPointer = () => (isKeyboard = false);
  document.addEventListener('keydown', fromKeyboard, true);
  document.addEventListener('pointerdown', fromPointer, true);
  answerMatches(
    ':focus-visible',
    (element) => isKeyboard && element === document.activeElement,
  );

  onTestFinished(() => {
    document.removeEventListener('keydown', fromKeyboard, true);
    document.removeEventListener('pointerdown', fromPointer, true);
  });
}
