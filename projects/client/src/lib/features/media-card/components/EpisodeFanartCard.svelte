<script lang="ts">
  import CaptionDateTag from '$lib/components/badges/CaptionDateTag.svelte';
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import EpisodeTypeTag from '$lib/components/badges/EpisodeTypeTag.svelte';
  import { toEpisodeScreenshot } from '$lib/features/media-card/toEpisodeScreenshot.ts';
  import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
  import { toHumanMinutes } from '$lib/utils/formatting/date/toHumanMinutes.ts';
  import { toEpisodeRuntime } from '$lib/utils/media/toEpisodeRuntime.ts';
  import type { EpisodeFanartCardProps } from './EpisodeFanartCardProps.ts';
  import MediaFanartCard from './MediaFanartCard.svelte';

  const {
    show,
    episode,
    withRuntime = false,
    showLine = 'never',
  }: EpisodeFanartCardProps = $props();

  const card = $derived(toMediaCard({ type: 'episode', show, episode }));
  const screenshot = $derived(toEpisodeScreenshot({ show, episode }));
  const runtime = $derived(toEpisodeRuntime({ episode, show }));
</script>

<!-- No whitespace between tags: Classic spaces them by their margin alone. -->
{#snippet caption()}
  <EpisodeTypeTag type={episode.type} /><CaptionDateTag
    date={episode.airDate}
    pattern="d MMM yyyy HH:mm"
  />{#if withRuntime && runtime > 0}<CaptionTag color="generic">{
        toHumanMinutes(runtime)
      }</CaptionTag>{/if}
{/snippet}

<MediaFanartCard {card} fanart={screenshot} {caption} {showLine} />
