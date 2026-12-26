<script lang="ts">
  import BorderedButton from '$lib/components/buttons/BorderedButton.svelte';
  import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import IconMessages from '@tabler/icons-svelte/icons/messages';
  import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
  import CommentCard from '../CommentCard.svelte';
  import CommentReplies from './CommentReplies.svelte';

  const { comment, facts }: { comment: MediaComment; facts: CommentFacts } =
    $props();

  const repliesId = $props.id();
  const headingId = `${repliesId}-heading`;

  let isOpen = $state(false);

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
    repliesToggle={comment.replyCount > 0 ? toggle : undefined}
  />

  <!-- Mounted on the press, so the replies load only once asked for. -->
  <div id={repliesId} class="thread-replies" class:is-open={isOpen}>
    {#if isOpen}
      <CommentReplies {comment} {facts} describedBy={headingId} />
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
