<script lang="ts">
  import { resolve } from '$app/paths';
  import EpisodeTypeTag from '$lib/components/badges/EpisodeTypeTag.svelte';
  import { hasEpisodeTypeTag } from '$lib/components/badges/hasEpisodeTypeTag.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
  import { useEpisode } from '$lib/features/summary/stores/useEpisode.ts';
  import { episodeSxeLabel } from '$lib/utils/intl/episodeSxeLabel.ts';
  import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import type { EpisodePageProps } from './_internal/EpisodePageProps.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toEpisodeStatsRows } from './_internal/toEpisodeStatsRows.ts';
  import { toExternalLinks } from './_internal/toExternalLinks.ts';
  import { toSwitcherEntries } from './_internal/toSwitcherEntries.ts';

  const { slug, season, episode: episodeNumber }: EpisodePageProps = $props();

  const {
    episode,
    show,
    year,
    backdrop,
    seasonPoster,
    stats,
    commentsStatus,
    crew,
    castStatus,
    ratings: episodeRatings,
    earliestReleaseDate,
    episodes,
    neighbours: episodeNeighbours,
    listsStatus,
  } = useEpisode(
    fromRune(() => ({ slug, season, episode: episodeNumber })),
  );

  const seasonHref = $derived(UrlBuilder.season(slug, season));

  const posterTitle = $derived(seasonLabel(season, $show?.title));

  const media = $derived(
    $episode && $show
      ? toMediaCard({ type: 'episode', episode: $episode, show: $show }).target
      : undefined,
  );
</script>

{#snippet breadcrumb()}
  {#if $show}
    <a href={resolve(UrlBuilder.show(slug))}>{m.text_breadcrumb_show({ show: $show.title })}</a>
    <a href={resolve(seasonHref)}>{seasonLabel(season)}</a>
  {/if}
{/snippet}

{#snippet premiere()}
  {#if $episode}
    <EpisodeTypeTag type={$episode.type} />
  {/if}
{/snippet}

{#if $episode && $show && media}
  {@const sxe = episodeSxeLabel($episode)}
  <!-- The poster is the season's, as Classic's, but its corners rate the page's episode. -->
  <SummaryFrame
    {media}
    pageTitle={$episode.title
    ? m.page_title_episode({ show: $show.title, sxe, title: $episode.title })
    : m.page_title_episode_untitled({ show: $show.title, sxe })}
    hero={{
      backdrop: $backdrop,
      title: $episode.title,
      sxe,
      year: $year,
      yearZoned: true,
      certification: $show.certification,
      breadcrumb,
      premiere: hasEpisodeTypeTag($episode.type) ? premiere : undefined,
    }}
    neighbours={{
      ...$episodeNeighbours,
      previousLabel: m.button_label_previous_episode(),
      nextLabel: m.button_label_next_episode(),
    }}
    poster={{ src: $seasonPoster.src, title: posterTitle, href: seasonHref }}
    stats={$stats}
    ratings={{
      rating: $episodeRatings,
      earliestReleaseDate: $earliestReleaseDate,
    }}
    overview={{
      rows: toEpisodeStatsRows({ episode: $episode, show: $show, crew: $crew }),
      overview: $episode.overview,
    }}
    links={toExternalLinks({
      type: 'episode',
      imdbId: $episode.imdbId,
      tmdbId: $show.tmdbId,
      season: $episode.season,
      episode: $episode.number,
    })}
    switcher={{
      label: m.label_switcher_episode(),
      entries: toSwitcherEntries({
        type: 'episode',
        slug,
        season,
        episodes: $episodes,
        current: episodeNumber,
      }),
    }}
    cast={$castStatus}
    lists={$listsStatus}
    comments={{
      status: $commentsStatus,
      target: {
        type: 'episode',
        slug: $show.slug,
        season: $episode.season,
        episode: $episode.number,
      },
    }}
  />
{/if}
