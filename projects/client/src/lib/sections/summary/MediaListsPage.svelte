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
  import { toTargetKey } from '$lib/features/media-actions/toTargetKey.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import {
    type MediaListsReading,
    useMediaListsPage,
  } from '$lib/features/summary/stores/useMediaListsPage.ts';
  import {
    type MediaListsSort,
    MediaListsSortSchema,
  } from '$lib/requests/models/MediaListsSort.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import {
    type TitleListsType,
    TitleListsTypeSchema,
  } from '$lib/requests/models/TitleListsType.ts';
  import {
    type HeldReading,
    holdShownReading,
  } from '$lib/sections/lists/holdShownReading.ts';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import ListPagination from '$lib/sections/lists/ListPagination.svelte';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { DEFAULT_MEDIA_LISTS_SORT } from '$lib/utils/url/DEFAULT_MEDIA_LISTS_SORT.ts';
  import type { MediaListsPageProps } from './MediaListsPageProps.ts';
  import MobilePoster from './MobilePoster.svelte';
  import SummaryHero from './SummaryHero.svelte';
  import SummaryInfo from './SummaryInfo.svelte';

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

  const { head, type, listsQueryOf, urlOf }: MediaListsPageProps = $props();

  // Reads the prop at each call, so a new title's reads use its own query.
  const { sort, page, selectSort, read } = useMediaListsPage({
    listsQueryOf: (values) => listsQueryOf(values),
  });

  const ratingTarget = $derived({ type: head.media.type, id: head.media.id });

  let root: HTMLElement | undefined = $state();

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

  // The rows shown keep their count and pagers, even where the read on its way may change them.
  function toPages(
    { section, shown }: HeldReading<ShownValues, MediaListsReading>,
  ): MediaListsReading['pages'] | undefined {
    if (section?.status.kind !== 'ready') return undefined;

    const { current, total } = section.pages;
    return { current, total: total ?? shown.reading?.pages.total };
  }
</script>

<PageTitle title={m.page_title_title_lists({ media: head.pageTitle })} />

{#snippet mobilePoster()}
  <MobilePoster {...head.poster} {ratingTarget} />
{/snippet}

{#snippet emptyContent()}
  {m.text_lists_block_empty()}
  {#if type !== 'all'}
    <a class="see-all-lists" href={resolve(urlOf('all'))}>
      {m.link_text_lists_see_all()}
    </a>
  {/if}
{/snippet}

{#snippet frame(held: HeldReading<ShownValues, MediaListsReading>)}
  {@const status = held.section?.status ?? LOADING_STATUS}
  {@const pages = toPages(held)}
  {@const count = held.shown.reading?.itemCount}
  {@const isLoading = held.pending || status.kind === 'loading'}
  {#snippet toolbar()}
    <SubnavToolbar host={{ loading: isLoading, escapeScope: root }}>
      {#snippet start()}
        <PanelChoiceMenu
          label={m.label_list_type()}
          triggerLabel={(label) => m.button_label_list_type({ type: label })}
          value={type}
          choices={TYPE_CHOICES}
          onChange={pickType}
          changed={type !== 'personal'}
        />
      {/snippet}
      {#snippet options()}
        <PanelChoiceMenu
          label={m.label_sort_by()}
          triggerLabel={(label) => m.button_label_sort_by({ sort: label })}
          value={$sort}
          choices={SORT_CHOICES}
          onChange={selectSort}
          changed={$sort !== DEFAULT_MEDIA_LISTS_SORT}
        />
      {/snippet}
    </SubnavToolbar>
  {/snippet}
  {#snippet rows()}
    <div aria-busy={isLoading}>
      {#if pages}
        <ListPagination {pages} position="top" />
      {/if}
      <ListRowsFrame {status} empty={emptyContent}>
        {#snippet row(list)}
          <TitleListRow {list} />
        {/snippet}
      </ListRowsFrame>
      {#if pages}
        <ListPagination {pages} position="bottom" />
      {/if}
    </div>
  {/snippet}
  <SummaryInfo
    poster={{ ...head.poster, ratingTarget }}
    links={head.links}
    sections={[{
      id: 'lists',
      label: countText.word({ count, unit: 'lists' }),
      count,
      href: urlOf(type),
      content: rows,
    }]}
    activeId="lists"
    band={toolbar}
  />
{/snippet}

<div class="trakt-media-lists-page" bind:this={root}>
  <SummaryHero {...head.hero} poster={mobilePoster} />
  <!-- The values name no title, so another title needs a new reader and holds no rows. -->
  {#key toTargetKey(head.media.type, head.media.id)}
    <!-- One tree for every type, so a pick keeps the rows, and the menu the focus. -->
    <MineLists target={type === 'me' ? head.media : undefined}>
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
                {@render frame(held)}
              {/snippet}
            </ReadingHold>
          {/snippet}
        </ListReader>
      {/snippet}
    </MineLists>
  {/key}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-media-lists-page {
    // The last row ends at its divider, so the bottom pagination parts from it.
    --list-pagination-bottom-offset: var(--ni-20);

    .see-all-lists {
      @include content-link-style($underlined: true);

      font-style: normal;
    }
  }
</style>
