import { hasShortcutModifier } from '$lib/utils/events/hasShortcutModifier.ts';

const KEEPS_ITS_KEYS = [
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="dialog"]',
  '[role="menu"]',
].join(', ');

// Shift is no reason to ignore the key, since some layouts type a slash with it.
export function isSearchShortcut(event: KeyboardEvent): boolean {
  if (event.key !== '/' || event.defaultPrevented) return false;
  if (hasShortcutModifier(event)) return false;

  return !(event.target instanceof Element &&
    event.target.closest(KEEPS_ITS_KEYS));
}
