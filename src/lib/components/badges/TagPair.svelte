<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  const {
    children,
    ...rest
  }:
    & { children: Snippet }
    & Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children'> = $props();
</script>

<span {...rest} class="trakt-tag-pair">{@render children()}</span>

<style lang="scss">
  .trakt-tag-pair {
    display: inline-flex;

    // Joined tags share one border and are square where they meet; one alone stays round.
    > :global(.trakt-tag:not(:last-child)) {
      --tag-end-radius: var(--border-radius-none);
    }

    > :global(.trakt-tag + .trakt-tag) {
      --tag-start-radius: var(--border-radius-none);

      margin-inline-start: var(--ni-neg-1);
    }
  }
</style>
