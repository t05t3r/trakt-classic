<script lang="ts">
  import { resolve } from '$app/paths';
  import CaptionTag from '#lib/components/badges/CaptionTag.svelte';
  import DroppedBadge from '#lib/components/badges/DroppedBadge.svelte';
  import OutlineBadge from '#lib/components/badges/OutlineBadge.svelte';
  import { toDroppedText } from '#lib/components/badges/toDroppedText.ts';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import LazyImage from '#lib/features/image/components/LazyImage.svelte';
  import QuickActions from '#lib/features/media-actions/components/QuickActions.svelte';
  import CardCommunityRating from '#lib/features/media-card/components/CardCommunityRating.svelte';
  import UserRatingCorner from '#lib/features/media-card/components/UserRatingCorner.svelte';
  import type { CreditSortBy } from '#lib/features/people/CREDIT_SORT.ts';
  import type { CreditRow } from '#lib/features/people/stores/useCreditsList.ts';
  import { toRoleText } from '#lib/features/people/toRoleText.ts';
  import { toHumanMinutes } from '#lib/utils/formatting/date/toHumanMinutes.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import { toTranslatedStatus } from '#lib/utils/formatting/string/toTranslatedStatus.ts';
  import { isKnownDate } from '#lib/utils/date/isKnownDate.ts';
  import { toKnownDate } from '#lib/utils/date/toKnownDate.ts';
  import { nonNegativeFinite } from '#lib/utils/number/nonNegativeFinite.ts';

  const { credit, sortBy }: { credit: CreditRow; sortBy: CreditSortBy } =
    $props();

  const { card, media, episodeCount } = $derived(credit);
  const role = $derived(toRoleText(credit));
  const droppedAt = $derived(toKnownDate(credit.droppedAt));
  const runtime = $derived(
    sortBy === 'runtime' ? nonNegativeFinite(media.runtime) : 0,
  );
  const votes = $derived(sortBy === 'votes' ? media.votes : 0);

  let roleLine: HTMLElement | Nil = $state();

  // Read as the tooltip is about to open, so it follows a resize.
  const isRoleCut = () =>
    roleLine != null && roleLine.scrollHeight > roleLine.clientHeight;
</script>

