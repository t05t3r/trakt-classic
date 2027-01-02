import * as m from '#lib/features/i18n/messages.ts';
import { toHumanPatternDate } from '#lib/utils/formatting/date/toHumanPatternDate.ts';

export function toDroppedText(droppedAt: Date): string {
  return m.tooltip_text_dropped_on({
    date: toHumanPatternDate(droppedAt, 'd MMM yyyy HH:mm'),
  });
}
