import type { HiddenMediaRequest } from '@trakt/api';
import { toBulkPayload } from './toBulkPayload.ts';

export function toDropPayload(id: number, at: Date): HiddenMediaRequest {
  const { shows } = toBulkPayload('show', [id]);
  const hiddenAt = at.toISOString();

  return { shows: shows.map((show) => ({ ...show, hidden_at: hiddenAt })) };
}
