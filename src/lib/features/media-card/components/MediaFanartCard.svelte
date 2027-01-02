<script lang="ts">
  import FanartCard from '#lib/components/media/FanartCard.svelte';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import QuickActions from '#lib/features/media-actions/components/QuickActions.svelte';
  import { toTargetKey } from '#lib/features/media-actions/toTargetKey.ts';
  import type { ImageUrl } from '#lib/requests/models/ImageUrlSchema.ts';
  import { trackImageLoaded } from '#lib/utils/image/trackImageLoaded.ts';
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

  // The address, not a flag, so a new logo is tried.
  let failedLogo = $state<ImageUrl>();
  const shownLogo = $derived(logo === failedLogo ? undefined : logo);
</script>

<!-- A plain img, not LazyImage: no placeholder exists for a logo. -->
{#snippet logoImage()}
  {#if shownLogo}
    <img
      class="logo"
      src={shownLogo}
      alt=""
      loading="lazy"
      decoding="async"
      {@attach trackImageLoaded({
        src: shownLogo,
        onFailed: (failed) => {
          if (failed) failedLogo = shownLogo;
        },
      })}
    />
  {/if}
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
    {variant}
    logo={shownLogo ? logoImage : undefined}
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
