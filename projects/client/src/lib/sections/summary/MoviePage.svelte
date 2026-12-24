<script lang="ts">
  import { useMovie } from '$lib/features/summary/stores/useMovie.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toMovieHead } from './_internal/toMovieHead.ts';
  import { toMovieStatsRows } from './_internal/toMovieStatsRows.ts';

  const { slug }: { slug: string } = $props();

  const {
    movie,
    collection,
    stats,
    commentsStatus,
    castStatus,
    crew,
    studios,
    ratings: movieRatings,
    earliestReleaseDate,
    relatedStatus,
    listsStatus,
    listsCount,
  } = useMovie(fromRune(() => slug));

  const head = $derived(
    $movie ? toMovieHead({ movie: $movie, collection: $collection }) : undefined,
  );
</script>

{#if $movie && head}
  <SummaryFrame
    {...head}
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
    cast={$castStatus}
    lists={{
      status: $listsStatus,
      urlOf: (type) => UrlBuilder.titleLists(UrlBuilder.movie(slug), type),
      count: $listsCount,
    }}
    related={$relatedStatus}
    comments={{
      status: $commentsStatus,
      target: { type: 'movie', slug: $movie.slug },
    }}
  />
{/if}
