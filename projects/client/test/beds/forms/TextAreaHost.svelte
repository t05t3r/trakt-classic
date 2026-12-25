<script lang="ts">
  import TextArea from '$lib/components/forms/TextArea.svelte';

  let value = $state('Spoils');
</script>

<TextArea label="Message" bind:value />
<output data-testid="value">{value}</output>
<button type="button" onclick={() => (value = '')}>Clear</button>
