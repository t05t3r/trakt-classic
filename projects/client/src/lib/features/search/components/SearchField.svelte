<script lang="ts">
  import BorderedButton from '$lib/components/buttons/BorderedButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import type { SearchFieldProps } from './_internal/SearchFieldProps.ts';

  let {
    value = $bindable(''),
    input = $bindable(),
    ...rest
  }: SearchFieldProps = $props();

  const clear = () => {
    value = '';
    input?.focus();
  };
</script>

<div class="trakt-search-field" class:has-clear={value}>
  <IconSearch class="search-field-glyph" aria-hidden="true" />
  <input
    {...rest}
    bind:this={input}
    bind:value
    class="search-field-input"
    type="search"
    placeholder={m.text_search_placeholder()}
    aria-label={m.input_label_search()}
  />
  {#if value}
    <span class="search-field-clear">
      <BorderedButton label={m.button_label_search_clear()} onclick={clear} />
    </span>
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-search-field {
    position: relative;

    // Over the input, which takes the presses on it.
    :global(.search-field-glyph) {
      @include control-glyph;

      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-start: var(--ni-12);
      margin-block: auto;
      color: var(--color-control-label);
      pointer-events: none;
    }

    .search-field-input {
      @include glowing-field;
      @include field-placeholder;

      display: block;
      width: 100%;
      height: var(--search-height);
      padding-block: var(--ni-0);
      padding-inline: var(--ni-40) var(--ni-16);
      box-sizing: border-box;
      color: var(--color-text-primary);
      font-size: var(--font-size-nav);
      line-height: var(--line-height-text);
      appearance: none;

      &::-webkit-search-cancel-button {
        appearance: none;
      }
    }

    // The button, its own 4px from the end and a gap before the text.
    &.has-clear .search-field-input {
      padding-inline-end: var(--ni-80);
    }

    // As high as its button, so the input takes the presses above and below it.
    .search-field-clear {
      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: var(--ni-4);
      display: grid;
      height: fit-content;
      margin-block: auto;
    }
  }
</style>
