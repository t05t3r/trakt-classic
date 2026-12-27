<script lang="ts">
  import { afterNavigate, goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import OnwardLink from '$lib/components/headers/OnwardLink.svelte';
  import { createCommentForms } from '$lib/features/comments/commentForms.ts';
  import CommentThread from '$lib/features/comments/components/CommentThread.svelte';
  import { createCommentRetention } from '$lib/features/comments/createCommentRetention.ts';
  import { useCommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
  import { toAllCommentsLink } from '$lib/features/comments/toAllCommentsLink.ts';
  import { withCommentFacts } from '$lib/features/comments/withCommentFacts.ts';
  import { useDeletedComments } from '$lib/features/media-actions/stores/useDeletedComments.ts';
  import { queueNavigation } from '$lib/features/view-params/queueNavigation.svelte.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { trackMounted } from '$lib/utils/lifecycle/trackMounted.ts';
  import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
  import { holdAtTop } from '$lib/utils/scroll/holdAtTop.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { onDestroy } from 'svelte';
  import type { TitleCommentThreadProps } from './TitleCommentThreadProps.ts';

  const { address, total, progress, comment, currentId, info, media, href }:
    TitleCommentThreadProps = $props();

  createCommentForms();
  const facts = useCommentFacts({
    title: () => address,
    media: () => media,
    progress: () => progress,
  });

  const allComments = $derived(toAllCommentsLink(href, total));

  let thread: HTMLElement | undefined = $state();

  const { isDeleted } = useDeletedComments();
  const isTopDeleted = $derived($isDeleted(comment.id));
  // Where the page goes once a comment it cannot do without is deleted.
  const nextPath = $derived.by(() => {
    if (isTopDeleted) return UrlBuilder.titleComments(href);
    return $isDeleted(currentId) ? UrlBuilder.comment(comment.id) : undefined;
  });

  const isMounted = trackMounted();

  // Read again once queued: a navigation under way may have left the deleted comment.
  const replaceAddress = () => {
    if (!isMounted() || nextPath === undefined) return;

    // The rest of a thread stays where the viewer reads it.
    const stays = !isTopDeleted;
    return goto(resolve(nextPath), {
      replaceState: true,
      noScroll: stays,
      keepFocus: stays,
    });
  };

  $effect(() => {
    if (nextPath) void queueNavigation(replaceAddress);
  });

  const track = createCommentRetention({
    body: () => thread,
    // The comment on top loses its date's link at its own address.
    update: () => currentId,
  });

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
  <div class="trakt-title-comment-thread" bind:this={thread} {@attach track}>
    <StatusFrame
      status={isTopDeleted
      ? LOADING_STATUS
      : withCommentFacts({ kind: 'ready', data: comment }, $facts)}
    >
      {#snippet empty()}{/snippet}
      {#snippet children({ shown, facts })}
        {#key comment.id}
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
  @use '$style/scss/mixins/index' as *;

  .trakt-title-comment-thread {
    @include fallback-focus-target;

    .all-comments {
      margin-block-start: var(--ni-20);
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
    }
  }
</style>
