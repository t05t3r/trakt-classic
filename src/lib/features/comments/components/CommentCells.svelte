<script lang="ts">
  import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
  import type { CommentFacts } from '../stores/useCommentFacts.ts';
  import CommentThread from './CommentThread.svelte';

  const {
    comments,
    facts,
  }: {
    comments: ReadonlyArray<MediaComment>;
    facts: CommentFacts;
  } = $props();
</script>

<ul class="trakt-comment-cells" role="list">
  {#each comments as comment (comment.key)}
    <li class="comment-cell">
      <CommentThread {comment} {facts} />
    </li>
  {/each}
</ul>

<style lang="scss">
  .trakt-comment-cells {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    .comment-cell + .comment-cell {
      margin-block-start: var(--ni-26);
    }
  }
</style>
