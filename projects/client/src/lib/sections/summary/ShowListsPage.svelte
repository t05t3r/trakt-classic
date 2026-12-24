<script lang="ts">
  import { useShow } from '$lib/features/summary/stores/useShow.ts';
  import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
  import { showListsQuery } from '$lib/requests/queries/shows/showListsQuery.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { toShowHead } from './_internal/toShowHead.ts';
  import { toListsPageHead } from './_internal/toListsPageHead.ts';
  import MediaListsPage from './MediaListsPage.svelte';

  const { slug, type }: { slug: string; type: TitleListsType } = $props();

  const { show } = useShow(fromRune(() => slug));

  const titleHref = $derived(UrlBuilder.show(slug));

  const head = $derived(
    $show &&
      toListsPageHead({
        head: toShowHead({ show: $show }),
        titleHref,
      }),
  );
</script>

{#if head}
  <MediaListsPage
    {head}
    {type}
    listsQueryOf={(params) => showListsQuery({ slug, ...params })}
    urlOf={(next) => UrlBuilder.titleLists(titleHref, next)}
  />
{/if}
