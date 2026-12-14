<script lang="ts">
  import type { EpisodeType } from '$lib/requests/models/EpisodeType.ts';
  import ArtCornerTag from './ArtCornerTag.svelte';
  import EpisodeTypeTag from './EpisodeTypeTag.svelte';
  import { hasEpisodeTypeTag } from './hasEpisodeTypeTag.ts';

  const { type }: { type?: EpisodeType } = $props();
</script>

{#if type && hasEpisodeTypeTag(type)}
  <ArtCornerTag><EpisodeTypeTag {type} /></ArtCornerTag>
{/if}
