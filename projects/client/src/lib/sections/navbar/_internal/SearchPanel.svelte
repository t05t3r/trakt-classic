<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import { useSearchSuggestions } from '$lib/features/search/stores/useSearchSuggestions.ts';
  import ReadingHold from '$lib/sections/lists/ReadingHold.svelte';
  import { isComposingKey } from '$lib/utils/events/isComposingKey.ts';
  import { focusInside } from '$lib/utils/focus/focusInside.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { Dialog } from 'bits-ui';
  import { type HeldSuggestions, holdSuggestions } from './holdSuggestions.ts';
  import SearchPanelContent from './SearchPanelContent.svelte';

  type SearchPanelProps = { open: boolean; term: string };

  let { open = $bindable(), term = $bindable() }: SearchPanelProps = $props();

  const { values, read } = useSearchSuggestions(fromRune(() => term));

  let content: HTMLElement | null = $state(null);

  // An Escape that ends a composition is the field's.
  const onEscapeKeydown = (event: KeyboardEvent) => {
    if (isComposingKey(event)) event.preventDefault();
  };
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="trakt-search-panel-overlay" />
    <Dialog.Content
      bind:ref={content}
      class="trakt-search-panel"
      aria-label={m.input_label_search()}
      onOpenAutoFocus={(event) => focusInside(event, content)}
      {onEscapeKeydown}
    >
      <!-- Inside the dialog, so a closed panel reads nothing. -->
      <ListReader values={$values} {read}>
        {#snippet children(live, key)}
          <ReadingHold {live} values={$values} {key} hold={holdSuggestions}>
            {#snippet children(held: HeldSuggestions)}
              <SearchPanelContent {held} bind:term />
            {/snippet}
          </ReadingHold>
        {/snippet}
      </ListReader>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  :global(.trakt-search-panel-overlay) {
    position: fixed;
    inset: var(--header-height) 0 0;
    z-index: var(--layer-dialog);
    background: var(--color-overlay-dark-80);
    animation: fade-in var(--transition-increment) linear;

    @include for-mobile {
      display: none;
    }
  }

  :global(.trakt-search-panel) {
    position: fixed;
    inset-block-start: var(--header-height);
    // Both ends set, so the panel narrows to keep its end gap where its full width does not fit.
    inset-inline: var(--search-panel-inset-inline-start) var(--ni-16);
    z-index: var(--layer-dialog);
    max-width: var(--search-panel-width);
    max-height: calc(100dvh - var(--header-height));
    padding-block: var(--gap-l) var(--gap-m);
    padding-inline: var(--modal-padding-inline);
    box-sizing: border-box;
    overflow-y: auto;
    border-block-start: var(--border-thickness-xxs) solid var(--color-accent);
    border-end-start-radius: var(--border-radius-l);
    border-end-end-radius: var(--border-radius-l);
    background: var(--color-surface);
    color: var(--color-text-primary);
    box-shadow: var(--shadow-dropdown);
    animation: fade-in var(--transition-increment) linear;

    @include for-mobile {
      inset: 0;
      max-width: none;
      max-height: none;
      padding-block: var(--ni-0) var(--ni-16);
      padding-inline: var(--ni-0);
      border: none;
      border-radius: var(--border-radius-none);
      box-shadow: none;
    }
  }
</style>
