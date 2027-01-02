<script lang="ts">
  import ConfirmationDialog from "./_internal/ConfirmationDialog.svelte";
  import { createConfirmationContext } from "./_internal/createConfirmationContext";
  import { mapToConfirmation } from "./_internal/mapToConfirmation.ts";
  import type { Snippet } from "svelte";

  const { children }: { children: Snippet } = $props();

  const { activeConfirmation, hideConfirmation } = createConfirmationContext();

  // Null once answered, while what the closing dialog holds may still read its props.
  const confirmation = $derived(
    $activeConfirmation && mapToConfirmation($activeConfirmation),
  );

  const settle = (answer: "onConfirm" | "onAlternate" | "onCancel") => {
    const request = activeConfirmation.value;
    hideConfirmation();

    request?.[answer]?.();
  };
</script>

{@render children()}

{#if confirmation}
  <ConfirmationDialog
    {...confirmation}
    onConfirm={() => settle("onConfirm")}
    onAlternate={() => settle("onAlternate")}
    onCancel={() => settle("onCancel")}
  />
{/if}
