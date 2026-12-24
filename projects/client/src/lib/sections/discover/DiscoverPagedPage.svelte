<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import { toPageSteps } from '$lib/components/pagination/toPageSteps.ts';
  import {
    type DiscoverListReading,
    type DiscoverListValues,
    useDiscoverList,
  } from '$lib/features/discover/stores/useDiscoverList.ts';
  import { useDiscoverParams } from '$lib/features/discover/stores/useDiscoverParams.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import {
    type HeldCounts,
    holdSettledCounts,
  } from '$lib/sections/lists/holdSettledCounts.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import DiscoverListPage from './DiscoverListPage.svelte';
  import type { DiscoverPagedPageProps } from './DiscoverPagedPageProps.ts';

  const { view }: DiscoverPagedPageProps = $props();

  const {
    page,
    replacePage,
    watched,
    hidesWatched,
    setWatched,
    setPeriod,
    pageHref,
  } = useDiscoverParams(fromRune(() => view));

  const values = $derived({
    view,
    page: $page,
    hidesWatched: $hidesWatched,
  });

  const read = (current: DiscoverListValues) =>
    useDiscoverList({ values: current, watched, replacePage });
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
          emptyText={m.text_discover_empty_list()}
          steps={toPageSteps({ pages: counts.pages, hrefOf: $pageHref })}
          eye={{ value: $watched, onValueChange: setWatched }}
          onPeriodChange={setPeriod}
        />
      {/snippet}
    </ReadingHold>
  {/snippet}
</ListReader>
