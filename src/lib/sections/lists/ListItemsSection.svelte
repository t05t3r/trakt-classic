<script lang="ts" generics="T">
  import EmptyState from '#lib/components/feedback/EmptyState.svelte';
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import SectionError from '#lib/components/feedback/SectionError.svelte';
  import { createCellRetention } from '#lib/components/menus/createCellRetention.svelte.ts';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import ListDescription from '#lib/sections/subnav/ListDescription.svelte';
  import ListTitleBar from '#lib/sections/subnav/ListTitleBar.svelte';
  import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';
  import type { ToolbarHost } from '#lib/sections/subnav/ToolbarHost.ts';
  import type { ListItemsSectionProps } from './ListItemsSectionProps.ts';
  import ListPagination from './ListPagination.svelte';

  const {
    reading,
    pending,
    heading,
    emptyText,
    grid,
    toolbar,
    cellSelector,
  }: ListItemsSectionProps<T> = $props();

  const id = $props.id();
  const titleId = `${id}-title`;
  let root: HTMLElement | undefined = $state();
  let body: HTMLElement | undefined = $state();

  const status = $derived(reading?.status ?? LOADING_STATUS);
  const pages = $derived(reading?.pages ?? { current: FIRST_PAGE, total: undefined });
  const isLoading = $derived(pending || status.kind === 'loading');

  // The grid and the pagination sit outside the toolbar, so an Escape from them closes its panel.
  const host: ToolbarHost = $derived({
    loading: isLoading,
    escapeScope: root,
  });

  const track = createCellRetention({
    cellSelector: () => cellSelector,
    body: () => body,
    update: () => status,
  });
</script>

<div class="trakt-list-items-section" bind:this={root}>
  {@render toolbar(host)}
  {#if heading}
    <ListTitleBar title={heading.title} href={heading.href} {titleId} />
    {#if heading.description}
      <ListDescription text={heading.description} />
    {/if}
  {/if}
  <ContainerPage>
    <div class="list-items-body" aria-busy={isLoading} bind:this={body}>
      {#if status.kind === 'empty'}
        <!-- A hide that empties one page leaves the others to reach. -->
        <ListPagination {pages} position="top" />
        <div class="list-items-state">
          <EmptyState>{emptyText}</EmptyState>
        </div>
        <ListPagination {pages} position="bottom" />
      {:else if status.kind === 'error'}
        <div class="list-items-state">
          <SectionError {status} fallback={body} describedBy={heading ? titleId : undefined} />
        </div>
      {:else if status.kind === 'ready'}
        <ListPagination {pages} position="top" />
        <div class="list-items-grid" {@attach track}>
          {@render grid(status.data)}
        </div>
        <ListPagination {pages} position="bottom" />
      {/if}
    </div>
  </ContainerPage>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-list-items-section {
    @include section-surface;

    .list-items-body {
      @include no-focus-ring;

      // A poster card keeps a gap under its titles, which would add to the one above the page numbers.
      // Only a card in the last day counts, since a closed one ends in its heading.
      &:has(:global(.trakt-poster-card:not(.day-cards:not(:last-child) *))) {
        --list-pagination-bottom-offset: var(--ni-neg-5);
      }
    }

    .list-items-state {
      margin-block: var(--ni-20);
    }
  }
</style>
