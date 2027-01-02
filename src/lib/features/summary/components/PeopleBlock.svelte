<script lang="ts">
  import EmptyState from '#lib/components/feedback/EmptyState.svelte';
  import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
  import SectionState from '#lib/components/feedback/SectionState.svelte';
  import SeeMoreLink from '#lib/components/headers/SeeMoreLink.svelte';
  import ChoiceMenu from '#lib/components/menus/ChoiceMenu.svelte';
  import * as m from '#lib/features/i18n/messages.ts';
  import { usePeoplePick } from '../stores/usePeoplePick.ts';
  import { toCreditOrigin } from '../toCreditOrigin.ts';
  import { toDepartmentMenu } from '../toDepartmentMenu.ts';
  import type { PeopleBlockProps } from './PeopleBlockProps.ts';
  import PersonCard from './PersonCard.svelte';

  const ROW_PEOPLE = 21;

  const { status, origin, urlOf }: PeopleBlockProps = $props();

  const { pick, select } = usePeoplePick(() =>
    status.kind === 'ready' ? status.data : undefined
  );
</script>

<div class="trakt-people-block">
  {#snippet tools()}
    {#if status.kind === 'ready' && $pick}
      <SeeMoreLink
        href={urlOf($pick.isDefault ? undefined : $pick.shown.value)}
        label={m.link_text_people_all()}
      />
    {/if}
  {/snippet}
  <!-- The pick lands a pass after the people do. -->
  <SectionState
    header={{ title: m.list_title_people(), tools }}
    status={status.kind === 'ready' && !$pick ? LOADING_STATUS : status}
    emptyText={m.text_people_empty()}
  >
    {#snippet children(groups)}
      {#if $pick}
        {const { shown, isDefault } = $derived($pick)}
        {const menu = $derived(toDepartmentMenu({ groups, shown }))}
        {const from = $derived(toCreditOrigin({ origin, group: shown }))}
        <div class="people-menu">
          <ChoiceMenu {...menu} onChange={select} changed={!isDefault} />
        </div>
        {#if shown.members.length === 0}
          <div class="people-empty">
            <EmptyState>{m.text_people_empty()}</EmptyState>
          </div>
        {:else}
          <!-- Keyed, so a pick starts at its first card. -->
          {#key shown.value}
            <ul
              class="people-row"
              role="list"
              aria-label="{menu.prefix} {shown.label}"
            >
              {#each shown.members.slice(0, ROW_PEOPLE) as person (person.key)}
                <li class="people-cell"><PersonCard {person} {from} /></li>
              {/each}
            </ul>
          {/key}
        {/if}
      {/if}
    {/snippet}
  </SectionState>
</div>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-people-block {
    .people-menu {
      margin-block-start: var(--gap-s);
    }

    .people-empty {
      margin-block-start: var(--ni-20);
    }

    .people-row {
      --people-gap: var(--gutter);
      --people-bleed: var(--ni-0);

      display: flex;
      gap: var(--people-gap);
      margin-block: var(--ni-20);
      margin-inline: var(--ni-0);
      padding-block: var(--ni-0) var(--ni-5);
      padding-inline: var(--people-bleed);
      overflow-x: auto;
      list-style: none;

      @include thin-scrollbar;

      // The phone row runs to the screen's edges, its first card in line with the menu.
      @include for-mobile {
        --people-gap: var(--gutter-half);
        --people-bleed: var(--gutter-half);

        margin-block-end: var(--ni-0);
        margin-inline: var(--gutter-half-negative);
      }
    }

    // The row's width, up to its cut end, less a gap for each whole card in view.
    .people-cell {
      flex: 0 0
        calc(
          (
              100% + var(--people-bleed) - round(
                  down,
                  var(--people-across),
                  1
                ) * var(--people-gap)
            ) / var(--people-across)
        );
      min-width: var(--ni-0);
    }
  }
</style>
