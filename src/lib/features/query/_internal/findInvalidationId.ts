import { invalidationId } from '#lib/requests/models/InvalidateAction.ts';

export function findInvalidationId(queryKey: readonly unknown[]): string | Nil {
  return queryKey.find(
    (key): key is string => typeof key === 'string' && key.includes(invalidationId('')),
  );
}
