import type ChoiceMenu from '#lib/components/menus/ChoiceMenu.svelte';
import type { ComponentProps } from 'svelte';

// The `choices` never hold `allValue`.
type PanelChoiceMenuFrame<K extends string> = Pick<
  ComponentProps<typeof ChoiceMenu<K>>,
  'label' | 'prefix' | 'choices' | 'onRepick' | 'isLimited'
>;

// Only the All row, labelled by `all`, picks `allValue`, so without one a change is always a choice.
// `K` and `A` come from the choices and `allValue` alone, so a caller's `K | A` widens neither.
type PanelChoiceMenuRows<K extends string, A extends string | null> =
  | {
      all?: undefined;
      allValue?: never;
      value: NoInfer<K>;
      onChange: (value: NoInfer<K>) => void;
      // Off its page's default, so its trigger lights and the gear takes its dot.
      changed?: boolean;
    }
  // The All row is the default, so any choice lights its trigger.
  | {
      all: string;
      // The params' value for the All row, such as `'all'` in a path.
      allValue: A;
      value: NoInfer<K | A>;
      onChange: (value: NoInfer<K | A>) => void;
      changed?: never;
    };

export type PanelChoiceMenuProps<
  K extends string,
  A extends string | null,
> = PanelChoiceMenuFrame<K> & PanelChoiceMenuRows<K, A>;
