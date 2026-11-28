<script>
  import TestProvider from "$test/beds/_internal/TestProvider.svelte";
  import StoreRunner from "$test/beds/store/_internal/StoreRunner.svelte";

  const input = $props();
</script>

<TestProvider onUserLoaded={input.onUserLoaded}>
  {#if input.factory}
    <StoreRunner factory={input.factory} output={input.onFactoryOutput} />
  {/if}
  <input.component {...input.componentProps} />
</TestProvider>
