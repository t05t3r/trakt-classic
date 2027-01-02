<script lang="ts">
  import { beforeNavigate } from '$app/navigation';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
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
  {@attach hint(() => ({ content: m.input_label_search() }))}
>
  <IconSearch aria-hidden="true" />
</button>

<SearchPanel bind:open={isOpen} bind:term />

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-navbar-search {
    @include button-reset;
    @include icon-control(var(--icon-button-size-navbar));

    justify-self: start;
    color: var(--color-text-primary);

    @include for-raised {
      background: var(--color-surface-menu);
    }

    :global(svg) {
      @include control-glyph(var(--icon-size-navbar));
    }
  }
</style>
