import type { Pathname } from '$app/types';
import { pushKeepingSearch } from '$lib/features/view-params/pushKeepingSearch.ts';
import { firstPanelControl } from './firstPanelControl.ts';

type PanelPick = {
  path: Pathname;
  isLanded: () => boolean;
  // Read once the pick has landed, since it may remount the whole page.
  root: () => ParentNode | Nil;
};

// For a toolbar pick whose landing remounts the toolbar, which drops the focus.
export async function pushPanelPick(
  { path, isLanded, root }: PanelPick,
): Promise<void> {
  await pushKeepingSearch(path);

  // goto resolves even when another navigation overtook it.
  if (!isLanded()) return;
  // Focus off the body was moved by the user.
  if (document.activeElement !== document.body) return;

  const landed = root();
  if (landed) firstPanelControl(landed)?.focus();
}
