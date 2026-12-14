<script lang="ts" generics="T">
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { untrack } from 'svelte';
  import type { RowReveal } from './RowReveal.ts';
  import { createFocusKeeper } from './_internal/createFocusKeeper.ts';
  import type { RowRevealCellsProps } from './_internal/RowRevealCellsProps.ts';
  import { rowReveal } from './_internal/rowReveal.ts';

  let {
    items,
    key,
    columns,
    rowMax,
    rowCount = $bindable(),
    reveal = $bindable(),
    item,
    variant,
    rowColumns = columns,
    trailing,
  }: RowRevealCellsProps<T> = $props();

  const isMobile = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);
  const isTabletSmall = useMedia(WELL_KNOWN_MEDIA_QUERY.tabletSmall);

  const toPerRow = (): number => {
    if ($isMobile) return rowColumns.mobile;
    if ($isTabletSmall) return rowColumns.tablet;

    return rowColumns.desktop;
  };

  const perRow = $derived(toPerRow());
  const revealed = $derived(
    rowReveal({ itemCount: items.length, perRow, rowCount, rowMax }),
  );

  const report = $derived<RowReveal>({
    showLess: revealed.showLess,
    showMore: revealed.showMore,
    openRows: revealed.openRows,
  });

  const isReported = $derived(
    reveal?.showLess === report.showLess &&
      reveal?.showMore === report.showMore &&
      reveal?.openRows === report.openRows,
  );

  $effect(() => {
    if (isReported) return;

    reveal = report;
  });

  let root = $state<HTMLElement>();
  const focusKeeper = createFocusKeeper();

  // Each teardown runs after the cells moved, collapsed or left, the last one
  // after the grid itself left, when its root no longer finds the section.
  $effect(() => {
    void items;
    void revealed.visibleCount;
    const grid = root;
    const fallback = grid && untrack(() => grid.closest('section'));

    return () => focusKeeper.settle(fallback);
  });
</script>

<div
  class="trakt-row-reveal-cells"
  data-variant={variant}
  bind:this={root}
  {@attach focusKeeper.track}
  style="--row-reveal-columns-desktop: {columns.desktop}; --row-reveal-columns-tablet: {columns.tablet}; --row-reveal-columns-mobile: {columns.mobile}"
>
  <div class="row-reveal-rows">
    {#each items as entry, index (key(entry))}
      {@const isCollapsed = index >= revealed.visibleCount}
      <div
        class="row-reveal-cell"
        class:is-collapsed={isCollapsed}
        inert={isCollapsed}
      >
        {@render item(entry)}
      </div>
    {/each}
  </div>

  {@render trailing?.(report)}
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-row-reveal-cells {
    --row-reveal-columns: var(--row-reveal-columns-desktop);

    @include for-tablet-sm {
      --row-reveal-columns: var(--row-reveal-columns-tablet);
    }

    @include for-mobile {
      --row-reveal-columns: var(--row-reveal-columns-mobile);
    }

    .row-reveal-rows {
      @include gutter-grid(var(--row-reveal-columns));
    }

    .row-reveal-cell {
      margin-block-start: var(--gap-l);
      padding-inline: var(--gutter-half);
      transition: opacity var(--transition-default);

      &.is-collapsed {
        height: var(--ni-0);
        min-height: var(--ni-0);
        margin-block-start: var(--ni-0);
        overflow: hidden;
        opacity: 0;
      }
    }

    &[data-variant='posters'] {
      @include phone-poster-cells('.row-reveal-cell');
    }

    // Fanart rows are spaced below each cell, not above it.
    &[data-variant='fanart'] {
      .row-reveal-rows {
        margin-block: var(--gap-l) var(--gap-xl);
      }

      .row-reveal-cell {
        margin-block: var(--ni-0) var(--gap-l);

        &.is-collapsed {
          margin-block-end: var(--ni-0);
        }
      }

      @include phone-gutterless-cells('.row-reveal-cell');

      @include for-mobile {
        .row-reveal-cell {
          margin-block-end: var(--ni-0);
        }
      }
    }
  }
</style>
