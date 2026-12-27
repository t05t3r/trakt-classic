<script lang="ts">
  import { useCommentForms } from '../commentForms.ts';
  import type { NewCommentFormProps } from './_internal/NewCommentFormProps.ts';
  import CommentForm from './CommentForm.svelte';

  const { title, mediaId, siblings }: NewCommentFormProps = $props();

  const { isOpen } = useCommentForms();
</script>

{#if $isOpen({ kind: 'post' })}
  <div class="trakt-new-comment-form">
    <CommentForm target={{ kind: 'post', title, mediaId }} {siblings} />
  </div>
{/if}

<style>
  .trakt-new-comment-form {
    margin-block: var(--ni-20) var(--ni-60);
  }
</style>
