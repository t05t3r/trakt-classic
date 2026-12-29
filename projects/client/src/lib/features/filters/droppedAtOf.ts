import type { UserDropped } from '$lib/features/auth/stores/useUser.ts';
import type { TargetCard } from './stores/useEyeJudge.ts';

/** The date a dropped show's row carries, spread into it; nothing for any other target, or until the drops are known. */
export function droppedAtOf(
  { card: { target } }: TargetCard,
  dropped: UserDropped | undefined,
): { droppedAt?: Date } {
  const droppedAt = target.type === 'show'
    ? dropped?.shows.get(target.id)
    : undefined;

  return droppedAt ? { droppedAt } : {};
}
