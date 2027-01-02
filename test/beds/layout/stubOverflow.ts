import { onTestFinished, vi } from 'vitest';

type StubExtentParams = { axis: 'Height' | 'Width'; client: number };

type StubOverflowParams = { clientHeight?: number };
type StubCutLineParams = { clientWidth?: number };

function stubExtent({ axis, client }: StubExtentParams) {
  const spies = [
    vi.spyOn(Element.prototype, `scroll${axis}`, 'get').mockReturnValue(600),
    vi.spyOn(Element.prototype, `client${axis}`, 'get').mockReturnValue(client),
  ];
  onTestFinished(() => spies.forEach((spy) => spy.mockRestore()));
}

// jsdom lays nothing out, so every element is made to read taller than its clamp.
export function stubOverflow({ clientHeight = 300 }: StubOverflowParams = {}) {
  stubExtent({ axis: 'Height', client: clientHeight });
}

// The same in width: every element reads wider than its one line's box.
export function stubCutLine({ clientWidth = 300 }: StubCutLineParams = {}) {
  stubExtent({ axis: 'Width', client: clientWidth });
}
