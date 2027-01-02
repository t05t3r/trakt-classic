<script lang="ts">
  import Popover from '#lib/components/menus/Popover.svelte';
  import type { PopoverProps } from '#lib/components/menus/_internal/PopoverProps.ts';

  const {
    side,
    align,
    isEndInset,
    variant,
    width,
    isAnchored = false,
  }: Pick<PopoverProps, 'side' | 'align' | 'isEndInset' | 'variant' | 'width'> &
    // Puts it on the "Scores" group its trigger stands in, not on the trigger.
    { isAnchored?: boolean } = $props();

  let open = $state(false);
  let scores = $state<HTMLElement>();
</script>

<div role="group" aria-label="Scores" bind:this={scores}>
  <button type="button">Score</button>
  <Popover
    label="Your rating"
    {side}
    {align}
    {isEndInset}
    {variant}
    {width}
    anchor={isAnchored ? scores : undefined}
    bind:open
  >
    {#snippet trigger({ props })}
      <button type="button" {...props}>Rate</button>
    {/snippet}

    <button type="button">Weak</button>
    <button type="button" onclick={() => (open = false)}>Strong</button>
  </Popover>
</div>
