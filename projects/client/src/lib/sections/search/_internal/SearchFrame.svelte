<script lang="ts">
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import SearchField from '$lib/features/search/components/SearchField.svelte';
  import { SEARCH_TYPE_LABELS } from '$lib/features/search/SEARCH_TYPE_LABELS.ts';
  import { SearchTypeSchema } from '$lib/requests/models/SearchType.ts';
  import SidenavFrame from '$lib/sections/sidenav/SidenavFrame.svelte';
  import { countText } from '$lib/utils/formatting/number/countText.ts';
  import RecentSearches from './RecentSearches.svelte';
  import type { SearchFrameProps } from './SearchFrameProps.ts';

  const {
    type,
    query,
    count,
    onTypeChange,
    onQueryChange,
    ...frame
  }: SearchFrameProps = $props();

  const TYPES = toChoices(SearchTypeSchema.options, SEARCH_TYPE_LABELS);

  // The field's text, which follows the term on screen until the user types.
  let draft = $derived(query);
  let field: HTMLInputElement | undefined = $state();

  const send = (event: SubmitEvent) => {
    event.preventDefault();
    onQueryChange(draft);
  };
</script>

{#snippet titleMenu()}
  <ChoiceMenu
    variant="title"
    label={m.label_list_type()}
    prefix={m.button_label_list_type()}
    value={type}
    choices={TYPES}
    onChange={onTypeChange}
  />
{/snippet}

{#snippet description()}
  <span class="search-section-name">{SEARCH_TYPE_LABELS[type]()}</span>
{/snippet}

{#snippet nav()}
  <div class="trakt-search-frame">
    {#if count}
      {@const { figure, word } = countText.parts({ count, unit: 'results' })}
      <p class="search-count"><b>{figure}</b> {word}</p>
    {/if}
    <form class="search-form" role="search" onsubmit={send}>
      <SearchField
        autocomplete="off"
        bind:value={draft}
        bind:input={field}
      />
    </form>
    <RecentSearches {type} {query} {field} />
  </div>
{/snippet}

<SidenavFrame
  {...frame}
  title={m.text_search_results()}
  {titleMenu}
  {description}
  {nav}
/>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  // The type menu shows the type, so only the section's heading names it again.
  .search-section-name {
    @include visually-hidden;
  }

  .trakt-search-frame {
    .search-count {
      @include pill-look;

      inline-size: fit-content;
      margin-block: var(--gap-m) var(--ni-0);

      b {
        color: var(--color-text-primary);
        font-weight: var(--font-weight-heading-heavy);
      }
    }

    // The end margin parts the field from the results where nothing follows it.
    .search-form {
      margin-block: var(--gap-m);
    }
  }
</style>
