<script lang="ts">
  import { resolve } from '$app/paths';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
  import { useMovie } from '$lib/features/summary/stores/useMovie.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toExternalLinks } from './_internal/toExternalLinks.ts';
  import { toMovieStatsRows } from './_internal/toMovieStatsRows.ts';

  const { slug }: { slug: string } = $props();

  const {
    movie,
    officialList,
    stats,
    commentsStatus,
    castStatus,
    crew,
    studios,
    ratings: movieRatings,
    earliestReleaseDate,
    relatedStatus,
    listsStatus,
  } = useMovie(fromRune(() => slug));

  const media = $derived(
    $movie ? toMediaCard({ type: 'movie', movie: $movie }).target : undefined,
  );
</script>

{#snippet officialListCrumb()}
  {#if $officialList}
    <a href={resolve(UrlBuilder.lists.official($officialList.slug))}>{$officialList.name}</a>
  {/if}
{/snippet}

{#if $movie && media}
  <SummaryFrame
    {media}
    pageTitle={$movie.year == null
    ? $movie.title
    : m.page_title_movie({ title: $movie.title, year: $movie.year })}
    hero={{
      backdrop: $movie.cover.url.full,
      title: $movie.title,
      year: $movie.year,
      certification: $movie.certification,
      breadcrumb: $officialList ? officialListCrumb : undefined,
    }}
    poster={{ src: $movie.poster.url.thumb, title: $movie.title }}
    stats={$stats}
    ratings={{
      rating: $movieRatings,
      earliestReleaseDate: $earliestReleaseDate,
    }}
    overview={{
      rows: toMovieStatsRows({ movie: $movie, crew: $crew, studios: $studios }),
      tagline: $movie.tagline,
      overview: $movie.overview,
      trailer: $movie.trailer,
    }}
    links={toExternalLinks({ ...$movie, type: 'movie' })}
    cast={$castStatus}
    lists={$listsStatus}
    related={$relatedStatus}
    comments={{
      status: $commentsStatus,
      target: { type: 'movie', slug: $movie.slug },
    }}
  />
{/if}
