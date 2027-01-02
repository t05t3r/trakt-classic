import type { Snippet } from 'svelte';
import type { MenuProps } from './MenuProps.ts';

type ChoiceMenuFrame<K extends string> = {
  // Names the menu.
  label: string;
  // Leads the shown label in the trigger's name, its colon included, as in 'Sort:'.
  // The icon and title looks leave it out of what they show.
  prefix: string;
  // An `icon` takes the icon look whatever this is.
  variant?: 'default' | 'title';
  // A value is never `''`, the All row's. A run sharing a `group` is listed under that heading.
  // A `count` is shown in its row and, while it is picked, on a text trigger.
  choices: ReadonlyArray<
    {
      value: K;
      label: string;
      group?: string;
      // A divider before this row, with no heading, among rows that have no `group`.
      startsRun?: true;
      count?: number;
    }
  >;
  // Picking the checked row reports through `onRepick`, if given, not `onChange`.
  onRepick?: () => void;
  isLimited?: MenuProps['isLimited'];
  // Drawn on the trigger in place of its text; the shown label moves to its tooltip.
  // The menu then opens from its trigger's end, else from its start.
  icon?: Snippet;
  // Off its page's default, so its trigger lights.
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
