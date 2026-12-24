import { countStats } from '$test/beds/stats/countStats.ts';

export function countStatTexts(
  root: ParentNode,
): ReadonlyArray<string | undefined> {
  return countStats(root).map((stat) => stat.textContent?.trim());
}
