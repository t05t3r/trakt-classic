<script lang="ts">
  import { beforeNavigate } from '$app/navigation';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import { isSearchShortcut } from './_internal/isSearchShortcut.ts';
  import SearchPanel from './_internal/SearchPanel.svelte';

  let isOpen = $state(false);
  let term = $state('');
  let trigger: HTMLButtonElement | undefined = $state();

  const open = () => {
    isOpen = true;
  };

  const openFromTrigger = () => {
    // Safari does not focus a pressed button, and the close returns the focus to what held it.
    trigger?.focus();
    open();
  };

  const openFromShortcut = (event: KeyboardEvent) => {
    // The slash that opened the panel may still be held once the focus is in the field.
    if (isOpen && event.repeat && event.key === '/') event.preventDefault();
    if (!isSearchShortcut(event)) return;

    event.preventDefault();
    open();
  };

  beforeNavigate(() => {
    isOpen = false;
  });
</script>

<svelte:window onkeydown={openFromShortcut} />

<button
  bind:this={trigger}
  class="trakt-navbar-search"
  type="button"
  aria-haspopup="dialog"
  aria-expanded={isOpen}
  aria-label={m.input_label_search()}
  onclick={openFromTrigger}
>
  <IconSearch aria-hidden="true" />
</button>

<SearchPanel bind:open={isOpen} bind:term />

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-navbar-search {
    justify-self: start;
    display: grid;
    place-items: center;
    width: var(--ni-40);
    height: var(--ni-40);
    padding: var(--ni-0);
    border: none;
    border-radius: var(--border-radius-l);
    background: none;
    color: var(--color-text-primary);
    cursor: pointer;

    &[aria-expanded='true'] {
      background: var(--color-surface-menu);
    }

    @include for-mouse {
      &:hover {
        background: var(--color-surface-menu);
      }
    }

    :global(svg) {
      @include navbar-glyph;
    }
  }
</style>
