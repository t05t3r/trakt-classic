<script lang="ts">
  import ListPagination from '#lib/sections/lists/ListPagination.svelte';
  import type { PagedColumnProps } from './PagedColumnProps.ts';

  const { pages, busy, children }: PagedColumnProps = $props();
</script>

<div class="trakt-paged-column" aria-busy={busy}>
  {#if pages}
    <ListPagination {pages} position="top" />
  {/if}
  {@render children()}
  {#if pages}
    <ListPagination {pages} position="bottom" />
  {/if}
</div>
