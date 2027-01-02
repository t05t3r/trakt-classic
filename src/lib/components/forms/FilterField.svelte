<script lang="ts">
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import type { FilterFieldProps } from './_internal/FilterFieldProps.ts';

  let {
    value = $bindable(''),
    input = $bindable(),
    ...rest
  }: FilterFieldProps = $props();
</script>

<div class="trakt-filter-field">
  <IconSearch class="filter-field-glyph" aria-hidden="true" />
  <input
    {...rest}
    bind:this={input}
    bind:value
    class="filter-field-input"
    type="text"
  />
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-filter-field {
    position: relative;

    :global(.filter-field-glyph) {
      @include field-glyph(var(--ni-10));
    }

    .filter-field-input {
      @include glowing-field;
      @include field-placeholder;
      @include control-font;

      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      height: var(--control-height);
      margin: var(--ni-0);
      // The glyph and its two gaps.
      padding-inline: var(--ni-34) var(--ni-9);
      color: var(--color-text-primary);
      font-size: var(--font-size-field);
    }
  }
</style>
