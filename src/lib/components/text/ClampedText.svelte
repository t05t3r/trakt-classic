<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import { observeResize } from '#lib/utils/attachments/observeResize.ts';
  import { scrollIntoViewAfterTick } from '#lib/utils/scroll/scrollIntoViewAfterTick.ts';
  import { type Snippet, tick } from 'svelte';

  const {
    fit = 'height',
    children,
  }: {
    // `container` fills the space its parent, a definite-height flex column,
    // leaves, from 768px up; phones keep the height cap. `whole` has no cap.
    fit?: 'height' | 'container' | 'whole';
    children: Snippet;
  } = $props();

  let content: HTMLElement | undefined = $state();
  let root: HTMLElement | undefined = $state();
  let isOverflowing = $state(false);
  let isExpanded = $state(false);

  const isClamped = $derived(fit !== 'whole' && !isExpanded);
  const isTruncated = $derived(isOverflowing && isClamped);

  // An expanded box has no cap to overflow, so its last clamped reading keeps Read less until the clamp is back.
  const measureOverflow = (node: HTMLElement) => {
    if (isExpanded) return;
    isOverflowing = isClamped && node.scrollHeight > node.clientHeight;
  };

  // A clamped box keeps its size as its text reflows, so the text's own resize re-measures it.
  const measureContent = () => {
    if (!content) return;
    measureOverflow(content);
  };

  // As it mounts and as its fit changes: a resize report comes after a Back restored the scroll, too late for Read more's line.
  // A microtask later, so a list of cards is measured in one layout, not one per card it cuts.
  $effect(() => {
    void fit;
    queueMicrotask(measureContent);
  });

  // The page keeps its scroll as a long text collapses, which can leave the text far above the viewport.
  const toggle = async () => {
    isExpanded = !isExpanded;
    if (isExpanded) return;

    // The box may keep its size as the clamp returns, and then no resize reports that the text now fits.
    await tick();
    measureContent();
    await scrollIntoViewAfterTick(root);
  };

  // A clamped box scrolls only to what a Tab or a search reaches below the cut,
  // which hides the text's start, so the whole text opens and the page scrolls instead.
  const openScrolled = async (
    { currentTarget: box }: { currentTarget: HTMLElement },
  ) => {
    const { scrollTop } = box;
    if (isExpanded || scrollTop === 0) return;

    box.scrollTop = 0;
    isExpanded = true;

    await tick();
    window.scrollBy({ top: scrollTop, behavior: 'instant' });
  };
</script>

<div bind:this={root} class="trakt-clamped-text" data-fit={fit}>
  <div
    bind:this={content}
    class={[
      'clamped-content',
      {
        'is-clamped': isClamped,
        'is-contained': fit === 'container' && !isExpanded,
      },
    ]}
    {@attach observeResize(measureOverflow)}
    onscroll={openScrolled}
  >
    <div {@attach observeResize(measureContent)}>
      {@render children()}
    </div>
    {#if isTruncated}
      <div class="clamped-shade"></div>
    {/if}
  </div>

  {#if isOverflowing}
    <button
      type="button"
      class="read-more-button"
      aria-expanded={isExpanded}
      onclick={toggle}
    >
      {isExpanded ? m.button_label_read_less() : m.button_label_read_more()}
    </button>
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-clamped-text {
    // Scrolled back into view after Read less, it stops below the fixed navbar.
    scroll-margin-block-start: var(--header-height);

    .clamped-content {
      position: relative;

      &.is-clamped {
        max-height: var(--clamp-max-height);
        overflow: hidden;

        @include focus-ring-room;
      }
    }

    .clamped-shade {
      position: absolute;
      inset-inline: 0;
      inset-block-end: 0;

      height: var(--clamp-shade-height);

      background: linear-gradient(
        to bottom,
        transparent,
        var(--clamp-shade-color, var(--color-background))
      );
      pointer-events: none;
    }

    // It would cover the focus ring of a link in the last lines.
    .clamped-content:has(:global(:focus-visible)) .clamped-shade {
      display: none;
    }

    .read-more-button {
      @include button-reset;
      @include content-link-style;
      @include hit-area;
    }

    // Sized by its container, the text reads no height of its own, so the root
    // never shrinks below Read more's line.
    &[data-fit='container'] {
      display: flex;
      flex: 1 1 0;
      flex-direction: column;

      .clamped-content.is-contained {
        flex: 1 1 0;
        min-height: 0;
        max-height: none;
        contain: size;

        // A focus margin higher than the box leaves the browser nothing to scroll, so no text would open.
        @include for-tablet-sm-and-above {
          :global(:focus) {
            scroll-margin-block-start: var(--ni-0);
          }
        }
      }

      // A column stretches its items, which would centre the label and widen its hit area.
      .read-more-button {
        align-self: flex-start;
      }

      @include for-mobile {
        display: block;
        flex: none;

        .clamped-content.is-contained {
          flex: none;
          max-height: var(--clamp-max-height);
          contain: none;
        }
      }
    }
  }
</style>
