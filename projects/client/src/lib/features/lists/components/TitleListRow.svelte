<script lang="ts">
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import { toListLinks } from '../toListLinks.ts';
  import MediaListRow from './MediaListRow.svelte';
  import OwnListTag from './OwnListTag.svelte';

  // A list that holds the page's title, the viewer's own among them.
  const { list }: { list: MediaListSummary } = $props();

  const links = $derived(toListLinks(list));
</script>

<MediaListRow {list} href={links?.href} progress={links?.progress}>
  {#snippet tags()}
    <OwnListTag owner={list.user.slug} />
  {/snippet}
</MediaListRow>
