<script lang="ts">
  import { page } from '$app/state';
  import ErrorPage from '$lib/sections/errors/ErrorPage.svelte';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
</script>

<main>
  <ErrorPage
    status={page.status}
    frame="bare"
    homeHref={UrlBuilder.landing()}
  />
</main>
