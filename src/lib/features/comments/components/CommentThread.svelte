<script lang="ts">
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
  import BorderedButton from '#lib/components/buttons/BorderedButton.svelte';
  import { useCommentDelete } from '#lib/features/media-actions/stores/useCommentDelete.ts';
  import { useDeletedComments } from '#lib/features/media-actions/stores/useDeletedComments.ts';
  import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import IconMessages from '@tabler/icons-svelte/icons/messages';
  import { untrack } from 'svelte';
  import { replyCounts } from '../_internal/replyCounts.ts';
  import { type CommentFormTarget, useCommentForms } from '../commentForms.ts';
  import CommentCard from './CommentCard.svelte';
  import CommentForm from './CommentForm.svelte';
  import CommentReplies from './_internal/CommentReplies.svelte';
  import type { CommentThreadProps } from './_internal/CommentThreadProps.ts';

  const { comment, facts, currentId }: CommentThreadProps = $props();

  const repliesId = $props.id();
  const headingId = `${repliesId}-heading`;

  const { remove } = useCommentDelete();
  const { isOpen: isFormOpen, whenFree } = useCommentForms();

  const { shownOf$ } = replyCounts;
  const { isDeleted } = useDeletedComments();
  // Kept while the thread is folded, so its number stays.
  let loaded = $state.raw<ReadonlyArray<MediaComment>>([]);
  let read = $state.raw<SectionStatus<ReadonlyArray<MediaComment>>>(
    LOADING_STATUS,
  );
  const takeRead = (status: typeof read) => {
    read = status;
    if (status.kind === 'ready') loaded = status.data;
    if (status.kind === 'empty') loaded = [];
  };
  // The count can be older than the replies, and the replies stop at the first hundred.
  const replyCount = $derived(
    Math.max(
      $shownOf$(comment.id, comment.replyCount),
      loaded.filter(({ id }) => !$isDeleted(id)).length,
    ),
  );

  const isOwnPage = $derived(currentId !== undefined);
  // The count can be older than the reply an address points at, until the replies have loaded.
  const isAtReply = $derived(isOwnPage && currentId !== comment.id);

  const opensAt = (id: number | undefined) =>
    id !== undefined && (id !== comment.id || replyCount > 0);

  // The toggle's own until the address changes, to another reply's included.
  let isOpen = $derived.by(() => {
    const id = currentId;
    return untrack(() => opensAt(id));
  });
  // The last reply's delete closes the thread.
  const isShown = $derived(isOpen && (replyCount > 0 || isAtReply));

  const isOnReply = (target: CommentFormTarget) =>
    target.kind !== 'post' && loaded.some(({ id }) => id === target.id);
  // A fold takes the replies' forms away, never the one under the comment on top.
  const pressToggle = () => whenFree(() => (isOpen = !isOpen), isOnReply);

  const replies = $derived(
    countText.parts({ count: replyCount, unit: 'replies' }),
  );
</script>

{#snippet toggle(isLeaving: boolean)}
  <BorderedButton
    figure={replies.figure}
    label={replies.word}
    glyphColor="tertiary"
    hasCaret
    isLabelHiddenOnPhone
    blocked={isLeaving}
    aria-expanded={isShown}
    aria-controls={repliesId}
    onclick={pressToggle}
  >
    {#snippet glyph()}<IconMessages />{/snippet}
  </BorderedButton>
{/snippet}

<div class="trakt-comment-thread">
  <CommentCard
    {comment}
    placement="block"
    {facts}
    {headingId}
    isWhole={isOwnPage}
    isCurrent={comment.id === currentId}
    {remove}
    repliesToggle={replyCount > 0 ? toggle : undefined}
  />

  {#if $isFormOpen({ kind: 'reply', id: comment.id })}
    <div class="thread-form">
      <CommentForm
        target={{ kind: 'reply', comment, top: comment }}
        siblings={isShown ? read : undefined}
        onsent={() => (isOpen = true)}
      />
    </div>
  {/if}

  <!-- Mounted once open, so the replies load only once asked for. -->
  <div id={repliesId} class={['thread-replies', { 'is-open': isShown }]}>
    {#if isShown}
      <CommentReplies
        {comment}
        {facts}
        describedBy={headingId}
        {currentId}
        onread={takeRead}
      />
    {/if}
  </div>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-comment-thread {
    .thread-form,
    .thread-replies.is-open {
      margin-block-start: var(--ni-20);
      // Starts where the comment's body does.
      margin-inline-start: calc(
        var(--avatar-size-m) + var(--comment-avatar-gap)
      );
    }

    @include for-mobile {
      .thread-form {
        margin-inline-start: var(--ni-0);
      }

      .thread-replies.is-open {
        margin-inline-start: var(--ni-20);
      }
    }
  }
</style>
