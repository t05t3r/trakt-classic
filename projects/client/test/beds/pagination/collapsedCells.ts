// The row-reveal grid cells under `region` that its collapsed rows hold, in page order.
export function collapsedCells(region: ParentNode): ReadonlyArray<Element> {
  return [...region.querySelectorAll('.row-reveal-cell.is-collapsed')];
}
