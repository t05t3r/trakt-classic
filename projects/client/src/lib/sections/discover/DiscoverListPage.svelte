<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import SectionError from '$lib/components/feedback/SectionError.svelte';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import { createCellRetention } from '$lib/components/menus/createCellRetention.svelte.ts';
  import PrevNextNav from '$lib/components/pagination/PrevNextNav.svelte';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import SidenavFrame from '$lib/sections/sidenav/SidenavFrame.svelte';
  import SidenavNav from '$lib/sections/sidenav/SidenavNav.svelte';
  import DiscoverCard from './_internal/DiscoverCard.svelte';
  import { discoverNavItems } from './_internal/discoverNavItems.ts';
  import PeriodMenu from './_internal/PeriodMenu.svelte';
  import { toDiscoverDescription } from './_internal/toDiscoverDescription.ts';
  import { toDiscoverTitle } from './_internal/toDiscoverTitle.ts';
  import type { DiscoverListPageProps } from './DiscoverListPageProps.ts';

  const {
    view,
    meta,
    status,
    emptyText,
    steps,
    eye,
    onPeriodChange,
  }: DiscoverListPageProps = $props();

  let body: HTMLElement | undefined = $state();

  // The cards are drawn from the status, so each new status is an update.
  const track = createCellRetention({
    body: () => body,
    update: () => status,
  });

  const isLoading = $derived(status.kind === 'loading');
  const heading = $derived(
    view.type === 'show' ? m.text_sidenav_shows() : m.text_sidenav_movies(),
  );
  const navItems = $derived(discoverNavItems({ view, watched: eye.value }));
</script>

<PageTitle title={toDiscoverTitle(view)} />

{#snippet sentence()}
  <MessageWithBold message={toDiscoverDescription({ view, meta })} />
{/snippet}

{#snippet periodMenu()}
  {#if 'period' in view && onPeriodChange}
    <PeriodMenu value={view.period} onChange={onPeriodChange} />
  {/if}
{/snippet}

{#snippet nav()}
  <SidenavNav label={m.text_sidenav_group_trakt()} items={navItems} />
{/snippet}

{#snippet trailing()}
  {#if steps}<PrevNextNav {...steps} />{/if}
{/snippet}

<SidenavFrame
  title={heading}
  prev={steps?.prev}
  next={steps?.next}
  loading={isLoading}
  {eye}
  controls={periodMenu}
  description={sentence}
  {nav}
>
  <div
    class="trakt-discover-list"
    aria-busy={isLoading}
    bind:this={body}
    {@attach track}
  >
    {#if status.kind === 'error'}
      <div class="discover-list-state">
        <SectionError {status} fallback={body} />
      </div>
    {:else if status.kind === 'empty'}
      <div class="discover-list-state">
        <EmptyState>{emptyText}</EmptyState>
      </div>
    {:else if status.kind === 'ready'}
      <PosterGrid
        items={status.data}
        key={(row) => row.card.target.id}
        variant="frame"
        hasHeroPair
        trailing={steps ? trailing : undefined}
      >
        {#snippet item(row)}
          <DiscoverCard
            card={row.card}
            isFaded={row.isFaded}
            droppedAt={row.droppedAt}
            hide={row.hide}
          />
        {/snippet}
      </PosterGrid>
    {/if}
  </div>
</SidenavFrame>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-discover-list {
    @include fallback-focus-target;
  }

  // The empty and error boxes sit as the frame's first row.
  .discover-list-state {
    margin: var(--ni-10);
  }
</style>
