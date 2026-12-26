<script lang="ts">
  import BorderedButton from '$lib/components/buttons/BorderedButton.svelte';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import IconMessages from '@tabler/icons-svelte/icons/messages';
  import CommentCard from './CommentCard.svelte';
  import CommentReplies from './_internal/CommentReplies.svelte';
  import type { CommentThreadProps } from './_internal/CommentThreadProps.ts';

  const { comment, facts, currentId }: CommentThreadProps = $props();

  const repliesId = $props.id();
  const headingId = `${repliesId}-heading`;

  const isOwnPage = $derived(currentId !== undefined);
  // The count can be older than the reply an address points at.
  const isAtReply = $derived(isOwnPage && currentId !== comment.id);

  // Its own page keys it by the address, so the first one serves the whole life.
  // svelte-ignore state_referenced_locally
  let isOpen = $state(isAtReply || (isOwnPage && comment.replyCount > 0));

  const replies = $derived(
    countText.parts({ count: comment.replyCount, unit: 'replies' }),
  );
</script>

{#snippet toggle()}
  <BorderedButton
    figure={replies.figure}
    label={replies.word}
    glyphColor="tertiary"
    hasCaret
    isLabelHiddenOnPhone
    aria-expanded={isOpen}
    aria-controls={repliesId}
    onclick={() => (isOpen = !isOpen)}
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
    repliesToggle={comment.replyCount > 0 ? toggle : undefined}
  />

  <!-- Mounted once open, so the replies load only once asked for. -->
  <div id={repliesId} class="thread-replies" class:is-open={isOpen}>
    {#if isOpen}
      <CommentReplies {comment} {facts} describedBy={headingId} {currentId} />
    {/if}
  </div>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-comment-thread {
    .thread-replies.is-open {
      margin-block-start: var(--ni-20);
      // Starts where the comment's body does.
      margin-inline-start: calc(var(--avatar-size-m) + var(--ni-14));

      @include for-mobile {
        margin-inline-start: var(--ni-20);
      }
    }
  }
</style>
