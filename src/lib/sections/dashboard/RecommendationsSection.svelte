<script lang="ts">
  import type { ResolvedPathname } from '$app/types';
  import SectionState from '#lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
  import SeeMoreLink from '#lib/components/headers/SeeMoreLink.svelte';
  import { combineReveals } from '#lib/components/pagination/combineReveals.ts';
  import LoadMore from '#lib/components/pagination/LoadMore.svelte';
  import type { RowReveal } from '#lib/components/pagination/RowReveal.ts';
  import RowRevealCells from '#lib/components/pagination/RowRevealCells.svelte';
  import { rowRevealSteps } from '#lib/components/pagination/rowRevealSteps.ts';
  import { useUser } from '#lib/features/auth/stores/useUser.ts';
  import {
    type RecommendationCard,
    useRecommendationCards,
  } from '#lib/features/discover/stores/useRecommendationCards.ts';
  import { droppedAtOf } from '#lib/features/filters/droppedAtOf.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useHideRecommendation } from '#lib/features/media-actions/stores/useHideRecommendation.ts';
  import UserGridCard from '#lib/features/media-card/components/UserGridCard.svelte';
  import { toFavoriteCard } from '#lib/features/media-card/toFavoriteCard.ts';
  import RenderFor from '#lib/guards/RenderFor.svelte';
  import { useRowCount } from '#lib/stores/useRowCount.ts';
  import { createFocusRetention } from '#lib/utils/focus/createFocusRetention.ts';
  import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
  import type { Icon } from '@tabler/icons-svelte';
  import IconBan from '@tabler/icons-svelte/icons/ban';
  import IconDeviceTvOld from '@tabler/icons-svelte/icons/device-tv-old';
  import IconMovie from '@tabler/icons-svelte/icons/movie';
  import type { Attachment } from 'svelte/attachments';

  type RecommendationColumn = {
    title: string;
    icon: Icon;
    seeMore: { href: ResolvedPathname; context: string };
    status: SectionStatus<ReadonlyArray<RecommendationCard>>;
    reveal: {
      get: () => RowReveal | undefined;
      set: (reveal: RowReveal | undefined) => void;
    };
    isShown: boolean;
  };

  const ROW_MAX = 4;
  const DEFAULT_ROW_COUNT = 2;
  const COLUMNS = { desktop: 3, tablet: 2, mobile: 2 };
  // Every row a column can open, so nothing fetches on "more".
  const LIMIT = ROW_MAX * COLUMNS.desktop;

  const showCards = useRecommendationCards({
    type: 'show',
    limit: LIMIT,
    hidesWatched: false,
  });
  const movieCards = useRecommendationCards({
    type: 'movie',
    limit: LIMIT,
    hidesWatched: false,
  });
  const { hide } = useHideRecommendation();
  const { dropped } = useUser();

  const { rowCount, setRowCount } = useRowCount({
    key: 'recommendations',
    rowMax: ROW_MAX,
    defaultCount: DEFAULT_ROW_COUNT,
  });

  const showsStatus = $derived($showCards);
  const moviesStatus = $derived($movieCards);

  let showsReveal = $state<RowReveal>();
  let moviesReveal = $state<RowReveal>();

  // A grid that left keeps its last report, so only a ready column's counts.
  const whileReady = (
    status: SectionStatus<unknown>,
    reveal: RowReveal | undefined,
  ) => (status.kind === 'ready' ? reveal : undefined);

  const isNavigable = (reveal: RowReveal | undefined) =>
    reveal != null && (reveal.showLess || reveal.showMore);

  const showsShown = $derived(whileReady(showsStatus, showsReveal));
  const moviesShown = $derived(whileReady(moviesStatus, moviesReveal));
  const combined = $derived(combineReveals([showsShown, moviesShown]));
  const hasNavigator = $derived(isNavigable(combined));

  // A navigator that leaves with the focus hands it to its fallback.
  const holdFocusOnLeave = (
    findFallback: (navigator: HTMLElement) => HTMLElement | Nil,
  ): Attachment<HTMLElement> => (navigator) => {
    // Found now, since a navigator that left no longer finds its column.
    const fallback = findFallback(navigator);
    const retention = createFocusRetention();
    const untrack = retention.track(navigator);

    return () => {
      untrack();
      retention.settle(fallback);
    };
  };

  const columnSection = (navigator: HTMLElement) =>
    navigator
      .closest('.recommendations-column')
      ?.querySelector<HTMLElement>(':scope > section');

  // The shared buttons span both columns, so the first column's section takes its focus.
  const firstColumnSection = (navigator: HTMLElement) =>
    navigator
      .closest('.trakt-recommendations-section')
      ?.querySelector<HTMLElement>('.recommendations-column > section');
</script>

