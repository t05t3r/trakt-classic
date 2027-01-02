<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<div class="trakt-empty-state">
  {@render children()}
</div>

<style lang="scss">
  .trakt-empty-state {
    box-sizing: border-box;
    width: 100%;
    margin: var(--ni-0);
    // A hook a caller sets where its own box holds the text, so it stands as plain text there.
    padding: var(--empty-state-padding, var(--ni-16));
    // A hook a caller sets to square a box that runs edge to edge.
    border-radius: var(--empty-state-radius, var(--border-radius-l));
    background: var(--color-surface-menu);
    color: var(--color-text-tertiary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-text);
    font-style: italic;
    line-height: var(--line-height-text);
    overflow-wrap: anywhere;
  }
</style>
