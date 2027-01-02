<script lang="ts">
  import {
    type CommentFormTarget,
    useCommentForms,
  } from '#lib/features/comments/commentForms.ts';
  import { onMount } from 'svelte';

  const { target }: { target: CommentFormTarget } = $props();

  const NEW_COMMENT = 9;

  const { hold, close, sent } = useCommentForms();
  let text = $state('');
  let isSending = $state(false);

  onMount(() => hold(target, () => text !== '' && !isSending));
</script>

<textarea aria-label="Your comment" bind:value={text}></textarea>
<button onclick={close}>Cancel</button>
<button onclick={() => (isSending = true)}>Post</button>
<button onclick={() => sent(NEW_COMMENT)}>Accept</button>
<button onclick={() => sent()}>Accept edit</button>