{#snippet rating(hasPlay: boolean | undefined)}
  <div class="credit-rating">
    <CardCommunityRating
      rating={card.rating}
      target={card.target}
      {hasPlay}
      variant="smaller"
    />
  </div>
{/snippet}

{#snippet fact(text: string)}
  <span class="credit-fact"><OutlineBadge tone="neutral">{text}</OutlineBadge></span>
{/snippet}

<div class={['trakt-credit-row', { 'is-dropped': droppedAt != null }]}>
  <div class="credit-poster">
    <!-- The title links to the same page. -->
    <a href={resolve(card.href)} tabindex="-1" aria-hidden="true">
      <LazyImage src={media.poster.url.thumb} alt="" kind="poster" />
      {#if droppedAt}
        <DroppedBadge {droppedAt} size="sm" />
      {/if}
    </a>
    <UserRatingCorner target={card.target} size="sm" />
  </div>
  <div class="credit-text">
    <p class="credit-line">
      <a class="credit-title ellipsis" href={resolve(card.href)}>{media.title}</a>
      {#if media.year}
        <span class="credit-year">{media.year}</span>
      {/if}
      {#if droppedAt}
        <!-- A screen reader skips the badge with the poster. -->
        <span class="credit-dropped">{toDroppedText(droppedAt)}</span>
      {/if}
    </p>
    {#if role}
      <p
        class="credit-role"
        bind:this={roleLine}
        {@attach hint(() =>
          isRoleCut() ? { content: role, isPassThrough: true } : undefined
        )}
      >
        {role}
      </p>
    {/if}
    <div class="credit-tags">
      <CaptionTag>
        {media.type === 'movie' ? m.tag_text_movie() : m.tag_text_show()}
      </CaptionTag>
      {#if !media.year}
        <CaptionTag color="light">{toTranslatedStatus(media.status)}</CaptionTag>
      {/if}
      {#if episodeCount !== undefined}
        {@render fact(countText.of({ count: episodeCount, unit: 'episodes' }))}
      {/if}
      {#if runtime}
        {@render fact(toHumanMinutes(runtime))}
      {/if}
      {#if votes}
        {@render fact(m.text_ratings_votes({ count: toGroupedNumber(votes) }))}
      {/if}
    </div>
  </div>
  <div class="credit-actions">
    <QuickActions
      target={card.target}
      size="smaller"
      metadata={isKnownDate(media.airDate) ? rating : undefined}
    />
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-credit-row {
    display: flex;
    gap: var(--ni-16);
    align-items: center;

    @include for-tablet-sm-and-below {
      display: grid;
      grid-template-rows: auto 1fr;
      grid-template-columns: auto minmax(var(--ni-0), 1fr);
      gap: var(--ni-0) var(--ni-12);
      align-items: start;
    }

    .credit-poster {
      position: relative;
      flex: none;
      align-self: flex-start;
      width: var(--person-credit-poster-width);

      @include for-tablet-sm-and-below {
        grid-row: 1 / span 2;
      }
    }

    &.is-dropped .credit-poster :global(img) {
      filter: var(--filter-dropped);
    }

    .credit-text {
      flex: 1;
      min-width: var(--ni-0);
    }

    .credit-line {
      display: flex;
      gap: var(--ni-6);
      align-items: baseline;
    }

    .credit-title {
      @include inherited-link-style;

      min-width: var(--ni-0);
      // Room for the letters below the line, which the clipped box would cut.
      margin-block: var(--ni-neg-2);
      padding-block: var(--ni-2);
      color: var(--color-text-primary);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-title);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-heading);

      @include for-tablet-sm-and-below {
        font-size: var(--font-size-card-title);
      }
    }

    .credit-year,
    .credit-role {
      color: var(--color-text-muted);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-small);
      line-height: var(--line-height-text);
    }

    .credit-year {
      flex: none;
    }

    .credit-dropped {
      @include visually-hidden;
    }

    .credit-role {
      display: -webkit-box;
      margin-block-start: var(--ni-2);
      overflow: hidden;
      overflow-wrap: anywhere;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
    }

    // Each tag brings its own gap at its end.
    .credit-tags {
      --caption-tag-margin-block-end: var(--ni-0);

      display: flex;
      flex-wrap: wrap;
      row-gap: var(--ni-5);
      margin-block-start: var(--ni-6);
    }

    .credit-fact {
      display: flex;
      margin-inline-end: var(--ni-5);
    }

    // Its border makes the strip as high as the small one is elsewhere.
    .credit-actions {
      --quick-icon-width-sm: var(--person-credit-action-size);
      --quick-icons-height-sm: var(--person-credit-action-size);
      --quick-actions-end-padding: var(--ni-0);
      --quick-icons-start-radius: var(--border-radius-l);
      // As high as the box, which would cut a taller rating's focus ring.
      --line-height-stat-sm: var(--person-credit-action-size);

      flex: none;
      overflow: hidden;
      border: var(--border-thickness-xxs) solid var(--color-control-border);
      border-radius: var(--border-radius-l);
      background: var(--color-surface-raised);

      // A rating after the icons takes the box's end.
      &:not(:has(:global(.trakt-card-community-rating))) {
        --quick-icons-end-radius: var(--border-radius-l);
      }

      @include for-tablet-sm-and-below {
        grid-column: 2;
        justify-self: start;
        margin-block-start: var(--ni-10);
      }
    }

    .credit-rating:has(:global(.trakt-card-community-rating)) {
      display: flex;
      align-items: center;
      height: var(--person-credit-action-size);
      padding-inline: var(--ni-10);
      border-inline-start: var(--border-thickness-xxs) solid
        var(--color-control-border);
    }
  }
</style>
