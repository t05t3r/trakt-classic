<script lang="ts">
  import { resolve } from '$app/paths';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import MineLists from '$lib/features/lists/components/MineLists.svelte';
  import TitleListRow from '$lib/features/lists/components/TitleListRow.svelte';
  import { sortMediaLists } from '$lib/features/lists/sortMediaLists.ts';
  import { TITLE_LISTS_TYPE_LABELS } from '$lib/features/lists/TITLE_LISTS_TYPE_LABELS.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import {
    type MediaListsReading,
    useMediaListsPage,
  } from '$lib/features/summary/stores/useMediaListsPage.ts';
  import { useTitle } from '$lib/features/summary/stores/useTitle.ts';
  import {
    type MediaListsSort,
    MediaListsSortSchema,
  } from '$lib/requests/models/MediaListsSort.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
  import {
    type TitleListsType,
    TitleListsTypeSchema,
  } from '$lib/requests/models/TitleListsType.ts';
  import {
    type HeldReading,
    holdShownReading,
  } from '$lib/sections/lists/holdShownReading.ts';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { toHeldPages } from '$lib/sections/lists/toHeldPages.ts';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { DEFAULT_MEDIA_LISTS_SORT } from '$lib/utils/url/DEFAULT_MEDIA_LISTS_SORT.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import type { Snippet } from 'svelte';
  import PagedColumn from './_internal/PagedColumn.svelte';
  import TitleSubPage from './_internal/TitleSubPage.svelte';
  import type { TitleSubPageInfo } from './_internal/TitleSubPageProps.ts';

  type Lists = ReadonlyArray<MediaListSummary>;

  type ShownValues = Readonly<{
    type: TitleListsType;
    sort: MediaListsSort;
    page: number;
  }>;

  const SORT_LABELS: Readonly<Record<MediaListsSort, () => string>> = {
    popular: m.button_text_sort_popularity,
    likes: m.button_text_sort_reactions,
    comments: m.button_text_sort_comments,
    items: m.button_text_sort_items,
    added: m.button_text_sort_added_date,
    updated: m.button_text_sort_updated_date,
  };

  const TYPE_CHOICES = toChoices(
    TitleListsTypeSchema.options,
    TITLE_LISTS_TYPE_LABELS,
  );

  const SORT_CHOICES = toChoices(MediaListsSortSchema.options, SORT_LABELS);

  const { address, type }: { address: TitleAddress; type: TitleListsType } =
    $props();

  const { title } = useTitle({ address$: fromRune(() => address) });

  const { sort, page, selectSort, read } = useMediaListsPage(() => address);

  const urlOf = (listsType: TitleListsType) =>
    UrlBuilder.titleLists(UrlBuilder.title(address), listsType);

  // The path is built once the push runs, when the page may show another title.
  const pickType = (next: TitleListsType) =>
    pushKeepingSearch(async () => urlOf(next));

  // Mine reads all of its Lists at once, so it sorts them here and has no pages.
  function toMineReading(mine: SectionStatus<Lists>): MediaListsReading {
    const pages = { current: $page, total: undefined };
    if (mine.kind !== 'ready') {
      return {
        status: mine,
        pages,
        itemCount: mine.kind === 'empty' ? 0 : undefined,
      };
    }

    return {
      status: { kind: 'ready', data: sortMediaLists(mine.data, $sort) },
      pages,
      itemCount: mine.data.length,
    };
  }
</script>

{#snippet emptyContent()}
  {m.text_lists_block_empty()}
  {#if type !== 'all'}
    <a class="see-all-lists" href={resolve(urlOf('all'))}>
      {m.link_text_lists_see_all()}
    </a>
  {/if}
{/snippet}

{#snippet frame(
  held: HeldReading<ShownValues, MediaListsReading>,
  info: Snippet<[TitleSubPageInfo]>,
)}
  {@const status = held.section?.status ?? LOADING_STATUS}
  {@const pages = toHeldPages(held)}
  {@const count = held.shown.reading?.itemCount}
  {@const isLoading = held.pending || status.kind === 'loading'}
  {#snippet toolbar(escapeScope: HTMLElement | undefined)}
    <SubnavToolbar host={{ loading: isLoading, escapeScope }}>
      {#snippet start()}
        <PanelChoiceMenu
          label={m.label_list_type()}
          prefix={m.button_label_list_type()}
          value={type}
          choices={TYPE_CHOICES}
          onChange={pickType}
          changed={type !== 'personal'}
        />
      {/snippet}
      {#snippet options()}
        <PanelChoiceMenu
          label={m.label_sort_by()}
          prefix={m.button_label_sort_by()}
          value={$sort}
          choices={SORT_CHOICES}
          onChange={selectSort}
          changed={$sort !== DEFAULT_MEDIA_LISTS_SORT}
          align="end"
        />
      {/snippet}
    </SubnavToolbar>
  {/snippet}
  {#snippet rows()}
    <PagedColumn {pages} busy={isLoading}>
      <ListRowsFrame {status} empty={emptyContent}>
        {#snippet row(list)}
          <TitleListRow {list} />
        {/snippet}
      </ListRowsFrame>
    </PagedColumn>
  {/snippet}
  {@render info({
    entry: {
      id: 'lists',
      label: countText.word({ count, unit: 'listsTitle' }),
      count,
      href: urlOf(type),
      isCurrent: true,
    },
    toolbar,
    content: rows,
  })}
{/snippet}

{#if $title}
  <TitleSubPage title={$title} current={m.page_title_lists()}>
    {#snippet children({ info, media })}
      <!-- One tree for every type, so a pick keeps the rows, and the menu the focus. -->
      <MineLists target={type === 'me' ? media : undefined}>
        {#snippet children(mine)}
          <ListReader
            values={type === 'me' ? undefined : { type, sort: $sort, page: $page }}
            {read}
          >
            {#snippet children(reading, key)}
              <ReadingHold
                live={type === 'me' ? toMineReading(mine) : reading}
                values={{ type, sort: $sort, page: $page }}
                {key}
                hold={holdShownReading}
              >
                {#snippet children(held: HeldReading<ShownValues, MediaListsReading>)}
                  {@render frame(held, info)}
                {/snippet}
              </ReadingHold>
            {/snippet}
          </ListReader>
        {/snippet}
      </MineLists>
    {/snippet}
  </TitleSubPage>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .see-all-lists {
    @include content-link-style($underlined: true);

    font-style: normal;
  }
</style>
