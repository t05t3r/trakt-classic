export function countStats(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('.trakt-count-stat')];
}
