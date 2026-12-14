<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<span class="trakt-pill">{@render children()}</span>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-pill {
    @include label-font;

    padding: var(--ni-1) var(--ni-4);
    border-radius: var(--border-radius-xxs);
    background-color: var(--color-tag-generic);
    color: var(--color-text-primary);
    text-transform: uppercase;
  }
</style>
