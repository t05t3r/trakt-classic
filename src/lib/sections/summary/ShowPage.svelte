<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import RecentEpisodesBlock from '#lib/features/summary/components/RecentEpisodesBlock.svelte';
  import SeasonsBlock from '#lib/features/summary/components/SeasonsBlock.svelte';
  import { useRecentEpisodes } from '#lib/features/summary/stores/useRecentEpisodes.ts';
  import { useShow } from '#lib/features/summary/stores/useShow.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import type { AnchoredSection } from './_internal/SummaryFrameProps.ts';
  import { toShowStatsRows } from './_internal/toShowStatsRows.ts';
  import { toTitleHead } from './_internal/toTitleHead.ts';

  const { slug }: { slug: string } = $props();

  const {
    show,
    stats,
    commentsStatus,
    peopleStatus,
    crew,
    studios,
    seasonsStatus,
    seasonCount,
    progressStatus,
    ratings: showRatings,
    earliestReleaseDate,
    relatedStatus,
    listsStatus,
    listsCount,
  } = useShow(fromRune(() => slug));
  const recentEpisodesStatus = useRecentEpisodes(fromRune(() => slug));

  // In from mount, so a #recent-episodes hash finds its block; out once nothing has aired.
  const recentEpisodesSection: ReadonlyArray<AnchoredSection> = $derived(
    $recentEpisodesStatus.kind === 'empty'
      ? []
      : [
          {
            id: 'recent-episodes',
            label: m.text_sidebar_recent_episodes(),
            content: recentEpisodesContent,
            after: 'overview',
          },
        ],
  );

  // In from mount, so a #seasons hash finds its block; out once the show has no seasons.
  const seasonsSection: ReadonlyArray<AnchoredSection> = $derived(
    $seasonsStatus.kind === 'empty'
      ? []
      : [
          {
            id: 'seasons',
            label: countText.word({ count: $seasonCount, unit: 'seasons' }),
            count: $seasonCount,
            content: seasonsContent,
            after: 'people',
          },
        ],
  );

  const address = $derived({ type: 'show', slug } as const);

  const title = $derived($show ? toTitleHead({ type: 'show', address, entry: $show }) : undefined);
</script>

{#snippet recentEpisodesContent()}
  {#if $show}
    <RecentEpisodesBlock show={$show} status={$recentEpisodesStatus} />
  {/if}
{/snippet}

{#snippet seasonsContent()}
  {#if $show}
    <SeasonsBlock
      show={$show}
      status={$seasonsStatus}
      progress={$progressStatus}
      count={$seasonCount}
    />
  {/if}
{/snippet}

{#if $show && title}
  <SummaryFrame
    {...title.head}
    stats={$stats}
    ratings={{
      rating: $showRatings,
      earliestReleaseDate: $earliestReleaseDate,
    }}
    overview={{
      rows: toShowStatsRows({ show: $show, crew: $crew, studios: $studios }),
      tagline: $show.tagline,
      overview: $show.overview,
      trailer: $show.trailer,
    }}
    progress={$progressStatus}
    people={$peopleStatus}
    lists={{
      status: $listsStatus,
      count: $listsCount,
    }}
    related={$relatedStatus}
    comments={{ status: $commentsStatus, target: address }}
    extra={[...recentEpisodesSection, ...seasonsSection]}
  />
{/if}
