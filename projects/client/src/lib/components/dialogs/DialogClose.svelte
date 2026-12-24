<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import IconX from '@tabler/icons-svelte/icons/x';
  import { Dialog } from 'bits-ui';

  const { size = 'normal' }: { size?: 'normal' | 'large' } = $props();
</script>

<Dialog.Close
  class="trakt-dialog-close"
  data-size={size}
  aria-label={m.button_label_close()}
>
  <IconX class="dialog-close-glyph" aria-hidden="true" />
</Dialog.Close>

<style lang="scss">
  :global(.trakt-dialog-close) {
    display: grid;
    place-items: center;
    width: var(--ni-36);
    height: var(--ni-36);
    padding: 0;
    border: none;
    background: none;
    color: var(--color-modal-close);
    cursor: pointer;

    :global(.dialog-close-glyph) {
      width: var(--ni-16);
      height: var(--ni-16);
      stroke-width: var(--icon-stroke-chrome);
    }
  }

  :global(.trakt-dialog-close[data-size='large']) {
    width: var(--ni-40);
    height: var(--ni-40);
    color: var(--color-text-primary);

    :global(.dialog-close-glyph) {
      width: var(--icon-size-navbar);
      height: var(--icon-size-navbar);
    }
  }
</style>
