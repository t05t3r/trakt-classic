<script lang="ts">
  import * as m from '$lib/features/i18n/messages.ts';
  import ConfirmationProvider from '$lib/features/confirmation/ConfirmationProvider.svelte';
  import ErrorProvider from '$lib/features/errors/ErrorProvider.svelte';
  import WriteQueueProvider from '$lib/features/media-actions/WriteQueueProvider.svelte';
  import NavigationProvider from '$lib/features/navigation/NavigationProvider.svelte';
  import QueryClientProvider from '$lib/features/query/QueryClientProvider.svelte';
  import ErrorAlert from '$lib/sections/errors/ErrorAlert.svelte';
  import { setHydrated } from '$lib/utils/hydration/hydration.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import '$style/index.ts';
  import { onMount } from 'svelte';

  const { children, data } = $props();

  // A parent mounts after its children, so every image of the first render reads it as not yet hydrated.
  onMount(() => setHydrated(true));
</script>

<svelte:head>
  <title>{m.text_app_name()}</title>
</svelte:head>

<ErrorProvider>
  <!-- Outside every provider below, so nothing here may read one. -->
  {#snippet failed()}
    <ErrorAlert status={500} homeHref={UrlBuilder.landing()} />
  {/snippet}
  <QueryClientProvider client={data.queryClient}>
    <WriteQueueProvider>
      <ConfirmationProvider>
        <NavigationProvider>
          {@render children()}
        </NavigationProvider>
      </ConfirmationProvider>
    </WriteQueueProvider>
  </QueryClientProvider>
</ErrorProvider>
