<script lang="ts">
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import {
    type CreditPeriod,
    NO_PERIOD,
    toPeriodColors,
    toPeriodEnd,
    toPeriodValue,
  } from '#lib/features/people/creditPeriods.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { clampedShare } from '#lib/utils/number/clampedShare.ts';
  import type { CreditPeriodsProps } from './_internal/CreditPeriodsProps.ts';

  const { periods, selected, hasHints, onPress }: CreditPeriodsProps = $props();

  const largest = $derived(Math.max(...periods.map(({ count }) => count)));

  const toShare = (value: number) => clampedShare({ value, total: largest });

  const toLabel = ({ start }: CreditPeriod) =>
    m.text_person_period({
      start: String(start),
      end: String(toPeriodEnd(start)),
    });

  const toName = (period: CreditPeriod) => {
    const parts = {
      period: toLabel(period),
      credits: countText.of({ count: period.count, unit: 'credits' }),
    };

    return period.watched === undefined
      ? m.label_person_period(parts)
      : m.label_person_period_watched({
          ...parts,
          watched: String(period.watched),
        });
  };
</script>

<ul class="trakt-credit-periods" role="list" aria-label={m.label_person_periods()}>
  {#each periods as period (period.start)}
    {const value = $derived(toPeriodValue(period.start))}
    {const isSelected = $derived(value === selected)}
    <li>
      <button
        type="button"
        class="credit-period"
        aria-label={toName(period)}
        aria-pressed={isSelected}
        style={toPeriodColors(period.start)}
        onclick={() => onPress(isSelected ? NO_PERIOD : value)}
        {@attach hint(() =>
          hasHints && period.hint
            ? { content: m.tooltip_text_person_best_known_for({ role: period.hint }) }
            : undefined,
        )}
      >
        <span class="period-label">{toLabel(period)}</span>
        <span
          class="period-track"
          style="--period-share: {toShare(period.count)}; --period-watched-share: {toShare(
            period.watched ?? 0,
          )}"
        ></span>
        <span class="period-count">{period.count}</span>
      </button>
    </li>
  {/each}
</ul>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-credit-periods {
    margin: var(--ni-0);
    padding: var(--ni-0);
    list-style: none;

    .credit-period {
      @include button-reset;
      @include control-fade;

      position: relative;
      display: grid;
      grid-template-columns: var(--ni-80) 1fr var(--ni-32);
      align-items: center;
      box-sizing: border-box;
      // Past the column by its own padding, so its text stays on the column's edges.
      width: calc(100% + 2 * var(--ni-6));
      height: var(--person-period-row-height);
      margin-inline: var(--ni-neg-6);
      padding-inline: var(--ni-6);
      overflow: hidden;
      border-radius: var(--border-radius-l);
      text-align: start;

      @include for-mouse {
        &:hover {
          background: var(--person-color-period-track);
        }
      }

      &[aria-pressed='true']::before {
        content: '';
        position: absolute;
        inset: var(--ni-0);
        background: var(--period-color);
        opacity: var(--person-period-selected-opacity);
      }
    }

    // Positioned, so the selected row's tint stays behind them.
    .period-label,
    .period-track,
    .period-count {
      position: relative;
    }

    .period-label {
      @include heavy-heading-font;

      color: var(--color-text-tertiary);
      font-size: var(--font-size-text-small);
      line-height: var(--line-height-text);
    }

    .period-track {
      height: var(--ni-8);
      overflow: hidden;
      border-radius: var(--border-radius-pill);
      background: var(--person-color-period-track);

      &::before,
      &::after {
        content: '';
        position: absolute;
        inset-block: var(--ni-0);
        inset-inline-start: var(--ni-0);
      }

      &::before {
        width: calc(var(--period-share) * 100%);
        background: var(--period-color-dim);
      }

      &::after {
        width: calc(var(--period-watched-share) * 100%);
        background: var(--period-color);
      }
    }

    .period-count {
      justify-self: end;
      box-sizing: border-box;
      height: var(--ni-14);
      padding-inline: var(--ni-4);
      border-radius: var(--border-radius-s);
      background: var(--color-count-fill);
      color: var(--color-text-muted);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-label);
      font-weight: var(--font-weight-heading-light);
      line-height: var(--ni-14);
    }

    .credit-period[aria-pressed='true'] .period-count {
      color: var(--color-text-primary);
      font-weight: var(--font-weight-heading-heavy);
    }
  }
</style>
