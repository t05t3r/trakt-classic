import type { ListRef } from '$lib/requests/models/ListRef.ts';

export function isListRef(list: string | ListRef): list is ListRef {
  return typeof list !== 'string';
}
