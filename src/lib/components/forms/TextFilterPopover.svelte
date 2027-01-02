<script lang="ts">
  import DropdownButton from '#lib/components/buttons/DropdownButton.svelte';
  import Popover from '#lib/components/menus/Popover.svelte';
  import { hint } from '#lib/components/tooltip/hint.svelte.ts';
  import * as m from '#lib/features/i18n/messages.ts';
  import IconSearch from '@tabler/icons-svelte/icons/search';
  import TextFilterFields from './_internal/TextFilterFields.svelte';
  import type { TextFilterPopoverProps } from './_internal/TextFilterPopoverProps.ts';

  const { label, help, value, onApply }: TextFilterPopoverProps = $props();

  let open = $state(false);

  const isOn = $derived(value !== '');
  const triggerName = $derived(
    isOn ? m.button_label_text_filter_active({ label, term: value }) : label,
  );

  const apply = (term: string) => {
    open = false;
    onApply(term);
  };
</script>

<Popover {label} variant="flush" align="end" isEndInset bind:open>
  {#snippet trigger({ props })}
    <DropdownButton
      {...props}
      label={triggerName}
      variant="icon"
      selected={isOn}
      {@attach hint(() => ({ content: triggerName }))}
    >
      <IconSearch aria-hidden="true" />
    </DropdownButton>
  {/snippet}

  <TextFilterFields {help} {value} onApply={apply} />
</Popover>
