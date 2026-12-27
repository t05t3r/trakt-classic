export type WriteErrorClass =
  | 'rate-limited'
  | 'limit-reached'
  | 'failed'
  | 'session-expired';

type WriteErrorParams = {
  class: WriteErrorClass;
  retryAfter?: number;
  status?: number;
};

export class WriteError extends Error {
  readonly class: WriteErrorClass;
  readonly retryAfter?: number;
  // The answer's, on a write that ended as `failed`.
  readonly status?: number;

  constructor({ class: errorClass, retryAfter, status }: WriteErrorParams) {
    super(`Write failed: ${errorClass}`);
    this.name = 'WriteError';
    this.class = errorClass;
    this.retryAfter = retryAfter;
    this.status = status;
  }
}
