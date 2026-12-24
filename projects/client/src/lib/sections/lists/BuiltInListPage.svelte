<script lang="ts">
  import { BUILT_IN_LISTS } from '$lib/features/lists/BUILT_IN_LISTS.ts';
  import {
    LIST_TYPES,
    type ListDisplayType,
  } from '$lib/features/lists/LIST_TYPES.ts';
  import { useListItems } from '$lib/features/lists/stores/useListItems.ts';
  import { useListParams } from '$lib/features/lists/stores/useListParams.ts';
  import ListGridPage from './ListGridPage.svelte';
  import type { ListGridDescriptor } from './ListGridPageProps.ts';

  type BuiltInListPageProps = {
    list: keyof typeof BUILT_IN_LISTS;
    slug: string;
  };

  const { list, slug }: BuiltInListPageProps = $props();

  // Each route passes a constant list, so the params made here serve the page's whole life.
  // svelte-ignore state_referenced_locally
  const params = useListParams<ListDisplayType>({ types: LIST_TYPES[list] });

  const descriptor: ListGridDescriptor = $derived.by(() => {
    const { title, description, emptyText, href, ...flags } =
      BUILT_IN_LISTS[list];

    return {
      heading: { title: title(), href: href(slug), description: description() },
      emptyText: emptyText(),
      ...flags,
    };
  });
</script>

<ListGridPage
  {params}
  read={(values) => useListItems({ list, params, values })}
  list={descriptor}
/>
