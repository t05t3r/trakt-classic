import { FILTER_KEYS } from '$lib/features/filters/filterKeys.ts';

const FILTER_KEY_SET: ReadonlySet<string> = new Set(FILTER_KEYS);

export function getGlobalFilterDependencies(
  params: Record<string, string | number | boolean> | Nil,
): string[] {
  if (!params) {
    return [];
  }

  return Object.entries(params)
    .filter(([key, value]) => value && FILTER_KEY_SET.has(key))
    .map(([key, value]) => `${key}=${value}`);
}
