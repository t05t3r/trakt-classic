import { toastMessages } from '$test/beds/feedback/toastMessages.ts';
import { describe, expect, it } from 'vitest';
import { WriteError } from '../WriteError.ts';
import { notifyWriteFailure } from './notifyWriteFailure.ts';

describe('notifyWriteFailure', () => {
  it('should rethrow an error that is not a write error', () => {
    const error = new TypeError('x');

    expect(() => notifyWriteFailure(error)).toThrow(error);
  });

  it('should toast the words the write has for the status', async () => {
    notifyWriteFailure(new WriteError({ class: 'failed', status: 409 }), {
      409: () => 'Already done.',
    });

    expect(await toastMessages()).toEqual(['Already done.']);
  });
});
