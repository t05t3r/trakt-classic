<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { isInjectedScriptError } from '#lib/features/errors/_internal/isInjectedScriptError.ts';
  import { EXTENSION_PROTOCOLS } from '#lib/features/errors/constants/index.ts';
  import type { Snippet } from 'svelte';

  const { failed, children }: { failed: Snippet; children: Snippet } = $props();
  let unexpectedError = $state<Error | undefined>();

  afterNavigate(() => {
    unexpectedError = undefined;
  });
</script>

<svelte:window
  onerror={(event) => {
    const caught = event.error;
    if (!(caught instanceof Error)) return;

    // Frames from our own code always reference the app's hostname.
    const isExternalNoise = !caught.stack?.includes(window.location.hostname) ||
      isInjectedScriptError(caught) ||
      EXTENSION_PROTOCOLS.some((protocol) => caught.stack?.includes(protocol));
    if (isExternalNoise) return;

    // Popup blockers and privacy settings raise these; nothing to act on.
    const message = caught.message.toLowerCase();
    if (
      caught.name === 'SecurityError' &&
      (message.includes('blocked a frame') ||
        message.includes('cross-origin object'))
    ) {
      return;
    }

    // No error-reporting service here, so the page shown is the only report.
    unexpectedError = caught;
  }}
/>

{#if unexpectedError}
  {@render failed()}
{:else}
  {@render children()}
{/if}
