<script lang="ts">
  import Popover from '$lib/components/menus/Popover.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import ListMenuPanel from './_internal/ListMenuPanel.svelte';
  import type { ListMenuProps } from './_internal/ListMenuProps.ts';

  const { type, id, trigger, anchor }: ListMenuProps = $props();

  let open = $state(false);
</script>

<Popover
  label={m.text_list_menu_title()}
  {trigger}
  {anchor}
  align="start"
  variant="flush"
  width={anchor
  ? 'var(--bits-popover-anchor-width)'
  : 'var(--list-menu-width)'}
  bind:open
>
  <ListMenuPanel {type} {id} onClose={() => (open = false)} />
</Popover>
