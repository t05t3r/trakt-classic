<script lang="ts" generics="T">
  import { FANART_COLUMNS } from './FANART_COLUMNS.ts';
  import { FRAME_COLUMNS } from './FRAME_COLUMNS.ts';
  import type {
    PosterGridColumns,
    PosterGridProps,
  } from './PosterGridProps.ts';

  const {
    items,
    key,
    item,
    phoneDivider: phoneDividerProp,
    gaps = 'default',
    phoneGaps = 'default',
    tabletLimit,
    columns: columnsProp,
    art,
    variant,
  }: PosterGridProps<T> = $props();

  const presetColumns = $derived.by((): PosterGridColumns | undefined => {
    if (variant === 'frame') return FRAME_COLUMNS;
    if (art === 'fanart') return FANART_COLUMNS;
    return undefined;
  });
  const phoneDivider = $derived(
    presetColumns ? 'none' : (phoneDividerProp ?? 'default'),
  );
  const columns = $derived(presetColumns ?? columnsProp);

  const isPastTabletLimit = (index: number) =>
    tabletLimit != null && index >= tabletLimit;
</script>

<ul
  class="trakt-poster-grid"
  role="list"
  data-variant={variant}
  data-phone-divider={phoneDivider}
  data-gaps={gaps}
  data-phone-gaps={phoneGaps}
  style:--poster-grid-columns-desktop-xl={columns?.desktopXl}
  style:--poster-grid-columns-desktop={columns?.desktop}
  style:--poster-grid-columns-tablet-lg={columns?.tabletLarge}
  style:--poster-grid-columns-tablet-sm={columns?.tabletSmall}
  style:--poster-grid-columns-mobile={columns?.mobile}
>
  {#each items as entry, index (key(entry))}
    <li
      class="poster-grid-cell"
      class:is-past-tablet-limit={isPastTabletLimit(index)}
    >
      {@render item(entry, art)}
    </li>
  {/each}
</ul>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-poster-grid {
    --poster-grid-columns: var(
      --poster-grid-columns-desktop,
      var(--poster-columns-desktop)
    );

    @include gutter-grid(var(--poster-grid-columns));

    margin-block: var(--ni-0) var(--gap-l);
    padding: var(--ni-0);
    list-style: none;

    @include for-desktop-xl {
      --poster-grid-columns: var(
        --poster-grid-columns-desktop-xl,
        var(--poster-grid-columns-desktop, var(--poster-columns-desktop))
      );
    }

    @include for-tablet-lg {
      --poster-grid-columns: var(
        --poster-grid-columns-tablet-lg,
        var(--poster-columns-desktop)
      );
    }

    @include for-tablet-sm {
      --poster-grid-columns: var(
        --poster-grid-columns-tablet-sm,
        var(--poster-columns-tablet)
      );
    }

    @include for-mobile {
      --poster-grid-columns: var(
        --poster-grid-columns-mobile,
        var(--poster-columns-mobile)
      );
    }

    .poster-grid-cell {
      margin-block-start: var(--gap-l);
      padding-inline: var(--gutter-half);
    }

    &[data-gaps='rows'] {
      row-gap: var(--gap-l);
      margin-block-end: var(--ni-0);

      .poster-grid-cell {
        margin-block-start: var(--ni-0);
      }
    }

    &[data-phone-gaps='none'] {
      @include for-mobile {
        margin-block-start: var(--gap-l);

        .poster-grid-cell {
          margin-block-start: var(--ni-0);
        }
      }
    }

    &[data-phone-divider='default'] {
      @include phone-poster-cells('.poster-grid-cell');
    }

    &[data-phone-divider='none'] {
      @include phone-poster-cells('.poster-grid-cell', $divider: false);
    }

    @include for-tablet-sm {
      .poster-grid-cell.is-past-tablet-limit {
        display: none;
      }
    }

    // Last, so the frame's flush cells win over the gaps' rules.
    &[data-variant='frame'] {
      --fanart-strip-surface: var(--color-surface);

      margin: var(--ni-0);

      .poster-grid-cell {
        margin-block-start: var(--ni-0);
        padding-inline: var(--ni-0);
        border-block-end: var(--border-thickness-xxs) solid
          var(--color-border-subtle);
        border-inline-end: var(--border-thickness-xxs) solid
          var(--color-border-subtle);

        @include for-mobile {
          border: none;
        }
      }
    }
  }
</style>
