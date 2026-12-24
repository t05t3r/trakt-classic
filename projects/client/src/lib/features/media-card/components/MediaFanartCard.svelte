<script lang="ts">
  import FanartCard from '$lib/components/media/FanartCard.svelte';
  import LazyImage from '$lib/features/image/components/LazyImage.svelte';
  import QuickActions from '$lib/features/media-actions/components/QuickActions.svelte';
  import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
  import { toShownDroppedAt } from './_internal/toShownDroppedAt.ts';
  import CardCommunityRating from './CardCommunityRating.svelte';
  import type { MediaFanartCardProps } from './MediaFanartCardProps.ts';
  import UserRatingCorner from './UserRatingCorner.svelte';

  const {
    card,
    fanart,
    caption,
    status,
    showLine,
    cardTitle,
    favorite,
    hide,
    historyId,
    playedAt,
    variant,
    logo,
    isHeartHidden,
    droppedAt,
  }: MediaFanartCardProps = $props();

  const shownDroppedAt = $derived(toShownDroppedAt(card.media.type, droppedAt));
</script>

<!-- A plain img, not LazyImage: no placeholder exists for a logo. -->
{#snippet logoImage()}
  <img class="logo" src={logo} alt="" loading="lazy" decoding="async" />
{/snippet}

{#snippet communityRating(hasPlay: boolean | undefined)}
  <CardCommunityRating rating={card.rating} target={card.target} {hasPlay} />
{/snippet}

<!-- The corner and the strip read their Target once, so a new Target remakes the card. -->
{#key toTargetKey(card.target.type, card.target.id)}
  <FanartCard
    media={card.media}
    href={card.href}
    showHref={card.showHref}
    {caption}
    {showLine}
    {cardTitle}
    {variant}
    logo={logo ? logoImage : undefined}
    droppedAt={shownDroppedAt}
  >
    {#snippet image()}
      <LazyImage src={fanart.src} alt={fanart.alt} kind="fanart" />
    {/snippet}
    {#snippet badges()}
      <UserRatingCorner target={{ type: card.target.type, id: card.target.id }} />
    {/snippet}
    {#snippet actions()}
      <QuickActions
        target={card.target}
        {favorite}
        {hide}
        {historyId}
        {playedAt}
        {status}
        metadata={isHeartHidden ? undefined : communityRating}
      />
    {/snippet}
  </FanartCard>
{/key}

<style lang="scss">
  .logo {
    width: var(--fanart-logo-width);
    height: 100%;
    object-fit: contain;
  }
</style>
