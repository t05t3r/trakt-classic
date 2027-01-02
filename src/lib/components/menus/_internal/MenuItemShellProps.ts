import type { Snippet } from 'svelte';

type MenuItemShellBase = {
  closeOnSelect?: boolean;
  // Given the item's state, `undefined` on a plain item.
  children: Snippet<[boolean | undefined]>;
};

export type MenuItemShellProps = MenuItemShellBase &
  (
    | {
        onSelect: () => void;
        // Given, the item is a checkbox item.
        checked?: boolean;
        radio?: never;
      }
    | {
        // Given, the item is a row of the enclosing `MenuRadioGroup`.
        radio: string;
        onSelect?: never;
        checked?: never;
      }
  );
