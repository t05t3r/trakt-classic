<script lang="ts">
  import DropdownButton from '$lib/components/buttons/DropdownButton.svelte';
  import StruckGlyph from '$lib/components/buttons/StruckGlyph.svelte';
  import Menu from '$lib/components/menus/Menu.svelte';
  import MenuItem from '$lib/components/menus/MenuItem.svelte';
  import MenuRadioGroup from '$lib/components/menus/MenuRadioGroup.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconEye from '@tabler/icons-svelte/icons/eye';
  import IconEyeFilled from '@tabler/icons-svelte/icons/eye-filled';
  import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import type { WatchedFilterMenuProps } from './WatchedFilterMenuProps.ts';

  const {
    value,
    onValueChange,
    glyph = 'outline',
  }: WatchedFilterMenuProps = $props();

  const isActive = $derived(value !== null);
  const Eye = $derived(glyph === 'filled' ? IconEyeFilled : IconEye);

  const isWatchedFilter = (next: string | null): next is WatchedFilter | null =>
    next === null || next === 'fade' || next === 'hide';

  const select = (next: string | null) => {
    if (!isWatchedFilter(next)) return;
    onValueChange(next);
  };
</script>

<Menu label={m.button_label_watched_filter()} align="end" isEndInset>
  {#snippet trigger({ props })}
    <DropdownButton
      {...props}
      label={m.button_label_watched_filter()}
      variant="icon"
      selected={isActive}
    >
      <span class="trakt-watched-filter-menu">
        <StruckGlyph struck={isActive}>
          <Eye aria-hidden="true" />
        </StruckGlyph>
      </span>
    </DropdownButton>
  {/snippet}

  <MenuRadioGroup {value} onValueChange={select}>
    <MenuItem radio="fade">{m.button_text_watched_fade()}</MenuItem>
    <MenuItem radio="hide">{m.button_text_watched_hide()}</MenuItem>
  </MenuRadioGroup>
</Menu>

<style lang="scss">
  .trakt-watched-filter-menu {
    display: inline-flex;
  }
</style>
