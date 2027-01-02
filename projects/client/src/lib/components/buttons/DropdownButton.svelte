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
    isInert = false,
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
  class:is-inert={isInert}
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
    @include control-font;

    display: inline-flex;
    align-items: center;
    color: var(--color-text-primary);

    &[data-variant='default'],
    &[data-variant='field'] {
      @include control-box;

      padding-inline: var(--dropdown-padding-inline);
      // A pair that joins another button to this one's end sets it, to square the joint.
      border-start-end-radius: var(
        --dropdown-button-end-radius,
        var(--border-radius-l)
      );
      border-end-end-radius: var(
        --dropdown-button-end-radius,
        var(--border-radius-l)
      );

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

      // Adds no weight, so the rules of a lit trigger still win.
      &:where(:not(.is-inert)) {
        @include for-raised {
          @include control-box-raised;
        }
      }
    }

    &[data-variant='field'] {
      justify-content: space-between;
      width: 100%;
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
        @include control-glyph(var(--icon-size-control));
      }
    }

    &:not([data-variant='title']) {
      :global(.dropdown-button-caret) {
        @include trigger-caret;
      }

      &:where(:not(.is-inert)) {
        @include for-raised {
          :global(.dropdown-button-caret) {
            color: var(--color-text-primary);
          }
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

    &.is-inert {
      @include blocked-control;
    }

    :global(.dropdown-button-caret) {
      width: var(--icon-size-dropdown-caret);
      height: var(--icon-size-dropdown-caret);
      vertical-align: middle;
    }
  }
</style>
