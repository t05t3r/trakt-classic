import { hideWindow } from './_internal/hideWindow.ts';

// The Hide window is module state, so a test setup clears it between specs.
export function resetHideWindow(): void {
  hideWindow.reset();
}
