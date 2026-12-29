<script lang="ts">
  import AccentButton from '$lib/components/buttons/AccentButton.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import IconX from '@tabler/icons-svelte/icons/x';
  import type { TextFilterFieldsProps } from './TextFilterFieldsProps.ts';

  const { help, value, onApply }: TextFilterFieldsProps = $props();
  const id = $props.id();

  // A close unmounts these fields, so what was typed never outlives the open popover.
  let text = $derived(value);
  const term = $derived(text.trim());

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    onApply(term);
  };
</script>

<form class="trakt-text-filter-fields" onsubmit={submit}>
  <div class="text-filter-body">
    <label class="text-filter-heading" for="{id}-field">
      {m.label_search_terms()}
    </label>
    <p class="text-filter-help" id="{id}-help">{help}</p>
    <div class="text-filter-field">
      <IconSearch class="text-filter-glyph" aria-hidden="true" />
      <input
        id="{id}-field"
        class="text-filter-input"
        type="text"
        placeholder={m.text_search_terms_placeholder()}
        aria-describedby="{id}-help"
        bind:value={text}
      />
    </div>
  </div>
  <div class="text-filter-foot">
    <button
      type="button"
      class="text-filter-clear"
      disabled={term === ''}
      onclick={() => onApply('')}
    >
      <IconX class="text-filter-clear-glyph" aria-hidden="true" />
      {m.button_text_clear()}
    </button>
    <AccentButton label={m.button_text_apply()} type="submit" />
  </div>
</form>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-text-filter-fields {
    .text-filter-body,
    .text-filter-foot {
      padding: var(--ni-12);
    }

    .text-filter-heading {
      @include sidenav-heading-look;

      display: block;
    }

    .text-filter-help {
      margin-block: var(--ni-5) var(--ni-12);
      color: var(--color-text-primary);
      font-family: var(--font-family-body);
      font-size: var(--font-size-text);
      line-height: var(--line-height-text);
    }

    .text-filter-field {
      position: relative;
    }

    // Over the input, which takes the presses on it.
    :global(.text-filter-glyph) {
      @include icon-control-glyph;

      position: absolute;
      inset-block-start: var(--ni-8);
      inset-inline-start: var(--ni-10);
      color: var(--color-control-label);
      pointer-events: none;
    }

    .text-filter-input {
      @include glowing-field;
      @include control-font;

      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      height: var(--date-field-height);
      margin: var(--ni-0);
      // The glyph and its two gaps.
      padding-inline: var(--ni-34) var(--ni-9);
      color: var(--color-text-primary);

      &::placeholder {
        color: var(--color-text-help);
        opacity: 1;
      }
    }

    .text-filter-foot {
      display: flex;
      justify-content: space-between;
      border-block-start: var(--border-thickness-xxs) solid
        var(--divider-rule);
    }

    .text-filter-clear {
      @include control-box;
      @include control-fade;
      @include control-font;

      display: inline-flex;
      align-items: center;
      gap: var(--ni-4);
      padding-inline: var(--ni-10) var(--ni-12);
      border-color: var(--color-menu-border);
      background: var(--color-menu-fill-raised);
      color: var(--color-text-primary);
      cursor: pointer;

      &:disabled {
        @include blocked-control;
      }
    }

    :global(.text-filter-clear-glyph) {
      width: var(--ni-16);
      height: var(--ni-16);
      stroke-width: var(--icon-stroke-chrome);
    }
  }
</style>
