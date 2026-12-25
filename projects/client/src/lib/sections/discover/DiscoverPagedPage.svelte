<script lang="ts">
  import { page as currentPage } from '$app/state';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import { toPageSteps } from '$lib/components/pagination/toPageSteps.ts';
  import {
    type DiscoverListReading,
    type DiscoverListValues,
    useDiscoverList,
  } from '$lib/features/discover/stores/useDiscoverList.ts';
  import { useDiscoverParams } from '$lib/features/discover/stores/useDiscoverParams.ts';
  import { toEmptyViewText } from '$lib/features/filters/toEmptyViewText.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import {
    type HeldCounts,
    holdSettledCounts,
  } from '$lib/sections/lists/holdSettledCounts.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { toHrefKeepingSearch } from '$lib/utils/url/toHrefKeepingSearch.ts';
  import { toPageSearch } from '$lib/utils/url/toPageSearch.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import DiscoverListPage from './DiscoverListPage.svelte';
  import type { DiscoverPagedPageProps } from './DiscoverPagedPageProps.ts';

  const { view }: DiscoverPagedPageProps = $props();

  const {
    page,
    replacePage,
    states,
    watched,
    hidesWatched,
    setWatched,
    setPeriod,
  } = useDiscoverParams(fromRune(() => view));

  const values = $derived({
    view,
    page: $page,
    hidesWatched: $hidesWatched,
  });

  const hrefOf = (target: number) =>
    toHrefKeepingSearch({
      url: currentPage.url,
      path: UrlBuilder.discoverList(view),
      params: toPageSearch(target),
    });

  const read = (current: DiscoverListValues) =>
    useDiscoverList({ values: current, states, replacePage });
</script>

<ListReader {values} {read}>
  {#snippet children(reading, key)}
    <ReadingHold live={reading} {values} {key} hold={holdSettledCounts}>
      {#snippet children({
        live,
        counts,
      }: HeldCounts<DiscoverListValues, DiscoverListReading>)}
        <DiscoverListPage
          {view}
          meta={counts.meta}
          status={live?.status ?? LOADING_STATUS}
          emptyText={toEmptyViewText({
            reading: live,
            own: m.text_discover_empty_list(),
          })}
          steps={toPageSteps({ pages: counts.pages, hrefOf })}
          eye={{ value: $watched, onValueChange: setWatched }}
          onPeriodChange={setPeriod}
        />
      {/snippet}
    </ReadingHold>
  {/snippet}
</ListReader>
