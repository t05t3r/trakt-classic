import type { SharedButtonProps } from './SharedButtonProps.ts';

export type AccentButtonProps = SharedButtonProps & {
  // Ignores input under a spinner, at its idle width and undimmed.
  isBusy?: boolean;
  type?: 'button' | 'submit';
};
