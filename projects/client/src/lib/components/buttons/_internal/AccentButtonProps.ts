import type { Snippet } from 'svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

export type AccentButtonProps = SharedButtonProps & {
  // Drawn before the label, which is then in capitals.
  glyph?: Snippet;
  // Ignores input under a spinner, at its idle width and undimmed.
  isBusy?: boolean;
  type?: 'button' | 'submit';
};
