import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '$lib/requests/models/InvalidateAction.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';

export function getListItemsInvalidations(
  list: ListRef,
): ReadonlyArray<InvalidateActionOptions> {
  return list.kind === 'personal' ? [InvalidateAction.Listed] : [];
}
