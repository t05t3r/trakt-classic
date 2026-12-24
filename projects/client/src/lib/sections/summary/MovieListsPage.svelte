<script lang="ts">
  import { useMovie } from '$lib/features/summary/stores/useMovie.ts';
  import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
  import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { toMovieHead } from './_internal/toMovieHead.ts';
  import { toListsPageHead } from './_internal/toListsPageHead.ts';
  import MediaListsPage from './MediaListsPage.svelte';

  const { slug, type }: { slug: string; type: TitleListsType } = $props();

  const { movie, collection } = useMovie(fromRune(() => slug));

  const titleHref = $derived(UrlBuilder.movie(slug));

  const head = $derived(
    $movie &&
      toListsPageHead({
        head: toMovieHead({ movie: $movie, collection: $collection }),
        titleHref,
      }),
  );
</script>

{#if head}
  <MediaListsPage
    {head}
    {type}
    listsQueryOf={(params) => movieListsQuery({ slug, ...params })}
    urlOf={(next) => UrlBuilder.titleLists(titleHref, next)}
  />
{/if}
