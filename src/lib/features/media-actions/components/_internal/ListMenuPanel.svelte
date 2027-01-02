<script lang="ts">
  import IconButton from '#lib/components/buttons/IconButton.svelte';
  import SectionError from '#lib/components/feedback/SectionError.svelte';
  import FilterField from '#lib/components/forms/FilterField.svelte';
  import MenuRow from '#lib/components/menus/MenuRow.svelte';
  import MessageWithBold from '#lib/components/text/MessageWithBold.svelte';
  import { useUser } from '#lib/features/auth/stores/useUser.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import { useCollaborationLists } from '#lib/features/media-actions/stores/useCollaborationLists.ts';
  import {
    type ListMembership,
    useListMemberships,
  } from '#lib/features/media-actions/stores/useListMemberships.ts';
  import { usePersonalLists } from '#lib/features/media-actions/stores/usePersonalLists.ts';
  import { useWatchlist } from '#lib/features/media-actions/stores/useWatchlist.ts';
  import ListReader from '#lib/features/query/ListReader.svelte';
  import { toKnownFigure } from '#lib/features/query/toKnownFigure.ts';
  import { toUnsettledStatus } from '#lib/features/query/toUnsettledStatus.ts';
  import { observeResize } from '#lib/utils/attachments/observeResize.ts';
  import { matchesTerm } from '#lib/utils/string/matchesTerm.ts';
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import IconX from '@tabler/icons-svelte/icons/x';
  import { identity } from 'rxjs';
  import { tick } from 'svelte';
  import type { ListMenuPanelProps } from './ListMenuPanelProps.ts';
  import ListMenuRow from './ListMenuRow.svelte';
  import { toListMenuCount } from './toListMenuCount.ts';
  import { type ListMenuEntry, toListMenuRows } from './toListMenuRows.ts';

  const { type, id, onClose }: ListMenuPanelProps = $props();
  const uid = $props.id();

  // A new Target needs a new menu, so this store serves the panel's whole life.
  // svelte-ignore state_referenced_locally
  const { isWatchlisted, add, remove } = useWatchlist({ type, id });
  const { watchlistStatus } = useUser();
  const { status: ownStatus } = usePersonalLists();
  const { status: collaborationStatus } = useCollaborationLists();

  const { own, collaborating } = $derived(
    toListMenuRows({
      own: toKnownFigure($ownStatus, identity) ?? [],
      collaborating: toKnownFigure($collaborationStatus, identity) ?? [],
    }),
  );
  const rows = $derived([...own, ...collaborating]);
  const lists = $derived(rows.flatMap(({ ref }) => ref ?? []));

  const listReads = $derived([$ownStatus, $collaborationStatus]);
  const unsettledLists = $derived(toUnsettledStatus(listReads));
  const isLoadingLists = $derived(unsettledLists?.kind === 'loading');

  const watchlist: ListMembership = $derived({
    isListed: $isWatchlisted,
    status: $watchlistStatus,
    add,
    remove,
  });

  let panel: HTMLElement | undefined = $state();
  let field: HTMLInputElement | undefined = $state();
  let isSearching = $state(false);
  let term = $state('');
  let keptHeight = $state(0);

  const toggleSearch = async (
    { currentTarget }: { currentTarget: HTMLElement },
  ) => {
    isSearching = !isSearching;
    term = '';

    await tick();
    // Safari does not focus a pressed button.
    (isSearching ? field : currentTarget)?.focus();
  };

  // A panel above its button would sink below it as the search takes rows out.
  const keepHeight = (node: HTMLElement) => {
    const { height } = node.getBoundingClientRect();
    keptHeight = isSearching ? Math.max(keptHeight, height) : height;
  };

  const groups = $derived(
    [
      {
        key: 'own',
        heading: m.text_list_menu_group_own(),
        rows: own,
        isLoading: isLoadingLists,
      },
      {
        key: 'collaborating',
        heading: m.text_list_menu_group_collaborating(),
        rows: collaborating,
        isLoading: false,
      },
    ]
      .map((group) => ({
        ...group,
        rows: group.rows.filter(({ name }) => matchesTerm(name, term)),
      }))
      .filter((group) => group.rows.length > 0 || group.isLoading),
  );

  // Null leaves the row without its button: after a failed read, only a listed title is sure.
  const toIsOn = (membership: ListMembership | undefined) =>
    membership?.status.kind === 'error' && !membership.isListed
      ? null
      : membership?.isListed;
</script>

