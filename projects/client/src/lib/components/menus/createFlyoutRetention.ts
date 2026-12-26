import {
  createFocusRetention,
  type FocusRetentionOptions,
} from '$lib/utils/focus/createFocusRetention.ts';
import type { Attachment } from 'svelte/attachments';
import { openFlyoutIn, watchFlyoutsIn } from './openFlyouts.ts';

export type FlyoutRetentionOptions = Omit<FocusRetentionOptions, 'keep'>;

export type FlyoutRetention = {
  track: Attachment<HTMLElement>;
  settle: (fallback: HTMLElement | Nil) => void;
};

export function createFlyoutRetention(
  options: FlyoutRetentionOptions = {},
): FlyoutRetention {
  const retention = createFocusRetention({
    ...options,
    // An open flyout holds the focus in its portal for the region.
    keep: (region) => !!openFlyoutIn(region),
  });

  const track: Attachment<HTMLElement> = (element) => {
    const untrack = retention.track(element);
    // A flyout may open or close with no focus event in the region.
    const unwatch = watchFlyoutsIn(element, (control, open) => {
      if (open) retention.remember(control);
      else retention.forgetLater();
    });

    return () => {
      untrack();
      unwatch();
    };
  };

  return { track, settle: retention.settle };
}
