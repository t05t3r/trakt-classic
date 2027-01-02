<script lang="ts">
  import ToolbarFilterBand from '$lib/sections/lists/ToolbarFilterBand.svelte';
  import SubnavToolbarHost from '$test/beds/subnav/SubnavToolbarHost.svelte';

  type ToolbarFilterBandHostProps = { filter: string | null };

  const { filter }: ToolbarFilterBandHostProps = $props();
</script>

<ToolbarFilterBand {filter}>
  {#snippet toolbar()}
    <SubnavToolbarHost />
  {/snippet}
  {#snippet band(shown)}
    <button type="button">Clear {shown}</button>
  {/snippet}
</ToolbarFilterBand>
