import { beforeNavigate } from '$app/navigation';
import type { BeforeNavigate } from '@sveltejs/kit';

// A view param written in place, such as the eye menu's own toggle.
const isInPlaceWrite = ({ type, from, to }: BeforeNavigate) =>
  type === 'goto' && to !== null && to.url.pathname === from?.url.pathname;

// Before, not after: the close returns the focus to the trigger, which an in-page navigation
// keeps and any other resets; a close after it would undo that reset.
export function closeOnNavigate(close: () => void): void {
  beforeNavigate((navigation) => {
    if (isInPlaceWrite(navigation)) return;
    close();
  });
}
