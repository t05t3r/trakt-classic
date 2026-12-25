let state = false;

export function isHydrated(): boolean {
  return state;
}

export function setHydrated(hydrated: boolean): void {
  state = hydrated;
}
