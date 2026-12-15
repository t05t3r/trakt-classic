<script lang="ts">
  import type { ComponentProps } from "svelte";
  import TestProvider from "$test/beds/_internal/TestProvider.svelte";
  import StoreRunner from "$test/beds/store/_internal/StoreRunner.svelte";

  const props: ComponentProps<typeof StoreRunner> = $props();
</script>

<TestProvider>
  <StoreRunner {...props} />
</TestProvider>
