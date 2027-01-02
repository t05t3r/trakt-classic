<script lang="ts">
  import AccentButton from '#lib/components/buttons/AccentButton.svelte';
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import Modal from '#lib/components/dialogs/Modal.svelte';
  import type { ConfirmationDialogProps } from './ConfirmationDialogProps.ts';

  const {
    title,
    message,
    buttonText,
    alternateText,
    cancelText,
    onConfirm,
    onAlternate,
    onCancel,
  }: ConfirmationDialogProps = $props();
</script>

<Modal {title} onClose={onCancel}>
  <p class="trakt-confirmation-dialog">{message}</p>

  {#snippet footer()}
    {#if alternateText}
      <AccentButton label={buttonText} onclick={onConfirm} />
      <AccentButton label={alternateText} onclick={onAlternate} />
      <BorderedButton label={cancelText} onclick={onCancel} />
    {:else}
      <BorderedButton label={cancelText} onclick={onCancel} />
      <AccentButton label={buttonText} onclick={onConfirm} />
    {/if}
  {/snippet}
</Modal>

<style lang="scss">
  .trakt-confirmation-dialog {
    color: var(--color-text-primary);
  }
</style>