{#snippet helpText()}
  {m.text_dashboard_help_recommendations()}
{/snippet}

{#snippet recommendationCard(recommendation: RecommendationCard)}
  {const { entry, hide: hideTarget } = $derived(recommendation)}
  {const card = $derived(toFavoriteCard({ item: entry }))}
  <UserGridCard {card} {...droppedAtOf({ card }, $dropped)}>
    {#snippet subtitle()}
      <button
        type="button"
        class="recommendations-hide"
        aria-label={m.button_label_hide_recommendation({ title: entry.title })}
        onclick={() => void hide(hideTarget)}
      >
        <IconBan
          class="recommendations-hide-glyph trakt-icon-mirrored"
          aria-hidden="true"
        />
        {m.button_text_hide()}
      </button>
    {/snippet}
  </UserGridCard>
{/snippet}

{#snippet stepper()}
  {#if combined}
    <LoadMore
      variant="dark"
      {...rowRevealSteps({ reveal: combined, setRowCount })}
    />
  {/if}
{/snippet}

{#snippet column(
  { title, icon, seeMore, status, reveal, isShown }: RecommendationColumn,
)}
  {#snippet seeMoreLink()}
    <SeeMoreLink
      href={seeMore.href}
      label={m.button_text_view_all()}
      context={seeMore.context}
    />
  {/snippet}

  <div
    class={[
      'recommendations-column',
      { 'has-navigator': isShown && hasNavigator },
    ]}
  >
    <SectionState
      header={{
        title,
        icon,
        helpText,
        helpTextGap: 'none',
        tools: seeMoreLink,
      }}
      {status}
      emptyText={m.text_dashboard_empty_recommendations()}
    >
      {#snippet children(cards)}
        <RowRevealCells
          items={cards}
          key={(recommendation) => recommendation.entry.key}
          columns={COLUMNS}
          rowMax={ROW_MAX}
          bind:rowCount={() => $rowCount, setRowCount}
          bind:reveal={reveal.get, reveal.set}
          variant="posters"
        >
          {#snippet item(recommendation)}
            {@render recommendationCard(recommendation)}
          {/snippet}
        </RowRevealCells>
      {/snippet}
    </SectionState>

    {#if isShown && hasNavigator}
      <RenderFor audience="all" device={['mobile']}>
        <div
          class="recommendations-phone-navigator"
          {@attach holdFocusOnLeave(columnSection)}
        >
          {@render stepper()}
        </div>
      </RenderFor>
    {/if}
  </div>
{/snippet}

<div class="trakt-recommendations-section">
  <div class="recommendations-columns">
    {@render column({
      title: m.text_dashboard_title_show_recommendations(),
      icon: IconDeviceTvOld,
      seeMore: {
        href: UrlBuilder.discoverList({
          type: 'show',
          kind: 'recommendations',
        }),
        context: m.button_label_more_show_recommendations_context(),
      },
      status: showsStatus,
      reveal: {
        get: () => showsReveal,
        set: (reveal) => (showsReveal = reveal),
      },
      isShown: showsShown != null,
    })}
    {@render column({
      title: m.text_dashboard_title_movie_recommendations(),
      icon: IconMovie,
      seeMore: {
        href: UrlBuilder.discoverList({
          type: 'movie',
          kind: 'recommendations',
        }),
        context: m.button_label_more_movie_recommendations_context(),
      },
      status: moviesStatus,
      reveal: {
        get: () => moviesReveal,
        set: (reveal) => (moviesReveal = reveal),
      },
      isShown: moviesShown != null,
    })}
  </div>

  {#if hasNavigator}
    <RenderFor audience="all" device={['tablet-sm', 'tablet-lg', 'desktop']}>
      <div
        class="recommendations-shared-navigator"
        {@attach holdFocusOnLeave(firstColumnSection)}
      >
        {@render stepper()}
      </div>
    </RenderFor>
  {/if}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-recommendations-section {
    --load-more-overhang: var(--control-height);

    // Centres the shared buttons, which take no room and overhang the bottom edge.
    position: relative;

    .recommendations-columns {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--gutter);
    }

    @include for-mobile {
      .recommendations-columns {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--ni-0);
      }

      // Centres the column's less/more buttons, which sit out of flow on phones.
      .recommendations-column {
        position: relative;
      }

      // Those buttons take no room, so their height is reserved here.
      .recommendations-column.has-navigator {
        padding-block-end: var(--control-height);
      }
    }

    // A button sets its own colour, so it takes the subtitle's muted text.
    .recommendations-hide {
      @include button-reset;
      @include tinted-link-style(var(--color-text-primary));
      @include hit-area;

      display: inline-flex;
      align-items: center;
      vertical-align: top;
      color: inherit;

      :global(.recommendations-hide-glyph) {
        @include control-glyph(var(--icon-size-inline));

        flex-shrink: 0;
        margin-inline-end: var(--ni-5);
      }
    }
  }
</style>
