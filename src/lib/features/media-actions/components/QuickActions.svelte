<script lang="ts">
  import MessageWithBold from '#lib/components/text/MessageWithBold.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useFavorite } from '#lib/features/media-actions/stores/useFavorite.ts';
  import { useHideRecommendation } from '#lib/features/media-actions/stores/useHideRecommendation.ts';
  import { useWatched } from '#lib/features/media-actions/stores/useWatched.ts';
  import { useWatchlist } from '#lib/features/media-actions/stores/useWatchlist.ts';
  import { toPlayGate } from '#lib/features/media-actions/toPlayGate.ts';
  import { toWatchedProps } from '#lib/features/media-actions/toWatchedProps.ts';
  import { toHumanPatternDate } from '#lib/utils/formatting/date/toHumanPatternDate.ts';
  import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
  import IconBan from '@tabler/icons-svelte/icons/ban';
  import IconStarFilled from '@tabler/icons-svelte/icons/star-filled';
  import ListMenu from './ListMenu.svelte';
  import QuickIcon from './_internal/QuickIcon.svelte';
  import WatchIcon from './_internal/WatchIcon.svelte';
  import type {
    QuickActionsProps,
    QuickActionsTarget,
  } from './QuickActionsProps.ts';

  const {
    target,
    size = 'full',
    favorite = false,
    hide,
    historyId,
    playedAt,
    hasPlay,
    metadata,
    status,
  }: QuickActionsProps = $props();

  // A new Target needs a new strip, so these stores serve the strip's whole life.
  // svelte-ignore state_referenced_locally
  const watched = useWatched(toWatchedProps(target));
  const {
    hasPlayHeld,
    isWatchedKnown,
    isUpdating: isWatchUpdating,
    hasShowPlay,
    plays,
    watchedEpisodes,
  } = watched;
  // svelte-ignore state_referenced_locally
  const { isWatchlisted, listedAt } = useWatchlist({
    type: target.type,
    id: target.id,
  });
  // Classic favourites an episode or season card's show, not the card's own media.
  function toFavoriteTarget(media: QuickActionsTarget) {
    return media.type === 'episode' || media.type === 'season'
      ? { type: 'show', id: media.show.id, title: media.show.title } as const
      : { type: media.type, id: media.id, title: media.title };
  }

  // Callers key on the Target and pass a constant favorite, so this store lasts the strip's life.
  // svelte-ignore state_referenced_locally
  const favoriteTarget = toFavoriteTarget(target);
  // svelte-ignore state_referenced_locally
  const favoriteStore = favorite
    ? useFavorite({ type: favoriteTarget.type, id: favoriteTarget.id })
    : undefined;
  const isFavorite = favoriteStore?.isFavorite;
  const favoritedAt = favoriteStore?.favoritedAt;

  // Read once, like `favorite`, so only a strip made with a hide holds the store.
  // svelte-ignore state_referenced_locally
  const hideTarget = hide;
  const hideStore = hideTarget ? useHideRecommendation() : undefined;

  // A Play exists whatever the watched history reads, so its card never adds another;
  // a partly watched show or season adds its unwatched episodes through Watch remaining.
  const hasPlayRead = $derived(
    hasPlay || historyId !== undefined ? true : $hasPlayHeld,
  );
  // The favourite's Target is the card's show for an episode or a season, as `hasShowPlay` reads.
  const favoriteGate = $derived(
    toPlayGate({
      isSet: $isFavorite,
      hasPlay: $hasShowPlay,
      reason: m.tooltip_text_watch_first_to_favorite(),
    }),
  );
  const toAddedDate = (at: Date | Nil) =>
    at ? toHumanPatternDate(at, 'd MMM yyyy') : undefined;
  const listHover = $derived.by(() => {
    if ($isWatchlisted !== true) return m.button_label_add_to_list();

    const date = toAddedDate($listedAt);

    return date
      ? m.tooltip_text_added_to_watchlist_on({ date })
      : m.button_text_in_watchlist();
  });
  const favoriteHover = $derived.by(() => {
    if (favoriteGate.blockedReason) return favoriteGate.blockedReason;
    if (!$isFavorite) return m.button_text_add_to_favorites();

    const date = toAddedDate($favoritedAt);

    return date
      ? m.tooltip_text_added_to_favorites_on({ date })
      : m.button_text_favorited();
  });
  const favoriteLabel = $derived.by(() => {
    if ($isFavorite) return m.button_label_remove_from_favorites({ title: favoriteTarget.title });

    const action = m.button_label_add_to_favorites({ title: favoriteTarget.title });

    return favoriteGate.blockedReason
      ? m.button_label_blocked_action({ action, reason: favoriteGate.blockedReason })
      : action;
  });

  const removeWatched = () =>
    historyId !== undefined
      ? watched.removePlay(historyId)
      : watched.removeOrWatchRemaining();
  const toggleFavorite = () =>
    $isFavorite ? favoriteStore?.remove() : favoriteStore?.add();
