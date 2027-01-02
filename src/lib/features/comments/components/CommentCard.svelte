<script lang="ts">
  import { resolve } from '$app/paths';
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import { hasSpoilerTag } from '#lib/components/markdown/hasSpoilerTag.ts';
  import { isWhollySpoiler } from '#lib/components/markdown/isWhollySpoiler.ts';
  import MarkdownBody from '#lib/components/markdown/MarkdownBody.svelte';
  import SpoilerReveal from '#lib/components/markdown/SpoilerReveal.svelte';
  import FormattedDate from '#lib/components/stats/FormattedDate.svelte';
  import ClampedText from '#lib/components/text/ClampedText.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import RingedAvatar from '#lib/features/image/components/RingedAvatar.svelte';
  import { useDeletedComments } from '#lib/features/media-actions/stores/useDeletedComments.ts';
  import ShareButton from '#lib/features/share/components/ShareButton.svelte';
  import { toHumanPatternDate } from '#lib/utils/formatting/date/toHumanPatternDate.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconArrowBackUp from '@tabler/icons-svelte/icons/arrow-back-up';
  import IconPencil from '@tabler/icons-svelte/icons/pencil';
  import { useCommentForms } from '../commentForms.ts';
  import { useCommentEdits } from '../stores/useCommentEdits.ts';
  import { toCommentAuthorName } from '../toCommentAuthorName.ts';
  import { toCommentHeading } from '../toCommentHeading.ts';
  import CommentForm from './CommentForm.svelte';
  import type { CommentCardProps } from './_internal/CommentCardProps.ts';
  import CommentGif from './_internal/CommentGif.svelte';
  import CommentReactions from './_internal/CommentReactions.svelte';
  import CommentTags from './_internal/CommentTags.svelte';
  import DeleteComment from './_internal/DeleteComment.svelte';
  import ReportComment from './_internal/ReportComment.svelte';

  const {
    comment: read,
    placement,
    facts,
    headingId,
    isOp = false,
    isWhole = false,
    isCurrent = false,
    remove,
    repliesToggle,
  }: CommentCardProps = $props();

  // The viewer's edit, over any read from before it.
  const { latestOf, isSending } = useCommentEdits();
  const comment = $derived($latestOf(read));
  // A number, so a new read of the same version changes nothing.
  const version = $derived(comment.updatedAt.getTime());

  // The comment's own page.
  const href = $derived(UrlBuilder.comment(comment.id));

  const author = $derived(comment.user);
  const name = $derived(toCommentAuthorName(author));
  // The API still sends the picture and the tier of a deleted author.
  const isVip = $derived(author.isVip && !author.isDeleted);

  // Unknown until the settings are, when the comment counts as neither's.
  const isOwn = $derived(author.id === facts.viewerId);
  const isOthers = $derived(facts.viewerId !== undefined && !isOwn);

  const { isLeaving: isLeavingOf } = useDeletedComments();
  const isLeaving = $derived($isLeavingOf(comment.id));

  let actions = $state<HTMLElement>();

  const { isOpen, sentId, opener, toggle, receive } = useCommentForms();
  // The reply's form stands under the card, where its thread draws it.
  const reply = $derived({ kind: 'reply' as const, id: comment.id });
  const edit = $derived({ kind: 'edit' as const, id: comment.id });
  const isEditing = $derived($isOpen(edit));

  const toDay = (date: Date) => toHumanPatternDate(date, 'd MMM yyyy');
  const editedDay = $derived(toDay(comment.updatedAt));
  const isEdited = $derived(
    editedDay !== '' && editedDay !== toDay(comment.createdAt),
  );

  // A GIF can be the whole comment.
  const hasText = $derived(comment.comment.trim().length > 0);
  const isMarked = $derived(
    comment.isSpoiler || isWhollySpoiler(comment.comment),
  );
  const isConcealed = $derived(isMarked || facts.hidesSpoilers);
  // Kept here, since the reveal leaves once the viewer no longer hides spoilers.
  // A later version hides again.
  let wasShown = $derived.by(() => {
    void version;
    return false;
  });
  const isShown = $derived(facts.isWatched || wasShown);
  // A concealed comment is blurred whole, so nothing in it hides a second time.
  const isOpenInside = $derived(isConcealed || isShown);
