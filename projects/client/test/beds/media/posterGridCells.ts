// The cells of every poster grid under the container, in page order.
export function posterGridCells(
  container: HTMLElement,
): ReadonlyArray<HTMLElement> {
  return [
    ...container.querySelectorAll<HTMLElement>('.trakt-poster-grid > li'),
  ];
}
