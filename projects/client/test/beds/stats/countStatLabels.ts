import { countStats } from '$test/beds/stats/countStats.ts';

export function countStatLabels(
  root: ParentNode,
): ReadonlyArray<string | null | undefined> {
  return countStats(root)
    .map((stat) => stat.querySelector('.count-stat-label')?.textContent);
}
