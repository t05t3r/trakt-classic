import { importWithBrowser } from '$test/beds/environment/importWithBrowser.ts';
import { describe, expect, it } from 'vitest';

function loadToken(browser: boolean) {
  return importWithBrowser({ browser, load: () => import('./token.ts') });
}

describe('token', () => {
  describe('in the browser', () => {
    it('should return the token that was set', async () => {
      const { getToken, setToken } = await loadToken(true);

      setToken({ value: 'x' });

      expect(getToken().value).toBe('x');
    });

    it('should clear the token when set to null', async () => {
      const { getToken, setToken } = await loadToken(true);

      setToken({ value: 'x' });
      setToken(null);

      expect(getToken().value).toBeNull();
    });
  });

  describe('on the server', () => {
    it('should ignore a token that was set', async () => {
      const { getToken, setToken } = await loadToken(false);

      setToken({ value: 'x' });

      expect(getToken().value).toBeNull();
    });
  });
});
