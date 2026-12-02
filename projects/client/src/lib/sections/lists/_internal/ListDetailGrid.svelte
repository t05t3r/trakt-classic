<script lang="ts">
  import { useUser } from '$lib/features/auth/stores/useUser.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import {
    LIST_TYPES,
    type ListDisplayType,
  } from '$lib/features/lists/LIST_TYPES.ts';
  import { useListItems } from '$lib/features/lists/stores/useListItems.ts';
  import { useListParams } from '$lib/features/lists/stores/useListParams.ts';
  import { toListDefaultSort } from '$lib/features/lists/toListDefaultSort.ts';
  import type { ListRef } from '$lib/requests/models/ListRef.ts';
  import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import ListGridPage from '../ListGridPage.svelte';
  import type {
    ListGridDescriptor,
    ListGridPageProps,
  } from '../ListGridPageProps.ts';

  type ListDetailGridProps = {
    list: ListRef;
    summary: MediaListSummary;
  };

  const { list, summary }: ListDetailGridProps = $props();

  // Keyed by its List, so the params made here serve the grid's whole life.
  // svelte-ignore state_referenced_locally
  const params = useListParams<ListDisplayType>({
    types: LIST_TYPES.list,
    defaultSort: toListDefaultSort(summary),
  });

  const { settings } = useUser();

  type Placement = Readonly<{
    href: ListGridDescriptor['heading']['href'];
    ownerCover: ListGridPageProps<ListDisplayType>['ownerCover'];
  }>;

  const { href, ownerCover } = $derived.by((): Placement => {
    if (list.kind === 'official') {
      return {
        href: UrlBuilder.lists.official(list.id),
        ownerCover: {
          owner: summary.user,
          subtitle: m.text_lists_official_owner(),
        },
      };
    }

    // A personal List's route loads the settings before the page renders, so their slug is known.
    const isOwn = list.user === $settings?.slug;

    return {
      href: UrlBuilder.users(list.user).lists(list.slug),
      // The signed-in user's own List sits under the own cover's Lists tab.
      ownerCover: isOwn ? undefined : { owner: summary.user },
    };
  });

  const descriptor: ListGridDescriptor = $derived({
    heading: { title: summary.name, href, description: summary.description },
    emptyText: m.text_lists_empty_list(),
    hasRank: summary.displayNumbers,
    hasFavorite: false,
    hasWatchedShare: true,
  });
</script>

<ListGridPage
  {params}
  read={(values) => useListItems({ list, params, values })}
  list={descriptor}
  {ownerCover}
/>
