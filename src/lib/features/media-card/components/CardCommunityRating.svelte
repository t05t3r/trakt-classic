<script lang="ts">
  import CommunityRating from '#lib/components/badges/CommunityRating.svelte';
  import { toShownRating } from '#lib/components/badges/toShownRating.ts';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import { useDisplayEarlyRatings } from '#lib/features/auth/stores/useDisplayEarlyRatings.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import RatingPopover from '#lib/features/media-actions/components/RatingPopover.svelte';
  import type { PlayGate } from '#lib/features/media-actions/toPlayGate.ts';
  import { toRateThisLabel } from '#lib/features/media-actions/toRateThisLabel.ts';
  import { toTargetKey } from '#lib/features/media-actions/toTargetKey.ts';
  import MovieEarliestRelease from './_internal/MovieEarliestRelease.svelte';
  import type { CardCommunityRatingProps } from './CardCommunityRatingProps.ts';

  const { rating, target, hasPlay, variant }: CardCommunityRatingProps =
    $props();

  const displayEarlyRatings = useDisplayEarlyRatings();

  const toShown = (earliestReleaseDate: Date) =>
    toShownRating({
      rating: rating.value,
      earliestReleaseDate,
      displayEarlyRatings: $displayEarlyRatings,
      now: new Date(),
    });

  // Only a rating its movie's own date still hides can gain from an earlier release.
  const hiddenMovieSlug = $derived(
    rating.value != null && toShown(rating.earliestReleaseDate) == null
      ? rating.movieSlug
      : undefined,
  );

  const toHover = (gate: PlayGate, isRated: boolean) => {
    if (gate.blockedReason) return gate.blockedReason;

    return isRated
      ? m.tooltip_text_change_your_rating()
      : toRateThisLabel(target.type);
  };

  // The tooltip describes the button only while open, so the name holds its text after the visible percentage.
  const toName = (
    { percent, gate, hover }: { percent: string; gate: PlayGate; hover: string },
  ) =>
    gate.isInert
      ? percent
      : m.button_label_card_rating({ percent, action: hover });
</script>

{#snippet ratingButton(earliestReleaseDate: Date)}
  {const shownRating = $derived(toShown(earliestReleaseDate))}
  {#if shownRating != null}
    {#key toTargetKey(target.type, target.id)}
      <RatingPopover
        {target}
        label={toRateThisLabel(target.type)}
        side="bottom"
        {hasPlay}
      >
        {#snippet trigger({ props, shown, isOpen, gate })}
          {const hover = $derived(toHover(gate, shown !== null))}
          <!-- The tooltip opens over the card's title, whose click it must not take. -->
          <button
            type="button"
            class={[
              'trakt-card-community-rating',
              { 'is-blocked': gate.isBlocked, 'is-inert': gate.isInert },
            ]}
            aria-label={toName({ percent: shownRating.percent, gate, hover })}
            {@attach hint(() =>
              isOpen || gate.isInert ? undefined : {
                content: hover,
                side: 'bottom',
                isPassThrough: true,
                keepOpenOnPress: gate.isBlocked,
              }
            )}
            {...props}
          >
            <CommunityRating
              rating={rating.value}
              {earliestReleaseDate}
              displayEarlyRatings={$displayEarlyRatings}
              {variant}
            />
          </button>
        {/snippet}
      </RatingPopover>
    {/key}
  {/if}
{/snippet}

{#if hiddenMovieSlug}
  {#key hiddenMovieSlug}
    <MovieEarliestRelease
      slug={hiddenMovieSlug}
      released={rating.earliestReleaseDate}
    >
      {#snippet children(earliestReleaseDate)}
        {@render ratingButton(earliestReleaseDate)}
      {/snippet}
    </MovieEarliestRelease>
  {/key}
{:else}
  {@render ratingButton(rating.earliestReleaseDate)}
{/if}

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-card-community-rating {
    @include button-reset;
    @include rating-trigger;

    position: relative;
    display: flex;
    color: inherit;

    // Keeps the figure clear of the ring inside the box.
    @include focus-ring-room(inline);

    // Drawn inside the box, since a credit row's box and a strip at the screen's edge would cut it.
    @include inset-focus-ring;

    &.is-blocked,
    &.is-inert {
      @include blocked-control;
    }
  }
</style>
