<script lang="ts">
  import CountBox from '$lib/components/badges/CountBox.svelte';
  import EmptyState from '$lib/components/feedback/EmptyState.svelte';
  import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
  import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
  import StatusFrame from '$lib/components/feedback/StatusFrame.svelte';
  import TextFilterPopover from '$lib/components/forms/TextFilterPopover.svelte';
  import PosterGrid from '$lib/components/media/PosterGrid.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import { createStepReveal } from '$lib/components/pagination/createStepReveal.svelte.ts';
  import LoadMore from '$lib/components/pagination/LoadMore.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import PersonCard from '$lib/features/summary/components/PersonCard.svelte';
  import {
    PEOPLE_SORT,
    type PeopleSortBy,
  } from '$lib/features/summary/PEOPLE_SORT.ts';
  import type {
    PeopleGroup,
    TitlePerson,
  } from '$lib/features/summary/PeopleGroup.ts';
  import { usePeoplePick } from '$lib/features/summary/stores/usePeoplePick.ts';
  import { useTitle } from '$lib/features/summary/stores/useTitle.ts';
  import { useTitlePeople } from '$lib/features/summary/stores/useTitlePeople.ts';
  import { toCreditOrigin } from '$lib/features/summary/toCreditOrigin.ts';
  import { toDepartmentMenu } from '$lib/features/summary/toDepartmentMenu.ts';
  import { toShownPeople } from '$lib/features/summary/toShownPeople.ts';
  import { useSortParam } from '$lib/features/view-params/stores/useSortParam.ts';
  import { useTermsParam } from '$lib/features/view-params/stores/useTermsParam.ts';
  import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from '$lib/sections/subnav/PanelSortControls.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { isEmpty } from '$lib/utils/array/isEmpty.ts';
  import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
  import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
  import { PEOPLE_COLUMNS } from './_internal/PEOPLE_COLUMNS.ts';
  import TitleSubPage from './_internal/TitleSubPage.svelte';
  import { toBatchEnds } from './_internal/toBatchEnds.ts';
  import { toPersonOrigin } from './_internal/toPersonOrigin.ts';

  const SORT_LABELS: Readonly<Record<PeopleSortBy, () => string>> = {
    billing: m.button_text_sort_billing,
    name: m.button_text_sort_name,
    role: m.button_text_sort_role,
  };

  const SORT_CHOICES = toChoices(
    PEOPLE_SORT.sorts.map(({ by }) => by),
    SORT_LABELS,
  );

  const { address }: { address: TitleAddress } = $props();

  const address$ = fromRune(() => address);
  const { title } = useTitle({ address$ });
  const { peopleStatus } = useTitlePeople(address$);

  const groups = $derived(
    $peopleStatus.kind === 'ready' ? $peopleStatus.data : undefined,
  );
  const { pick, select } = usePeoplePick(() => groups);

  const { sort, facts, select: selectSort, reverse } = useSortParam(
    PEOPLE_SORT,
  );
  const { term, set: setTerm } = useTermsParam();

  const isPhone = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);
  const isTabletSmall = useMedia(WELL_KNOWN_MEDIA_QUERY.tabletSmall);
  const isTabletLarge = useMedia(WELL_KNOWN_MEDIA_QUERY.tabletLarge);

  const columns = $derived.by(() => {
    if ($isPhone) return PEOPLE_COLUMNS.mobile;
    if ($isTabletSmall) return PEOPLE_COLUMNS.tabletSmall;
    if ($isTabletLarge) return PEOPLE_COLUMNS.tabletLarge;

    return PEOPLE_COLUMNS.desktop;
  });

  // The pick lands a pass after the people do, so the people wait for it.
  const ready = $derived(groups && $pick && { groups, ...$pick });

  const people = $derived(
    toShownPeople({
      members: ready?.shown.members ?? [],
      sort: $sort,
      term: $term,
    }),
  );

  const reveal = createStepReveal(() => ({
    ends: toBatchEnds({ count: people.length, columns }),
    resetOn: [
      UrlBuilder.title(address),
      ready?.shown.value,
      $sort.by,
      $sort.how,
      $term,
    ].join(),
  }));

  const status = $derived.by((): SectionStatus<ReadonlyArray<TitlePerson>> => {
    if ($peopleStatus.kind !== 'ready') return $peopleStatus;
    if (!ready) return LOADING_STATUS;
    if (isEmpty(people)) return { kind: 'empty' };

    return { kind: 'ready', data: people.slice(0, reveal.count) };
  });

  const emptyText = $derived(
    isEmpty(ready?.shown.members ?? [])
      ? m.text_people_empty()
      : m.text_lists_empty_filtered(),
  );
</script>

{#snippet departmentMenu()}
  {#if ready}
    <PanelChoiceMenu
      {...toDepartmentMenu(ready)}
      onChange={select}
      changed={!ready.isDefault}
    />
  {/if}
{/snippet}

{#snippet sortControls()}
  <PanelSortControls
    value={$sort.by}
    choices={SORT_CHOICES}
    onSelect={selectSort}
    facts={$facts}
    onReverse={reverse}
  />
{/snippet}

{#snippet filter()}
  <TextFilterPopover
    label={m.label_people_filter()}
    help={m.text_people_filter_help()}
    value={$term}
    onApply={setTerm}
  />
{/snippet}

{#snippet shownGroup({ label, members }: PeopleGroup)}
  <div class="people-group">
    <span class="ellipsis">{label}</span>
    <CountBox count={members.length} />
  </div>
{/snippet}

{#snippet toolbar(escapeScope: HTMLElement | undefined)}
  <SubnavToolbar
    host={{ loading: status.kind === 'loading', escapeScope }}
    start={ready && departmentMenu}
    figures={ready?.shown}
    stats={ready && $isPhone ? shownGroup : undefined}
    options={sortControls}
    end={ready && filter}
  />
{/snippet}

{#if $title}
  <TitleSubPage title={$title} current={m.list_title_people()}>
    {#snippet children({ info, media, href })}
      {#snippet content()}
        <div class="people-content" class:is-state={status.kind !== 'ready'}>
          <StatusFrame {status} hasSpinner={false}>
            {#snippet empty()}
              <EmptyState>{emptyText}</EmptyState>
            {/snippet}
            {#snippet children(batch)}
              {#if ready}
                {@const from = toCreditOrigin({
                  origin: toPersonOrigin(media),
                  group: ready.shown,
                })}
                <PosterGrid
                  items={batch}
                  key={({ key }) => key}
                  columns={PEOPLE_COLUMNS}
                  phoneDivider="gutter"
                >
                  {#snippet item(person)}
                    <PersonCard {person} {from} />
                  {/snippet}
                </PosterGrid>
              {/if}
            {/snippet}
          </StatusFrame>
          <LoadMore {...reveal.foot} placement="flow" />
        </div>
      {/snippet}
      {@render info({
        entry: {
          id: 'people',
          label: m.list_title_people(),
          href: UrlBuilder.titlePeople(href),
          isCurrent: true,
        },
        toolbar,
        content,
      })}
    {/snippet}
  </TitleSubPage>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .people-group {
    @include control-font;

    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--ni-7);
    min-width: var(--ni-0);
    color: var(--color-text-tertiary);
  }

  .people-content.is-state {
    margin-block: var(--ni-20);
  }
</style>
