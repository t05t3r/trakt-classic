<script lang="ts">
  import CaptionDateTag from '$lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import MediaFanartCard from '$lib/features/media-card/components/MediaFanartCard.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import type { DiscoverCardProps } from './DiscoverCardProps.ts';

  const { card, isFaded, droppedAt, hide }: DiscoverCardProps = $props();
</script>

<!-- No whitespace between tags: Classic spaces them by their margin alone. -->
{#snippet caption()}
  {#if card.caption?.kind === 'watchers'}
    <CaptionTag>
      {m.text_caption_watchers({ count: toGroupedNumber(card.caption.count) })}
    </CaptionTag>{#if card.caption.plays !== undefined}<CaptionTag
        color="generic"
      >
        {m.text_caption_plays({ count: toGroupedNumber(card.caption.plays) })}
      </CaptionTag>
    {/if}
  {:else if card.caption?.kind === 'favorited'}
    <CaptionTag color="favorite">
      {m.text_caption_favorited({
        count: toGroupedNumber(card.caption.count),
      })}
    </CaptionTag>
  {:else if card.caption?.kind === 'revenue'}
    <CaptionTag>
      {m.text_caption_revenue({ amount: toGroupedNumber(card.caption.amount) })}
    </CaptionTag>
  {:else if card.caption?.kind === 'lists'}
    <CaptionTag color="list">
      {m.text_caption_lists({ count: toGroupedNumber(card.caption.count) })}
    </CaptionTag><CaptionDateTag
      date={card.caption.releasedAt}
      pattern="d MMMM yyyy"
      swap={false}
    />
  {/if}
{/snippet}

<WatchedFade {isFaded}>
  <MediaFanartCard
    {card}
    fanart={card.fanart}
    caption={card.caption ? caption : undefined}
    favorite
    {hide}
    {droppedAt}
  />
</WatchedFade>