</script>

<article
  class={['trakt-comment-card', { 'is-leaving': isLeaving }]}
  data-placement={placement}
  aria-current={isCurrent && placement === 'reply' ? 'true' : undefined}
  {@attach $sentId === comment.id && receive}
>
  <div class="comment-avatar">
    <RingedAvatar
      src={author.isDeleted ? undefined : author.avatar.url}
      {isVip}
    />
  </div>

  {#snippet date()}
    <FormattedDate
      date={comment.createdAt}
      pattern="d MMM yyyy HH:mm"
      swap={false}
    />
  {/snippet}

  <header class="comment-head">
    <div class="comment-author">
      <!-- A reply sits under its comment, so its heading ranks one below. -->
      <svelte:element
        this={placement === 'reply' ? 'h4' : 'h3'}
        id={headingId}
        class="comment-name"
      >
        <span class="heading-hidden-words"
        >{toCommentHeading(comment)}{#if isVip}, {m.text_comment_author_vip()}{/if}</span>
        <span aria-hidden="true">{name}</span>
      </svelte:element>
      <p class="comment-dates">
        {#if isCurrent}
          {@render date()}
        {:else}
          <a class="comment-date-link" href={resolve(href)}>{@render date()}</a>
        {/if}
        {#if isEdited}
          <span class="comment-edited"
          >{m.text_comment_edited({ date: editedDay })}</span>
        {/if}
      </p>
    </div>
    <CommentTags
      {comment}
      airedEpisodes={facts.airedEpisodes}
      {isOp}
      {isMarked}
    />
  </header>

  {#snippet body()}
    {#if hasText}
      <!-- One text, whole or not, so what the viewer opened in it stays as the address moves. -->
      <ClampedText fit={isWhole ? 'whole' : 'height'}>
        <MarkdownBody markdown={comment.comment} isRevealed={isOpenInside} />
      </ClampedText>
    {/if}
    {#if comment.gif && hasSpoilerTag(comment.comment)}
      <!-- A tag may leave the comment unflagged, and the GIF may show what it hides. -->
      <div class="comment-gif-reveal">
        <SpoilerReveal display="block" revealed={isOpenInside}>
          <CommentGif url={comment.gif} />
        </SpoilerReveal>
      </div>
    {:else if comment.gif}
      <CommentGif url={comment.gif} />
    {/if}
  {/snippet}

  {#if isEditing}
    <div class="comment-edit">
      <CommentForm target={{ kind: 'edit', comment }} />
    </div>
  {:else}
    <div class="comment-body">
      <!-- A shown passage or GIF stays shown for its element's life. -->
      {#key version}
        {#if isConcealed}
          <SpoilerReveal
            display="block"
            revealed={isShown}
            onreveal={() => (wasShown = true)}
          >
            {@render body()}
          </SpoilerReveal>
        {:else}
          {@render body()}
        {/if}
      {/key}
    </div>
  {/if}

  <div class="comment-actions" bind:this={actions}>
    <CommentReactions {comment} row={actions} isLocked={isLeaving} />
    <BorderedButton
      label={m.button_text_reply()}
      isLabelHiddenOnPhone
      blocked={isLeaving || facts.commentingBlocked}
      aria-expanded={$isOpen(reply)}
      onclick={() => toggle(reply)}
      {@attach opener(reply)}
    >
      {#snippet glyph()}<IconArrowBackUp />{/snippet}
    </BorderedButton>
    <!-- One box, so the two wrap together. -->
    <div class="comment-actions-end">
      {@render repliesToggle?.(isLeaving)}
      <div class="comment-icons">
        {#if isOthers}
          <div class="comment-report"><ReportComment id={comment.id} /></div>
        {/if}
        {#if isOwn}
          <IconButton
            label={m.button_label_edit()}
            icon={IconPencil}
            blocked={isLeaving || $isSending(comment.id)}
            aria-expanded={isEditing}
            onclick={() => toggle(edit)}
            {@attach opener(edit)}
          />
          <DeleteComment {comment} title={facts.title} {isLeaving} {remove} />
        {/if}
        <ShareButton {href} blocked={isLeaving} />
      </div>
    </div>
  </div>
</article>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-comment-card {
    --clamp-max-height: var(--comment-clamp-height);
    --clamp-shade-color: var(--color-surface-card);
    --comment-tags-offset: var(--ni-6);
    --comment-actions-gap: var(--ni-15);

    display: grid;
    grid-template-columns: auto minmax(
        var(--grid-column-track-min),
        var(--grid-column-track-max)
      );
    column-gap: var(--comment-avatar-gap);
    align-items: start;

    .comment-avatar {
      grid-row: 1 / span 3;
      width: var(--avatar-size-m);
    }

    .comment-head,
    .comment-body,
    .comment-edit,
    .comment-actions {
      grid-column: 2;
      min-width: var(--ni-0);
    }

    .comment-head {
      display: flex;
      gap: var(--ni-10);
      align-items: flex-start;
      margin-block-end: var(--ni-12);
    }

    .comment-author {
      flex: 1;
      min-width: var(--ni-0);
      padding-block-start: var(--ni-4);
    }

    .comment-name {
      @include heavy-heading-font;

      position: relative;
      margin: var(--ni-0);
      font-size: var(--font-size-text);
      line-height: var(--line-height-card-title);
      overflow-wrap: anywhere;
    }

    .heading-hidden-words {
      @include visually-hidden;
    }

    .comment-dates {
      display: flex;
      flex-wrap: wrap;
      margin: var(--ni-0);
      color: var(--color-text-help);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-small);
      line-height: var(--ni-16);
    }

    .comment-date-link {
      @include inherited-link-style;
    }

    .comment-edited {
      font-style: italic;
      white-space: nowrap;

      &::before {
        content: '·';
        margin-inline: var(--ni-8);
        font-style: normal;
      }
    }

    .comment-body {
      padding: var(--ni-12) var(--ni-16);
      border: var(--ni-1) solid var(--color-control-border);
      border-radius: var(--border-radius-xl);
      background: var(--color-surface-card);
      overflow-wrap: break-word;
    }

    .comment-gif-reveal {
      width: fit-content;
      max-width: 100%;
      margin-block-start: var(--ni-10);
    }

    .comment-actions,
    .comment-actions-end {
      display: flex;
      gap: var(--comment-actions-gap);
      align-items: center;
    }

    .comment-actions {
      flex-wrap: wrap;
      margin-block-start: var(--ni-12);
    }

    // Takes the rest of its line, so the icons end the row.
    .comment-actions-end {
      flex: 1 0 auto;
    }

    .comment-icons {
      display: flex;
      margin-inline-start: auto;
    }

    // Shown while its dialog is open too.
    @include row-control-on-hover(
      ".comment-report:not(:has(:global([aria-expanded='true'])))"
    );

    // Its actions fade by themselves, but for the one with the focus.
    &.is-leaving {
      .comment-avatar,
      .comment-head,
      .comment-body,
      .comment-edit {
        opacity: var(--action-blocked-opacity);
      }
    }

    &[data-placement='reply'] {
      --comment-tags-offset: var(--ni-2);

      column-gap: var(--comment-reply-avatar-gap);

      .comment-avatar {
        width: var(--avatar-size-reply);
      }

      .comment-author {
        padding-block-start: var(--ni-0);
      }

      .comment-body {
        padding: var(--ni-9) var(--ni-12);
      }
    }

    &[aria-current='true'] {
      scroll-margin-block-start: var(--summary-section-scroll-margin);

      .comment-body {
        border-color: var(--color-link);
      }
    }

    @include for-mobile {
      &,
      &[data-placement='reply'] {
        --comment-tags-offset: var(--ni-4);
        --comment-actions-gap: var(--ni-8);
      }

      // Tags that do not fit beside the name go under the date.
      .comment-head {
        flex-wrap: wrap;
        row-gap: var(--ni-4);
      }

      .comment-author {
        flex: 1 1 auto;
      }

      // A reply keeps the avatar's column, where its thread's line runs.
      &[data-placement='block'] {
        .comment-avatar {
          grid-row: 1;
        }

        .comment-body,
        .comment-edit,
        .comment-actions {
          grid-column: 1 / -1;
        }
      }
    }
  }
</style>
