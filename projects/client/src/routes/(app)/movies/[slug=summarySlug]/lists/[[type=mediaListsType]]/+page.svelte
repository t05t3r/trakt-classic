<script lang="ts">
  import MovieListsPage from '$lib/sections/summary/MovieListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MovieListsPage slug={params.slug} type={params.type ?? 'personal'} />
