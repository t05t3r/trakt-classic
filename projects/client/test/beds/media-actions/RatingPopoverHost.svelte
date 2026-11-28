<script lang="ts">
  import RatingPopover from '$lib/features/media-actions/components/RatingPopover.svelte';
  import type { RatingStoreProps } from '$lib/features/media-actions/stores/useRating.ts';
  import type { ComponentProps } from 'svelte';

  const hostProps: {
    target: RatingStoreProps;
    label?: string;
    side?: ComponentProps<typeof RatingPopover>['side'];
    hasPlay?: boolean | undefined;
  } = $props();

  // A spec passes an explicit `undefined` for a Play not known yet, so only a missing one reads as played.
  const hasPlay = $derived('hasPlay' in hostProps ? hostProps.hasPlay : true);
</script>

<RatingPopover
  target={hostProps.target}
  label={hostProps.label ?? 'Rate'}
  side={hostProps.side}
  {hasPlay}
>
  {#snippet trigger({ props, shown, gate })}
    <button type="button" {...props}>Rating</button>
    <span data-testid="shown">{JSON.stringify(shown)}</span>
    <span data-testid="gate">{JSON.stringify(gate)}</span>
  {/snippet}
</RatingPopover>
