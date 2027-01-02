<script lang="ts">
  import ArtCornerTag from '#lib/components/badges/ArtCornerTag.svelte';
  import EpisodeTypeCornerTag from '#lib/components/badges/EpisodeTypeCornerTag.svelte';
  import WatchedFade from '#lib/components/media/WatchedFade.svelte';
  import MediaPosterCard from './MediaPosterCard.svelte';
  import UserRatingCorner from './UserRatingCorner.svelte';
  import type { UserGridCardProps } from './UserGridCardProps.ts';

  const {
    card,
    isFaded = false,
    caption,
    droppedAt,
    rank,
    favorite = false,
    historyId,
    playedAt,
    hasPlay,
    tooltipLine,
    ...artAndSubtitles
  }: UserGridCardProps = $props();

  // Only an episode has a screenshot; any other card keeps its poster.
  const shown = $derived(
    artAndSubtitles.art === 'fanart' && card.screenshot
      ? {
          fanart: card.screenshot,
          showHref: card.showHref,
          lines: artAndSubtitles.lines,
        }
      : artAndSubtitles,
  );

  const ratingTarget = $derived({ type: card.target.type, id: card.target.id });
</script>

<WatchedFade {isFaded}>
  <MediaPosterCard
    {card}
    poster={card.poster}
    posterTitle={card.posterTitle}
    {droppedAt}
    {rank}
    {favorite}
    {historyId}
    {playedAt}
    {hasPlay}
    {tooltipLine}
    {...shown}
  >
    {#snippet badges()}
      {#if caption}
        <ArtCornerTag>{@render caption()}</ArtCornerTag>
      {:else}
        <EpisodeTypeCornerTag type={card.episodeType} />
      {/if}
      <UserRatingCorner target={ratingTarget} />
    {/snippet}
  </MediaPosterCard>
</WatchedFade>
