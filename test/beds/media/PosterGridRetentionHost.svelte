<script lang="ts">
  import { createCellRetention } from '#lib/components/menus/createCellRetention.svelte.ts';
  import PosterGrid from '#lib/components/media/PosterGrid.svelte';
  import type { NumberedPoster } from '#test/beds/pagination/numberedPosters.ts';

  const {
    items,
    fallback,
  }: {
    items: ReadonlyArray<NumberedPoster>;
    fallback?: HTMLElement;
  } = $props();

  let body: HTMLElement | undefined = $state();

  const track = createCellRetention({
    body: () => body,
    update: () => items,
    fallback: () => fallback,
  });
</script>

<div bind:this={body} {@attach track}>
  <PosterGrid {items} key={(poster) => poster.id} variant="frame" hasHeroPair>
    {#snippet item(poster)}
      <button type="button">Poster {poster.id}</button>
    {/snippet}
    {#snippet trailing()}
      <button type="button">Next page</button>
    {/snippet}
  </PosterGrid>
</div>
