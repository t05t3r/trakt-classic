import { vi } from 'vitest';

vi.mock('$app/env/private', () => ({ ORIGIN: 'ORIGIN-MOCK' }));

vi.mock('$app/env/public', () => ({
  PUBLIC_TRAKT_CLIENT_ID: 'PUBLIC_TRAKT_CLIENT_ID-MOCK',
}));
