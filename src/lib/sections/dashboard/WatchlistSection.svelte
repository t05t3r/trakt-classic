<script lang="ts">
  import EpisodeTypeCornerTag from '#lib/components/badges/EpisodeTypeCornerTag.svelte';
  import SectionState from '#lib/components/feedback/SectionState.svelte';
  import SeeMoreLink from '#lib/components/headers/SeeMoreLink.svelte';
  import RowRevealGrid from '#lib/components/pagination/RowRevealGrid.svelte';
  import { useUser } from '#lib/features/auth/stores/useUser.ts';
  import { droppedAtOf } from '#lib/features/filters/droppedAtOf.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { toListSortLabel } from '#lib/features/lists/toListSortLabel.ts';
  import MediaPosterCard from '#lib/features/media-card/components/MediaPosterCard.svelte';
  import { toListItemCard } from '#lib/features/media-card/toListItemCard.ts';
  import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
  import { useQuery } from '#lib/features/query/useQuery.ts';
  import { watchlistPreviewQuery } from '#lib/requests/queries/sync/watchlistPreviewQuery.ts';
  import { useRowCount } from '#lib/stores/useRowCount.ts';
  import { isEmpty } from '#lib/utils/array/isEmpty.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import { toSortDirectionLabel } from '#lib/utils/sort/toSortDirectionLabel.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import IconArrowDown from '@tabler/icons-svelte/icons/arrow-down';
  import IconArrowUp from '@tabler/icons-svelte/icons/arrow-up';
  import IconListCheck from '@tabler/icons-svelte/icons/list-check';

  const ROW_MAX = 3;
  const DEFAULT_ROW_COUNT = 2;
  const COLUMNS = { desktop: 6, tablet: 4, mobile: 2 };

  const query = useQuery(watchlistPreviewQuery());
  const { dropped } = useUser();

  const { rowCount, setRowCount } = useRowCount({
    key: 'list',
    rowMax: ROW_MAX,
    defaultCount: DEFAULT_ROW_COUNT,
  });

  const status = $derived(
    toSectionStatus({
      result: $query,
      select: (data) => data.entries,
      isEmpty,
    }),
  );

  // The help line comes with its cards.
  const order = $derived(
    status.kind === 'ready' ? $query.data?.order : undefined,
  );
  const helpLine = $derived(
    order &&
      m.text_dashboard_help_watchlist({ sort: toListSortLabel(order.by) }),
  );
  const helpDirection = $derived(order && toSortDirectionLabel(order.how));
  const HelpArrow = $derived(
    order?.how === 'asc' ? IconArrowUp : IconArrowDown,
  );

  const itemCount = $derived($query.data?.itemCount);
  const count = $derived(
    itemCount == null ? undefined : toGroupedNumber(itemCount),
  );
  const seeMoreLabel = $derived(
    count == null
      ? m.text_dashboard_watchlist_see_more_uncounted()
      : m.text_dashboard_watchlist_see_more({ count }),
  );
</script>

{#snippet helpText()}
  {helpLine}
  <!-- What the arrow shows. -->
  <span class="watchlist-help-direction">{helpDirection}</span>
  <HelpArrow class="watchlist-help-arrow" aria-hidden="true" />
{/snippet}

{#snippet tools()}
  <SeeMoreLink
    href={UrlBuilder.lists.watchlist('me')}
    label={seeMoreLabel}
    context={m.button_label_dashboard_watchlist_see_more_context()}
  />
{/snippet}

<div class="trakt-watchlist-section">
  <SectionState
    header={{
      title: m.list_title_watchlist(),
      icon: IconListCheck,
      helpText: helpLine ? helpText : undefined,
      helpTextGap: 'none',
      tools,
    }}
    {status}
    emptyText={m.text_dashboard_empty_watchlist()}
  >
    {#snippet children(items)}
      <RowRevealGrid
        {items}
        key={(item) => item.key}
        columns={COLUMNS}
        rowMax={ROW_MAX}
        bind:rowCount={() => $rowCount, setRowCount}
        variant="posters"
      >
        {#snippet item(item)}
          {const card = $derived(toListItemCard(item))}
          <MediaPosterCard
            {card}
            poster={card.poster}
            posterTitle={card.posterTitle}
            showHref={card.showHref}
            {...droppedAtOf({ card }, $dropped)}
          >
            {#snippet badges()}
              <EpisodeTypeCornerTag type={card.episodeType} />
            {/snippet}
          </MediaPosterCard>
        {/snippet}
      </RowRevealGrid>
    {/snippet}
  </SectionState>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-watchlist-section {
    .watchlist-help-direction {
      @include visually-hidden;
    }

    :global(.watchlist-help-arrow) {
      @include control-glyph(var(--icon-size-help-arrow));

      vertical-align: top;
    }
  }
</style>
