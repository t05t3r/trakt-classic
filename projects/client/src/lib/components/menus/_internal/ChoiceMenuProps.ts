import type DropdownButton from '$lib/components/buttons/DropdownButton.svelte';
import type { ComponentProps, Snippet } from 'svelte';
import type { MenuProps } from './MenuProps.ts';

type ChoiceMenuFrame<K extends string> = {
  // Names the menu.
  label: string;
  // The trigger's accessible name, built around the shown label.
  triggerLabel: (shown: string) => string;
  // The trigger's visible text, `triggerLabel` by default; the accessible name contains it.
  triggerText?: (shown: string) => string;
  // An `icon` takes the icon look whatever this is.
  variant?: 'default' | 'title';
  // A choice's value is never `''`, which the All row holds. Each run of
  // choices sharing a `group` is listed under that heading.
  choices: ReadonlyArray<{ value: K; label: string; group?: string }>;
  // Picking the checked row reports through `onRepick`, if given, not `onChange`.
  onRepick?: () => void;
  font?: ComponentProps<typeof DropdownButton>['font'];
  isLimited?: MenuProps['isLimited'];
  align?: MenuProps['align'];
  // Drawn on the trigger in place of its text; the shown label moves to its tooltip.
  icon?: Snippet;
  // Off its page's default, so its trigger takes the accent.
  changed?: boolean;
};

// Only an All row, labelled by `all`, picks `null`, so without one a change is always a choice.
type ChoiceMenuRows<K extends string> =
  | {
    all?: undefined;
    value: K;
    onChange: (value: K) => void;
  }
  | {
    all: string;
    value: K | null;
    onChange: (value: K | null) => void;
  };

export type ChoiceMenuProps<K extends string> =
  & ChoiceMenuFrame<K>
  & ChoiceMenuRows<K>;
