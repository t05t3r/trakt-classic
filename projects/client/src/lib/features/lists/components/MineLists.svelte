<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import type {
    NeverEmptyStatus,
    SectionStatus,
  } from '$lib/components/feedback/SectionStatus.ts';
  import { usePersonalLists } from '$lib/features/media-actions/stores/usePersonalLists.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import type { TargetId } from '$lib/requests/models/TargetId.ts';
  import type { Snippet } from 'svelte';
  import { useMineLists } from '../stores/useMineLists.ts';

  type Lists = ReadonlyArray<MediaListSummary>;

  type MineListsProps = {
    // Nothing is read while it is undefined.
    target: TargetId | undefined;
    children: Snippet<[SectionStatus<Lists>]>;
  };

  const { target, children: content }: MineListsProps = $props();

  function toHeldValues(lists: SectionStatus<Lists> | undefined) {
    if (!target || lists?.kind !== 'ready') return undefined;

    // Only what a read uses, so a refetch of the title's other fields starts none.
    const { type, id } = target;
    return { ids: lists.data.map((list) => list.id), target: { type, id } };
  }

  // The live Lists, so a refetch's likes and counts show without a new read of their items.
  function toMineStatus(
    lists: SectionStatus<Lists> | undefined,
    held: NeverEmptyStatus<ReadonlySet<number>> | undefined,
  ): SectionStatus<Lists> {
    if (lists === undefined) return LOADING_STATUS;
    if (lists.kind !== 'ready') return lists;
    if (held === undefined) return LOADING_STATUS;
    if (held.kind !== 'ready') return held;

    const mine = lists.data.filter(({ id }) => held.data.has(id));
    return mine.length === 0 ? { kind: 'empty' } : { kind: 'ready', data: mine };
  }
</script>

<!-- Read through a reader, so the viewer's Lists are let go once the target is. -->
<ListReader
  values={target && 'lists'}
  read={() => usePersonalLists().status}
>
  {#snippet children(lists)}
    <ListReader values={toHeldValues(lists)} read={useMineLists}>
      {#snippet children(held)}
        {@render content(toMineStatus(lists, held))}
      {/snippet}
    </ListReader>
  {/snippet}
</ListReader>
