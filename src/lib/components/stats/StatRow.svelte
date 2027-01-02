<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<div class="trakt-stat-row">
  {@render children()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-stat-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ni-5) var(--ni-20);

    // Two by two, each stat keeping its word, since a phone shows no tooltip.
    @include for-mobile {
      display: grid;
      grid-template-columns: repeat(2, minmax(var(--ni-0), 1fr));
    }
  }
</style>
