<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import { createFocusRetention } from '$lib/utils/focus/createFocusRetention.ts';
  import { scrollIntoViewAfterTick } from '$lib/utils/scroll/scrollIntoViewAfterTick.ts';
  import IconCircleMinus from '@tabler/icons-svelte/icons/circle-minus';
  import IconCirclePlus from '@tabler/icons-svelte/icons/circle-plus';
  import type { LoadMoreProps } from './_internal/LoadMoreProps.ts';

  const {
    showLess,
    showMore,
    onless,
    onmore,
    variant,
    placement,
  }: LoadMoreProps = $props();

  let navigator = $state<HTMLElement>();
  const retention = createFocusRetention();

  // "less" collapses what sits above the buttons, which can carry them out of view;
  // the focus moves without scrolling, so the buttons are brought back here.
  const less = async () => {
    onless();
    await scrollIntoViewAfterTick(navigator);
  };

  // A control that reached its limit leaves, so the other one takes its focus.
  $effect(() => {
    void showLess;
    void showMore;
    retention.settle(
      navigator?.querySelector<HTMLElement>('.load-more-control'),
    );
  });
</script>

{#if showLess || showMore}
  <div
    class="trakt-load-more no-wrap"
    data-variant={variant}
    data-placement={placement}
    bind:this={navigator}
    {@attach retention.track}
  >
    {#if showLess}
      <button type="button" class="load-more-control" onclick={less}>
        <IconCircleMinus class="load-more-glyph" aria-hidden="true" />
        {m.button_text_show_less()}
      </button>
    {/if}
    {#if showMore}
      <button type="button" class="load-more-control" onclick={onmore}>
        <IconCirclePlus class="load-more-glyph" aria-hidden="true" />
        {m.button_text_show_more()}
      </button>
    {/if}
  </div>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // One frame, whose height its one or two buttons fill.
  .trakt-load-more {
    @include control-box;

    position: absolute;
    left: 50%;
    z-index: var(--layer-base);
    display: inline-flex;
    // A hook a caller sets: how far past its edge the buttons end, whatever their height.
    margin-block-start: calc(
      var(--load-more-overhang, var(--ni-24)) - var(--control-height)
    );
    // Scrolled back into view after "less", it stops below the fixed navbar.
    scroll-margin-block-start: var(--header-height);
    padding-block: var(--ni-0);
    transform: translateX(-50%);

    &[data-placement='flow'] {
      position: static;
      display: flex;
      width: fit-content;
      margin-block: var(--gap-l);
      margin-inline: auto;
      transform: none;
    }

    .load-more-control {
      @include button-reset;
      @include control-fade;
      @include control-font;

      display: inline-flex;
      align-items: center;
      gap: var(--ni-6);
      padding-inline: var(--ni-10) var(--dropdown-padding-inline);
      color: var(--color-text-primary);

      // The frame's corners, on the outer ends alone.
      &:first-child {
        border-start-start-radius: inherit;
        border-end-start-radius: inherit;
      }

      &:last-child {
        border-start-end-radius: inherit;
        border-end-end-radius: inherit;
      }

      @include for-mouse {
        &:hover {
          background: var(--color-control-fill-open);
        }
      }
    }

    :global(.load-more-glyph) {
      @include control-glyph;

      color: var(--color-count);
    }
  }
</style>
