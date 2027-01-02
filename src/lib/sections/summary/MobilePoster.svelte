<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<div class="trakt-mobile-poster">
  {@render children()}
</div>

<style lang="scss">
  .trakt-mobile-poster {
    box-sizing: border-box;
    width: var(--ni-70);
    border: var(--border-thickness-xs) solid var(--color-border-poster);
    box-shadow: var(--shadow-poster);
  }
</style>
