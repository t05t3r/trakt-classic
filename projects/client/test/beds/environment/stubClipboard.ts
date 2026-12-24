import { onTestFinished } from 'vitest';

type ClipboardState = 'writable' | 'refused' | 'missing';

// Stands in for the Clipboard API for one test, and lists each text it took, in order.
export function stubClipboard(
  state: ClipboardState = 'writable',
): ReadonlyArray<string> {
  const prior = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  onTestFinished(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
    if (prior) Object.defineProperty(navigator, 'clipboard', prior);
  });

  const written: string[] = [];
  const writeText = (text: string) => {
    if (state === 'refused') {
      return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
    }

    written.push(text);
    return Promise.resolve();
  };

  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: state === 'missing' ? undefined : { writeText },
  });

  return written;
}
