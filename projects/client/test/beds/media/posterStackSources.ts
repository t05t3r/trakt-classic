export function posterStackSources(
  container: HTMLElement,
): ReadonlyArray<string | null> {
  return [...container.querySelectorAll('.trakt-poster-stack img.image')].map(
    (image) => image.getAttribute('src'),
  );
}
