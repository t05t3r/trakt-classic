<script lang="ts">
  import CountBox from '$lib/components/badges/CountBox.svelte';
  import PendingSpinner from '$lib/components/feedback/PendingSpinner.svelte';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import MenuGlyph from './MenuGlyph.svelte';
  import type { MenuRowProps } from './_internal/MenuRowProps.ts';

  const {
    checked,
    glyph,
    count,
    variant = 'dropdown',
    children,
  }: MenuRowProps = $props();
</script>

<span
  class="trakt-menu-row no-wrap"
  class:is-checked={checked === true}
  data-variant={variant}
>
  {#if glyph}
    <MenuGlyph>{@render glyph()}</MenuGlyph>
  {/if}
  <span class="menu-row-label ellipsis">{@render children()}</span>
  {#if count !== undefined}
    <span class="menu-row-count"><CountBox {count} /></span>
  {/if}
  <!-- A nav row marks the current page by its accent alone. -->
  {#if variant === 'dropdown'}
    <span class="menu-row-check" aria-hidden="true">
      {#if checked === true}
        <IconCheck class="menu-row-check-glyph" />
      {:else if checked === 'unknown'}
        <PendingSpinner />
      {/if}
    </span>
  {/if}
</span>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-menu-row {
    position: relative;
    display: flex;
    align-items: center;
    box-sizing: border-box;

    &[data-variant='dropdown'] {
      // Set around the row, it keeps the label and the check clear of a control over the row's end.
      --row-end-room: var(--menu-row-end-room, var(--ni-0));

      @include control-font;

      min-height: var(--dropdown-row-height);
      // Insets the fill; with the start padding, the label starts where a group's heading does.
      margin-inline: var(--ni-6);
      padding-block: var(--ni-2);
      padding-inline: var(--ni-6) calc(var(--ni-20) + var(--row-end-room));
      border-radius: var(--border-radius-l);
      // The item or button around the row sets it while it has the highlight.
      background: var(--menu-row-fill, none);

      &.is-checked {
        color: var(--color-link);
      }
    }

    &[data-variant='nav'] {
      min-height: var(--menu-row-height);
      padding-inline: var(--menu-padding-inline);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-text);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-text);

      &.is-checked {
        color: var(--menu-row-checked-color, var(--color-accent));
      }
    }

    .menu-row-label {
      min-width: var(--ni-0);
    }

    // At the row's end, so a menu's counts share one end edge.
    .menu-row-count {
      display: flex;
      margin-inline: auto var(--ni-14);
      padding-inline-start: var(--ni-18);
    }

    // Spans the row's height, so the check centres on the label's line.
    .menu-row-check {
      // Tabler's default stroke, the one the check in this slot draws with.
      --pending-spinner-size: var(--icon-size-menu-check);
      --pending-spinner-stroke: 2;

      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: calc(var(--ni-4) + var(--row-end-room));
      display: flex;
      align-items: center;
    }

    :global(.menu-row-check-glyph) {
      width: var(--icon-size-menu-check);
      height: var(--icon-size-menu-check);
    }
  }

  // The control around the row has the focus, and the row, which holds the fill, draws the ring inside it.
  :global(:focus-visible:has(> .trakt-menu-row)) {
    @include no-focus-ring;
  }

  :global(:focus-visible) > .trakt-menu-row::after {
    @include focus-ring-layer;
  }
</style>
