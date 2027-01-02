<script lang="ts">
  import EmptyState from '#lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '#lib/components/feedback/StatusFrame.svelte';
  import { useCommentForms } from '#lib/features/comments/commentForms.ts';
  import { useCommentReplies } from '#lib/features/comments/stores/useCommentReplies.ts';
  import { useReplyDelete } from '#lib/features/comments/stores/useReplyDelete.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import CommentCard from '../CommentCard.svelte';
  import CommentForm from '../CommentForm.svelte';
  import type { CommentRepliesProps } from './CommentRepliesProps.ts';

  const { comment, facts, describedBy, currentId, onread }: CommentRepliesProps =
    $props();

  // Its thread is keyed by the comment, so the id never changes under it.
  // svelte-ignore state_referenced_locally
  const status = useCommentReplies(comment.id);
  const { remove } = useReplyDelete(() => comment);
  const { isOpen } = useCommentForms();

  // The thread's number and its closing rest on them.
  $effect(() => onread($status));
</script>

<StatusFrame status={$status} {describedBy}>
  {#snippet empty()}
    <EmptyState>{m.text_comment_replies_empty()}</EmptyState>
  {/snippet}
  {#snippet children(replies)}
    <ul class="comment-replies-list" role="list">
      {#each replies as reply (reply.key)}
        {const isOp = $derived(reply.user.id === comment.user.id)}
        {const isCurrent = $derived(reply.id === currentId)}
        <li class={['comment-reply', { 'is-op': isOp }]}>
          <CommentCard
            comment={reply}
            placement="reply"
            {facts}
            {isOp}
            isWhole={isCurrent}
            {isCurrent}
            {remove}
          />
        </li>
        {#if $isOpen({ kind: 'reply', id: reply.id })}
          <li class="comment-reply is-form">
            <CommentForm
              target={{ kind: 'reply', comment: reply, top: comment }}
            />
          </li>
        {/if}
      {/each}
    </ul>
  {/snippet}
</StatusFrame>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .comment-replies-list {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    .comment-reply {
      position: relative;

      &:not(:last-child) {
        padding-block-end: var(--ni-20);
      }

      // The thread's line, from the foot of the avatar to the next reply.
      &::before {
        content: '';
        position: absolute;
        inset-block: var(--avatar-size-reply) var(--ni-0);
        inset-inline-start: calc(var(--avatar-size-reply) / 2 - var(--ni-1));
        width: var(--ni-2);
        background: var(--color-control-border);
      }

      &.is-op::before {
        background: var(--color-action-collect);
      }

      // Takes the thread's inset back, and the line of the reply above ends clear of it.
      @include for-mobile {
        &.is-form {
          margin-inline-start: var(--ni-neg-20);
          padding-block-start: var(--ni-10);

          &::before {
            content: none;
          }
        }
      }
    }
  }
</style>
