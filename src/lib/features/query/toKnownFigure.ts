import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';

// Undefined while the data may still land; null once the read failed.
export function toKnownFigure<E, F>(
  status: SectionStatus<ReadonlyArray<E>>,
  toFigure: (data: ReadonlyArray<E>) => F,
): F | null | undefined;
export function toKnownFigure<T, F>(
  status: NeverEmptyStatus<T>,
  toFigure: (data: T) => F,
): F | null | undefined;
export function toKnownFigure<T, F>(
  status: SectionStatus<T>,
  toFigure: (data: T | ReadonlyArray<never>) => F,
): F | null | undefined {
  if (status.kind === 'ready') return toFigure(status.data);
  if (status.kind === 'empty') return toFigure([]);
  if (status.kind === 'error') return null;

  return undefined;
}
