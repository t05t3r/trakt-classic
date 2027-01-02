<script lang="ts">
  import HumanizedMinutes from '#lib/components/stats/HumanizedMinutes.svelte';
  import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { useMedia } from '#lib/stores/css/useMedia.ts';
  import { toHumanPatternDate } from '#lib/utils/formatting/date/toHumanPatternDate.ts';
  import IconChevronDown from '@tabler/icons-svelte/icons/chevron-down';
  import IconClock from '@tabler/icons-svelte/icons/clock';
  import type { DateDividerProps } from './DateDividerProps.ts';

  const {
    date,
    minutes,
    expanded,
    controls,
    onToggle,
  }: DateDividerProps = $props();

  // In full, a long date would push the time spent to a second line.
  const isPhone = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);
</script>

<h2 class="trakt-date-divider">
  <button
    type="button"
    class="date-divider-toggle"
    aria-expanded={expanded}
    aria-controls={controls}
    onclick={(event) => {
      // Not every browser focuses a clicked button, and the toggle may remove what holds the focus.
      event.currentTarget.focus({ preventScroll: true });
      onToggle();
    }}
  >
    <IconClock class="date-divider-glyph" aria-hidden="true" /><b
      class="date-divider-weekday"
    >{toHumanPatternDate(date, $isPhone ? 'EEE' : 'EEEE')}</b>
    <!-- Flush to the date, so its margin alone is the gap. -->
    {toHumanPatternDate(date, 'd MMMM yyyy')}<IconChevronDown
      class="date-divider-chevron trakt-icon-expander"
      aria-hidden="true"
    />
    {#if minutes !== undefined}
      <span class="time-spent">
        <HumanizedMinutes {minutes} swap={false} />
      </span>
    {/if}
  </button>
</h2>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-date-divider {
    margin-block-start: var(--ni-20);
    line-height: var(--line-height-heading);

    .date-divider-toggle {
      @include button-reset;

      position: relative;
      display: block;
      width: 100%;
      margin: var(--ni-0);
      padding-block-end: var(--ni-2);
      border-block-end: var(--border-thickness-xxs) solid var(--divider-rule);
      color: var(--color-text-primary);
      text-align: start;

      // The whole block takes the click: the blank above the rule and both gutters.
      &::before {
        content: '';
        position: absolute;
        inset-block: var(--ni-neg-20) var(--ni-neg-1);
        inset-inline: var(--gutter-half-negative);
      }
    }

    :global(.date-divider-glyph) {
      @include heading-glyph(var(--icon-size-heading));
    }

    :global(.date-divider-chevron) {
      @include control-glyph(var(--icon-size-inline));

      margin-inline-start: var(--ni-5);
      color: var(--color-text-muted);
      vertical-align: middle;
    }

    .date-divider-weekday {
      font-weight: var(--font-weight-heading);
    }

    .time-spent {
      float: inline-end;
      padding-block-start: var(--time-spent-padding-block-start);
      color: var(--color-text-muted);
      font-size: var(--font-size-heading-muted);
    }
  }
</style>
