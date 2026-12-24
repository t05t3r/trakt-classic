<script lang="ts">
  import MineLists from '$lib/features/lists/components/MineLists.svelte';
  import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
  import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
  import type { TargetId } from '$lib/requests/models/TargetId.ts';

  const { target }: { target: TargetId } = $props();

  const { invalidate } = useInvalidator();
</script>

<!-- A like refetches the viewer's Lists, not their items. -->
<button
  type="button"
  onclick={() => invalidate(InvalidateAction.List.Like)}
>
  Refetch the Lists
</button>

<MineLists {target}>
  {#snippet children(status)}
    <output aria-label="Mine">{status.kind}</output>
    {#if status.kind === 'ready'}
      <ul>
        {#each status.data as list (list.key)}
          <li>{list.name}</li>
        {/each}
      </ul>
    {:else if status.kind === 'error'}
      <button type="button" onclick={status.retry}>Retry</button>
    {/if}
  {/snippet}
</MineLists>
