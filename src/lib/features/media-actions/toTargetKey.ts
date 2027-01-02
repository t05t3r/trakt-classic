import type { TargetMediaType } from '$lib/requests/models/TargetMediaType.ts';

/**
 * Canonical identity of a Target, since Trakt numbers each type apart: a
 * Target's pending overrides, their reads and its remade blocks key by it.
 */
export function toTargetKey(
  type: TargetMediaType,
  id: number,
): string {
  return `${type}:${id}`;
}
