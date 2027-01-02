<script lang="ts">
  import ListsIndexPage from '$lib/sections/lists/ListsIndexPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<ListsIndexPage slug={params.user} view="liked-personal" />
