<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import SeeMoreLink from '$lib/components/headers/SeeMoreLink.svelte';
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import MineLists from '$lib/features/lists/components/MineLists.svelte';
  import TitleListRow from '$lib/features/lists/components/TitleListRow.svelte';
  import TitleListsEmpty from '$lib/features/lists/components/TitleListsEmpty.svelte';
  import { TITLE_LISTS_TYPE_LABELS } from '$lib/features/lists/TITLE_LISTS_TYPE_LABELS.ts';
  import { useLatePick } from '$lib/features/view-params/stores/useLatePick.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import {
    type BlockListsType,
    BlockListsTypeSchema,
  } from '$lib/requests/models/TitleListsType.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import type { ListsByType } from '../_internal/ListsByType.ts';
  import type { ListsBlockProps } from './ListsBlockProps.ts';

  const BLOCK_ROWS = 3;

  type ShownLists = ListsByType[keyof ListsByType];

  const { status, target, urlOf }: ListsBlockProps = $props();

  const TYPES = BlockListsTypeSchema.options;
  const CHOICES = toChoices(TYPES, TITLE_LISTS_TYPE_LABELS);

  const { pick, select } = useLatePick<BlockListsType>({
    param: 'lists',
    offer: () => {
      if (status.kind !== 'ready') return undefined;

      const hasOfficial = status.data.official.lists.length > 0;
      return { keys: TYPES, fallback: hasOfficial ? 'official' : 'personal' };
    },
  });

  function toMineStatus(
    mine: SectionStatus<ReadonlyArray<MediaListSummary>>,
  ): SectionStatus<ShownLists> {
    if (mine.kind !== 'ready') return mine;

    return { kind: 'ready', data: { lists: mine.data, count: mine.data.length } };
  }

  // The block's own state until it is ready, then the shown type's.
  function toRowsStatus(
    mine: SectionStatus<ReadonlyArray<MediaListSummary>>,
  ): SectionStatus<ShownLists> {
    if (status.kind !== 'ready') return status;
    if (!$pick) return LOADING_STATUS;
    if ($pick.shown === 'me') return toMineStatus(mine);

    const lists = status.data[$pick.shown];
    return lists.lists.length === 0
      ? { kind: 'empty' }
      : { kind: 'ready', data: lists };
  }

  function toShownRows(
    rowsStatus: SectionStatus<ShownLists>,
  ): SectionStatus<ReadonlyArray<MediaListSummary>> {
    if (rowsStatus.kind !== 'ready') return rowsStatus;

    return { kind: 'ready', data: rowsStatus.data.lists.slice(0, BLOCK_ROWS) };
  }
</script>

{#snippet emptyContent()}
  <TitleListsEmpty allHref={urlOf('all')} />
{/snippet}

{#snippet block(rowsStatus: SectionStatus<ShownLists>)}
  {#snippet tools()}
    {#if rowsStatus.kind === 'ready' && $pick}
      {const { count } = $derived(rowsStatus.data)}
      <SeeMoreLink
        href={urlOf($pick.shown)}
        label={count === undefined
        ? m.link_text_lists_see_all()
        : m.link_text_lists_all({
          lists: countText.of({ count, unit: 'listsTitle' }),
        })}
      />
    {/if}
  {/snippet}
  <!-- Rows that load after the block spin in its header, so the menu stays put. -->
  <SectionState
    header={{
      title: m.list_title_popular_lists(),
      tools,
      loading: rowsStatus.kind === 'loading',
    }}
    {status}
    emptyText={m.text_lists_block_empty()}
  >
    {#snippet children(_, titleId)}
      {#if $pick}
        <div class="lists-type-menu">
          <ChoiceMenu
            label={m.label_list_type()}
            prefix={m.button_label_list_type()}
            value={$pick.shown}
            choices={CHOICES}
            onChange={select}
            changed={!$pick.isDefault}
          />
        </div>
      {/if}
      <ListRowsFrame
        status={toShownRows(rowsStatus)}
        empty={emptyContent}
        describedBy={titleId}
      >
        {#snippet row(list)}
          <TitleListRow {list} />
        {/snippet}
      </ListRowsFrame>
    {/snippet}
  </SectionState>
{/snippet}

<div class="trakt-lists-block">
  <!-- One tree for every type, so the menu keeps the focus through a pick. -->
  <MineLists target={$pick?.shown === 'me' ? target : undefined}>
    {#snippet children(mine)}
      {@render block(toRowsStatus(mine))}
    {/snippet}
  </MineLists>
</div>

<style lang="scss">
  .trakt-lists-block {
    .lists-type-menu {
      margin-block-start: var(--gap-s);
    }
  }
</style>
