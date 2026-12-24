<script lang="ts">
  import { useEpisode } from '$lib/features/summary/stores/useEpisode.ts';
  import { episodeListsQuery } from '$lib/requests/queries/episode/episodeListsQuery.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { toEpisodeHead } from './_internal/toEpisodeHead.ts';
  import { toListsPageHead } from './_internal/toListsPageHead.ts';
  import type { EpisodeListsPageProps } from './EpisodeListsPageProps.ts';
  import MediaListsPage from './MediaListsPage.svelte';

  const { slug, season, episode: number, type }: EpisodeListsPageProps = $props();

  const { episode, show, year, backdrop, seasonPoster } = useEpisode(
    fromRune(() => ({ slug, season, episode: number })),
  );

  const titleHref = $derived(UrlBuilder.episode(slug, season, number));

  const head = $derived(
    $episode && $show &&
      toListsPageHead({
        head: toEpisodeHead({
          slug,
          season,
          show: $show,
          episode: $episode,
          year: $year,
          backdrop: $backdrop,
          poster: $seasonPoster.src,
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
      episodeListsQuery({ slug, season, episode: number, ...params })}
    urlOf={(next) => UrlBuilder.titleLists(titleHref, next)}
  />
{/if}
