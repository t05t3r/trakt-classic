<script lang="ts">
  import type { ErrorPageProps } from './_internal/ErrorPageProps.ts';
  import ErrorPage from './ErrorPage.svelte';

  const props: Omit<ErrorPageProps, 'frame'> = $props();
</script>

<!-- Stands in for the running app, so a link out of it loads the app anew. -->
<main data-sveltekit-reload>
  <!-- The alert role sits here, not in ErrorPage, so a route's error page is no alert. -->
  <div role="alert">
    <ErrorPage frame="bare" {...props} />
  </div>
</main>
