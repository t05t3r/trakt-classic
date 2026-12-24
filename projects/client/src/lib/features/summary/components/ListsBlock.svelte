<script lang="ts">
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import SeeMoreLink from '$lib/components/headers/SeeMoreLink.svelte';
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import MineLists from '$lib/features/lists/components/MineLists.svelte';
  import TitleListRow from '$lib/features/lists/components/TitleListRow.svelte';
  import { TITLE_LISTS_TYPE_LABELS } from '$lib/features/lists/TITLE_LISTS_TYPE_LABELS.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import type { ListsByType } from '../_internal/ListsByType.ts';
  import { type BlockListsType, useListsType } from '../stores/useListsType.ts';
  import type { ListsBlockProps } from './ListsBlockProps.ts';

  const BLOCK_ROWS = 3;

  type ShownLists = ListsByType[keyof ListsByType];

  const { status, target, urlOf }: ListsBlockProps = $props();

  const { types, pick, select } = useListsType();

  const CHOICES = toChoices(types, TITLE_LISTS_TYPE_LABELS);

  const fallback = $derived(
    status.kind === 'ready' && status.data.official.lists.length > 0
      ? 'official'
      : 'personal',
  );
  const shown = $derived($pick ?? fallback);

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
    if (shown === 'me') return toMineStatus(mine);

    const lists = status.data[shown];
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

{#snippet block(rowsStatus: SectionStatus<ShownLists>)}
  {#snippet tools()}
    {#if rowsStatus.kind === 'ready'}
      {@const { count } = rowsStatus.data}
      <SeeMoreLink
        href={urlOf(shown)}
        label={count === undefined
        ? m.link_text_lists_see_all()
        : m.link_text_lists_all({
          lists: countText.of({ count, unit: 'lists' }),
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
      <div class="lists-type-menu">
        <ChoiceMenu
          label={m.label_list_type()}
          triggerLabel={(type) => m.button_label_list_type({ type })}
          value={shown}
          choices={CHOICES}
          onChange={(type: BlockListsType) => select(type, fallback)}
          changed={shown !== fallback}
        />
      </div>
      <ListRowsFrame
        status={toShownRows(rowsStatus)}
        empty={m.text_lists_block_empty()}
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
  <MineLists
    target={status.kind === 'ready' && shown === 'me' ? target : undefined}
  >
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
