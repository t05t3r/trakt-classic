import type { ResolvedPathname } from '$app/types';

export type ShareButtonProps = {
  href: ResolvedPathname;
  // Names what it shares, where the page has several.
  label?: string;
  // Takes no press, while what it shares is leaving.
  blocked?: boolean;
};
