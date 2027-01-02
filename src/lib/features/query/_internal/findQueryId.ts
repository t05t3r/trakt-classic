import { queryId } from './queryId.ts';

export function findQueryId(queryKey: readonly unknown[]): string | Nil {
  return queryKey.find(
    (key): key is string => typeof key === 'string' && key.includes(queryId('')),
  );
}
