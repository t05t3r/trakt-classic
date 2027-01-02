import { onTestFinished } from 'vitest';

// Until the test finishes, `element.matches(selector)` answers what `answer` says.
export function answerMatches(
  selector: string,
  answer: (element: Element) => boolean,
): void {
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selectors: string) {
    return selectors === selector
      ? answer(this)
      : matches.call(this, selectors);
  };
  onTestFinished(() => {
    Element.prototype.matches = matches;
  });
}
