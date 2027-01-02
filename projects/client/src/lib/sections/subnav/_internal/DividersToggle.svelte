<script lang="ts">
  import IconToggle from '$lib/components/buttons/IconToggle.svelte';
  import StruckGlyph from '$lib/components/buttons/StruckGlyph.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import type { Dividers } from '$lib/stores/useDividers.ts';
  import IconSeparatorHorizontal from '@tabler/icons-svelte/icons/separator-horizontal';

  const { dividers }: { dividers: Dividers } = $props();

  const shown = $derived(dividers.shown);
</script>

<IconToggle
  label={m.button_label_toggle_dividers()}
  pressed={$shown}
  onToggle={() => dividers.setShown(!$shown)}
>
  <StruckGlyph struck={!$shown}>
    <IconSeparatorHorizontal aria-hidden="true" />
  </StruckGlyph>
</IconToggle>
