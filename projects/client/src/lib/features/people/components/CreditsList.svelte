<script lang="ts">
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import WatchedFade from '$lib/components/media/WatchedFade.svelte';
  import { createStepReveal } from '$lib/components/pagination/createStepReveal.svelte.ts';
  import LoadMore from '$lib/components/pagination/LoadMore.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { CreditRow as Credit } from '$lib/features/people/stores/useCreditsList.ts';
  import { toStepEnds } from '$lib/features/people/toStepEnds.ts';
  import { toYearGroups } from '$lib/features/people/toYearGroups.ts';
  import CreditRow from './_internal/CreditRow.svelte';
  import CreditYear from './_internal/CreditYear.svelte';
  import type { CreditsListProps } from './_internal/CreditsListProps.ts';

  const { status, sortBy, resetOn }: CreditsListProps = $props();

  const credits = $derived(status.kind === 'ready' ? status.data : []);
  const isByYear = $derived(sortBy === 'released');
  const years = $derived(isByYear ? toYearGroups(credits) : []);
  const ends = $derived(
    toStepEnds(
      isByYear
        ? years.map(({ end }) => end)
        : credits.map((_, index) => index + 1),
    ),
  );

  const reveal = createStepReveal(() => ({ ends, resetOn }));
</script>

{#snippet rows(shown: ReadonlyArray<Credit>)}
  <ul class="credit-rows" role="list">
    {#each shown as credit (credit.key)}
      <li>
        <WatchedFade isFaded={credit.isFaded}>
          <CreditRow {credit} {sortBy} />
        </WatchedFade>
      </li>
    {/each}
  </ul>
{/snippet}

<div
  class="trakt-credits-list"
  class:is-flat={!isByYear}
  class:has-message={status.kind !== 'ready'}
>
  <StatusFrame {status}>
    {#snippet empty()}
      <EmptyState>{m.text_lists_empty_filtered()}</EmptyState>
    {/snippet}
    {#snippet children(all)}
      {#if isByYear}
        <div>
          {#each years.filter(({ end }) => end <= reveal.count) as group (group.year)}
            <CreditYear year={group.year} count={group.credits.length}>
              {@render rows(group.credits)}
            </CreditYear>
          {/each}
        </div>
      {:else}
        {@render rows(all.slice(0, reveal.count))}
      {/if}
    {/snippet}
  </StatusFrame>
  <LoadMore {...reveal.foot} placement="flow" />
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-credits-list {
    &.has-message {
      margin-block: var(--ni-20);
    }

    .credit-rows {
      display: grid;
      flex: 1;
      gap: var(--ni-20);
      min-width: var(--ni-0);
      margin: var(--ni-0);
      padding: var(--ni-0);
      list-style: none;

      // A grid item keeps its content's width, which a long title would stretch.
      > li {
        min-width: var(--ni-0);
      }
    }

    &.is-flat .credit-rows {
      padding-block: var(--ni-34);

      @include for-tablet-sm-and-below {
        padding-block: var(--ni-20);
      }
    }
  }
</style>
