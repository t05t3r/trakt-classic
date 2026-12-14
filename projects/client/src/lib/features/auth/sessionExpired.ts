import { BehaviorSubject, filter, map, type Observable } from 'rxjs';

// A state, not an event, so a listener that subscribes after the expiry still gets it.
const expired = new BehaviorSubject(false);

export const sessionExpired: Observable<void> = expired.pipe(
  filter(Boolean),
  map((): void => undefined),
);

export function expireSession(): void {
  expired.next(true);
}

// The expiry is module state, so a test setup clears it between specs.
export function resetSessionExpired(): void {
  expired.next(false);
}
