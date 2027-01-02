import { beforeNavigate } from '$app/navigation';
import { fireHook } from '#test/beds/url/_internal/fireHook.ts';
import { navigationTargetOf } from '#test/beds/url/_internal/navigationTargetOf.ts';
import { urlAt } from '#test/beds/url/urlAt.ts';

/**
 * A link out of the app to `to`, or without one a reload or a closed tab, as
 * beforeNavigate hears it. Returns whether a callback cancelled it.
 */
export function fireUnload(to?: string): boolean {
  const shared = {
    from: navigationTargetOf(new URL(window.location.href)),
    willUnload: true,
    shallow: false,
  };

  return fireHook(beforeNavigate, (callback, ending) =>
    callback(
      to === undefined
        ? { ...shared, ...ending, type: 'leave', to: null }
        : {
            ...shared,
            ...ending,
            type: 'link',
            event: new PointerEvent('click'),
            to: navigationTargetOf(urlAt(to)),
          },
    ),
  );
}
