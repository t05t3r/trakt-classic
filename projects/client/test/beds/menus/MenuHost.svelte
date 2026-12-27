<script lang="ts">
  import Menu from '$lib/components/menus/Menu.svelte';
  import MenuItem from '$lib/components/menus/MenuItem.svelte';
  import type { ComponentProps } from 'svelte';

  type MenuHostProps = {
    onSelect: (key: string) => void;
    checked?: ComponentProps<typeof MenuItem>['checked'];
    count?: ComponentProps<typeof MenuItem>['count'];
  } & Pick<
    ComponentProps<typeof Menu>,
    | 'align'
    | 'focusOnClose'
    | 'isEndInset'
    | 'isInert'
    | 'isLimited'
    | 'isTriggerWide'
  >;

  const {
    onSelect,
    checked,
    count,
    ...menu
  }: MenuHostProps = $props();
</script>

<Menu label="Sort by" {...menu}>
  {#snippet trigger({ props })}
    <button type="button" {...props}>Rank</button>
  {/snippet}

  <MenuItem onSelect={() => onSelect('added')}>Added Date</MenuItem>
  <MenuItem onSelect={() => onSelect('title')} closeOnSelect={false}>
    Title
  </MenuItem>
  <MenuItem
    onSelect={() => onSelect('watchlist')}
    closeOnSelect={false}
    {checked}
    {count}
  >
    Watchlist
  </MenuItem>
</Menu>
