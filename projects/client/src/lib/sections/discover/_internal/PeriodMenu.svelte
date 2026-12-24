<script lang="ts">
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { toChoices } from '$lib/components/menus/toChoices.ts';
  import { DEFAULT_DISCOVER_PERIOD } from '$lib/features/discover/DEFAULT_DISCOVER_PERIOD.ts';
  import * as m from '$lib/features/i18n/messages.ts';
  import {
    type DiscoverPeriod,
    DiscoverPeriodSchema,
  } from '$lib/requests/models/DiscoverPeriod.ts';
  import IconCalendar from '@tabler/icons-svelte/icons/calendar';
  import { PERIOD_LABELS } from './PERIOD_LABELS.ts';

  const {
    value,
    onChange,
  }: { value: DiscoverPeriod; onChange: (period: DiscoverPeriod) => void } =
    $props();

  const CHOICES = toChoices(DiscoverPeriodSchema.options, PERIOD_LABELS);
</script>

<ChoiceMenu
  label={m.label_period()}
  triggerLabel={(shown) => m.button_label_period({ period: shown })}
  {value}
  choices={CHOICES}
  {onChange}
  align="end"
  changed={value !== DEFAULT_DISCOVER_PERIOD}
>
  {#snippet icon()}
    <IconCalendar aria-hidden="true" />
  {/snippet}
</ChoiceMenu>
