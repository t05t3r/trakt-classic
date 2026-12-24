// The text of each tag in an art's corner under the element, in page order.
export function cornerTags(element: Element): ReadonlyArray<string | null> {
  return Array.from(
    element.querySelectorAll('.trakt-art-corner-tag'),
    (tag) => tag.textContent,
  );
}
