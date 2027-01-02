<script lang="ts">
  import CountButton from '#lib/components/buttons/CountButton.svelte';
  import ItemCountStat from '#lib/components/stats/ItemCountStat.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useListLike } from '#lib/features/media-actions/stores/useListLike.ts';
  import { fromRune } from '#lib/utils/store/fromRune.svelte.ts';
  import IconThumbUp from '@tabler/icons-svelte/icons/thumb-up';
  import IconThumbUpFilled from '@tabler/icons-svelte/icons/thumb-up-filled';
  import type { ListSocialStatsProps } from './ListSocialStatsProps.ts';

  const { counts, variant }: ListSocialStatsProps = $props();

  // Keyed by its List at every caller, so the store made here serves the stats' whole life.
  // svelte-ignore state_referenced_locally
  const { isLiked, isReadFailed, likeCount, isUpdating, like, unlike } = useListLike({
    id: counts.id,
    likeCount: fromRune(() => counts.likeCount),
  });

  const Thumb = $derived($isLiked ? IconThumbUpFilled : IconThumbUp);

  const toggle = $derived({
    hint: $isLiked ? m.tooltip_text_unlike_list() : m.tooltip_text_like_list(),
    pressed: $isLiked,
    busy: $isUpdating,
    isInert: $isLiked === undefined && !$isReadFailed,
    onToggle: () => void ($isLiked ? unlike() : like()),
  });
</script>

{#if variant === 'row'}
  <CountButton count={$likeCount} unit="likes" label={m.text_lists_likes()} {toggle} hasWord>
    {#snippet glyph()}<Thumb />{/snippet}
  </CountButton>
{:else}
  <ItemCountStat itemCount={$likeCount} unit="likes" icon={Thumb} size="lg" {...toggle} />
{/if}
