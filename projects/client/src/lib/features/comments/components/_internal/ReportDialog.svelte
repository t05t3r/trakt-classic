<script lang="ts">
  import AccentButton from '$lib/components/buttons/AccentButton.svelte';
  import BorderedButton from '$lib/components/buttons/BorderedButton.svelte';
  import DropdownButton from '$lib/components/buttons/DropdownButton.svelte';
  import Modal from '$lib/components/dialogs/Modal.svelte';
  import FailureLine from '$lib/components/feedback/FailureLine.svelte';
  import TextArea from '$lib/components/forms/TextArea.svelte';
  import Menu from '$lib/components/menus/Menu.svelte';
  import MenuItem from '$lib/components/menus/MenuItem.svelte';
  import MenuRadioGroup from '$lib/components/menus/MenuRadioGroup.svelte';
  import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
  import { REPORT_REASON_CHOICES } from '$lib/features/comments/_internal/REPORT_REASON_CHOICES.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { useFormWrite } from '$lib/features/media-actions/stores/useFormWrite.ts';
  import { reportCommentRequest } from '$lib/requests/queries/comments/reportCommentRequest.ts';
  import type { ReportDialogProps } from './ReportDialogProps.ts';

  const { id, onClose }: ReportDialogProps = $props();

  const noteId = $props.id();

  const { notify } = useToasts();
  const { isSending, failure, send } = useFormWrite({
    409: m.text_report_repeated,
  });

  let picked = $state<(typeof REPORT_REASON_CHOICES)[number]>();
  let message = $state('');

  const reasonText = $derived(picked?.label ?? m.text_report_reason_none());
  const isSpoilers = $derived(picked?.value === 'spoilers');
  const isMessageOptional = $derived(picked?.value === 'language');
  // Spaces alone are no message.
  const text = $derived(message.trim());
  const isIncomplete = $derived(!picked || (!text && !isMessageOptional));

  let messageField: HTMLElement | undefined;
  let hasPicked = false;

  // `null` is the picked reason again, a pick like any other.
  const pickReason = (value: string | null) => {
    hasPicked = true;
    if (value === null) return;
    picked = REPORT_REASON_CHOICES.find((choice) => choice.value === value);
  };

  const focusAfterPick = () => {
    const target = hasPicked ? messageField : undefined;
    hasPicked = false;
    return target;
  };

  const sendReport = async () => {
    if (!picked) return;
    const body = { reason: picked.value, message: text || undefined };

    const { landed, isMounted } = await send(({ onResponse, signal }) =>
      reportCommentRequest({ id, body, onResponse, signal })
    );
    if (!landed) return;

    notify(m.text_report_sent(), 'success');
    // Closed already, it may have been opened anew since.
    if (isMounted) onClose();
  };
</script>

<Modal title={m.header_report_comment()} {onClose}>
  <div class="trakt-report-dialog">
    <Menu
      label={m.label_report_reason()}
      isInert={$isSending}
      isTriggerWide
      focusOnClose={focusAfterPick}
    >
      {#snippet trigger({ props })}
        <DropdownButton
          {...props}
          variant="field"
          label={m.button_label_report_reason({ reason: reasonText })}
          isInert={$isSending}
        >
          <span class:is-unpicked={!picked}>{reasonText}</span>
        </DropdownButton>
      {/snippet}

      <MenuRadioGroup value={picked?.value ?? null} onValueChange={pickReason}>
        {#each REPORT_REASON_CHOICES as { value, label } (value)}
          <MenuItem radio={value}>{label}</MenuItem>
        {/each}
      </MenuRadioGroup>
    </Menu>

    {#if isSpoilers}
      <p id={noteId} class="report-note">{m.text_report_spoilers_note()}</p>
    {/if}

    <TextArea
      label={m.label_report_message()}
      placeholder={isMessageOptional
      ? m.text_report_message_placeholder_optional()
      : m.text_report_message_placeholder()}
      readonly={$isSending}
      aria-describedby={isSpoilers ? noteId : undefined}
      bind:value={message}
      {@attach (element) => {
        messageField = element;
      }}
    />

    {#if $failure}
      <FailureLine message={$failure} />
    {/if}
  </div>

  {#snippet footer()}
    <BorderedButton label={m.button_text_cancel()} onclick={onClose} />
    <AccentButton
      label={m.button_text_send()}
      blocked={isIncomplete}
      isBusy={$isSending}
      onclick={sendReport}
    />
  {/snippet}
</Modal>

<style lang="scss">
  .trakt-report-dialog {
    display: flex;
    flex-direction: column;
    gap: var(--ni-10);

    .is-unpicked {
      color: var(--color-text-help);
    }

    .report-note {
      margin: var(--ni-0);
      padding: var(--ni-6) var(--ni-12);
      border: var(--ni-1) solid var(--color-mark-spoiler-border);
      border-radius: var(--border-radius-l);
      background: var(--color-mark-spoiler-fill);
      color: var(--color-mark-spoiler-text);
    }
  }
</style>
