import type { Snippet } from 'svelte';
import type { MenuCheckState } from './MenuCheckState.ts';

type MenuItemShellBase = {
  closeOnSelect?: boolean;
  // Given the item's state, `undefined` on a plain item.
  children: Snippet<[MenuCheckState | undefined]>;
};

export type MenuItemShellProps =
  & MenuItemShellBase
  & (
    | {
      onSelect: () => void;
      // Given, the item is a checkbox item; `'unknown'` while its state loads.
      checked?: MenuCheckState;
      radio?: never;
    }
    | {
      // Given, the item is a row of the enclosing `MenuRadioGroup`.
      radio: string;
      onSelect?: never;
      checked?: never;
    }
  );
