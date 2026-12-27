<script lang="ts">
  import { createCommentForms } from '$lib/features/comments/commentForms.ts';
  import type { CommentFormProps } from '$lib/features/comments/components/_internal/CommentFormProps.ts';
  import { toFormTarget } from '$lib/features/comments/components/_internal/toFormTarget.ts';
  import CommentForm from '$lib/features/comments/components/CommentForm.svelte';

  const { target, onsent }: CommentFormProps = $props();

  const { isOpen, sentId, opener, toggle } = createCommentForms();

  const form = $derived(toFormTarget(target));
</script>

<button onclick={() => toggle(form)} {@attach opener(form)}>Open the form</button>
{#if $isOpen(form)}<CommentForm {target} {onsent} />{/if}
{#if $sentId}<p>Card {$sentId} is new</p>{/if}
