<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
  import RecentEpisodesBlock from '$lib/features/summary/components/RecentEpisodesBlock.svelte';
  import SeasonsBlock from '$lib/features/summary/components/SeasonsBlock.svelte';
  import { useRecentEpisodes } from '$lib/features/summary/stores/useRecentEpisodes.ts';
  import { useShow } from '$lib/features/summary/stores/useShow.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import type { AnchoredSection } from './_internal/SummaryFrameProps.ts';
  import { toExternalLinks } from './_internal/toExternalLinks.ts';
  import { toShowStatsRows } from './_internal/toShowStatsRows.ts';

  const { slug }: { slug: string } = $props();

  const {
    show,
    stats,
    commentsStatus,
    castStatus,
    crew,
    studios,
    seasonsStatus,
    seasonCount,
    progressStatus,
    ratings: showRatings,
    earliestReleaseDate,
    relatedStatus,
    listsStatus,
  } = useShow(fromRune(() => slug));
  const recentEpisodesStatus = useRecentEpisodes(fromRune(() => slug));

  // In from mount, so a #recent-episodes hash finds its block; out once nothing has aired.
  const recentEpisodesSection: ReadonlyArray<AnchoredSection> = $derived(
    $recentEpisodesStatus.kind === 'empty' ? [] : [{
      id: 'recent-episodes',
      label: m.text_sidebar_recent_episodes(),
      content: recentEpisodesContent,
      after: 'overview',
    }],
  );

  // In from mount, so a #seasons hash finds its block; out once the show has no seasons.
  const seasonsSection: ReadonlyArray<AnchoredSection> = $derived(
    $seasonsStatus.kind === 'empty' ? [] : [{
      id: 'seasons',
      label: countText.word({ count: $seasonCount, unit: 'seasons' }),
      count: $seasonCount,
      content: seasonsContent,
      after: 'actors',
    }],
  );

  const media = $derived(
    $show ? toMediaCard({ type: 'show', show: $show }).target : undefined,
  );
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

{#if $show && media}
  <SummaryFrame
    {media}
    pageTitle={m.page_title_show({ title: $show.title })}
    hero={{
      backdrop: $show.cover.url.full,
      title: $show.title,
      year: $show.year,
      certification: $show.certification,
    }}
    poster={{ src: $show.poster.url.thumb, title: $show.title }}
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
    links={toExternalLinks({ ...$show, type: 'show' })}
    cast={$castStatus}
    lists={$listsStatus}
    related={$relatedStatus}
    comments={{
      status: $commentsStatus,
      target: { type: 'show', slug: $show.slug },
    }}
    extra={[...recentEpisodesSection, ...seasonsSection]}
  />
{/if}
