<script lang="ts">
  import { page } from '$app/state';
  import type { Pathname, RouteId } from '$app/types';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import MediaListRow from '$lib/features/lists/components/MediaListRow.svelte';
  import { useBuiltInListRows } from '$lib/features/lists/stores/useBuiltInListRows.ts';
  import { useLikedLists } from '$lib/features/lists/stores/useLikedLists.ts';
  import { toListLinks } from '$lib/features/lists/toListLinks.ts';
  import { usePersonalLists } from '$lib/features/media-actions/stores/usePersonalLists.ts';
  import { toKnownFigure } from '$lib/features/query/toKnownFigure.ts';
  import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
  import { useQuery } from '$lib/features/query/useQuery.ts';
  import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import { collaborationListsQuery } from '$lib/requests/queries/users/collaborationListsQuery.ts';
  import ContainerPage from '$lib/sections/layout/ContainerPage.svelte';
  import PageTitle from '$lib/sections/layout/PageTitle.svelte';
  import UserCoverPage from '$lib/sections/layout/UserCoverPage.svelte';
  import ItemCountStat from '$lib/components/stats/ItemCountStat.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import { firstPanelControl } from '$lib/sections/subnav/firstPanelControl.ts';
  import { isEmpty } from '$lib/utils/array/isEmpty.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
  import ListRowsFrame from '$lib/features/lists/components/ListRowsFrame.svelte';
  import { map, type Observable } from 'rxjs';
  import type { ListsIndexPageProps, ListsIndexView } from './ListsIndexPageProps.ts';
  import ListsIndexRows from './ListsIndexRows.svelte';

  type View<K extends ListsIndexView> = {
    value: K;
    group: string;
    label: string;
    path: Pathname;
    route: RouteId;
    read: () => Observable<SectionStatus<ReadonlyArray<MediaListSummary>>>;
    empty: string;
  };

  const PAGE_ID = 'trakt-lists-index-page';

  const LISTS = m.text_lists_view_group_lists();
  const LIKED = m.text_lists_view_group_liked();

  const VIEWS = {
    personal: {
      value: 'personal',
      group: LISTS,
      label: m.text_lists_view_personal(),
      path: UrlBuilder.lists.home(),
      route: '/(app)/users/[user]/lists',
      read: () => usePersonalLists().status,
      empty: m.text_lists_empty_personal(),
    },
    collaborations: {
      value: 'collaborations',
      group: LISTS,
      label: m.text_lists_view_collaborations(),
      path: UrlBuilder.lists.collaborations(),
      route: '/(app)/users/[user]/collaborations',
      read: () =>
        useQuery(collaborationListsQuery()).pipe(
          map((result) => toSectionStatus({ result, isEmpty })),
        ),
      empty: m.text_lists_empty_collaborations(),
    },
    'liked-personal': {
      value: 'liked-personal',
      group: LIKED,
      label: m.text_lists_view_personal(),
      path: UrlBuilder.lists.liked(),
      route: '/(app)/users/[user]/liked-lists',
      read: () => useLikedLists('personal').status,
      empty: m.text_lists_empty_liked_personal(),
    },
    'liked-official': {
      value: 'liked-official',
      group: LIKED,
      label: m.text_lists_view_official(),
      path: UrlBuilder.lists.likedOfficial(),
      route: '/(app)/users/[user]/liked-lists/official',
      read: () => useLikedLists('official').status,
      empty: m.text_lists_empty_liked_official(),
    },
  } as const satisfies { [K in ListsIndexView]: View<K> };

  const VIEW_CHOICES = Object.values(VIEWS).map(({ value, label, group }) => ({
    value,
    label,
    group,
  }));

  const { slug, view }: ListsIndexPageProps = $props();

  const { watchlist, favorites, cover } = useBuiltInListRows();
  // Each route passes a constant view, so the lists read here serve the page's whole life.
  // svelte-ignore state_referenced_locally
  const { group, empty, read } = VIEWS[view];
  const status = read();

  let root: HTMLElement | undefined = $state();

  // Each view is a route of its own, so a landed pick remounts the page, which drops the focus.
  const pickView = async (next: ListsIndexView) => {
    const { path, route } = VIEWS[next];
    await pushKeepingSearch(path);

    // goto resolves even when another navigation overtook it. The landed URL may
    // name the user by slug, so only the route tells which view it is.
    if (page.route.id !== route) return;
    // Focus off the body was moved by the user.
    if (document.activeElement !== document.body) return;

    const landed = document.getElementById(PAGE_ID);
    if (landed) firstPanelControl(landed)?.focus();
  };
</script>

<PageTitle title={m.page_title_lists()} />

<UserCoverPage
  cover={$cover}
  coverChoice={{ selected: 'lists' }}
  hiddenHeading={m.page_title_lists()}
>
  <div id={PAGE_ID} class="trakt-lists-index-page" bind:this={root}>
    <SubnavToolbar
      host={{ loading: $status.kind === 'loading', escapeScope: root }}
      figures={toKnownFigure($status, (lists) => lists.length)}
    >
      {#snippet start()}
        <PanelChoiceMenu
          label={m.label_lists_view()}
          prefix={m.button_label_lists_view({ group })}
          value={view}
          choices={VIEW_CHOICES}
          onChange={pickView}
          changed={view !== 'personal'}
        />
      {/snippet}
      {#snippet stats(count)}
        {#if count !== null}
          <ItemCountStat
            itemCount={count}
            unit="listsTitle"
            icon={IconAlignLeft}
            size="lg"
            labelShown="wide"
          />
        {/if}
      {/snippet}
    </SubnavToolbar>
    <ContainerPage>
      {#if view === 'personal'}
        <ListsIndexRows
          builtIns={{ watchlist, favorites }}
          {status}
          {empty}
          {slug}
        />
      {:else}
        <ListRowsFrame status={$status} {empty}>
          {#snippet row(list)}
            {@const links = toListLinks(list)}
            <MediaListRow
              {list}
              href={links?.href}
              progress={links?.progress}
            />
          {/snippet}
        </ListRowsFrame>
      {/if}
    </ContainerPage>
  </div>
</UserCoverPage>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-lists-index-page {
    @include section-surface;
  }
</style>
