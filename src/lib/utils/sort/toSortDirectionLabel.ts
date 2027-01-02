import * as m from '#lib/features/i18n/messages.ts';
import type { SortDirection } from '#lib/requests/models/SortDirection.ts';

export function toSortDirectionLabel(how: SortDirection): string {
  return how === 'asc'
    ? m.tooltip_text_sort_ascending()
    : m.tooltip_text_sort_descending();
}
