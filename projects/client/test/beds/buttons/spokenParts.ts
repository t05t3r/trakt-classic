// The text of each part of a button that is not hidden from screen readers, in order.
export function spokenParts(
  button: Element,
): ReadonlyArray<string | null> {
  return [...button.children]
    .filter((part) => part.getAttribute('aria-hidden') !== 'true')
    .map((part) => part.textContent);
}
