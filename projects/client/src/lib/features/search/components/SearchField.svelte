<script lang="ts">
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
    <button type="button" class="search-field-clear" onclick={clear}>
      {m.button_label_search_clear()}
    </button>
  {/if}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-search-field {
    position: relative;
    isolation: isolate;

    // Above the input, whose backdrop filter would blur it.
    :global(.search-field-glyph) {
      position: absolute;
      z-index: var(--layer-base);
      inset-block-start: var(--ni-15);
      inset-inline-start: var(--ni-14);
      width: var(--ni-14);
      height: var(--ni-14);
      color: var(--color-text-primary);
      stroke-width: var(--icon-stroke-chrome);
      pointer-events: none;
    }

    .search-field-input {
      display: block;
      width: 100%;
      height: var(--search-height);
      padding-block: var(--ni-0);
      padding-inline: var(--ni-40) var(--ni-16);
      box-sizing: border-box;
      border: none;
      border-radius: var(--border-radius-l);
      background: var(--color-overlay-light);
      backdrop-filter: blur(var(--blur-header));
      color: var(--color-text-primary);
      font-size: var(--font-size-nav);
      line-height: var(--search-height);
      appearance: none;

      &::placeholder {
        color: var(--color-text-tertiary);
        opacity: 1;
      }

      &::-webkit-search-cancel-button {
        appearance: none;
      }
    }

    // The pill, its own 12px from the end and a gap before the text.
    &.has-clear .search-field-input {
      padding-inline-end: var(--ni-65);
    }

    .search-field-clear {
      position: absolute;
      inset-block: var(--ni-0);
      inset-inline-end: var(--ni-12);
      block-size: fit-content;
      margin-block: auto;

      @include pill-button;

      // The press area, as tall as the field.
      &::before {
        content: '';
        position: absolute;
        inset-block: var(--ni-neg-12);
        inset-inline: var(--ni-0);
      }
    }
  }
</style>
