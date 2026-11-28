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
  {#snippet children(latest, key)}
    <button type="button" onclick={() => (isOpen = !isOpen)}>
      {isOpen ? 'Open' : 'Closed'}
    </button>
    <output aria-label="Reading">{latest?.reading}</output>
    <output aria-label="Keys">{latest?.key} under {key}</output>
  {/snippet}
</ListReader>
