<script lang="ts">
  import { useSeason } from '$lib/features/summary/stores/useSeason.ts';
  import { showSeasonListsQuery } from '$lib/requests/queries/shows/showSeasonListsQuery.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { toSeasonHead } from './_internal/toSeasonHead.ts';
  import { toListsPageHead } from './_internal/toListsPageHead.ts';
  import type { SeasonListsPageProps } from './SeasonListsPageProps.ts';
  import MediaListsPage from './MediaListsPage.svelte';

  const { slug, season: number, type }: SeasonListsPageProps = $props();

  const { season, show, year, poster } = useSeason(
    fromRune(() => ({ slug, season: number })),
  );

  const titleHref = $derived(UrlBuilder.season(slug, number));

  const head = $derived(
    $season && $show &&
      toListsPageHead({
        head: toSeasonHead({
          slug,
          number,
          show: $show,
          season: $season,
          year: $year,
          poster: $poster,
        }),
        titleHref,
      }),
  );
</script>

{#if head}
  <MediaListsPage
    {head}
    {type}
    listsQueryOf={(params) =>
      showSeasonListsQuery({ slug, season: number, ...params })}
    urlOf={(next) => UrlBuilder.titleLists(titleHref, next)}
  />
{/if}
