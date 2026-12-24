<script lang="ts">
  import MenuGlyph from '$lib/components/menus/MenuGlyph.svelte';
  import IconChevronDown from '@tabler/icons-svelte/icons/chevron-down';
  import type { DropdownButtonProps } from './_internal/DropdownButtonProps.ts';

  const {
    label,
    selected = false,
    selectedTint = 'selected',
    variant = 'default',
    font = 'body',
    glyph,
    children,
    ...rest
  }: DropdownButtonProps = $props();
</script>

<!-- After the spread, so a `Menu`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class="trakt-dropdown-button"
  class:no-wrap={variant !== 'title'}
  class:is-selected={selected}
  data-selected-tint={selectedTint}
  data-variant={variant}
  data-font={font}
  aria-label={label}
>
  {#if glyph}
    <MenuGlyph>{@render glyph()}</MenuGlyph>
  {/if}
  {@render children()}
  <IconChevronDown
    class="dropdown-button-caret trakt-icon-expander"
    aria-hidden="true"
  />
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-dropdown-button {
    display: inline-flex;
    align-items: center;
    padding: var(--ni-0);
    border: none;
    background: none;
    color: var(--color-text-primary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-button);
    font-weight: var(--font-weight-body);
    line-height: var(--line-height-text);
    cursor: pointer;
    transition: color var(--transition-default);

    &[data-font='heading'] {
      font-family: var(--font-family-heading);
    }

    &[data-variant='default'] {
      padding-block: var(--ni-6);
      padding-inline: var(--dropdown-padding-inline);
      border: var(--ni-1) solid var(--color-border-strong);
      border-radius: var(--border-radius-none);
      background: var(--color-surface-menu);
      color: var(--color-text-tertiary);
    }

    // Not a flex row, so a wrapped label's caret follows its last word.
    &[data-variant='title'] {
      display: inline-block;
      font: inherit;
      text-align: start;
    }

    // A `glyph` keeps the size of its menu's glyph column.
    &[data-variant='icon']
      :global(svg:not(.dropdown-button-caret, .trakt-menu-glyph svg)) {
      @include control-glyph;
    }

    &.is-selected[data-selected-tint='selected'] {
      color: var(--color-toggle-selected);
    }

    &.is-selected[data-selected-tint='accent'] {
      color: var(--color-accent);
    }

    :global(.dropdown-button-caret) {
      flex-shrink: 0;
      width: var(--icon-size-dropdown-caret);
      height: var(--icon-size-dropdown-caret);
      vertical-align: middle;
    }
  }
</style>
