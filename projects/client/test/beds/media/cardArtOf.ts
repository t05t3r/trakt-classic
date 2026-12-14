// The art kind of every poster card under the container, in page order.
export function cardArtOf(
  container: HTMLElement,
): ReadonlyArray<string | null> {
  return [
    ...container.querySelectorAll('.trakt-poster-card .trakt-lazy-image'),
  ].map((image) => image.getAttribute('data-kind'));
}
