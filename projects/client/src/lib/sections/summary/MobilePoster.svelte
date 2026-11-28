<script lang="ts">
  import SummaryPosterImage from './_internal/SummaryPosterImage.svelte';
  import type { SummaryPoster } from './SummaryInfoProps.ts';

  const poster: SummaryPoster = $props();
</script>

<div class="trakt-mobile-poster">
  <SummaryPosterImage {...poster} loading="lazy" />
</div>

<style lang="scss">
  .trakt-mobile-poster {
    box-sizing: border-box;
    width: var(--ni-70);
    border: var(--border-thickness-xs) solid var(--color-border-poster);
    box-shadow: var(--shadow-poster);
  }
</style>
