import { trackMounted } from '$lib/utils/lifecycle/trackMounted.ts';
import { BehaviorSubject } from 'rxjs';
import type { WriteTask } from '../_internal/createWriteQueue.ts';
import { getWriteQueueContext } from '../_internal/getWriteQueueContext.ts';
import { notifyWriteFailure } from '../_internal/notifyWriteFailure.ts';
import { toWriteErrorMessage } from '../_internal/toWriteErrorMessage.ts';
import type { WriteStatusWords } from '../WriteStatusWords.ts';

/**
 * The writes of one form or dialog, through the Write Queue. A failure is the
 * form's own line while it is mounted, and the app's message once it is gone.
 */
export function useFormWrite(words: WriteStatusWords) {
  const queue = getWriteQueueContext();
  const isSending = new BehaviorSubject(false);
  const failure = new BehaviorSubject<string | undefined>(undefined);
  const isMounted = trackMounted();

  // Resolves once the write has settled, also for a caller that has left by then.
  const send = async (
    task: WriteTask,
  ): Promise<{ landed: boolean; isMounted: boolean }> => {
    isSending.next(true);
    failure.next(undefined);

    try {
      await queue.enqueue(task);
      return { landed: true, isMounted: isMounted() };
    } catch (error) {
      if (isMounted()) failure.next(toWriteErrorMessage(error, words));
      else notifyWriteFailure(error, words);
      return { landed: false, isMounted: isMounted() };
    } finally {
      isSending.next(false);
    }
  };

  return {
    isSending: isSending.asObservable(),
    failure: failure.asObservable(),
    send,
  };
}
