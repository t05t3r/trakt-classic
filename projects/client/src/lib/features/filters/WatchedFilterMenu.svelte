<script lang="ts">
  import DropdownButton from '$lib/components/buttons/DropdownButton.svelte';
  import StruckGlyph from '$lib/components/buttons/StruckGlyph.svelte';
  import Menu from '$lib/components/menus/Menu.svelte';
  import MenuItem from '$lib/components/menus/MenuItem.svelte';
  import MenuRadioGroup from '$lib/components/menus/MenuRadioGroup.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import { useMedia } from '$lib/stores/css/useMedia.ts';
  import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
  import IconEye from '@tabler/icons-svelte/icons/eye';
  import IconEyeFilled from '@tabler/icons-svelte/icons/eye-filled';
  import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
  import type { WatchedFilterMenuProps } from './WatchedFilterMenuProps.ts';

  const {
    value,
    onValueChange,
    align = 'end-when-narrow',
    glyph = 'outline',
  }: WatchedFilterMenuProps = $props();

  const isNarrow = useMedia(WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow);
  const isActive = $derived(value !== null);
  const isEndAligned = $derived(align === 'end' || $isNarrow);
  const Eye = $derived(glyph === 'filled' ? IconEyeFilled : IconEye);

  const isWatchedFilter = (next: string | null): next is WatchedFilter | null =>
    next === null || next === 'fade' || next === 'hide';

  const select = (next: string | null) => {
    if (!isWatchedFilter(next)) return;
    onValueChange(next);
  };
</script>

<Menu
  label={m.button_label_watched_filter()}
  align={isEndAligned ? 'end' : 'start'}
>
  {#snippet trigger({ props })}
    <DropdownButton
      {...props}
      label={m.button_label_watched_filter()}
      variant="icon"
      selected={isActive}
    >
      <span class="trakt-watched-filter-menu">
        <StruckGlyph struck={isActive}>
          <Eye class="watched-filter-glyph" aria-hidden="true" />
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

    :global(.watched-filter-glyph) {
      width: var(--icon-size-chrome-eye);
      height: var(--icon-size-chrome-eye);
      stroke-width: var(--icon-stroke-chrome);
    }
  }
</style>
