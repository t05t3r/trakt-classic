import { controlScrollY } from './controlScrollY.ts';
import { ELEMENT_TOP } from './ELEMENT_TOP.ts';
import { stubScrollIntoView } from './stubScrollIntoView.ts';

// A scrollIntoView that moves the page's scrollY, as a browser's does.
export function stubElementScroll() {
  const scrollTo = controlScrollY();
  const scroll = stubScrollIntoView(() => scrollTo(ELEMENT_TOP));

  return { scroll, scrollTo };
}
