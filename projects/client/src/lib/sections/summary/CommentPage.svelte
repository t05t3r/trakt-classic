<script lang="ts">
  import { toCommentHeading } from '$lib/features/comments/toCommentHeading.ts';
  import { useTitle } from '$lib/features/summary/stores/useTitle.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import TitleCommentThread from './_internal/TitleCommentThread.svelte';
  import TitleSubPage from './_internal/TitleSubPage.svelte';
  import type { CommentPageProps } from './CommentPageProps.ts';

  const { entry, comment, currentId }: CommentPageProps = $props();

  const { title, commentsStatus, progressStatus } = useTitle({
    entry$: fromRune(() => entry),
  });
</script>

{#if $title}
  <TitleSubPage title={$title} current={toCommentHeading(comment)}>
    {#snippet children(frame)}
      <TitleCommentThread
        {...frame}
        address={$title.address}
        total={$commentsStatus}
        progress={$progressStatus}
        {comment}
        {currentId}
      />
    {/snippet}
  </TitleSubPage>
{/if}
