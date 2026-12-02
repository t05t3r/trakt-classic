import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';

// Undefined while the data may still land; null once the read failed.
export function toKnownFigure<E, F>(
  status: SectionStatus<ReadonlyArray<E>>,
  toFigure: (data: ReadonlyArray<E>) => F,
): F | null | undefined {
  if (status.kind === 'ready') return toFigure(status.data);
  if (status.kind === 'empty') return toFigure([]);
  if (status.kind === 'error') return null;

  return undefined;
}
