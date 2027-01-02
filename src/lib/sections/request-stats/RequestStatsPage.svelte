<script lang="ts">
  import HiddenHeading from '#lib/components/headers/HiddenHeading.svelte';
  import SectionHeader from '#lib/components/headers/SectionHeader.svelte';
  import CountStat from '#lib/components/stats/CountStat.svelte';
  import StatRow from '#lib/components/stats/StatRow.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { REQUEST_WINDOW_MINUTES } from '#lib/features/request-stats/REQUEST_WINDOW_MINUTES.ts';
  import {
    type RequestCounts,
    requestStats,
  } from '#lib/features/request-stats/requestLog.ts';
  import ContainerPage from '#lib/sections/layout/ContainerPage.svelte';
  import PageTitle from '#lib/sections/layout/PageTitle.svelte';
  import { toHumanPatternDate } from '#lib/utils/formatting/date/toHumanPatternDate.ts';
  import { countText } from '#lib/utils/formatting/number/countText.ts';
  import { toGroupedNumber } from '#lib/utils/formatting/number/toGroupedNumber.ts';
  import { ratio } from '#lib/utils/number/ratio.ts';
  import IconActivity from '@tabler/icons-svelte/icons/activity';
  import IconChartBar from '@tabler/icons-svelte/icons/chart-bar';
  import IconDownload from '@tabler/icons-svelte/icons/download';
  import IconHandStop from '@tabler/icons-svelte/icons/hand-stop';
  import IconUpload from '@tabler/icons-svelte/icons/upload';

  const perMinuteId = $props.id();

  const totalOf = ({ reads, writes }: RequestCounts) => reads + writes;

  const busiest = $derived(
    Math.max(...$requestStats.minutes.map(totalOf)),
  );

  const shareOf = (total: number) =>
    ratio({ value: total, total: busiest }) * 100;
</script>

{#snippet windowHelp()}
  {m.text_requests_help({
    minutes: REQUEST_WINDOW_MINUTES,
    requests: countText.of({ count: totalOf($requestStats), unit: 'requests' }),
  })}
{/snippet}

{#snippet newestLast()}
  {m.text_requests_newest_last()}
{/snippet}

{#snippet countCell(count: number)}
  <td class={{ 'is-zero': count === 0 }}>{toGroupedNumber(count)}</td>
{/snippet}

<PageTitle title={m.page_title_requests()} />

<div class="trakt-request-stats-page">
  <HiddenHeading level={1} title={m.page_title_requests()} />
  <ContainerPage>
    <SectionHeader
      title={m.text_requests_title()}
      icon={IconActivity}
      helpText={windowHelp}
    />
    <StatRow>
      <CountStat
        icon={IconDownload}
        variant="row"
        value={toGroupedNumber($requestStats.reads)}
        label={countText.word({ count: $requestStats.reads, unit: 'reads' })}
      />
      <CountStat
        icon={IconUpload}
        variant="row"
        value={toGroupedNumber($requestStats.writes)}
        label={countText.word({ count: $requestStats.writes, unit: 'writes' })}
      />
      <CountStat
        --count-stat-glyph-color="var(--color-danger)"
        icon={IconHandStop}
        variant="row"
        value={toGroupedNumber($requestStats.limited)}
        label={m.text_requests_rate_limited()}
      />
    </StatRow>

    <SectionHeader
      title={m.text_requests_per_minute()}
      titleId={perMinuteId}
      icon={IconChartBar}
      helpText={newestLast}
    />
    <table class="minute-table" aria-labelledby={perMinuteId}>
      <thead>
        <tr>
          <th scope="col">{m.header_requests_minute()}</th>
          <th scope="col">{m.header_requests_reads()}</th>
          <th scope="col">{m.header_requests_writes()}</th>
          <th scope="col">{m.header_requests_limited()}</th>
          <td></td>
        </tr>
      </thead>
      <tbody>
        {#each $requestStats.minutes as minute (minute.start)}
          <tr>
            <th scope="row">
              {toHumanPatternDate(new Date(minute.start), 'HH:mm')}
            </th>
            {@render countCell(minute.reads)}
            {@render countCell(minute.writes)}
            {@render countCell(minute.limited)}
            <td>
              <span
                class="minute-bar"
                style:--share="{shareOf(totalOf(minute))}%"
                aria-hidden="true"
              ></span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </ContainerPage>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  // The header is fixed, so the page starts below it.
  .trakt-request-stats-page {
    @include section-surface;

    padding-block: var(--header-height) var(--ni-30);
  }

  .minute-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-family: var(--font-family-body);
    font-size: var(--font-size-text);
    line-height: var(--line-height-text);
    text-align: end;

    th,
    td {
      padding-block: var(--ni-5);
      padding-inline: var(--ni-10) var(--ni-0);
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
      font-weight: inherit;
    }

    th:first-child {
      padding-inline-start: var(--ni-0);
      text-align: start;
    }

    // The bar column takes what the four count columns leave.
    th:not(:last-child),
    td:not(:last-child) {
      width: var(--ni-60);
    }

    thead th {
      @include label-font;

      color: var(--color-chart-label);
    }

    tbody th,
    .is-zero {
      color: var(--color-text-muted);
    }

    .minute-bar {
      display: block;
      width: var(--share);
      height: var(--request-bar-height);
      background: var(--color-chart-bar);
    }
  }
</style>
