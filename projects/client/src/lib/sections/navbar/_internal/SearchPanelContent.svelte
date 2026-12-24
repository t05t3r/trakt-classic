<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import DialogClose from '$lib/components/dialogs/DialogClose.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import PillTabs from '$lib/components/tabs/PillTabs.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import SearchField from '$lib/features/search/components/SearchField.svelte';
  import { isSearchTerm } from '$lib/features/search/isSearchTerm.ts';
  import { SEARCH_TYPE_LABELS } from '$lib/features/search/SEARCH_TYPE_LABELS.ts';
  import { useRecentSearches } from '$lib/features/search/stores/useRecentSearches.ts';
  import type { SuggestionsSection } from '$lib/features/search/stores/useSearchSuggestions.ts';
  import { useSearchType } from '$lib/features/search/stores/useSearchType.ts';
  import { toRecentSearchKey } from '$lib/features/search/toRecentSearchKey.ts';
  import { toSearchLink } from '$lib/features/search/toSearchLink.ts';
  import RenderFor from '$lib/guards/RenderFor.svelte';
  import { SearchTypeSchema } from '$lib/requests/models/SearchType.ts';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import { hasShortcutModifier } from '$lib/utils/events/hasShortcutModifier.ts';
  import { isComposingKey } from '$lib/utils/events/isComposingKey.ts';
  import type { HeldSuggestions } from './holdSuggestions.ts';
  import type { PanelTarget } from './PanelTarget.ts';
  import SearchPanelKeys from './SearchPanelKeys.svelte';
  import SearchPanelRecent from './SearchPanelRecent.svelte';
  import SearchPanelSection from './SearchPanelSection.svelte';
  import { toNextTargetId } from './toNextTargetId.ts';
  import { toViewAll } from './toViewAll.ts';

  type SearchPanelContentProps = { held: HeldSuggestions; term: string };

  let { held, term = $bindable() }: SearchPanelContentProps = $props();

  const TYPES = toChoices(SearchTypeSchema.options, SEARCH_TYPE_LABELS);
  const HEADINGS: Readonly<Record<SuggestionsSection['source'], () => string>> =
    {
      results: m.text_search_panel_results,
      trending: m.text_search_panel_trending,
      birthdays: m.text_search_panel_birthdays,
      personal: m.text_search_panel_popular_lists,
      official: m.text_search_panel_popular_official_lists,
    };

  const id = $props.id();
  const { type, setType } = useSearchType();
  const { recent, add, remove } = useRecentSearches();
  const isPhone = useMedia(WELL_KNOWN_MEDIA_QUERY.mobile);

  let field: HTMLInputElement | undefined = $state();
  let fieldLink: HTMLAnchorElement | undefined = $state();

  const sections = $derived(
    (held.reading ?? [])
      .filter(({ status }) => status.kind !== 'empty')
      .map((section) => ({
        ...section,
        viewAll: toViewAll({ section, values: held.values, url: page.url }),
      })),
  );
  const hasNoMatch = $derived(
    held.reading?.some(({ source, status }) =>
      source === 'results' && status.kind === 'empty'
    ),
  );
  const hasColumns = $derived(!$isPhone && sections.length > 1);

  // A stored term may hold half an emoji, which encodeURIComponent throws on.
  const toTargetId = (key: string) =>
    `${id}-${encodeURIComponent(key.toWellFormed())}`;

  const recentTargets = $derived(
    $recent.map((search) => ({
      search,
      id: toTargetId(toRecentSearchKey(search)),
    })),
  );
  // Every link the panel shows, by the section that holds it.
  const sectionTargetIds = $derived(
    sections.map(({ status, viewAll }) =>
      [...(status.kind === 'ready' ? status.data : []), viewAll]
        .filter((target) => target !== undefined)
        .map(({ key }) => toTargetId(key))
    ),
  );
  const targetIds = $derived([
    ...sectionTargetIds.flat(),
    ...recentTargets.map(({ id }) => id),
  ]);

  // Compared by value, since a reading that has not landed comes in a new object too.
  const landedKey = $derived(held.landedKey);

  // Set by the keyboard; any of these three clears it as it changes.
  let picked: string | undefined = $derived.by(() => {
    void [term, $type, landedKey];
    return undefined;
  });
  // The id of the highlighted link, none once that link has left the panel.
  const highlighted = $derived(targetIds.find((id) => id === picked));

  const target: PanelTarget = (key) => {
    const targetId = toTargetId(key);

    return {
      id: targetId,
      class: ['search-panel-target', {
        'is-highlighted': targetId === highlighted,
      }],
    };
  };

  // The rows shown may be of an older term; the empty panel has none, which adds nothing.
  const onopen = () => add(held.values);

  const toHighlightedLink = () =>
    highlighted === undefined ? null : document.getElementById(highlighted);

  // A click, so the keyboard opens a link just as a press does. Each platform reads one modifier,
  // except Safari, which reads none on a scripted click but does read the link's target.
  const openFromKeyboard = (event: KeyboardEvent) => {
    const link = toHighlightedLink() ?? fieldLink;
    const isNewTab = event.ctrlKey || event.metaKey;

    event.preventDefault();
    // The repeats of a held key would open the link again and again.
    if (event.repeat) return;

    if (isNewTab) link?.setAttribute('target', '_blank');
    link?.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ctrlKey: isNewTab,
        metaKey: isNewTab,
      }),
    );
    link?.removeAttribute('target');
  };

  const moveHighlight = (next: string | undefined) => {
    picked = next;
    toHighlightedLink()?.scrollIntoView({ block: 'nearest' });
  };

  // The key that removed a search, whose repeats would remove the next one or delete text.
  let removingKey: string | undefined;

  // Anywhere but on a search of Recent, the key is the field's own delete.
  const removeFromKeyboard = (event: KeyboardEvent) => {
    const row = recentTargets.find(({ id }) => id === highlighted);
    if (!row) return;

    const index = recentTargets.indexOf(row);
    const neighbour = recentTargets.at(index + 1) ??
      recentTargets.slice(0, index).at(-1);

    event.preventDefault();
    removingKey = event.key;
    moveHighlight(neighbour?.id);
    remove(row.search);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === removingKey) {
      if (event.repeat) return event.preventDefault();
      removingKey = undefined;
    }
    if (isComposingKey(event) || event.shiftKey || event.altKey) return;
    if (event.key === 'Enter') return openFromKeyboard(event);
    if (hasShortcutModifier(event)) return;
    if (event.key === 'Backspace' || event.key === 'Delete') {
      return removeFromKeyboard(event);
    }

    const next = toNextTargetId({
      key: event.key,
      highlighted,
      rows: targetIds,
      columns: hasColumns ? sectionTargetIds : [],
    });
    if (next === undefined) return;

    event.preventDefault();
    moveHighlight(next);
  };

  // The focus leaving the page names no next element, and comes back to the same place.
  const onBlur = ({ relatedTarget }: FocusEvent) => {
    if (relatedTarget) picked = undefined;
  };
