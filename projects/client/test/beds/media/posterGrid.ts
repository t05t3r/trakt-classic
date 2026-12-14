// The one poster grid under the container; throws unless there is exactly one.
export function posterGrid(container: HTMLElement): HTMLElement {
  const grids = [
    ...container.querySelectorAll<HTMLElement>('.trakt-poster-grid'),
  ];
  const grid = grids.at(0);
  if (!grid || grids.length > 1) {
    throw new Error(
      `expected one poster grid under the container, found ${grids.length}`,
    );
  }

  return grid;
}
