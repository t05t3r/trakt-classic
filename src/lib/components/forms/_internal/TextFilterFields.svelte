<script lang="ts">
  import AccentButton from '#lib/components/buttons/AccentButton.svelte';
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconX from '@tabler/icons-svelte/icons/x';
  import FilterField from '../FilterField.svelte';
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
    <FilterField
      id="{id}-field"
      placeholder={m.text_search_terms_placeholder()}
      aria-describedby="{id}-help"
      bind:value={text}
    />
  </div>
  <div class="text-filter-foot">
    <BorderedButton
      label={m.button_text_clear()}
      glyphColor="tertiary"
      blocked={term === ''}
      onclick={() => onApply('')}
    >
      {#snippet glyph()}<IconX />{/snippet}
    </BorderedButton>
    <AccentButton label={m.button_text_apply()} type="submit" />
  </div>
</form>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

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

    .text-filter-foot {
      display: flex;
      justify-content: space-between;
      border-block-start: var(--border-thickness-xxs) solid
        var(--divider-rule);
    }
  }
</style>
