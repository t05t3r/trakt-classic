<script lang="ts">
  import { useMovie } from '#lib/features/summary/stores/useMovie.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import SummaryFrame from './_internal/SummaryFrame.svelte';
  import { toMovieStatsRows } from './_internal/toMovieStatsRows.ts';
  import { toTitleHead } from './_internal/toTitleHead.ts';

  const { slug }: { slug: string } = $props();

  const {
    movie,
    collection,
    stats,
    commentsStatus,
    peopleStatus,
    crew,
    studios,
    ratings: movieRatings,
    earliestReleaseDate,
    relatedStatus,
    listsStatus,
    listsCount,
  } = useMovie(fromRune(() => slug));

  const address = $derived({ type: 'movie', slug } as const);

  const title = $derived(
    $movie
      ? toTitleHead({
          type: 'movie',
          address,
          entry: $movie,
          collection: $collection,
        })
      : undefined,
  );
</script>

{#if $movie && title}
  <SummaryFrame
    {...title.head}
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
    people={$peopleStatus}
    lists={{
      status: $listsStatus,
      count: $listsCount,
    }}
    related={$relatedStatus}
    comments={{ status: $commentsStatus, target: address }}
  />
{/if}
