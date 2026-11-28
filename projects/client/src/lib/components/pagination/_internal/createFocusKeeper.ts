import {
  createFlyoutRetention,
  type FlyoutRetention,
  type FlyoutRetentionOptions,
} from '$lib/components/menus/createFlyoutRetention.ts';
import { openFlyoutIn } from '$lib/components/menus/openFlyouts.ts';
import { holdFallbackFocus } from '$lib/utils/focus/holdFallbackFocus.ts';

function handOn(fallback: HTMLElement | Nil) {
  if (fallback?.isConnected) holdFallbackFocus(fallback);
}

const NAVIGATOR = '.trakt-load-more';

const RETENTION: FlyoutRetentionOptions = {
  regionOf: (control) =>
    control.closest<HTMLElement>('.row-reveal-cell') ??
      control.closest<HTMLElement>(NAVIGATOR) ??
      control,
  claim: ({ region, active, fallback }) => {
    // A navigator still on the page hands the focus between its own controls.
    if (region.matches(NAVIGATOR)) return region.isConnected;
    const flyout = openFlyoutIn(region);
    if (!flyout?.contains(active)) return false;

    flyout.close();
    // close() restores focus once Svelte flushes it, so the hand-off follows.
    queueMicrotask(() => handOn(fallback));
    return true;
  },
};

export function createFocusKeeper(): FlyoutRetention {
  return createFlyoutRetention(RETENTION);
}
