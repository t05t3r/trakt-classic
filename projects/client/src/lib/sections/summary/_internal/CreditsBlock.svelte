<script lang="ts">
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '$lib/components/feedback/SectionState.svelte';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import TextFilterPopover from '$lib/components/forms/TextFilterPopover.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import WatchedShareStat from '$lib/components/stats/WatchedShareStat.svelte';
  import WatchedFilterMenu from '$lib/features/filters/WatchedFilterMenu.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import CreditPeriods from '$lib/features/people/components/CreditPeriods.svelte';
  import CreditsList from '$lib/features/people/components/CreditsList.svelte';
  import {
    CREDIT_SORT,
    type CreditSortBy,
  } from '$lib/features/people/CREDIT_SORT.ts';
  import { NO_PERIOD } from '$lib/features/people/creditPeriods.ts';
  import type { CreditBook } from '$lib/features/people/toCreditBook.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { MediaTypeSchema } from '$lib/requests/models/MediaType.ts';
  import OptionsRow from '$lib/sections/subnav/OptionsRow.svelte';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from '$lib/sections/subnav/PanelSortControls.svelte';
  import { isEmpty } from '$lib/utils/array/isEmpty.ts';
  import { toWatchedItemCount } from '$lib/utils/formatting/number/toWatchedItemCount.ts';
  import type { CreditsBlockProps } from './CreditsBlockProps.ts';

  const SORT_LABELS: Readonly<Record<CreditSortBy, () => string>> = {
    released: m.header_released,
    title: m.button_text_sort_title,
    runtime: m.button_text_sort_runtime,
    episodes: m.button_text_sort_episode_count,
    percentage: m.button_text_sort_percentage,
    votes: m.button_text_sort_votes,
  };

  // What the community thinks of a title stands apart from what the title is.
  const SORT_CHOICES = toChoices(
    CREDIT_SORT.sorts.map(({ by }) => by),
    SORT_LABELS,
  ).map((choice) =>
    choice.value === 'percentage'
      ? { ...choice, startsRun: true as const }
      : choice
  );

  const MEDIA_CHOICES = toChoices(MediaTypeSchema.options, {
    movie: m.button_text_movies,
    show: m.button_text_shows,
  });

  const { credits, params, list, periods, onPeriod }: CreditsBlockProps =
    $props();

  let root: HTMLElement | undefined = $state();

  const pick = $derived(params.department.pick);
  const periodPick = $derived(params.period.pick);
  const type = $derived(params.display.type);
  const sort = $derived(params.sort.sort);
  const facts = $derived(params.sort.facts);
  const term = $derived(params.terms.term);
  const states = $derived(params.eye.states);

  // The pick lands a pass after the credits it picks from.
  const status = $derived.by((): SectionStatus<CreditBook> =>
    credits.kind === 'ready' && !$pick ? LOADING_STATUS : credits
  );
  const share = $derived(list?.share);
</script>

{#snippet watchedShare()}
  {#if share}
    <WatchedShareStat
      completed={share.watched}
      total={share.total}
      underCount={toWatchedItemCount(share)}
    />
  {/if}
{/snippet}

{#if status.kind !== 'empty'}
  <div class="trakt-credits-block" bind:this={root}>
    <SectionState header={{ title: m.text_person_credits() }} {status}>
      {#snippet children({ departments })}
        {#if !isEmpty(periods)}
          <RenderFor audience="all" device={['mobile']}>
            <div class="credits-periods">
              <CreditPeriods
                {periods}
                selected={$periodPick?.shown ?? NO_PERIOD}
                hasHints={false}
                onPress={onPeriod}
              />
            </div>
          </RenderFor>
        {/if}
        <div class="credits-toolbar">
          <OptionsRow
            foldAt="tabletSmallAndBelow"
            escapeScope={root}
            stats={watchedShare}
          >
            {#snippet start()}
              {#if $pick}
                <PanelChoiceMenu
                  label={m.label_people_department()}
                  prefix={m.button_label_person_department()}
                  value={$pick.shown}
                  choices={departments.map(({ value, label, credits: { length } }) => ({
                    value,
                    label,
                    count: length,
                  }))}
                  onChange={params.department.select}
                  changed={!$pick.isDefault}
                />
              {/if}
              <PanelChoiceMenu
                label={m.label_person_media()}
                prefix={m.button_label_person_media()}
                value={$type}
                allValue={null}
                all={m.text_calendar_group_all()}
                choices={MEDIA_CHOICES}
                onChange={params.display.set}
              />
            {/snippet}
            {#snippet options()}
              <PanelSortControls
                value={$sort.by}
                choices={SORT_CHOICES}
                onSelect={params.sort.select}
                facts={$facts}
                onReverse={params.sort.reverse}
                align="start"
              />
            {/snippet}
            {#snippet end()}
              <TextFilterPopover
                label={m.label_title_filter()}
                help={m.text_title_filter_help()}
                value={$term}
                onApply={params.terms.set}
              />
              <WatchedFilterMenu states={$states} onChange={params.eye.set} hasSelf />
            {/snippet}
          </OptionsRow>
        </div>
        {#if list}
          <CreditsList status={list.status} sortBy={$sort.by} />
        {/if}
      {/snippet}
    </SectionState>
  </div>
{/if}

<style lang="scss">
  .trakt-credits-block {
    --options-row-gap: var(--ni-15);
    --options-panel-padding-top: var(--ni-10);
    --options-dot-ring-color: var(--color-surface);
    --count-stat-font-size: var(--font-size-stat-sm);

    .credits-periods {
      margin-block: var(--ni-10) var(--ni-25);
    }

    .credits-toolbar {
      margin-block-start: var(--ni-10);
    }
  }
</style>
