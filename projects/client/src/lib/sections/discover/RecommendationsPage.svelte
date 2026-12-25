<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import { useDiscoverParams } from '$lib/features/discover/stores/useDiscoverParams.ts';
  import { useRecommendationCards } from '$lib/features/discover/stores/useRecommendationCards.ts';
  import { useWatchedCards } from '$lib/features/filters/stores/useWatchedCards.ts';
  import { toEmptyViewText } from '$lib/features/filters/toEmptyViewText.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListReader from '$lib/features/query/ListReader.svelte';
  import { DISCOVER_PAGE_SIZE } from '$lib/utils/DISCOVER_PAGE_SIZE.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import DiscoverListPage from './DiscoverListPage.svelte';
  import type { RecommendationsPageProps } from './RecommendationsPageProps.ts';

  const { view }: RecommendationsPageProps = $props();

  const { states, watched, hidesWatched, setWatched } = useDiscoverParams(
    fromRune(() => view),
  );

  type Values = Readonly<{
    view: RecommendationsPageProps['view'];
    hidesWatched: boolean;
  }>;

  const values: Values = $derived({ view, hidesWatched: $hidesWatched });

  const read = (current: Values) =>
    useWatchedCards({
      status: useRecommendationCards({
        type: current.view.type,
        limit: DISCOVER_PAGE_SIZE,
        hidesWatched: current.hidesWatched,
      }),
      states,
    });
</script>

<ListReader {values} {read}>
  {#snippet children(reading)}
    <DiscoverListPage
      {view}
      status={reading?.status ?? LOADING_STATUS}
      emptyText={toEmptyViewText({
        reading,
        own: m.text_dashboard_empty_recommendations(),
      })}
      eye={{ value: $watched, onValueChange: setWatched }}
    />
  {/snippet}
</ListReader>
