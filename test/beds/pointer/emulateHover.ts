import { answerMatches } from '#test/beds/dom/answerMatches.ts';
import { onTestFinished } from 'vitest';

// A pointer rests on what it last clicked; jsdom matches `:hover` on nothing.
export function emulateHover(): void {
  let clicked: Node | null = null;
  const restOn = ({ target }: Event) => {
    clicked = target instanceof Node ? target : null;
  };
  document.addEventListener('click', restOn, true);
  answerMatches(':hover', (element) => element.contains(clicked));

  onTestFinished(() => document.removeEventListener('click', restOn, true));
}
