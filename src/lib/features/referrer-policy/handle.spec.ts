import { mockRequestEvent } from '#test/beds/request/mockRequestEvent.ts';
import { describe, expect, it, vi } from 'vitest';
import { handle } from './handle.ts';

describe('referrer policy handle', () => {
  it('should set the same-origin policy on the response it resolves', async () => {
    const event = mockRequestEvent({ url: 'http://localhost/dashboard' });
    const response = new Response();
    const resolve = vi.fn(async () => response);

    expect(await handle({ event, resolve })).toBe(response);

    expect(resolve).toHaveBeenCalledExactlyOnceWith(event);
    expect(event.setHeaders).toHaveBeenCalledExactlyOnceWith({
      'Referrer-Policy': 'same-origin',
    });
  });
});
