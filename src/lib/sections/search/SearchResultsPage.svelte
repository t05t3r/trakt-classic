<script lang="ts">
  import { page as currentPage } from '$app/state';
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import { toPageSteps } from '$lib/components/pagination/toPageSteps.ts';
  import { useWatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import { toEmptyViewText } from '$lib/features/filters/toEmptyViewText.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import { isMediaSearchType } from '$lib/features/search/isMediaSearchType.ts';
  import { useRecentSearches } from '$lib/features/search/stores/useRecentSearches.ts';
  import { useSearchParams } from '$lib/features/search/stores/useSearchParams.ts';
  import {
    type SearchResultsReading,
    useSearchResults,
  } from '$lib/features/search/stores/useSearchResults.ts';
  import {
    type SearchResultsValues,
    toResultsValues,
  } from '$lib/features/search/toResultsValues.ts';
  import { toSearchLink } from '$lib/features/search/toSearchLink.ts';
  import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
  import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import type { PagedValues } from '$lib/sections/lists/holdPagedCounts.ts';
  import {
    type HeldCounts,
    holdSettledCounts,
  } from '$lib/sections/lists/holdSettledCounts.ts';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
  import SearchFrame from './_internal/SearchFrame.svelte';
  import SearchListsMenu from './_internal/SearchListsMenu.svelte';
  import SearchResults from './_internal/SearchResults.svelte';
  import type { SearchResultsPageProps } from './SearchResultsPageProps.ts';

  const { type }: SearchResultsPageProps = $props();

  const {
    query,
    listsType,
    page,
    setQuery,
    setListsType,
    setType,
    replacePage,
  } = useSearchParams();
  const { states, set: setStates } = useWatchedFilter();
  const { add } = useRecentSearches();

  // Undefined shows the prompt.
  const values = $derived(
    toResultsValues({
      type,
      query: $query,
      listsType: $listsType,
      page: $page,
    }),
  );
  const term = $derived(values?.term);
  const popular = $derived(values?.popular);
  const isMedia = $derived(isMediaSearchType(type));

  // Derived, so a new data object with the same type adds no removed term back.
  const loadedType = $derived(type);

  $effect(() => {
    if (term) add({ term, type: loadedType });
  });

  const read = (current: SearchResultsValues) =>
    useSearchResults({ values: current, states, replacePage });

  const hrefOf = (target: number) =>
    toSearchLink({
      type,
      listsType: $listsType,
      query: $query,
      page: target,
      url: currentPage.url,
    }).href;

  // The URL replace keeps the scroll, so the page goes to the top before it.
  const sendTerm = (sent: string) => {
    window.scrollTo(0, 0);
    void setQuery(sent);
  };

  const pickListsType = (picked: ApiListsType) => {
    window.scrollTo(0, 0);
    void setListsType(picked);
  };

  const toEmptyText = (reading: SearchResultsReading | undefined) => {
    if (!term) return m.text_search_prompt();

    return toEmptyViewText({
      // The eye is on the media types only.
      reading: reading?.kind === 'media' ? reading : undefined,
      own: m.text_search_empty({ query: term }),
    });
  };
</script>

<PageTitle
  title={term
    ? m.page_title_search_results({ query: term })
    : m.page_title_search()}
/>

{#snippet listsMenu()}
  <SearchListsMenu value={$listsType} onChange={pickListsType} />
{/snippet}

<ListReader {values} {read}>
  {#snippet children(reading, key)}
    <ReadingHold
      live={reading}
      values={values ?? { page: FIRST_PAGE }}
      {key}
      hold={holdSettledCounts}
    >
      {#snippet children({
        live,
        counts,
      }: HeldCounts<PagedValues, SearchResultsReading>)}
        {const results = $derived(
          live ?? (values && { kind: values.kind, status: LOADING_STATUS }),
        )}
        {const steps = $derived(toPageSteps({ pages: counts.pages, hrefOf }))}
        <!-- No spread of the steps: with one, a page change wipes the typed text. -->
        <SearchFrame
          {type}
          query={$query}
          count={popular ? undefined : toPaginatedMeta(counts.meta)?.itemCount}
          onTypeChange={setType}
          onQueryChange={sendTerm}
          prev={popular ? undefined : steps.prev}
          next={popular ? undefined : steps.next}
          loading={results?.status.kind === 'loading'}
          eye={isMedia
          ? { states: $states, onChange: setStates }
          : undefined}
          controls={popular ? listsMenu : undefined}
        >
          {#if results}
            <SearchResults {results} {steps} emptyText={toEmptyText(live)} />
          {:else}
            <EmptyState>{m.text_search_prompt()}</EmptyState>
          {/if}
        </SearchFrame>
      {/snippet}
    </ReadingHold>
  {/snippet}
</ListReader>
