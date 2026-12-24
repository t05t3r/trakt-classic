<script lang="ts">
  import FilterBanner from '$lib/components/headers/FilterBanner.svelte';
  import type { HistoryItem } from '$lib/features/history/HISTORY_ITEM_TYPES.ts';
  import type { HistoryEntry } from '$lib/features/history/stores/useHistoryItems.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import LazyImage from '$lib/features/image/components/LazyImage.svelte';
  import { toEpisodeScreenshot } from '$lib/features/media-card/toEpisodeScreenshot.ts';
  import { episodeLabel } from '$lib/utils/intl/episodeLabel.ts';
  import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { filter } from 'rxjs';
  import type { HistoryItemBannerProps } from './_internal/HistoryItemBannerProps.ts';

  const LINES = {
    movie: m.text_history_item_movie,
    episode: m.text_history_item_episode,
    show: m.text_history_item_show,
    season: m.text_history_item_season,
  };

  const { item, entry, isEmpty, onClear }: HistoryItemBannerProps = $props();

  // Each page turn reads no entry until it lands, and the title stays through that.
  const held = fromRune(() => entry).pipe(filter((next) => next !== undefined));

  function toNames(current: HistoryItem, shown: HistoryEntry) {
    if (shown.type === 'movie') {
      return { name: shown.movie.title, year: shown.movie.year };
    }
    if (shown.type === 'show' || current.type === 'show') {
      return { name: shown.show.title, year: shown.show.year };
    }

    const { episode, show } = shown;
    const season = seasonLabel(episode.season);
    if (current.type === 'season') return { parent: show.title, name: season };

    return {
      parent: m.text_history_item_parent({ show: show.title, season }),
      name: episodeLabel(episode),
      year: episode.year,
    };
  }

  // An episode shows its own screenshot; its show's and season's Plays, the show's fanart.
  // The slot is 120px wide at most, so every form takes the thumb.
  function toImage(current: HistoryItem, shown: HistoryEntry) {
    if (shown.type === 'movie') return shown.movie.cover.url.thumb;

    return current.type === 'episode' && shown.type === 'episode'
      ? toEpisodeScreenshot(shown).src
      : shown.show.cover.url.thumb;
  }

  const shown = $derived(isEmpty ? undefined : $held);
  const names = $derived(shown && toNames(item, shown));
</script>

{#snippet image()}
  {#if !isEmpty}
    <div class="banner-image">
      <LazyImage src={shown && toImage(item, shown)} alt="" kind="fanart" />
    </div>
  {/if}
{/snippet}

{#snippet above()}
  {#if names?.parent}
    <span class="banner-parent">{names.parent}</span>
  {/if}
{/snippet}

{#snippet after()}
  {#if names?.year}
    <span class="banner-year">{names.year}</span>
  {/if}
{/snippet}

<FilterBanner
  line={isEmpty ? m.text_history_item_empty() : LINES[item.type]()}
  name={names?.name}
  clearLabel={m.link_label_history_all()}
  {onClear}
  {image}
  {above}
  {after}
/>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .banner-image {
    flex-shrink: 0;
    overflow: hidden;
    width: var(--ni-120);
    border-radius: var(--border-radius-l);

    @include for-mobile {
      width: var(--ni-80);
    }
  }

  .banner-parent {
    font-size: var(--font-size-button);
  }

  .banner-year {
    color: var(--color-text-help);
    font-size: var(--font-size-small);
  }
</style>
