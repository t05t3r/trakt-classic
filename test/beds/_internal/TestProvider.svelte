<script lang="ts">
  import HintHost from '#lib/components/tooltip/HintHost.svelte';
  import AuthProvider from '#lib/features/auth/AuthProvider.svelte';
  import { mapToAuthData } from '#lib/features/auth/mapToAuthData.ts';
  import type { Session } from '#lib/features/auth/models/Session.ts';
  import ConfirmationProvider from '#lib/features/confirmation/ConfirmationProvider.svelte';
  import { createQueryClient } from '#lib/features/query/createQueryClient.ts';
  import QueryClientProvider from '#lib/features/query/QueryClientProvider.svelte';
  import SearchProvider from '#lib/features/search/SearchProvider.svelte';
  import WriteQueueProvider from '#lib/features/media-actions/WriteQueueProvider.svelte';
  import AccountBox from '#lib/sections/errors/AccountBox.svelte';
  import ToastRegion from '#lib/sections/navbar/ToastRegion.svelte';
  import { time } from '#lib/utils/timing/time.ts';
  import type { Snippet } from 'svelte';
  import { onTestFinished } from 'vitest';
  import UserLoadedProbe from '#test/beds/_internal/UserLoadedProbe.svelte';

  const {
    children,
    onUserLoaded,
    session = {
      access: 'test-access-token',
      refresh: 'test-refresh-token',
      expiresAt: Date.now() + time.hours(1),
    },
  }: {
    children: Snippet;
    onUserLoaded?: () => void;
    session?: Session | null;
  } = $props();

  const queryClient = createQueryClient({ retryDelay: 0 });
  // A query waiting to retry would send that request in the next test.
  onTestFinished(() => queryClient.clear());
</script>

<QueryClientProvider client={queryClient}>
  <WriteQueueProvider gapMs={0}>
    <ConfirmationProvider>
      <AuthProvider auth={mapToAuthData(session)}>
        {#snippet failed(failure)}
          <AccountBox {...failure} />
        {/snippet}
        <ToastRegion />
        {#if onUserLoaded}
          <UserLoadedProbe onLoaded={onUserLoaded} />
        {/if}
        <SearchProvider>
          {@render children()}
        </SearchProvider>
        <HintHost />
      </AuthProvider>
    </ConfirmationProvider>
  </WriteQueueProvider>
</QueryClientProvider>
