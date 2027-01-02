import type { TextFilterPopoverProps } from './TextFilterPopoverProps.ts';

export type TextFilterFieldsProps = Pick<
  TextFilterPopoverProps,
  'help' | 'value' | 'onApply'
>;
