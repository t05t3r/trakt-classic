import { onTestFinished, vi } from 'vitest';

type StubOverflowParams = { clientHeight?: number };

// jsdom lays nothing out, so every element is made to read taller than its clamp.
export function stubOverflow({ clientHeight = 300 }: StubOverflowParams = {}) {
  const scroll = vi.spyOn(Element.prototype, 'scrollHeight', 'get')
    .mockReturnValue(600);
  const client = vi.spyOn(Element.prototype, 'clientHeight', 'get')
    .mockReturnValue(clientHeight);
  onTestFinished(() => {
    scroll.mockRestore();
    client.mockRestore();
  });
}
