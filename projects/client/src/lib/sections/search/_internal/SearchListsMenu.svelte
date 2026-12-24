<script lang="ts">
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import { TITLE_LISTS_TYPE_LABELS } from '$lib/features/lists/TITLE_LISTS_TYPE_LABELS.ts';
  import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
  import { DEFAULT_LISTS_TYPE } from '$lib/utils/url/DEFAULT_LISTS_TYPE.ts';

  const {
    value,
    onChange,
  }: { value: ApiListsType; onChange: (type: ApiListsType) => void } = $props();

  const CHOICES = toChoices(['all', 'personal', 'official'], {
    ...TITLE_LISTS_TYPE_LABELS,
    all: m.text_lists_view_all,
  });
</script>

<ChoiceMenu
  label={m.text_lists_view_group_lists()}
  triggerLabel={(shown) =>
    m.button_label_lists_view({
      group: m.text_lists_view_group_lists(),
      view: shown,
    })}
  {value}
  choices={CHOICES}
  {onChange}
  align="end"
  changed={value !== DEFAULT_LISTS_TYPE}
/>
