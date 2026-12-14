import { importWithBrowser } from '$test/beds/environment/importWithBrowser.ts';
import { describe, expect, it, onTestFinished } from 'vitest';

function loadSafeLocalStorage(browser: boolean) {
  return importWithBrowser({
    browser,
    load: () => import('./safeLocalStorage.ts'),
  });
}

function replaceLocalStorage(descriptor: PropertyDescriptor) {
  const originalDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    'localStorage',
  );
  onTestFinished(() => {
    if (originalDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalDescriptor);
      return;
    }
    Reflect.deleteProperty(globalThis, 'localStorage');
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    ...descriptor,
  });
}

describe('safeLocalStorage', () => {
  it('should return a working storage when localStorage is available', async () => {
    const { safeLocalStorage } = await loadSafeLocalStorage(true);

    safeLocalStorage.setItem('test-key', 'test-value');
    expect(safeLocalStorage.getItem('test-key')).toBe('test-value');
    safeLocalStorage.removeItem('test-key');
  });

  it('should fall back to a noop storage when accessing localStorage throws', async () => {
    replaceLocalStorage({
      get() {
        throw new Error('SecurityError: localStorage is blocked');
      },
    });

    const { safeLocalStorage } = await loadSafeLocalStorage(true);

    expect(safeLocalStorage.getItem('test-key')).toBeNull();
    expect(() => safeLocalStorage.setItem('test-key', 'x')).not.toThrow();
  });

  it('should fall back to a noop storage when localStorage is null', async () => {
    replaceLocalStorage({ value: null, writable: true });

    const { safeLocalStorage } = await loadSafeLocalStorage(true);

    expect(safeLocalStorage.getItem('test-key')).toBeNull();
  });

  it('should return a noop storage in non-browser environments', async () => {
    const { safeLocalStorage } = await loadSafeLocalStorage(false);

    expect(safeLocalStorage.getItem('any')).toBeNull();
    safeLocalStorage.setItem('any', 'value');
    expect(safeLocalStorage.getItem('any')).toBeNull();
  });
});
