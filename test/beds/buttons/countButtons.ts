export function countButtons(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('.trakt-count-button')];
}
