<script lang="ts" generics="T">
  import { page } from '$app/state';
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import SectionError from '$lib/components/feedback/SectionError.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import Pagination from '$lib/components/pagination/Pagination.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import ContainerPage from '$lib/sections/layout/ContainerPage.svelte';
  import ListDescription from '$lib/sections/subnav/ListDescription.svelte';
  import ListTitleBar from '$lib/sections/subnav/ListTitleBar.svelte';
  import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
  import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';
  import type { ListItemsSectionProps } from './ListItemsSectionProps.ts';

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
  const pages = $derived({
    current: reading?.pages.current ?? FIRST_PAGE,
    total: reading?.pages.total ?? 1,
  });
  const isLoading = $derived(pending || status.kind === 'loading');
  const isPaged = $derived(pages.total > 1);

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

{#snippet pagination(position: 'top' | 'bottom', label: string)}
  {#if isPaged}
    <div class="list-items-pagination" data-position={position}>
      <Pagination
        current={pages.current}
        total={pages.total}
        url={page.url}
        {label}
      />
    </div>
  {/if}
{/snippet}

<div class="trakt-list-items-section" bind:this={root}>
  {@render toolbar(host)}
  {#if heading}
    <ListTitleBar
      title={heading.title}
      href={heading.href}
      {titleId}
    />
    {#if heading.description}
      <ListDescription text={heading.description} />
    {/if}
  {/if}
  <ContainerPage>
    <div class="list-items-body" aria-busy={isLoading} bind:this={body}>
      {#if status.kind === 'empty'}
        <!-- A hide that empties one page leaves the others to reach. -->
        {@render pagination('top', m.label_pagination_navigation_top())}
        <div class="list-items-state">
          <EmptyState>{emptyText}</EmptyState>
        </div>
        {@render pagination('bottom', m.label_pagination_navigation_bottom())}
      {:else if status.kind === 'error'}
        <div class="list-items-state">
          <SectionError
            retry={status.retry}
            fallback={body}
            describedBy={heading ? titleId : undefined}
          />
        </div>
      {:else if status.kind === 'ready'}
        {@render pagination('top', m.label_pagination_navigation_top())}
        <div class="list-items-grid" {@attach track}>
          {@render grid(status.data)}
        </div>
        {@render pagination('bottom', m.label_pagination_navigation_bottom())}
      {/if}
    </div>
  </ContainerPage>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-list-items-section {
    @include section-surface;

    .list-items-body {
      @include fallback-focus-target;
    }

    .list-items-state {
      margin-block: var(--ni-20);
    }

    .list-items-pagination {
      padding-block-end: var(--ni-6);

      &[data-position='top'] {
        margin-block-start: var(--ni-20);
      }

      &[data-position='bottom'] {
        margin-block-end: var(--ni-20);
      }
    }
  }
</style>
