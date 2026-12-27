<script lang="ts">
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import { useDeletedComments } from '$lib/features/media-actions/stores/useDeletedComments.ts';
  import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
  import { createCommentRetention } from '../createCommentRetention.ts';
  import type { CommentCardsProps } from './_internal/CommentCardsProps.ts';
  import CommentCells from './CommentCells.svelte';
  import CommentsEmpty from './CommentsEmpty.svelte';

  const { status, language, describedBy, fallback }: CommentCardsProps =
    $props();

  let cards: HTMLElement | undefined = $state();

  const { isDeleted } = useDeletedComments();

  // A page on its way holds the cards of the last read, which may have been deleted since.
  const toShown = (comments: ReadonlyArray<MediaComment>) =>
    comments.filter(({ id }) => !$isDeleted(id));

  const track = createCommentRetention({
    body: () => cards,
    fallback: () => fallback(),
    update: () => status,
  });
</script>

<!-- The caller shows the loading, so its menus stay put. -->
<div class="trakt-comment-cards" bind:this={cards} {@attach track}>
  <StatusFrame {status} {describedBy} hasSpinner={false} fallback={cards}>
    {#snippet empty()}
      <CommentsEmpty {language} fallback={cards} />
    {/snippet}
    {#snippet children(cells)}
      <CommentCells comments={toShown(cells.shown)} facts={cells.facts} />
    {/snippet}
  </StatusFrame>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-comment-cards {
    @include fallback-focus-target;

    margin-block-start: var(--ni-20);
  }
</style>
