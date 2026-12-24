<script lang="ts">
  import { page } from '$app/state';
  import MessageWithBold from '$lib/components/text/MessageWithBold.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import FrameGrid from '$lib/sections/sidenav/FrameGrid.svelte';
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

  const isLoading = $derived(status.kind === 'loading');
  const heading = $derived(
    view.type === 'show' ? m.text_sidenav_shows() : m.text_sidenav_movies(),
  );
  const navItems = $derived(discoverNavItems({ view, url: page.url }));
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
  <!-- The empty and error boxes sit as the frame's first row. -->
  <FrameGrid
    {status}
    {emptyText}
    {steps}
    key={(row) => row.card.target.id}
    art="fanart"
    hasHeroPair
    --frame-grid-state-margin="var(--ni-10)"
  >
    {#snippet item(row)}
      <DiscoverCard
        card={row.card}
        isFaded={row.isFaded}
        droppedAt={row.droppedAt}
        hide={row.hide}
      />
    {/snippet}
  </FrameGrid>
</SidenavFrame>
