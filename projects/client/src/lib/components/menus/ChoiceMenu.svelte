<script lang="ts" generics="K extends string">
  import DropdownButton from '$lib/components/buttons/DropdownButton.svelte';
  import { hint } from '$lib/components/tooltip/hint.svelte.ts';
  import { DropdownMenu } from 'bits-ui';
  import Menu from './Menu.svelte';
  import MenuGroup from './MenuGroup.svelte';
  import MenuItem from './MenuItem.svelte';
  import MenuRadioGroup from './MenuRadioGroup.svelte';
  import type { ChoiceMenuProps } from './_internal/ChoiceMenuProps.ts';

  const ALL = '';

  const {
    label,
    prefix,
    variant,
    value,
    choices,
    all,
    onChange,
    onRepick,
    isLimited,
    align,
    icon,
    changed = false,
  }: ChoiceMenuProps<K> = $props();

  const picked = $derived(choices.find((choice) => choice.value === value));
  const shown = $derived((value === null ? all : picked?.label) ?? '');

  // A text trigger is named by its text, which leaves it no label.
  const look = $derived(
    icon || variant === 'title'
      ? {
        variant: icon ? 'icon' as const : 'title' as const,
        label: `${prefix} ${shown}`,
      }
      : { prefix, count: picked?.count },
  );

  type Row = { value: string; label: string; group?: string; count?: number };
  type Run = { group?: string; rows: ReadonlyArray<Row> };

  const toRuns = (rows: ReadonlyArray<Row>): ReadonlyArray<Run> =>
    rows.reduce<ReadonlyArray<Run>>((runs, row) => {
      const last = runs.at(-1);
      if (!last || last.group !== row.group) {
        return [...runs, { group: row.group, rows: [row] }];
      }
      return [...runs.slice(0, -1), { ...last, rows: [...last.rows, row] }];
    }, []);

  // The All row leads, so it joins a leading run without a heading.
  const runs = $derived(
    toRuns([...(all === undefined ? [] : [{ value: ALL, label: all }]), ...choices]),
  );

  // The group reports `null` when the checked row is picked again.
  const select = (next: string | null) => {
    if (next === null) return onRepick?.();
    if (next === ALL && all !== undefined) return onChange(null);

    const choice = choices.find((entry) => entry.value === next);
    if (!choice) return;
    onChange(choice.value);
  };
</script>

{#snippet radios(rows: ReadonlyArray<Row>)}
  <MenuRadioGroup value={value ?? ALL} onValueChange={select}>
    {#each rows as row (row.value)}
      <MenuItem radio={row.value} count={row.count}>{row.label}</MenuItem>
    {/each}
  </MenuRadioGroup>
{/snippet}

<Menu {label} {isLimited} {align} isEndInset={icon !== undefined}>
  {#snippet trigger({ props })}
    <DropdownButton
      {...props}
      {...look}
      selected={changed}
      {@attach hint(() => (icon && shown ? { content: shown } : undefined))}
    >
      {#if icon}
        {@render icon()}
      {:else}
        {shown}
      {/if}
    </DropdownButton>
  {/snippet}

  {#each runs as run, index (run.rows.at(0)?.value)}
    {#if index > 0}
      <DropdownMenu.Separator class="trakt-choice-menu-separator" />
    {/if}
    <!-- bits-ui names a radio group by a heading inside it, so the heading wraps it instead. -->
    {#if run.group === undefined}
      {@render radios(run.rows)}
    {:else}
      <MenuGroup heading={run.group}>{@render radios(run.rows)}</MenuGroup>
    {/if}
  {/each}
</Menu>

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  :global(.trakt-choice-menu-separator) {
    @include menu-divider;
  }
</style>
