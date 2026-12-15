<script lang="ts">
  import Menu from '$lib/components/menus/Menu.svelte';
  import MenuItem from '$lib/components/menus/MenuItem.svelte';
  import Popover from '$lib/components/menus/Popover.svelte';
  import RowRevealGrid from '$lib/components/pagination/RowRevealGrid.svelte';
  import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
  import type { NumberedPoster } from '$test/beds/pagination/numberedPosters.ts';
  import { numberedRowReveal } from '$test/beds/pagination/numberedRowReveal.ts';

  type RowRevealMenuGridHostProps = {
    ids: ReadonlyArray<number>;
    rowCount: number;
    isPopover?: boolean;
  };

  const { ids, rowCount, isPopover = false }: RowRevealMenuGridHostProps =
    $props();

  const items = $derived(ids.map((id) => ({ id })));
</script>

{#snippet cell(poster: NumberedPoster)}
  {#if isPopover}
    <Popover label="Popover {poster.id}">
      {#snippet trigger({ props })}
        <button type="button" {...props}>Rate {poster.id}</button>
      {/snippet}

      <button type="button">Weak {poster.id}</button>
    </Popover>
  {:else}
    <Menu label="Menu {poster.id}">
      {#snippet trigger({ props })}
        <button type="button" {...props}>Menu {poster.id}</button>
      {/snippet}

      <MenuItem onSelect={NOOP_FN}>Right now {poster.id}</MenuItem>
    </Menu>
  {/if}
{/snippet}

<RowRevealGrid {...numberedRowReveal({ items, item: cell })} {rowCount} />
