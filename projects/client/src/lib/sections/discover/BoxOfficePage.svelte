<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import { useBoxOfficeCards } from '$lib/features/discover/stores/useBoxOfficeCards.ts';
  import { useDiscoverParams } from '$lib/features/discover/stores/useDiscoverParams.ts';
  import { useWatchedCards } from '$lib/features/filters/stores/useWatchedCards.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import type { BoxOfficePageProps } from './BoxOfficePageProps.ts';
  import DiscoverListPage from './DiscoverListPage.svelte';

  const { view }: BoxOfficePageProps = $props();

  const { watched, setWatched } = useDiscoverParams(fromRune(() => view));

  // The eye hides client-side, since the box office read takes no filter.
  const status = useWatchedCards({ status: useBoxOfficeCards(), watched });
</script>

<DiscoverListPage
  {view}
  status={$status ?? LOADING_STATUS}
  emptyText={m.text_discover_empty_box_office()}
  eye={{ value: $watched, onValueChange: setWatched }}
/>
