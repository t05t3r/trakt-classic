<script lang="ts">
  import { Tooltip } from 'bits-ui';
  import { onMount } from 'svelte';
  import TooltipDetail from '../TooltipDetail.svelte';
  import { toDescribed } from '../hint.svelte.ts';
  import type { HintTooltipProps } from './HintTooltipProps.ts';
  import { toShownAnchor } from './toShownAnchor.ts';

  const { element, hint, isTapped, ondismiss }: HintTooltipProps = $props();
  const id = $props.id();

  const anchor = $derived(toShownAnchor(element));
  const isPassedThrough = $derived(hint.isPassThrough && !isTapped);
  // iOS Safari sends a tap's click on to the document only from what looks clickable.
  const cursor = $derived(isTapped ? 'pointer' : undefined);

  // Opened once mounted, since bits-ui tracks only a tooltip it sees opening.
  let isOpen = $state(false);

  onMount(() => {
    isOpen = true;
  });

  // An open tooltip can come to say more than the element, as when a count lands.
  const isOwnText = $derived(hint.isOwnText);

  $effect(() => {
    if (isOwnText) return;

    const described = toDescribed(element);
    described.setAttribute('aria-describedby', id);

    return () => {
      // The element may have taken a description of its own by now.
      if (described.getAttribute('aria-describedby') !== id) return;
      described.removeAttribute('aria-describedby');
    };
  });
</script>

<Tooltip.Provider>
  <Tooltip.Root
    bind:open={
      () => isOpen,
      (next) => {
        if (!next) ondismiss();
      }
    }
    disableHoverableContent={hint.isPassThrough}
    disableCloseOnTriggerClick={hint.keepOpenOnPress}
  >
    <Tooltip.Trigger ref={element}>
      <!-- The element is its component's own, so the trigger renders nothing. -->
      {#snippet child()}{/snippet}
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <!-- Deferring, so an open popover under it still closes on a press outside. -->
      <Tooltip.Content
        {id}
        class="trakt-tooltip"
        side={hint.side ?? 'top'}
        sideOffset={8}
        customAnchor={anchor}
        interactOutsideBehavior="defer-otherwise-close"
      >
        {#snippet child({ wrapperProps, props })}
          <div {...wrapperProps}>
            <!-- The content drops its own id, so the tooltip element carries the one the trigger's aria-describedby reads. -->
            <div
              {...props}
              {id}
              style:pointer-events={isPassedThrough ? 'none' : 'auto'}
              style:cursor
            >
              {#if typeof hint.content === 'function'}
                {@render hint.content()}
              {:else}
                <p>{hint.content}</p>
              {/if}
              {#if hint.detail}
                <TooltipDetail text={hint.detail} />
              {/if}
              <Tooltip.Arrow>
                {#snippet child({ props: arrowProps })}
                  <span {...arrowProps} class="tooltip-arrow"></span>
                {/snippet}
              </Tooltip.Arrow>
            </div>
          </div>
        {/snippet}
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>

<style>
  :global(.trakt-tooltip) {
    position: relative;
    z-index: var(--layer-top);
    max-width: var(--ni-276);

    background-color: var(--color-tooltip-background);
    color: var(--color-tooltip-text);
    text-align: center;

    border: var(--ni-1) solid var(--color-border);
    border-radius: var(--border-radius-l);
    padding: var(--tooltip-padding);

    box-shadow: var(--shadow-menu);
  }

  /* bits-ui turns this downward triangle to face the trigger on either side. */
  :global(.trakt-tooltip .tooltip-arrow) {
    width: 0;
    height: 0;

    border-style: solid;
    border-color: transparent;
    border-width: var(--tooltip-arrow-size) var(--tooltip-arrow-size) 0;
    border-block-start-color: var(--color-border);
  }

  /* The fill sits inside the border triangle, one border width short of its tip. */
  :global(.trakt-tooltip .tooltip-arrow::after) {
    content: '';
    position: absolute;
    inset-block-end: var(--ni-1);
    left: 50%;
    transform: translateX(-50%);

    border-style: solid;
    border-color: transparent;
    border-width: calc(var(--tooltip-arrow-size) - var(--ni-1))
      calc(var(--tooltip-arrow-size) - var(--ni-1)) 0;
    border-block-start-color: var(--color-tooltip-background);
  }
</style>
