<script lang="ts">
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { useListLike } from '$lib/features/media-actions/stores/useListLike.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import IconMessageCircleFilled from '@tabler/icons-svelte/icons/message-circle-filled';
  import IconThumbUp from '@tabler/icons-svelte/icons/thumb-up';
  import IconThumbUpFilled from '@tabler/icons-svelte/icons/thumb-up-filled';
  import type { ListSocialStatsProps } from './ListSocialStatsProps.ts';

  const { counts, labelShown }: ListSocialStatsProps = $props();

  // Keyed by its List at every caller, so the store made here serves the stats' whole life.
  // svelte-ignore state_referenced_locally
  const { isLiked, isReadFailed, likeCount, isUpdating, like, unlike } =
    useListLike({
      id: counts.id,
      likeCount: fromRune(() => counts.likeCount),
    });

  const toggle = () => void ($isLiked ? unlike() : like());
</script>

<ItemCountStat
  itemCount={$likeCount}
  unit="likes"
  icon={$isLiked ? IconThumbUpFilled : IconThumbUp}
  size="lg"
  {labelShown}
  hint={$isLiked ? m.tooltip_text_unlike_list() : m.tooltip_text_like_list()}
  pressed={$isLiked}
  busy={$isUpdating}
  isInert={$isLiked === undefined && !$isReadFailed}
  onToggle={toggle}
/>
{#if counts.allowComments && counts.commentCount > 0}
  <ItemCountStat
    itemCount={counts.commentCount}
    unit="commentsTitle"
    icon={IconMessageCircleFilled}
    size="lg"
    {labelShown}
  />
{/if}