<ListReader values={{ lists, type, id }} read={useListMemberships}>
  {#snippet children(memberships)}
    {const membershipOf = ({ key, ref }: ListMenuEntry) =>
      ref ? memberships?.get(key) : watchlist}
    {const count = $derived(
      toListMenuCount({
        lists: listReads,
        memberships: rows.map(membershipOf),
      }),
    )}
    <div
      class="trakt-list-menu-panel"
      tabindex="-1"
      style:--list-menu-kept-height={isSearching ? `${keptHeight}px` : undefined}
      bind:this={panel}
      {@attach observeResize(keepHeight)}
    >
      <header class="list-menu-head">
        <div class="list-menu-title">
          <h2 class="list-menu-name">{m.text_list_menu_title()}</h2>
          <p class="list-menu-count">
            {#if isLoadingLists}
              {m.text_list_menu_loading()}
            {:else if count.kind === 'ready'}
              <MessageWithBold message={m.text_list_menu_count(count.data)} />
            {/if}
          </p>
        </div>
        <IconButton
          label={m.label_list_menu_filter()}
          icon={IconSearch}
          aria-expanded={isSearching}
          onclick={toggleSearch}
        />
        <IconButton
          label={m.button_label_close()}
          icon={IconX}
          onclick={onClose}
        />
      </header>
      {#if isSearching}
        <div class="list-menu-search">
          <FilterField
            aria-label={m.label_list_menu_filter()}
            placeholder={m.label_list_menu_filter()}
            bind:value={term}
            bind:input={field}
          />
        </div>
      {/if}
      <div class="list-menu-body">
        {#each groups as group (group.key)}
          <h3 class="list-menu-heading" id="{uid}-{group.key}">
            {group.heading}
          </h3>
          <ul
            class="list-menu-rows"
            role="list"
            aria-labelledby="{uid}-{group.key}"
          >
            {#each group.rows as row (row.key)}
              {const membership = $derived(membershipOf(row))}
              <ListMenuRow
                name={row.name}
                icon={row.icon}
                href={row.href}
                isOn={toIsOn(membership)}
                add={() => membership?.add()}
                remove={() => membership?.remove()}
              />
            {/each}
            {#if group.isLoading}
              <li class="list-menu-loading">
                <MenuRow>
                  <span role="status">{m.text_list_menu_loading()}</span>
                </MenuRow>
              </li>
            {/if}
          </ul>
        {/each}
        <!-- Here before its line is, since a screen reader announces only a change in a status it knows. -->
        <div role="status">
          {#if !unsettledLists && groups.length === 0}
            <p class="list-menu-no-match">
              {m.text_list_menu_no_match({ term: term.trim() })}
            </p>
          {/if}
        </div>
        {#if count.kind === 'error'}
          <div class="list-menu-error">
            <SectionError status={count} fallback={panel} />
          </div>
        {/if}
      </div>
    </div>
  {/snippet}
</ListReader>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-list-menu-panel {
    @include no-focus-ring;

    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    // No height is kept while the search is closed, which voids this and leaves `auto`.
    min-block-size: min(var(--list-menu-kept-height), var(--flyout-room));
    max-block-size: var(--flyout-room);
    border-radius: inherit;
    color: var(--color-text-tertiary);

    .list-menu-head {
      --icon-control-raised-fill: var(--color-list-menu-head-raised);

      display: flex;
      flex-shrink: 0;
      align-items: center;
      gap: var(--ni-4);
      padding-block: var(--ni-12);
      // Its × stands over the rows' arrows, its title over their glyphs.
      padding-inline: var(--dropdown-padding-inline) var(--ni-8);
      border-block-end: var(--border-thickness-xxs) solid
        var(--color-menu-border);
      border-start-start-radius: inherit;
      border-start-end-radius: inherit;
      background: var(--color-list-menu-head);
    }

    .list-menu-title {
      flex: 1;
      min-width: var(--ni-0);
    }

    .list-menu-name {
      margin: var(--ni-0);
      color: var(--color-text-primary);
      font-family: var(--font-family-heading);
      font-size: var(--font-size-dialog-title);
      font-weight: var(--font-weight-heading);
      line-height: var(--ni-20);
    }

    .list-menu-count {
      // Kept while it holds nothing, so the head stays still as the count lands.
      min-block-size: var(--ni-17);
      margin: var(--ni-2) var(--ni-0) var(--ni-0);
      color: var(--color-text-muted);
      font-family: var(--font-family-body);
      font-size: var(--font-size-small);
      line-height: var(--ni-17);

      :global(b) {
        color: var(--color-text-primary);
      }
    }

    .list-menu-search {
      flex-shrink: 0;
      padding: var(--ni-12) var(--ni-12) var(--ni-4);
    }

    .list-menu-body {
      flex: 1 1 auto;
      min-block-size: 0;
      padding-block: var(--ni-5);
      overflow-y: auto;
    }

    .list-menu-heading {
      @include sidenav-heading-look;

      margin: var(--ni-0);
      padding: var(--ni-10) var(--dropdown-padding-inline) var(--ni-4);
    }

    .list-menu-rows {
      margin: var(--ni-0);
      padding: var(--ni-0);
      list-style: none;
    }

    .list-menu-loading {
      color: var(--color-text-help);
    }

    .list-menu-no-match {
      margin: var(--ni-0);
      padding: var(--ni-14) var(--dropdown-padding-inline);
      color: var(--color-text-muted);
      font-size: var(--font-size-button);
      line-height: var(--line-height-text);
      overflow-wrap: anywhere;
    }

    .list-menu-error {
      padding: var(--ni-6) var(--dropdown-padding-inline);
    }

    // The head and the search leave the rows little room here, so the whole panel scrolls.
    @include for-short-viewport {
      overflow-y: auto;

      .list-menu-body {
        flex-shrink: 0;
        overflow-y: visible;
      }
    }
  }
</style>
