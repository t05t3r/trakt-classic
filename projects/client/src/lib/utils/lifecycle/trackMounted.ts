import { onDestroy } from 'svelte';

/**
 * Whether the calling component is still there, for code that runs after an
 * await. Call it at component setup.
 */
export function trackMounted(): () => boolean {
  let isMounted = true;
  onDestroy(() => {
    isMounted = false;
  });

  return () => isMounted;
}
