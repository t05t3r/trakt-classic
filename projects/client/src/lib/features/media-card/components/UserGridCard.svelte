<script lang="ts">
  import ArtCornerTag from '$lib/components/badges/ArtCornerTag.svelte';
  import EpisodeTypeCornerTag from '$lib/components/badges/EpisodeTypeCornerTag.svelte';
  import type { PosterCardSubtitles } from '$lib/components/media/PosterCardProps.ts';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import MediaPosterCard from './MediaPosterCard.svelte';
  import UserRatingCorner from './UserRatingCorner.svelte';
  import type { UserGridCardProps } from './UserGridCardProps.ts';

  const {
    card,
    isFaded,
    caption,
    art,
    droppedAt,
    rank,
    favorite = false,
    historyId,
    playedAt,
    hasPlay,
    tooltipLine,
    ...subtitles
  }: UserGridCardProps = $props();

  // Only an episode has a screenshot; any other card keeps its poster.
  const fanart = $derived(art === 'fanart' ? card.screenshot : undefined);
  const shownSubtitles = $derived<PosterCardSubtitles>(
    fanart
      ? {
        showHref: card.showHref,
        lines: subtitles.lines && [subtitles.lines.at(0)],
      }
      : subtitles,
  );

  const ratingTarget = $derived({ type: card.target.type, id: card.target.id });
</script>

<WatchedFade {isFaded}>
  <MediaPosterCard
    {card}
    poster={card.poster}
    posterTitle={card.posterTitle}
    {fanart}
    {droppedAt}
    {rank}
    {favorite}
    {historyId}
    {playedAt}
    {hasPlay}
    {tooltipLine}
    {...shownSubtitles}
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
