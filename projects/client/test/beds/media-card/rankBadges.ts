// The text of each rank badge under the container, in page order.
export function rankBadges(
  container: HTMLElement,
): ReadonlyArray<string | null> {
  return Array.from(
    container.querySelectorAll('.trakt-rank-badge'),
    (badge) => badge.textContent,
  );
}
