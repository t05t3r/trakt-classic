<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import type { PrevNextNavProps } from '$lib/components/pagination/PrevNextNavProps.ts';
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
  import ListReader from '$lib/sections/lists/ListReader.svelte';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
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

  const toSteps = (
    { current, total }: DiscoverListReading['pages'],
  ): PrevNextNavProps => ({
    prev: {
      href: current > FIRST_PAGE ? $pageHref(current - 1) : null,
      label: m.button_label_previous_page(),
    },
    next: {
      href: total !== undefined && current < total
        ? $pageHref(current + 1)
        : null,
      label: m.button_label_next_page(),
    },
  });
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
          steps={toSteps(counts.pages)}
          eye={{ value: $watched, onValueChange: setWatched }}
          onPeriodChange={setPeriod}
        />
      {/snippet}
    </ReadingHold>
  {/snippet}
</ListReader>
