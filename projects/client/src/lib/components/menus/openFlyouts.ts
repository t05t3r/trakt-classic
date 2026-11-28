import { BehaviorSubject, pairwise } from 'rxjs';

export type OpenFlyout = {
  control: HTMLElement;
  contains: (node: Node | null) => boolean;
  close: () => void;
};

const openFlyouts = new BehaviorSubject<ReadonlySet<OpenFlyout>>(new Set());

export function holdOpenFlyout(flyout: OpenFlyout): () => void {
  openFlyouts.next(new Set(openFlyouts.value).add(flyout));

  return () => {
    const remaining = new Set(openFlyouts.value);
    remaining.delete(flyout);
    openFlyouts.next(remaining);
  };
}

export function closeOpenFlyouts(): void {
  openFlyouts.value.forEach((flyout) => flyout.close());
}

export function openFlyoutIn(region: HTMLElement): OpenFlyout | undefined {
  return [...openFlyouts.value].find((flyout) =>
    region.contains(flyout.control)
  );
}

export function watchFlyoutsIn(
  region: HTMLElement,
  onToggle: (control: HTMLElement, open: boolean) => void,
): () => void {
  const isInRegion = (flyout: OpenFlyout) => region.contains(flyout.control);
  // A destroyed flyout's control has left the region by the time it closes.
  const reported = new Set<OpenFlyout>();

  const subscription = openFlyouts.pipe(pairwise()).subscribe(
    ([previous, current]) => {
      previous.forEach((flyout) => {
        if (current.has(flyout) || !reported.has(flyout)) return;
        reported.delete(flyout);
        onToggle(flyout.control, false);
      });
      current.forEach((flyout) => {
        if (previous.has(flyout) || !isInRegion(flyout)) return;
        reported.add(flyout);
        onToggle(flyout.control, true);
      });
    },
  );

  return () => subscription.unsubscribe();
}
