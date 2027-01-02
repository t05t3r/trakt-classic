<script lang="ts">
  import PosterStack from '#lib/components/media/PosterStack.svelte';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
  import { dedupe } from '#lib/utils/array/dedupe.ts';

  type ListPosterFanProps = {
    // Undefined until known.
    posters?: MediaListSummary['posters'];
    // Null once its read failed.
    count?: number | null;
  };

  const { posters, count }: ListPosterFanProps = $props();

  // The fan keys its posters by image, which a list may repeat and a show shares with its episodes.
  const fan = $derived(dedupe((poster) => poster.url.thumb, posters ?? []));
  // The stack waits on the posters, so it stripes no slot a poster will fill.
  const stackCount = $derived(posters === undefined ? undefined : (count ?? undefined));
</script>

<PosterStack items={fan} key={(poster) => poster.url.thumb} count={stackCount}>
  {#snippet poster(entry)}
    <LazyImage src={entry.url.thumb} alt="" kind="poster" />
  {/snippet}
</PosterStack>
