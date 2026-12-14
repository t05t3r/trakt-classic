import { onTestFinished, vi } from 'vitest';

// jsdom cannot perform a document load, so a spec watches the calls instead.
export function stubLocation() {
  const location = {
    href: window.location.href,
    assign: vi.fn(),
    reload: vi.fn(),
  };
  vi.stubGlobal('location', location);
  onTestFinished(() => void vi.unstubAllGlobals());

  return location;
}
