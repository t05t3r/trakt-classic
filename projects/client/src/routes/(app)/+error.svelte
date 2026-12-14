<script lang="ts">
  import { page } from '$app/state';
  import ErrorPage from '$lib/sections/errors/ErrorPage.svelte';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
</script>

<ErrorPage
  status={page.status}
  frame="shell"
  homeHref={UrlBuilder.dashboard()}
/>
