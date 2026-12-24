<script lang="ts">
  import { page } from '$app/state';
  import { toSearchPathType } from '$lib/features/search/_internal/toSearchPathType.ts';
  import SearchResultsPage from '$lib/sections/search/SearchResultsPage.svelte';

  // A new object at each landing, as the route's data may be.
  const data = $derived({
    type: toSearchPathType(page.url.pathname) ?? 'media',
  });
</script>

<SearchResultsPage type={data.type} />
