import type { HTMLInputAttributes } from 'svelte/elements';

export type SearchFieldProps =
  & {
    // Bindable: the text in the field.
    value?: string;
    // Bindable: the input itself, for a caller that moves the focus to it.
    input?: HTMLInputElement;
  }
  & Omit<
    HTMLInputAttributes,
    'aria-label' | 'class' | 'placeholder' | 'type' | 'value'
  >;
