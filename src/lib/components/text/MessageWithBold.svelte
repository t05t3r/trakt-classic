<script lang="ts">
  import { splitBold } from "$lib/utils/string/splitBold.ts";

  const { message }: { message: string } = $props();

  const segments = $derived(splitBold(message));
</script>

{#each segments as { text, bold }, index (index)}
  {#if bold}<b>{text}</b>{:else}{text}{/if}
{/each}
