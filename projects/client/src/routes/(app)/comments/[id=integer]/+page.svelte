<script lang="ts">
  import CommentPage from '$lib/sections/summary/CommentPage.svelte';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
</script>

<CommentPage
  entry={data.entry}
  comment={data.comment}
  currentId={data.currentId}
/>
