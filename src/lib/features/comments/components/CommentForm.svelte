<script lang="ts">
  import AccentButton from '#lib/components/buttons/AccentButton.svelte';
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import FailureLine from '#lib/components/feedback/FailureLine.svelte';
  import { countWords } from '#lib/components/markdown/countWords.ts';
  import { showsSame } from '#lib/components/markdown/showsSame.ts';
  import { trimBlankLines } from '#lib/components/markdown/trimBlankLines.ts';
  import RichTextEditor from '#lib/components/rich-text/RichTextEditor.svelte';
  import { useUser } from '#lib/features/auth/stores/useUser.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import RingedAvatar from '#lib/features/image/components/RingedAvatar.svelte';
  import { COMMENT_MIN_WORDS } from '#lib/features/media-actions/COMMENT_MIN_WORDS.ts';
  import type {
    CommentText,
    CommentWriteTarget,
  } from '#lib/features/media-actions/stores/useCommentWrite.ts';
  import IconEyeOff from '@tabler/icons-svelte/icons/eye-off';
  import { onMount, untrack } from 'svelte';
  import type { Attachment } from 'svelte/attachments';
  import { on } from 'svelte/events';
  import { useCommentForms } from '../commentForms.ts';
  import { useWrittenComment } from '../stores/useWrittenComment.ts';
  import { toCommentAuthorName } from '../toCommentAuthorName.ts';
  import type { CommentFormProps } from './_internal/CommentFormProps.ts';
  import CommentGif from './_internal/CommentGif.svelte';
  import { toFormTarget } from './_internal/toFormTarget.ts';
  import WordChip from './_internal/WordChip.svelte';

  const { target, siblings, onsent }: CommentFormProps = $props();

  const formId = $props.id();
  const titleId = `${formId}-title`;
  const hintId = `${formId}-hint`;

  const { settings } = useUser();
  const { hold, close, sent } = useCommentForms();
  const { isSending, failure, send } = useWrittenComment(() =>
    toWriteTarget(target)
  );

  function toWriteTarget(
    target: CommentFormProps['target'],
  ): CommentWriteTarget {
    return target.kind === 'reply'
      ? { kind: 'reply', comment: target.top }
      : target;
  }

  // The API still sends the slug of a deleted author.
  function toMention(
    { slug, isDeleted }: { slug?: string | Nil; isDeleted: boolean },
  ): string {
    return slug && !isDeleted ? `@${slug} ` : '';
  }

  function toOpening(target: CommentFormProps['target']): CommentText {
    switch (target.kind) {
      case 'post':
        return { text: '', isSpoiler: false };
      case 'reply':
        return { text: toMention(target.comment.user), isSpoiler: false };
      case 'edit':
        return {
          text: target.comment.comment,
          isSpoiler: target.comment.isSpoiler,
        };
    }
  }

  function toTitle(target: CommentFormProps['target']): string {
    switch (target.kind) {
      case 'post':
        return m.header_add_comment();
      case 'reply':
        return m.header_reply_to({
          name: toCommentAuthorName(target.comment.user),
        });
      case 'edit':
        return m.header_edit_comment();
    }
  }

  const isEdit = $derived(target.kind === 'edit');
  const gif = $derived(target.kind === 'edit' ? target.comment.gif : undefined);

  // As the form opened, whatever a later read of the comment brings.
  const opening = untrack(() => toOpening(target));
  let text = $state(opening.text);
  let isSpoiler = $state(opening.isSpoiler);

  const isRewritten = $derived(!showsSame(opening.text, text));
  const words = $derived(countWords(text));
  const isLongEnough = $derived(Boolean(gif) || words >= COMMENT_MIN_WORDS);
  const isChanged = $derived(isRewritten || isSpoiler !== opening.isSpoiler);
  const isReady = $derived(isLongEnough && (!isEdit || isChanged));

  // Nothing is lost with a form that sends: the write goes on without it.
  const isDraft = () => isRewritten && text.trim() !== '' && !$isSending;
  onMount(() => hold(toFormTarget(target), isDraft));

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    // A script's submit, or the keys', gets past the blocked button.
    if (!isReady || $isSending) return;

    const { landed, isMounted, answer } = await send({
      text: trimBlankLines(text),
      isSpoiler,
    });
    if (!landed || !isMounted) return;

    const failed = siblings?.kind === 'error' ? siblings : undefined;
    onsent?.();
    failed?.retry();
    // An edit's card is no new one, and failed comments show none.
    sent(isEdit || failed ? undefined : answer?.id);
  };

  // Taken before the editor, whose own use of the keys is a line break.
  const sendByKeys: Attachment<HTMLFormElement> = (form) => {
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
      if (event.target instanceof HTMLButtonElement) return;

      event.preventDefault();
      event.stopPropagation();
      form.requestSubmit();
    };

    return on(form, 'keydown', onKeydown, { capture: true });
  };
