import type { ResolvedPathname } from '$app/types';

export type MarkdownBodyProps = {
  markdown: string;
  // Shows every spoiler, with no button.
  isRevealed?: boolean;
  // The path of a link that leads to a page of the app; any other opens in a new tab.
  toOwnPath?: (href: string) => ResolvedPathname | undefined;
};
