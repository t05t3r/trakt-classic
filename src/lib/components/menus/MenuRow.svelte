<script lang="ts">
  import MenuGlyph from './MenuGlyph.svelte';
  import type { MenuRowProps } from './_internal/MenuRowProps.ts';

  const {
    checked,
    glyph,
    variant = 'dropdown',
    children,
    end,
  }: MenuRowProps = $props();
</script>

<span
  class={['trakt-menu-row no-wrap', { 'is-checked': checked }]}
  data-variant={variant}
>
  {#if glyph}
    <MenuGlyph>{@render glyph()}</MenuGlyph>
  {/if}
  <span class="menu-row-label ellipsis">{@render children()}</span>
  {@render end?.()}
</span>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-menu-row {
    position: relative;
    display: flex;
    align-items: center;
    box-sizing: border-box;

    &[data-variant='dropdown'] {
      @include control-font;

      min-height: var(--dropdown-row-height);
      // Insets the fill; with the start padding, the label starts where a group's heading does.
      margin-inline: var(--ni-6);
      padding-block: var(--ni-2);
      // The room is set around the row, to keep what it holds clear of a control over its end.
      padding-inline: var(--ni-6) var(--menu-row-end-room, var(--ni-6));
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

    // Fills the row, so what follows it stands at the row's end.
    .menu-row-label {
      flex-grow: 1;
      min-width: var(--ni-0);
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
