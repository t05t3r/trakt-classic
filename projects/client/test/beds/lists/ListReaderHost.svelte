<script lang="ts">
  import ListReader from '$lib/sections/lists/ListReader.svelte';
  import type { Observable } from 'rxjs';

  type HostValues = Readonly<{ key: string }>;

  type ListReaderHostProps = {
    values: HostValues | undefined;
    read: (values: HostValues) => Observable<string>;
  };

  const { values, read }: ListReaderHostProps = $props();

  let isOpen = $state(false);
</script>

<ListReader {values} {read}>
  {#snippet children(live, key)}
    <button type="button" onclick={() => (isOpen = !isOpen)}>
      {isOpen ? 'Open' : 'Closed'}
    </button>
    <output aria-label="Reading">{live}</output>
    <output aria-label="Key">{key}</output>
  {/snippet}
</ListReader>
