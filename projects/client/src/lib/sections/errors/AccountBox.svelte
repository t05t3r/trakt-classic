<script lang="ts">
  import type { AccountFailure } from '$lib/features/auth/models/AccountFailure.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { hasFetchStatus } from '$lib/features/query/hasFetchStatus.ts';
  import { RATE_LIMITED } from '$lib/utils/requests/RATE_LIMITED.ts';
  import ErrorPage from './ErrorPage.svelte';

  const { error, retry }: AccountFailure = $props();

  const isRateLimited = $derived(hasFetchStatus(error, RATE_LIMITED));
</script>

<main>
  <!-- The alert role sits here, not in ErrorPage, so a route's error page is no alert. -->
  <div role="alert">
    <ErrorPage
      frame="bare"
      status={isRateLimited ? RATE_LIMITED : undefined}
      help={isRateLimited ? undefined : m.error_text_auth_unavailable()}
      {retry}
    />
  </div>
</main>
