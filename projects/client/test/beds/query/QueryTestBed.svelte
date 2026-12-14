<script lang="ts">
  import type { ComponentProps } from "svelte";
  import TestProvider from "$test/beds/_internal/TestProvider.svelte";
  import QueryRunner from "$test/beds/query/_internal/QueryRunner.svelte";

  const props: ComponentProps<typeof QueryRunner> = $props();
</script>

<TestProvider>
  <QueryRunner {...props} />
</TestProvider>
