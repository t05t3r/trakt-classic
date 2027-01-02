<script lang="ts">
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import type { PaginationStepProps } from './PaginationStepProps.ts';

  const { href, class: className, label, children }: PaginationStepProps =
    $props();
</script>

{#if href === null}
  <!-- Not an anchor, which the router would preload; announced disabled, it takes no focus and goes nowhere. -->
  <span class={className} role="link" aria-disabled="true" aria-label={label}>
    {@render children()}
  </span>
{:else}
  <a
    class={className}
    // oxvelte-disable-next-line svelte/no-navigation-without-resolve -- it arrives resolved
    {href}
    aria-label={label}
    {@attach hint(() => (label ? { content: label } : undefined))}
  >
    {@render children()}
  </a>
{/if}
