<script lang="ts">
  import CaptionDateTag from '$lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import EpisodeTypeTag from '$lib/components/badges/EpisodeTypeTag.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import MediaFanartCard from '$lib/features/media-card/components/MediaFanartCard.svelte';
  import type { CalendarCardProps } from './CalendarCardProps.ts';

  const { card, isFaded }: CalendarCardProps = $props();
</script>

<!-- No whitespace between tags: Classic spaces them by their margin alone. -->
{#snippet caption()}
  {#if card.tags}
    <EpisodeTypeTag type={card.tags.episodeType} /><CaptionDateTag
      date={card.tags.airsAt}
      pattern="HH:mm"
      swap={false}
    />{#if card.tags.network}<CaptionTag color="generic"
      >{card.tags.network}</CaptionTag>{/if}
  {/if}
{/snippet}

<WatchedFade {isFaded}>
  <MediaFanartCard
    {card}
    fanart={card.fanart}
    caption={card.tags ? caption : undefined}
    variant="logo"
    logo={card.logo}
    isHeartHidden
  />
</WatchedFade>
