import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';

type ToPageStatusParams<T> = {
  // The whole list's.
  status: SectionStatus<ReadonlyArray<T>>;
  page: number;
  pageSize: number;
};

export function toPageStatus<T>({
  status,
  page,
  pageSize,
}: ToPageStatusParams<T>): SectionStatus<ReadonlyArray<T>> {
  if (status.kind !== 'ready') return status;

  const data = status.data.slice((page - 1) * pageSize, page * pageSize);

  return isEmpty(data) ? { kind: 'empty' } : { kind: 'ready', data };
}
