<script lang="ts">
  import Tag from '$lib/components/badges/Tag.svelte';
  import TagPair from '$lib/components/badges/TagPair.svelte';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import IconHeartFilled from '@tabler/icons-svelte/icons/heart-filled';

  const { rating }: { rating?: number } = $props();
</script>

<TagPair
  data-testid="pair"
  {@attach hint(() => ({ content: '30 / 36 episodes' }))}
>
  <Tag color="watched" icon={IconCheck}>88% Watched</Tag>
  {#if rating}
    <Tag color="rating" icon={IconHeartFilled}>{rating}</Tag>
  {/if}
</TagPair>
