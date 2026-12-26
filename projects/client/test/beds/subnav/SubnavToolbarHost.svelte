<script lang="ts">
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import PanelSortControls from '$lib/sections/subnav/PanelSortControls.svelte';
  import SubnavToolbar from '$lib/sections/subnav/SubnavToolbar.svelte';
  import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';
  import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';

  type Genre = 'action' | 'drama';
  type View = 'watched' | 'dropped';
  type Sort = 'rank' | 'added';

  type SubnavToolbarHostProps = {
    host?: ToolbarHost;
    hasStart?: boolean;
    // The stats button's label; null while the figures are unknown.
    figures?: string | null;
    // The genre menu's value, where `'all'` is its All row.
    genre?: Genre | 'all';
    onGenre?: (genre: Genre | 'all') => void;
    onGenreRepick?: () => void;
    isViewChanged?: boolean;
    onView?: (view: View) => void;
    // Without it, no sort controls render in the options.
    isSorted?: boolean;
    isSortChanged?: boolean;
    isSortOneWay?: boolean;
    onSort?: (by: Sort) => void;
    onReverse?: () => void;
  };

  const GENRES = [
    { value: 'action', label: 'Action' },
    { value: 'drama', label: 'Drama' },
  ] as const;

  const VIEWS = [
    { value: 'watched', label: 'Watched' },
    { value: 'dropped', label: 'Dropped' },
  ] as const;

  const SORTS = [
    { value: 'rank', label: 'Rank' },
    { value: 'added', label: 'Added Date' },
  ] as const;

  const {
    host,
    hasStart = true,
    figures = 'Stats',
    genre = 'all',
    onGenre = NOOP_FN,
    onGenreRepick = NOOP_FN,
    isViewChanged = false,
    onView = NOOP_FN,
    isSorted = true,
    isSortChanged = false,
    isSortOneWay = false,
    onSort = NOOP_FN,
    onReverse = NOOP_FN,
  }: SubnavToolbarHostProps = $props();
</script>

<button type="button">Outside</button>

{#snippet menus()}
  <PanelChoiceMenu
    label="Genre"
    prefix="Genre:"
    value={genre}
    allValue="all"
    choices={GENRES}
    all="All Genres"
    onChange={onGenre}
    onRepick={onGenreRepick}
  />
  <PanelChoiceMenu
    label="View"
    prefix="View:"
    value="watched"
    choices={VIEWS}
    onChange={onView}
    changed={isViewChanged}
  />
{/snippet}

<SubnavToolbar
  {host}
  start={hasStart ? menus : undefined}
  figures={figures ?? undefined}
>
  {#snippet stats(label)}
    <button type="button">{label}</button>
  {/snippet}
  {#snippet options()}
    {#if isSorted}
      <PanelSortControls
        value="rank"
        choices={SORTS}
        onSelect={onSort}
        facts={{
          direction: 'asc',
          isReversed: false,
          isDefault: !isSortChanged,
          isOneWay: isSortOneWay,
        }}
        {onReverse}
      />
    {/if}
  {/snippet}
  {#snippet end()}
    <button type="button">End</button>
  {/snippet}
</SubnavToolbar>
