<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconX from '@tabler/icons-svelte/icons/x';
  import { Dialog } from 'bits-ui';

  const { size = 'normal' }: { size?: 'normal' | 'large' } = $props();
</script>

<Dialog.Close
  class="trakt-dialog-close"
  data-size={size}
  aria-label={m.button_label_close()}
  {@attach hint(() => ({ content: m.button_label_close() }))}
>
  <IconX class="dialog-close-glyph" aria-hidden="true" />
</Dialog.Close>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  :global(.trakt-dialog-close) {
    @include button-reset;
    @include icon-control;

    color: var(--color-modal-close);

    :global(.dialog-close-glyph) {
      @include control-glyph;
    }

    @include for-mouse {
      &:hover {
        @include icon-control-raised;
      }
    }
  }

  :global(.trakt-dialog-close[data-size='large']) {
    @include icon-control(var(--icon-button-size-navbar));

    color: var(--color-text-primary);

    :global(.dialog-close-glyph) {
      @include control-glyph(var(--icon-size-navbar));
    }
  }
</style>
