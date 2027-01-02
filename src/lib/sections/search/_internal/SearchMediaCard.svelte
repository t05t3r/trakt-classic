<script lang="ts">
  import CaptionTag from '$lib/components/badges/CaptionTag.svelte';
  import UserGridCard from '$lib/features/media-card/components/UserGridCard.svelte';
  import type { MediaResultRow } from '$lib/features/search/stores/useSearchResults.ts';
  import { toHitCaption } from './toHitCaption.ts';

  const { row }: { row: MediaResultRow } = $props();

  const text = $derived(toHitCaption(row.entry));
</script>

{#snippet caption()}
  <CaptionTag color="generic">{text}</CaptionTag>
{/snippet}

<UserGridCard
  card={row.card}
  isFaded={row.isFaded}
  droppedAt={row.droppedAt}
  caption={text === undefined ? undefined : caption}
/>
