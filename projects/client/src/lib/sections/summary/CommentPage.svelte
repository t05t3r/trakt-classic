<script lang="ts">
  import { useCommentEdits } from '$lib/features/comments/stores/useCommentEdits.ts';
  import { toCommentHeading } from '$lib/features/comments/toCommentHeading.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { useTitle } from '$lib/features/summary/stores/useTitle.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import TitleCommentThread from './_internal/TitleCommentThread.svelte';
  import TitleSubPage from './_internal/TitleSubPage.svelte';
  import type { CommentPageProps } from './CommentPageProps.ts';

  const { entry, comment, currentId }: CommentPageProps = $props();

  const { title, commentsStatus, progressStatus } = useTitle({
    entry$: fromRune(() => entry),
  });

  const { latestOf } = useCommentEdits();
</script>

{#if $title}
  <TitleSubPage
    title={$title}
    current={toCommentHeading($latestOf(comment))}
    hiddenHeading={m.text_comments_title()}
  >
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
