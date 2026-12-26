<script lang="ts">
  import CaptionDateTag from '$lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import MediaFanartCard from '$lib/features/media-card/components/MediaFanartCard.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';
  import type { DiscoverCardProps } from './DiscoverCardProps.ts';

  const { card, isFaded, droppedAt, hide }: DiscoverCardProps = $props();
</script>

<!-- No whitespace between tags: Classic spaces them by their margin alone. -->
{#snippet caption()}
  {#if card.caption?.kind === 'watchers'}
    <CaptionTag>
      {countText.of({ count: card.caption.count, unit: 'watchers' })}
    </CaptionTag>{#if card.caption.plays !== undefined}<CaptionTag
        color="generic"
      >
        {countText.of({ count: card.caption.plays, unit: 'plays' })}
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
      {countText.of({ count: card.caption.count, unit: 'lists' })}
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
