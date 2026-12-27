import { describe, expect, it } from 'vitest';
import { WriteError } from '../WriteError.ts';
import type { WriteStatusWords } from '../WriteStatusWords.ts';
import { toWriteErrorMessage } from './toWriteErrorMessage.ts';

const WORDS: WriteStatusWords = { 409: () => 'Already done.' };

describe('toWriteErrorMessage', () => {
  it.each(
    [
      {
        errorClass: 'rate-limited',
        message: 'Trakt is rate limiting you. Wait a moment.',
      },
      { errorClass: 'limit-reached', message: 'Your list is full.' },
      { errorClass: 'failed', message: "Couldn't save. Try again." },
      { errorClass: 'session-expired', message: undefined },
    ] as const,
  )(
    'should give $errorClass its message, with and without words of the write',
    ({ errorClass, message }) => {
      const error = new WriteError({ class: errorClass });

      expect(toWriteErrorMessage(error)).toBe(message);
      expect(toWriteErrorMessage(error, WORDS)).toBe(message);
    },
  );

  it('should give the words the write has for the status', () => {
    const error = new WriteError({ class: 'failed', status: 409 });

    expect(toWriteErrorMessage(error, WORDS)).toBe('Already done.');
  });

  it("should keep the app's words for a status the write has none for", () => {
    const error = new WriteError({ class: 'failed', status: 500 });

    expect(toWriteErrorMessage(error, WORDS)).toBe("Couldn't save. Try again.");
  });

  it('should rethrow an error that is not a write error', () => {
    const error = new TypeError('x');

    expect(() => toWriteErrorMessage(error)).toThrow(error);
  });
});
