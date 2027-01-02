import type { PanelChoiceMenuProps } from './PanelChoiceMenuProps.ts';

// The type menu always has an All row.
export type TypeMenuProps<K extends string, A extends string | null> = Pick<
  Extract<PanelChoiceMenuProps<K, A>, { all: string }>,
  'value' | 'allValue' | 'choices' | 'onChange' | 'onRepick'
>;
