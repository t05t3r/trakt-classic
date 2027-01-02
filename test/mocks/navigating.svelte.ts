import type { Navigation } from '$app/navigation';

type ShownNavigation = Pick<Navigation, 'type' | 'to' | 'complete'>;

// As in SvelteKit, `type`, `to` and `complete` read the navigation shown, so an effect sees it start and end.
export const navigating = new (class {
  shown = $state.raw<ShownNavigation | null>(null);
  readonly from = null;
  readonly willUnload = null;
  readonly delta = null;

  get type() {
    return this.shown?.type ?? null;
  }

  get to() {
    return this.shown?.to ?? null;
  }

  get complete() {
    return this.shown?.complete ?? null;
  }
})();
