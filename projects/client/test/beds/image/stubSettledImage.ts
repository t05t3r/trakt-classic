import { onTestFinished, vi } from 'vitest';

type StubSettledImageProps = {
  src: string;
  state: 'loaded' | 'broken';
};

// jsdom never loads images, so an `<img>` at `src` reads settled on attach, with no event.
// Registers the restore first, so a call outside a test throws before the getters are spied.
export function stubSettledImage({ src, state }: StubSettledImageProps): void {
  const prototype = HTMLImageElement.prototype;
  const ownComplete = Object.getOwnPropertyDescriptor(prototype, 'complete');
  // A second stub would fall back to the first's spy, which spyOn hands back, and recurse.
  if (vi.isMockFunction(ownComplete?.get)) {
    throw new Error('stubSettledImage: already stubbed in this test');
  }
  onTestFinished(() => {
    complete.mockRestore();
    naturalWidth.mockRestore();
  });
  const ownNaturalWidth = Object.getOwnPropertyDescriptor(
    prototype,
    'naturalWidth',
  );
  const isAtSrc = (image: HTMLImageElement) =>
    image.getAttribute('src') === src;

  const complete = vi.spyOn(prototype, 'complete', 'get').mockImplementation(
    function (this: HTMLImageElement) {
      return isAtSrc(this) || Boolean(ownComplete?.get?.call(this));
    },
  );
  const naturalWidth = vi.spyOn(prototype, 'naturalWidth', 'get')
    .mockImplementation(function (this: HTMLImageElement) {
      if (!isAtSrc(this)) return Number(ownNaturalWidth?.get?.call(this));
      return state === 'loaded' ? 1 : 0;
    });
}
