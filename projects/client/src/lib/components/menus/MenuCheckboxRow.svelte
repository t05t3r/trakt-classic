<script lang="ts">
  import MenuRow from './MenuRow.svelte';
  import type { MenuCheckboxRowProps } from './_internal/MenuCheckboxRowProps.ts';

  const {
    checked,
    onToggle,
    glyph,
    children,
    role = 'checkbox',
  }: MenuCheckboxRowProps = $props();

  const roleProps = $derived(
    role === 'button'
      ? { 'aria-pressed': checked === true }
      : { role, 'aria-checked': checked === true },
  );
</script>

<button
  type="button"
  {...roleProps}
  class="trakt-menu-checkbox-row"
  aria-disabled={checked === 'unknown' ? 'true' : undefined}
  onclick={onToggle}
>
  <MenuRow {checked} {glyph}>{@render children()}</MenuRow>
</button>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-menu-checkbox-row {
    @include button-reset;

    display: block;
    width: 100%;
    color: var(--color-text-tertiary);
    text-align: start;

    &:focus-visible {
      --menu-row-fill: var(--color-menu-fill-raised);

      outline: none;
    }

    @include for-mouse {
      &:hover {
        --menu-row-fill: var(--color-menu-fill-raised);
      }
    }
  }
</style>
