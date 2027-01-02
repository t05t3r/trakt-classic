<script lang="ts">
  import {
    type CommentFormTarget,
    createCommentForms,
  } from '#lib/features/comments/commentForms.ts';
  import CommentFormStandIn from './CommentFormStandIn.svelte';

  const {
    cards,
    onpick,
  }: {
    cards: ReadonlyArray<number>;
    onpick: () => void;
  } = $props();

  const { isOpen, sentId, opener, toggle, receive, whenFree } = createCommentForms();

  const POST: CommentFormTarget = { kind: 'post' };

  const isOn = (target: CommentFormTarget, id: number) =>
    target.kind !== 'post' && target.id === id;
</script>

<button onclick={() => whenFree(onpick)}>Pick</button>
<button onclick={() => whenFree(onpick, (target) => isOn(target, 2))}>Fold over 2</button>
<button aria-expanded={$isOpen(POST)} onclick={() => toggle(POST)} {@attach opener(POST)}>
  Add comment
</button>
{#if $isOpen(POST)}
  <CommentFormStandIn target={POST} />
{/if}

{#each cards as id (id)}
  {const targets = $derived([
    { kind: 'reply', id },
    { kind: 'edit', id },
  ] as const)}
  <article aria-label="Comment {id}" {@attach $sentId === id && receive}>
    {#each targets as target (target.kind)}
      <button onclick={() => toggle(target)} {@attach opener(target)}>
        {target.kind === 'reply' ? 'Reply to' : 'Edit'} {id}
      </button>
      {#if $isOpen(target)}
        <CommentFormStandIn {target} />
      {/if}
    {/each}
  </article>
{/each}
