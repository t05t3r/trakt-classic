<script lang="ts">
  import RatingsPage from '$lib/sections/ratings/RatingsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<RatingsPage filters={params.filters} />
