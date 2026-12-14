// Each watched-fade wrapper under `container`, in page order.
export function fadeCells(container: ParentNode): ReadonlyArray<HTMLElement> {
  return [...container.querySelectorAll<HTMLElement>('.trakt-watched-fade')];
}
