<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import OnwardLink from '$lib/components/headers/OnwardLink.svelte';
  import CommentThread from '$lib/features/comments/components/CommentThread.svelte';
  import { useCommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
  import { toAllCommentsLink } from '$lib/features/comments/toAllCommentsLink.ts';
  import { withCommentFacts } from '$lib/features/comments/withCommentFacts.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
  import { holdAtTop } from '$lib/utils/scroll/holdAtTop.ts';
  import { onDestroy } from 'svelte';
  import type { TitleCommentThreadProps } from './TitleCommentThreadProps.ts';

  const { total, progress, comment, currentId, info, media, href }:
    TitleCommentThreadProps = $props();

  const facts = useCommentFacts({
    media: () => media,
    progress: () => progress,
  });

  const allComments = $derived(toAllCommentsLink(href, total));

  let thread: HTMLElement | undefined = $state();
  let releaseReply = NOOP_FN;

  const findLinkedReply = () =>
    thread?.querySelector('article[aria-current="true"]');

  // A frame later: a reload restores its scroll right after its navigation, which would end the hold.
  const holdReply = () => {
    const frame = requestAnimationFrame(() => {
      releaseReply = holdAtTop(findLinkedReply);
    });
    return () => cancelAnimationFrame(frame);
  };

  // After, not on mount: a navigation ends by setting the page's scroll, which would end the hold.
  afterNavigate(({ type }) => {
    releaseReply();
    // Back and Forward restore the scroll the reader left.
    releaseReply = type === 'popstate' ? NOOP_FN : holdReply();
  });
  onDestroy(() => releaseReply());
</script>

{#snippet content()}
  <div class="trakt-title-comment-thread" bind:this={thread}>
    <StatusFrame status={withCommentFacts({ kind: 'ready', data: comment }, $facts)}>
      {#snippet empty()}{/snippet}
      {#snippet children({ shown, facts })}
        <!-- Another address opens its thread afresh. -->
        {#key currentId}
          <CommentThread comment={shown} {facts} {currentId} />
        {/key}
      {/snippet}
    </StatusFrame>
    <!-- A phone has no sidebar, whose entry is this link on the other layouts. -->
    <RenderFor audience="all" device={['mobile']}>
      <div class="all-comments"><OnwardLink {...allComments} /></div>
    </RenderFor>
  </div>
{/snippet}

{@render info({ entry: { id: 'comment', ...allComments }, content })}

<style lang="scss">
  .trakt-title-comment-thread {
    .all-comments {
      margin-block-start: var(--ni-20);
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
    }
  }
</style>
