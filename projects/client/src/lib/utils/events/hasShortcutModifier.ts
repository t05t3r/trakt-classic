// A key pressed with one belongs to the browser: Alt+ArrowLeft is Back. Shift alone makes no shortcut.
export function hasShortcutModifier(event: KeyboardEvent): boolean {
  return event.ctrlKey || event.metaKey || event.altKey;
}
