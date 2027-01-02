<script lang="ts" generics="T">
  import { FANART_COLUMNS } from './FANART_COLUMNS.ts';
  import { FRAME_COLUMNS } from './FRAME_COLUMNS.ts';
  import type { PosterGridColumns, PosterGridProps } from './PosterGridProps.ts';

  const {
    items,
    key,
    item,
    phoneDivider: phoneDividerProp,
    hasRowLines,
    gaps = 'default',
    phoneGaps = 'default',
    tabletLimit,
    columns: columnsProp,
    art,
    variant,
    hasHeroPair,
    trailing,
  }: PosterGridProps<T> = $props();

  const presetColumns = $derived.by((): PosterGridColumns | undefined => {
    if (art !== 'fanart') return undefined;
    return variant === 'frame' ? FRAME_COLUMNS : FANART_COLUMNS;
  });
  const phoneDivider = $derived(
    variant === 'frame' || presetColumns ? 'none' : (phoneDividerProp ?? 'default'),
  );
  const columns = $derived(presetColumns ?? columnsProp);

  const isPastTabletLimit = (index: number) => tabletLimit != null && index >= tabletLimit;

  const isHero = (index: number) => hasHeroPair === true && index < 2;
</script>

<ul
  class="trakt-poster-grid"
  role="list"
  data-variant={variant}
  data-hero={hasHeroPair}
  data-phone-divider={phoneDivider}
  data-row-lines={hasRowLines}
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
      class={[
        'poster-grid-cell',
        {
          'is-past-tablet-limit': isPastTabletLimit(index),
          'is-hero': isHero(index),
        },
      ]}
    >
      {@render item(entry, art)}
    </li>
  {/each}
  {#if trailing}
    <li class="poster-grid-trailing">{@render trailing()}</li>
  {/if}
</ul>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-poster-grid {
    --poster-grid-columns: var(--poster-grid-columns-desktop, var(--poster-columns-desktop));

    // A hero pair doubles the tracks, so a hero can take half a row at any count.
    --poster-grid-tracks: var(--poster-grid-columns);

    @include gutter-grid(var(--poster-grid-tracks));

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
      --poster-grid-columns: var(--poster-grid-columns-tablet-lg, var(--poster-columns-desktop));
    }

    @include for-tablet-sm {
      --poster-grid-columns: var(--poster-grid-columns-tablet-sm, var(--poster-columns-tablet));
    }

    @include for-mobile {
      --poster-grid-columns: var(--poster-grid-columns-mobile, var(--poster-columns-mobile));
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

    // On the cell, so a faded row does not fade its line.
    &[data-row-lines='true'] .poster-grid-cell:not(:last-child)::after {
      content: '';
      display: block;
      margin-block-start: var(--gap-l);
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
    }

    @include for-tablet-sm {
      .poster-grid-cell.is-past-tablet-limit {
        display: none;
      }
    }

    // Last, so the frame's flush cells win over the gaps' rules.
    &[data-variant='frame'] {
      --card-strip-surface: var(--color-surface);
      --poster-card-titles-padding: var(--focus-ring-room);

      margin: var(--ni-0);

      .poster-grid-cell,
      .poster-grid-trailing {
        border-block-end: var(--border-thickness-xxs) solid var(--color-border-subtle);
        border-inline-end: var(--border-thickness-xxs) solid var(--color-border-subtle);
      }

      .poster-grid-cell {
        margin-block-start: var(--ni-0);
        padding-inline: var(--ni-0);

        @include for-mobile {
          border: none;
        }
      }

      &[data-hero] {
        --poster-grid-tracks: calc(var(--poster-grid-columns) * 2);

        .poster-grid-cell {
          grid-column: span 2;
        }

        .poster-grid-cell.is-hero {
          grid-column: span var(--poster-grid-columns);

          @include for-mobile {
            grid-column: 1 / -1;
          }
        }
      }

      // Not a cell, so it keeps its end rule on phones.
      .poster-grid-trailing {
        grid-column: 1 / -1;

        @include for-desktop-and-below {
          border-block-end: none;
        }
      }
    }
  }
</style>
