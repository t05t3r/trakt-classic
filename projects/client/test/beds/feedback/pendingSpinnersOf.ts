// Every PendingSpinner under `scope`, in document order.
export function pendingSpinnersOf(scope: Element): ReadonlyArray<SVGElement> {
  return [...scope.querySelectorAll<SVGElement>('.trakt-pending-spinner')];
}
