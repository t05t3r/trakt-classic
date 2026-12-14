import { onTestFinished } from 'vitest';

// Sees every change under the body until the test ends, a state that comes and goes included.
export function observeMutations(
  onMutation: (records: ReadonlyArray<MutationRecord>) => void,
): void {
  const observer = new MutationObserver((records) => onMutation(records));
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
  });
  onTestFinished(() => observer.disconnect());
}
