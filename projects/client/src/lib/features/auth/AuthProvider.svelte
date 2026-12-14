<script lang="ts">
  import { resolve } from '$app/paths';
  import { navigating, page } from '$app/state';
  import { sessionExpired } from '$lib/features/auth/sessionExpired.ts';
  import { submitLogout } from '$lib/features/auth/submitLogout.ts';
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import { iffy } from '$lib/utils/function/iffy.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import {
    filter,
    fromEvent,
    switchMap,
    take,
    takeUntil,
    tap,
  } from 'rxjs';
  import { onMount } from 'svelte';
  import type { Snippet } from 'svelte';
  import { createAuthContext } from './_internal/createAuthContext.ts';
  import { loadFailure } from './_internal/loadFailure.ts';
  import type { AccountFailure } from './models/AccountFailure.ts';
  import type { AuthData } from './models/AuthData.ts';

  const { auth, failed, children }: {
    auth: Pick<AuthData, 'isAuthorized'>;
    failed: Snippet<[AccountFailure]>;
    children: Snippet;
  } = $props();
  iffy(() =>
    createAuthContext({ isAuthorized: auth.isAuthorized, logout: submitLogout })
  );
  const { user } = iffy(useUser);

  // After an expiry no new box comes up, and one already up stays until the Login Page loads.
  const failure = user.pipe(loadFailure(), takeUntil(sessionExpired));

  onMount(() => {
    const subscription = sessionExpired.pipe(
      take(1),
      // A full document load starts the token, the query cache and the Write Queue afresh.
      tap(() => {
        // `page.url` still holds the page being left while a navigation's `load` runs.
        const { pathname, search } = navigating.to?.url ?? page.url;
        window.location.assign(
          resolve(
            UrlBuilder.landing({
              returnTo: `${pathname}${search}`,
              error: 'expired',
            }),
          ),
        );
      }),
      // A back/forward cache restore would bring the expired page back as it was.
      switchMap(() => fromEvent<PageTransitionEvent>(window, 'pageshow')),
      filter((event) => event.persisted),
    ).subscribe(() => window.location.reload());

    return () => subscription.unsubscribe();
  });
</script>

{#if $failure}
  {@render failed({
    error: $failure,
    // Over loaded data a refetch would cancel the one in flight and send another.
    retry: () => void $user.refetch({ cancelRefetch: false }),
  })}
{:else}
  {@render children()}
{/if}