</script>

<form
  class="trakt-comment-form"
  data-kind={target.kind}
  aria-labelledby={titleId}
  onsubmit={submit}
  {@attach sendByKeys}
>
  <svelte:element
    this={target.kind === 'post' ? 'h3' : 'h4'}
    id={titleId}
    class="form-title"
  >
    {toTitle(target)}
  </svelte:element>
  <p id={hintId} class="form-hint">
    {gif
      ? m.text_comment_form_hint_gif()
      : m.text_comment_form_hint({ minimum: `${COMMENT_MIN_WORDS}` })}
  </p>

  {#if !isEdit}
    <div class="form-avatar">
      <RingedAvatar
        src={$settings?.avatar.url}
        isVip={$settings?.isVip ?? false}
      />
    </div>
  {/if}

  <div class="form-field">
    {#if gif}
      <div class="form-gif"><CommentGif url={gif} /></div>
    {/if}
    <RichTextEditor
      value={opening.text}
      onchange={(markdown) => (text = markdown)}
      placeholder={m.text_comment_form_placeholder()}
      label={target.kind === 'reply'
      ? m.label_your_reply()
      : m.label_your_comment()}
      describedBy={hintId}
      isReadOnly={$isSending}
    >
      {#if $failure}
        <div class="form-failure"><FailureLine message={$failure} /></div>
      {/if}
      <div class="form-foot">
        <div class="foot-marks">
          {#if !gif}<WordChip count={words} />{/if}
          <BorderedButton
            label={m.text_spoiler()}
            look={isSpoiler ? 'spoiler' : undefined}
            glyphColor="help"
            blocked={$isSending}
            aria-pressed={isSpoiler}
            onclick={() => (isSpoiler = !isSpoiler)}
          >
            {#snippet glyph()}<IconEyeOff />{/snippet}
          </BorderedButton>
        </div>
        <div class="foot-answers">
          <BorderedButton
            label={m.button_text_cancel()}
            blocked={$isSending}
            onclick={close}
          />
          <AccentButton
            type="submit"
            label={isEdit ? m.button_text_save() : m.button_text_post()}
            blocked={!isReady}
            isBusy={$isSending}
          />
        </div>
      </div>
    </RichTextEditor>
  </div>
</form>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-comment-form {
    --form-avatar-size: var(--avatar-size-m);
    --form-avatar-gap: var(--comment-avatar-gap);

    display: grid;
    grid-template-columns: auto minmax(
        var(--grid-column-track-min),
        var(--grid-column-track-max)
      );
    align-items: start;

    .form-title,
    .form-hint {
      grid-column: 1 / -1;
    }

    .form-title {
      color: var(--color-text-primary);
      font-size: var(--font-size-h2);
      line-height: var(--line-height-heading);
      overflow-wrap: anywhere;
    }

    .form-hint {
      margin-block-end: var(--ni-13);
      color: var(--color-text-help);
      line-height: var(--line-height-text);
    }

    .form-avatar {
      width: var(--form-avatar-size);
      margin-inline-end: var(--form-avatar-gap);
    }

    .form-field {
      grid-column: 2;
      min-width: var(--ni-0);
    }

    .form-gif {
      margin-block-end: var(--ni-10);
    }

    .form-failure {
      padding-block-end: var(--ni-10);
      padding-inline: var(--ni-18);
    }

    .form-foot {
      display: flex;
      justify-content: space-between;
      gap: var(--ni-10);
      padding-block: var(--ni-10);
      padding-inline: var(--ni-12) var(--ni-10);
      border-block-start: var(--border-thickness-xxs) solid var(--divider-rule);
      border-end-start-radius: var(--border-radius-xl);
      border-end-end-radius: var(--border-radius-xl);
      background: var(--color-editor-foot);
    }

    .foot-marks,
    .foot-answers {
      display: flex;
      gap: var(--ni-10);
    }

    &:not([data-kind='post']) .form-title {
      font-size: var(--font-size-h2-compact);
    }

    // The avatar stands beside the whole form.
    &[data-kind='reply'] {
      --form-avatar-size: var(--avatar-size-reply);
      --form-avatar-gap: var(--comment-reply-avatar-gap);

      .form-title,
      .form-hint {
        grid-column: 2;
      }

      .form-avatar {
        grid-row: 1 / span 3;
        grid-column: 1;
      }
    }

    @include for-mobile {
      .form-avatar {
        display: none;
      }

      .form-foot {
        flex-direction: column;
        padding-inline: var(--ni-10);
      }

      .foot-marks {
        justify-content: space-between;
      }

      .foot-answers {
        justify-content: flex-end;
      }
    }
  }
</style>
