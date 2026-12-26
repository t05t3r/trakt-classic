<script lang="ts">
  import MediaCommentsPage from '$lib/sections/summary/MediaCommentsPage.svelte';
  import type { PageProps } from './$types';

  const { params }: PageProps = $props();
</script>

<MediaCommentsPage
  address={{ type: 'movie', slug: params.slug }}
/>
