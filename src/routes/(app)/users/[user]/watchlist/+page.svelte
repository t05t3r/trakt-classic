<script lang="ts">
  import BuiltInListPage from '#lib/sections/lists/BuiltInListPage.svelte';
  import type { PageProps } from './$types';

  const { params, data }: PageProps = $props();
</script>

<BuiltInListPage
  list="watchlist"
  slug={params.user}
  defaultSort={data.defaultSort}
/>
