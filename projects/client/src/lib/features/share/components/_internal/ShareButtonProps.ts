import type { Pathname } from '$app/types';

export type ShareButtonProps = {
  href: Pathname;
  // Names what it shares, where the page has several.
  label?: string;
  // Takes no press, while what it shares is leaving.
  blocked?: boolean;
};
