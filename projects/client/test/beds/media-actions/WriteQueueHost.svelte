<script lang="ts">
  import type { WriteQueue } from '$lib/features/media-actions/_internal/createWriteQueue.ts';
  import { getWriteQueueContext } from '$lib/features/media-actions/_internal/getWriteQueueContext.ts';
  import WriteQueueProvider from '$lib/features/media-actions/WriteQueueProvider.svelte';
  import StoreRunner from '$test/beds/store/_internal/StoreRunner.svelte';

  const { output }: { output: (queue: WriteQueue) => void } = $props();
</script>

<WriteQueueProvider>
  <StoreRunner
    factory={getWriteQueueContext}
    output={(value) => output(value as WriteQueue)}
  />
</WriteQueueProvider>
