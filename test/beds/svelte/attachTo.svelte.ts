import { flushSync } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { onTestFinished } from 'vitest';

// Runs an attachment in an effect, as `{@attach}` does, and returns its removal.
export function attachTo<E extends EventTarget>(
  element: E,
  attachment: Attachment<E>,
): () => void {
  const detach = $effect.root(() => {
    $effect(() => attachment(element));
  });
  flushSync();
  onTestFinished(detach);
  return detach;
}
