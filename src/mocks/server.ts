import { setupServer } from 'msw/node';
import { HANDLERS } from '#mocks/HANDLERS.ts';

export const server = setupServer(...HANDLERS);