</script>

{#snippet listContent()}
  <p><MessageWithBold message={listHover} /></p>
{/snippet}

{#snippet favoriteContent()}
  <p><MessageWithBold message={favoriteHover} /></p>
{/snippet}

<div class="trakt-quick-actions" data-size={size}>
  {#if status}
    <div class="status">{@render status()}</div>
  {:else}
    <div class="actions">
      <WatchIcon
        {target}
        isPlayed={hasPlayRead}
        isKnown={$isWatchedKnown}
        isUpdating={$isWatchUpdating}
        {playedAt}
        plays={$plays}
        watchedEpisodes={$watchedEpisodes}
        onadd={watched.add}
        onremove={removeWatched}
      />
      <ListMenu type={target.type} id={target.id}>
        {#snippet trigger({ props })}
          <QuickIcon
            {...props}
            action="list"
            icon={IconAlignLeft}
            label={m.dropdown_label_add_remove_from_lists({ title: target.title })}
            isSelected={$isWatchlisted === true}
            {@attach hint(() => ({
              content: listContent,
              side: 'bottom',
              isPassThrough: true,
            }))}
          />
        {/snippet}
      </ListMenu>
      {#if isFavorite}
        <QuickIcon
          action="favorite"
          icon={IconStarFilled}
          label={favoriteLabel}
          isSelected={$isFavorite === true}
          isInert={favoriteGate.isInert}
          isBlocked={favoriteGate.isBlocked}
          onclick={toggleFavorite}
          {@attach hint(() =>
            favoriteGate.isInert ? undefined : {
              content: favoriteContent,
              side: 'bottom',
              isPassThrough: true,
              keepOpenOnPress: favoriteGate.isBlocked,
            }
          )}
        />
      {/if}
      {#if hideTarget}
        <QuickIcon
          action="hide"
          icon={IconBan}
          label={m.button_label_hide_recommendation({ title: target.title })}
          isSelected={false}
          onclick={() => void hideStore?.hide(hideTarget)}
          {@attach hint(() => ({
            content:
              hideTarget.type === 'movie'
                ? m.tooltip_text_hide_movie()
                : m.tooltip_text_hide_show(),
            side: 'bottom',
            isPassThrough: true,
          }))}
        />
      {/if}
    </div>
  {/if}
  {#if metadata}
    <div class="metadata">{@render metadata(hasPlayRead)}</div>
  {/if}
</div>

<style lang="scss">
  .trakt-quick-actions {
    --quick-icon-slot-width: var(--quick-icon-width);
    --quick-icon-slot-height: var(--quick-icons-height);
    --quick-icon-glyph-size: var(--icon-size-strip-lg);
    --quick-icon-star-size: var(--icon-size-strip-star-lg);

    display: flex;
    align-items: center;
    height: var(--quick-icons-height);

    &[data-size='smaller'] {
      --quick-icon-slot-width: var(--quick-icon-width-sm);
      --quick-icon-slot-height: var(--quick-icons-height-sm);
      --quick-icon-glyph-size: var(--icon-size-strip);
      --quick-icon-star-size: var(--icon-size-strip-star);

      height: var(--quick-icons-height-sm);
    }

    .actions {
      display: flex;
    }

    .status {
      padding-inline-start: var(--ni-10);
    }

    .metadata {
      margin-inline-start: auto;
      padding-inline-end: var(--ni-10);
    }

    &[data-size='smaller'] {
      .status {
        padding-inline-start: var(--ni-5);
      }

      .metadata {
        // A hook for a caller that pads the metadata itself.
        padding-inline-end: var(--quick-actions-end-padding, var(--ni-5));
      }
    }
  }
</style>
