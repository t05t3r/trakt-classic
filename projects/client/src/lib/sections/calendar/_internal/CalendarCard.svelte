<script lang="ts">
  import CaptionDateTag from '$lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import EpisodeTypeTag from '$lib/components/badges/EpisodeTypeTag.svelte';
  import MediaFanartCard from '$lib/features/media-card/components/MediaFanartCard.svelte';
  import type { CalendarCardProps } from './CalendarCardProps.ts';

  const { card, isFaded }: CalendarCardProps = $props();
</script>

{#snippet caption()}
  {#if card.tags}
    <EpisodeTypeTag type={card.tags.episodeType} />
    <CaptionDateTag date={card.tags.airsAt} pattern="HH:mm" swap={false} />
    {#if card.tags.network}
      <CaptionTag color="generic">{card.tags.network}</CaptionTag>
    {/if}
  {/if}
{/snippet}

<div class="trakt-calendar-card" class:is-faded={isFaded}>
  <MediaFanartCard
    {card}
    fanart={card.fanart}
    caption={card.tags ? caption : undefined}
    variant="logo"
    logo={card.logo}
    isHeartHidden
  />
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-calendar-card.is-faded {
    @include watched-fade;
  }
</style>
