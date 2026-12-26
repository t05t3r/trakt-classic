<script lang="ts">
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import type { CommentCardsProps } from './_internal/CommentCardsProps.ts';
  import CommentCells from './CommentCells.svelte';
  import CommentsEmpty from './CommentsEmpty.svelte';

  const { status, language, describedBy, max }: CommentCardsProps = $props();

  let cards: HTMLElement | undefined = $state();
</script>

<!-- The caller shows the loading, so its menus stay put. -->
<div class="trakt-comment-cards" bind:this={cards}>
  <StatusFrame {status} {describedBy} hasSpinner={false} fallback={cards}>
    {#snippet empty()}
      <CommentsEmpty {language} fallback={cards} />
    {/snippet}
    {#snippet children(cells)}
      <CommentCells comments={cells.shown.slice(0, max)} facts={cells.facts} />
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
