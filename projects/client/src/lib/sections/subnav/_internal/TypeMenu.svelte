<script lang="ts" generics="K extends string, A extends string | null">
  import * as m from '$lib/features/i18n/messages.ts';
  import PanelChoiceMenu from '$lib/sections/subnav/PanelChoiceMenu.svelte';
  import { TYPE_LABELS } from './TYPE_LABELS.ts';
  import type { TypeMenuProps } from './TypeMenuProps.ts';

  const { value, allValue, choices, onChange, onRepick }: TypeMenuProps<K, A> =
    $props();
</script>

<PanelChoiceMenu
  label={m.label_list_type()}
  triggerLabel={(shown) => m.button_label_list_type({ type: shown })}
  {value}
  {allValue}
  {choices}
  all={TYPE_LABELS.all()}
  {onChange}
  {onRepick}
/>
