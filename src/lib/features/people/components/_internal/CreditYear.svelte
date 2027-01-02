<script lang="ts">
  import * as m from '#lib/features/i18n/messages.ts';
  import { toPeriodColors } from '#lib/features/people/creditPeriods.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import type { CreditYearProps } from './CreditYearProps.ts';

  const { year, count, children }: CreditYearProps = $props();
</script>

<div
  class={['trakt-credit-year', { 'is-tba': year === undefined }]}
  style={year === undefined ? undefined : toPeriodColors(year)}
>
  <div class="year-head">
    <span class="year-bar"></span>
    <h3 class="year-number">{year ?? m.tag_text_tba()}</h3>
    <p class="year-count">{countText.of({ count, unit: 'credits' })}</p>
  </div>
  {@render children()}
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-credit-year {
    display: flex;
    gap: var(--ni-16);
    padding-block: var(--ni-34);

    &:not(:first-child) {
      border-block-start: var(--border-thickness-xxs) solid var(--color-border);
    }

    .year-head {
      flex: none;
      width: var(--ni-86);
    }

    .year-bar {
      display: block;
      width: var(--ni-26);
      height: var(--ni-4);
      border-radius: var(--border-radius-pill);
      background: var(--period-color, var(--person-color-period-none));
    }

    // A wide year runs into the gap, neither cut nor wrapped.
    .year-number {
      margin-block-start: var(--ni-8);
      color: var(--color-text-primary);
      font-size: var(--font-size-display);
      font-weight: var(--font-weight-heading-heavy);
      line-height: var(--line-height-tag);
      white-space: nowrap;
    }

    &.is-tba .year-number {
      font-size: var(--font-size-h2);
    }

    .year-count {
      margin-block-start: var(--ni-8);
      color: var(--color-text-help);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-text-small);
      font-weight: var(--font-weight-heading);
      line-height: var(--line-height-text);
      text-transform: uppercase;
    }

    @include for-tablet-sm-and-below {
      display: block;
      padding-block: var(--ni-20);

      .year-head {
        display: flex;
        flex-wrap: wrap;
        column-gap: var(--ni-10);
        align-items: baseline;
        width: auto;
        margin-block-end: var(--ni-14);
      }

      // Its margin fills the line, so the number starts the next one.
      .year-bar {
        flex: none;
        margin-inline-end: calc(100% - var(--ni-26));
      }
    }
  }
</style>
