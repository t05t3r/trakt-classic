import { onTestFinished } from 'vitest';

// Until the test finishes, `element.matches(selector)` answers what `answer` says.
export function answerMatches(
  selector: string,
  answer: (element: Element) => boolean,
): void {
  const matches = Element.prototype.matches;
  Object.defineProperty(Element.prototype, 'matches', {
    configurable: true,
    writable: true,
    value(this: Element, selectors: string) {
      return selectors === selector
        ? answer(this)
        : matches.call(this, selectors);
    },
  });
  onTestFinished(() => {
    Element.prototype.matches = matches;
  });
}
