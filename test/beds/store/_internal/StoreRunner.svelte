<script lang="ts">
  import { iffy } from "#lib/utils/function/iffy.ts";

  const { run }: { run: () => unknown } = $props();

  iffy(() => run());
</script>
