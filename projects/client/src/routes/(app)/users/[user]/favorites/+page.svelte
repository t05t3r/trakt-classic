<script lang="ts">
  import BuiltInListPage from '$lib/sections/lists/BuiltInListPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<BuiltInListPage list="favorites" slug={params.user} />
