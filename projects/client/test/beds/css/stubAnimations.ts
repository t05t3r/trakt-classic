import { onTestFinished } from 'vitest';

// jsdom has no getAnimations, so the test defines one, running one on an element while the test says one runs.
// Registers the restore first, so a call outside a test throws before the define.
export function stubAnimations(): (
  element: Element,
  isRunning: boolean,
) => void {
  const original = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'getAnimations',
  );
  onTestFinished(() => {
    if (original) {
      Object.defineProperty(Element.prototype, 'getAnimations', original);
      return;
    }
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
  });
  const running = new Map<Element, Animation>();
  Element.prototype.getAnimations = function (this: Element) {
    const animation = running.get(this);
    return animation ? [animation] : [];
  };

  return (element, isRunning) => {
    if (!isRunning) {
      running.delete(element);
      return;
    }
    running.set(element, element.animate([], {}));
  };
}
