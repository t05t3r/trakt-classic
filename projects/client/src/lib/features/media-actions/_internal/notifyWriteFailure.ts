import { useToasts } from '$lib/features/action-toast/stores/useToasts.ts';
import type { WriteStatusWords } from '../WriteStatusWords.ts';
import { toWriteErrorMessage } from './toWriteErrorMessage.ts';

export function notifyWriteFailure(
  error: unknown,
  words?: WriteStatusWords,
): void {
  const message = toWriteErrorMessage(error, words);
  if (message) useToasts().notify(message);
}
