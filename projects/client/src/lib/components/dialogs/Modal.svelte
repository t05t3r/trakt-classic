<script lang="ts">
  import { tabStopOnOverflow } from "$lib/utils/actions/tabStopOnOverflow.ts";
  import { keepOpenWhileComposing } from "$lib/utils/events/keepOpenWhileComposing.ts";
  import { focusInside } from "$lib/utils/focus/focusInside.ts";
  import { closeOnNavigate } from "$lib/utils/navigation/closeOnNavigate.ts";
  import { Dialog } from "bits-ui";
  import DialogClose from "./DialogClose.svelte";
  import type { ModalProps } from "./_internal/ModalProps.ts";

  const { title, onClose, children, footer }: ModalProps = $props();

  closeOnNavigate(() => onClose());

  let content: HTMLElement | null = $state(null);
</script>

<Dialog.Root
  bind:open={
    () => true,
    (isOpen) => {
      if (!isOpen) onClose();
    }
  }
>
  <Dialog.Portal>
    <Dialog.Overlay class="trakt-modal-overlay" />
    <Dialog.Content
      bind:ref={content}
      class="trakt-modal"
      interactOutsideBehavior="close"
      onEscapeKeydown={keepOpenWhileComposing}
      onOpenAutoFocus={(event) => focusInside(event, content)}
    >
      <DialogClose />
      <Dialog.Title>
        {#snippet child({ props })}
          <h2 {...props} class="modal-title">{title}</h2>
        {/snippet}
      </Dialog.Title>
      <div class="modal-body" use:tabStopOnOverflow>
        {@render children()}
      </div>
      {#if footer}
        <div class="modal-footer">
          {@render footer()}
        </div>
      {/if}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  :global(.trakt-modal-overlay) {
    position: fixed;
    inset: 0;
    z-index: var(--layer-dialog);

    background: var(--color-overlay-dark-80);
    animation: fade-in var(--transition-increment) linear;
  }

  :global(.trakt-modal) {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    width: var(--modal-width);
    max-height: calc(100dvh - 2 * var(--ni-20));
    padding-block: 0 var(--modal-padding-block-end);

    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: var(--layer-dialog);

    border-radius: var(--border-radius-xl);
    background: var(--color-modal-background);
    color: var(--color-text-primary);
    box-shadow: var(--shadow-modal);
    animation: fade-in var(--transition-increment) linear;

    // Its glyph stays in place at either size: 13px in from the corner, at its centre.
    :global(.trakt-dialog-close) {
      position: absolute;
      top: centred-offset(var(--ni-26));
      inset-inline-end: centred-offset(var(--ni-26));
    }

    :global(.modal-title) {
      margin-block-start: var(--ni-15);
      margin-block-end: var(--ni-20);
      padding-inline: var(--modal-padding-inline);
      font-family: var(--font-family-body);
      font-size: var(--font-size-dialog-title);
      font-weight: var(--font-weight-body);
      text-align: center;
    }

    :global(.modal-body) {
      min-block-size: 0;
      // Here, not on the box, so the scroller doesn't clip a focus ring at its inline edge.
      padding-inline: var(--modal-padding-inline);
      // Room for a first field's focus ring and a last field's glow, given back so that nothing around the scroller moves.
      padding-block: var(--focus-ring-room) var(--ni-10);
      margin-block: var(--focus-ring-room-negative) var(--ni-neg-10);
      overflow-y: auto;
    }

    :global(.modal-footer) {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--ni-10);
      margin-block-start: var(--ni-20);
      padding-inline: var(--modal-padding-inline);
    }

    // The title and footer leave the body little room here, so the whole box scrolls.
    @include for-short-viewport {
      overflow-y: auto;

      :global(.trakt-dialog-close) {
        top: 0;
        inset-inline-end: 0;

        // In the box's corner, where the scroller would cut a ring outside it.
        @include inset-focus-ring;
      }

      :global(.modal-body) {
        flex-shrink: 0;
        overflow-y: visible;
      }

      :global(.modal-title),
      :global(.modal-footer) {
        flex-shrink: 0;
      }
    }
  }
</style>
