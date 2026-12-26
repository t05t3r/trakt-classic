<script lang="ts">
  import MediaListsPage from '$lib/sections/summary/MediaListsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaListsPage
  address={{ type: 'show', slug: params.slug }}
  type={params.type ?? 'personal'}
/>
