import { describe, expect, it, vi } from 'vitest';
import { expireSession, sessionExpired } from './sessionExpired.ts';

describe('sessionExpired', () => {
  it('should tell a listener that subscribes after the expiry', () => {
    const onExpired = vi.fn();

    expireSession();
    sessionExpired.subscribe(onExpired).unsubscribe();

    expect(onExpired).toHaveBeenCalledOnce();
  });
});
