<script lang="ts">
  import { page } from '$app/state';
  import Pagination from '#lib/components/pagination/Pagination.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import type { ListPaginationProps } from './ListPaginationProps.ts';

  const LABELS = {
    top: m.label_pagination_navigation_top,
    bottom: m.label_pagination_navigation_bottom,
  };

  const { pages, position }: ListPaginationProps = $props();
</script>

{#if pages.total !== undefined && pages.total > 1}
  <div class="trakt-list-pagination" data-position={position}>
    <Pagination
      current={pages.current}
      total={pages.total}
      url={page.url}
      label={LABELS[position]()}
    />
  </div>
{/if}

<style lang="scss">
  .trakt-list-pagination {
    padding-block-end: var(--ni-6);

    // The caller may set the top block's gap below with `--list-pagination-top-offset`.
    &[data-position='top'] {
      margin-block: var(--ni-20) var(--list-pagination-top-offset, var(--ni-0));
    }

    // From the last row's or card's end. The caller may set another with `--list-pagination-bottom-offset`.
    &[data-position='bottom'] {
      margin-block: var(--list-pagination-bottom-offset, var(--ni-20)) var(--ni-20);
    }
  }
</style>
