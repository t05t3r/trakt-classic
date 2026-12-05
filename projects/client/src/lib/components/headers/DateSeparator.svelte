<script lang="ts">
  import { toHumanPatternDate } from '$lib/utils/formatting/date/toHumanPatternDate.ts';
  import type { DateSeparatorProps } from './DateSeparatorProps.ts';

  const { date, isToday = false }: DateSeparatorProps = $props();
</script>

<h2 class="trakt-date-separator" aria-current={isToday ? 'date' : undefined}>
  <span class="separator-date">{toHumanPatternDate(date, 'd')}</span>
  <span class="separator-month">{toHumanPatternDate(date, 'MMMM')}</span>
  <span class="separator-weekday">{toHumanPatternDate(date, 'EEEE')}</span>
</h2>

<style lang="scss">
  .trakt-date-separator {
    padding-block-end: var(--ni-9);
    border-block-end: var(--border-thickness-xxs) solid
      var(--color-border-subtle);
    border-inline-end: var(--border-thickness-xxs) solid
      var(--color-border-subtle);
    background: var(--color-surface-day);
    color: var(--color-text-primary);
    font-size: var(--font-size-text);
    font-weight: var(--font-weight-heading-light);

    &[aria-current='date'] {
      color: var(--color-link);
    }

    .separator-date {
      float: inline-start;
      padding-inline: var(--ni-10);
      font-size: var(--font-size-display);
      font-weight: var(--font-weight-heading-heavy);
    }

    .separator-month {
      display: block;
      padding-block-start: var(--ni-11);
      font-weight: var(--font-weight-heading-heavy);
      line-height: var(--line-height-day-month);
    }

    .separator-weekday {
      display: block;
    }
  }
</style>
