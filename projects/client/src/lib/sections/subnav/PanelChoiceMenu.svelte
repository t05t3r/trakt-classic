<script lang="ts" generics="K extends string, A extends string | null">
  import ChoiceMenu from '$lib/components/menus/ChoiceMenu.svelte';
  import { useOptionsPanel } from './_internal/optionsPanelContext.ts';
  import type { PanelChoiceMenuProps } from './_internal/PanelChoiceMenuProps.ts';

  const props: PanelChoiceMenuProps<K, A> = $props();

  const panel = useOptionsPanel();

  const isChanged = $derived(
    props.changed ?? (props.all !== undefined && props.value !== props.allValue),
  );

  // The menu's All row holds `null`, which the All arm maps to and from `allValue`.
  const isAll = (value: K | A): value is A => value === props.allValue;
  const toMenuValue = (value: K | A) => (isAll(value) ? null : value);

  const shared = $derived({
    label: props.label,
    prefix: props.prefix,
    choices: props.choices,
    onRepick: () => panel.closeAfter(() => props.onRepick?.()),
    isLimited: props.isLimited,
    align: panel.isFolded() ? 'start' : props.align,
    changed: isChanged,
  });

  $effect(() => panel.report(() => isChanged));
</script>

{#if props.all === undefined}
  <ChoiceMenu
    {...shared}
    value={props.value}
    onChange={(value: K) => panel.closeAfter(() => props.onChange(value))}
  />
{:else}
  <ChoiceMenu
    {...shared}
    value={toMenuValue(props.value)}
    all={props.all}
    onChange={(value: K | null) =>
      panel.closeAfter(() => props.onChange(value ?? props.allValue))}
  />
{/if}