</script>

<div class="trakt-search-panel-content">
  <div class="search-panel-bar">
    <SearchField
      bind:value={term}
      bind:input={field}
      autocomplete="off"
      aria-controls="{id}-body"
      aria-activedescendant={highlighted}
      onkeydown={onKeydown}
      onblur={onBlur}
    />
    <RenderFor audience="all" device={['mobile']}>
      <DialogClose size="large" />
    </RenderFor>
  </div>

  <!-- What Enter opens with no row highlighted. -->
  {#if isSearchTerm(term)}
    {@const link = toSearchLink({ type: $type, query: term, url: page.url })}
    <a
      bind:this={fieldLink}
      hidden
      href={resolve(link.href)}
      data-sveltekit-replacestate={link.replaceState ? '' : undefined}
    >{m.input_label_search()}</a>
  {/if}

  <div class="search-panel-types">
    <PillTabs
      label={m.label_list_type()}
      tabs={TYPES}
      value={$type}
      onValueChange={setType}
    >
      <div
        id="{id}-body"
        class="search-panel-body"
        aria-busy={held.pending}
      >
        {#if sections.length > 0}
          <div class="search-panel-sections" class:has-columns={hasColumns}>
            {#each sections as section (section.source)}
              <SearchPanelSection
                heading={HEADINGS[section.source]()}
                status={section.status}
                viewAll={section.viewAll}
                {target}
                {field}
                {onopen}
              />
            {/each}
          </div>
        {/if}
        <SearchPanelRecent {target} {field} />
        {#if hasNoMatch}
          <p class="search-panel-no-match">
            {m.text_search_panel_no_match({ query: held.values.term })}
          </p>
        {/if}
      </div>
    </PillTabs>
  </div>

  <RenderFor audience="all" device={['tablet-sm', 'tablet-lg', 'desktop']}>
    <SearchPanelKeys {hasColumns} />
  </RenderFor>
</div>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  .trakt-search-panel-content {
    .search-panel-bar {
      display: grid;
      align-items: center;
    }

    // With the pill row's own 5px margin less its 2px pull: 10px under the field.
    .search-panel-types {
      margin-block-start: var(--ni-7);
    }

    // With the pill row's 2px end padding: --gap-m over the rule.
    .search-panel-body {
      margin-block-start: var(--ni-13);
      padding-block-start: var(--gap-m);
      border-block-start: var(--border-thickness-xxs) solid
        var(--color-border-subtle);
    }

    .search-panel-sections {
      display: grid;
      gap: var(--gap-l) var(--gap-xl);

      &.has-columns {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      &:not(:last-child) {
        margin-block-end: var(--gap-l);
      }
    }

    .search-panel-no-match {
      margin: var(--gap-l) var(--ni-0) var(--ni-0);
      color: var(--color-text-muted);
      font-size: var(--font-size-text);
      font-style: italic;
      overflow-wrap: anywhere;
    }

    // The ring's room, where the panel scrolls a link to its edge.
    :global(.search-panel-target) {
      scroll-margin-block: var(--ni-4);
    }

    // The focus stays in the field, so the row draws the ring it would have.
    :global(.search-panel-target.is-highlighted) {
      background: var(--color-surface-raised);
      outline: auto;
    }

    @include for-mobile {
      .search-panel-bar {
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: var(--ni-8);
        height: var(--header-height);
        padding-inline: var(--ni-16) var(--ni-8);
      }

      // The bar's own height leaves the rest of the gap.
      .search-panel-types {
        margin-block-start: var(--ni-2);
        padding-inline: var(--ni-16);
      }
    }
  }
</style>
