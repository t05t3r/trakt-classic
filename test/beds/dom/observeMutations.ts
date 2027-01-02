import { onTestFinished } from 'vitest';

// Sees every change under the body until the test ends, a state that comes and goes included;
// a changed text's record holds the text before it.
export function observeMutations(
  onMutation: (records: ReadonlyArray<MutationRecord>) => void,
): void {
  const observer = new MutationObserver((records) => onMutation(records));
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
    characterDataOldValue: true,
  });
  onTestFinished(() => observer.disconnect());
}
