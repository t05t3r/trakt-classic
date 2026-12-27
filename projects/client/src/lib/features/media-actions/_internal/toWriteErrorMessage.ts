import * as m from '$lib/features/i18n/messages.ts';
import { WriteError, type WriteErrorClass } from '../WriteError.ts';
import type { WriteStatusWords } from '../WriteStatusWords.ts';

const WRITE_ERROR_MESSAGES: Record<WriteErrorClass, () => string | undefined> =
  {
    'rate-limited': m.error_text_rate_limited,
    'limit-reached': m.error_text_write_limit_reached,
    'failed': m.error_text_write_failed,
    'session-expired': () => undefined,
  };

export function toWriteErrorMessage(
  error: unknown,
  words: WriteStatusWords = {},
): string | undefined {
  if (!(error instanceof WriteError)) throw error;

  const ownWords = error.status === undefined ? undefined : words[error.status];
  return (ownWords ?? WRITE_ERROR_MESSAGES[error.class])();
}
