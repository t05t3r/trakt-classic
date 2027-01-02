import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = ({ event, resolve }) => {
  event.setHeaders({ 'Referrer-Policy': 'same-origin' });
  return resolve(event);
};
