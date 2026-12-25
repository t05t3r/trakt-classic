<script lang="ts">
  import CountBox from '$lib/components/badges/CountBox.svelte';
  import MenuGlyph from '$lib/components/menus/MenuGlyph.svelte';
  import IconCaretDownFilled from '@tabler/icons-svelte/icons/caret-down-filled';
  import IconChevronDown from '@tabler/icons-svelte/icons/chevron-down';
  import type { DropdownButtonProps } from './_internal/DropdownButtonProps.ts';

  const {
    label,
    selected = false,
    variant = 'default',
    prefix,
    count,
    glyph,
    children,
    ...rest
  }: DropdownButtonProps = $props();

  const Caret = $derived(
    variant === 'title' ? IconChevronDown : IconCaretDownFilled,
  );
</script>

<!-- After the spread, so a `Menu`'s untyped trigger props cannot override them. -->
<button
  {...rest}
  type="button"
  class="trakt-dropdown-button"
  class:no-wrap={variant !== 'title'}
  class:is-selected={selected}
  data-variant={variant}
  aria-label={label}
>
  {#if glyph}
    <MenuGlyph>{@render glyph()}</MenuGlyph>
  {/if}
  <!-- The spaces part the name's words; the margins part the drawn ones. -->
  {#if prefix}<span class="dropdown-button-prefix">{prefix}</span>{/if}
  {@render children()}
  {#if count !== undefined}
    <span class="dropdown-button-count"><CountBox {count} /></span>
  {/if}
  <Caret class="dropdown-button-caret trakt-icon-expander" aria-hidden="true" />
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-dropdown-button {
    @include button-reset;
    @include control-fade;

    display: inline-flex;
    align-items: center;
    color: var(--color-text-primary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-button);
    font-weight: var(--font-weight-body);
    line-height: var(--line-height-text);

    &[data-variant='default'] {
      padding-block: var(--ni-6);
      padding-inline: var(--dropdown-padding-inline);
      border: var(--ni-1) solid var(--color-control-border);
      border-radius: var(--border-radius-l);
      // A pair that joins another button to this one's end sets it, to square the joint.
      border-start-end-radius: var(
        --dropdown-button-end-radius,
        var(--border-radius-l)
      );
      border-end-end-radius: var(
        --dropdown-button-end-radius,
        var(--border-radius-l)
      );
      background: var(--color-control-fill);

      // A pair whose other button overlaps this one sets it, to keep the focus ring whole.
      &:focus-visible {
        z-index: var(--dropdown-button-focus-layer, auto);
      }

      .dropdown-button-prefix {
        @include control-fade;

        margin-inline-end: var(--ni-4);
        color: var(--color-control-label);
      }

      .dropdown-button-count {
        display: flex;
        margin-inline-start: var(--ni-7);
      }

      :global(.dropdown-button-caret) {
        margin-inline-start: var(--ni-5);
      }

      &.is-selected .dropdown-button-prefix {
        color: var(--color-link);
      }

      @include for-raised {
        border-color: var(--color-control-border-open);
        background: var(--color-control-fill-open);
      }
    }

    // Not a flex row, so a wrapped label's caret follows its last word.
    &[data-variant='title'] {
      display: inline-block;
      font: inherit;
      text-align: start;
    }

    &[data-variant='icon'] {
      @include glyph-trigger-box;

      margin-inline-end: var(--ni-neg-5);
      padding-inline-end: var(--ni-5);

      // A `glyph` keeps the size of its menu's glyph column.
      :global(svg:not(.dropdown-button-caret, .trakt-menu-glyph svg)) {
        @include control-glyph;
      }
    }

    &:not([data-variant='title']) {
      :global(.dropdown-button-caret) {
        @include control-fade;

        width: var(--icon-size-trigger-caret);
        height: var(--icon-size-trigger-caret);
        color: var(--color-control-label);
      }

      @include for-raised {
        :global(.dropdown-button-caret) {
          color: var(--color-text-primary);
        }
      }

      // Last, so a lit caret keeps its colour while raised.
      &.is-selected :global(.dropdown-button-caret) {
        color: var(--color-link);
      }
    }

    &.is-selected {
      color: var(--color-link);
    }

    :global(.dropdown-button-caret) {
      flex-shrink: 0;
      width: var(--icon-size-dropdown-caret);
      height: var(--icon-size-dropdown-caret);
      vertical-align: middle;
    }
  }
</style>
