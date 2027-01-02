<script lang="ts">
  import type { PosterGridColumns } from '#lib/components/media/PosterGridProps.ts';
  import ClampedText from '#lib/components/text/ClampedText.svelte';
  import CountTitle from '#lib/components/text/CountTitle.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import EpisodeFanartCard from '#lib/features/media-card/components/EpisodeFanartCard.svelte';
  import { toMediaCard } from '#lib/features/media-card/toMediaCard.ts';
  import type { EpisodeEntry } from '#lib/requests/models/EpisodeEntry.ts';
  import { EPISODES_SORT } from '../_internal/EPISODES_SORT.ts';
  import { sortEpisodes } from '../_internal/sortEpisodes.ts';
  import type { EpisodesBlockProps } from './_internal/EpisodesBlockProps.ts';
  import EpisodeCounts from './_internal/EpisodeCounts.svelte';
  import SortableBlock from './_internal/SortableBlock.svelte';

  const COLUMNS = {
    desktop: 1,
    tabletLarge: 1,
    tabletSmall: 1,
    mobile: 1,
  } satisfies PosterGridColumns;

  const SORT = {
    ...EPISODES_SORT,
    labels: {
      number: m.button_text_sort_number,
      aired: m.button_text_sort_air_date,
      rating: m.button_text_sort_rating,
      votes: m.button_text_sort_votes,
    },
    apply: sortEpisodes,
  };

  const GRID = {
    key: (episode: EpisodeEntry) => episode.key,
    columns: COLUMNS,
    phoneDivider: 'none',
    hasRowLines: true,
  } as const;

  const { show, status, count }: EpisodesBlockProps = $props();

  const toCard = (episode: EpisodeEntry) => toMediaCard({ type: 'episode', show, episode });
</script>

{#snippet title()}
  <CountTitle {count} unit="episodesTitle" />
{/snippet}

<div class="trakt-episodes-block">
  <SortableBlock
    {title}
    {status}
    emptyText={m.text_episodes_empty()}
    sort={SORT}
    {toCard}
    grid={GRID}
  >
    {#snippet item(episode)}
      <div class="episode-row" data-layout="grid">
        <div class="episode-card" data-grid-column>
          <EpisodeFanartCard {show} {episode} withRuntime />
        </div>
        <div class="under-info" data-grid-column>
          {#if episode.overview}
            <ClampedText fit="container">
              <p>{episode.overview}</p>
            </ClampedText>
          {/if}
          <div class="counts">
            <EpisodeCounts {show} {episode} />
          </div>
        </div>
      </div>
    {/snippet}
  </SortableBlock>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-episodes-block {
    // The phone cells already run gutterless, so neither the row nor its card column adds a gutter there.
    .episode-row {
      @include for-mobile {
        margin-inline: var(--ni-0);
      }
    }

    .episode-card {
      --grid-column-span-tablet: var(--episode-card-column-span-tablet);
      --grid-column-span-desktop: var(--episode-card-column-span-desktop);
    }

    @include phone-gutterless-cells('.episode-card');

    .under-info {
      --grid-column-span-tablet: var(--episode-info-column-span-tablet);
      --grid-column-span-desktop: var(--episode-info-column-span-desktop);
      --clamp-shade-color: var(--color-surface);

      display: flex;
      flex-direction: column;

      @include for-mobile {
        --clamp-max-height: var(--season-clamp-height);
        --clamp-shade-height: var(--season-clamp-shade);

        gap: var(--gap-s);
        margin-block-start: var(--gap-s);
      }
    }

    // At the column's foot, beside the card's strip, also with no overview above.
    .counts {
      margin-block-start: auto;
    }
  }
</style>
