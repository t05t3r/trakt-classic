import { parseEnvInt } from '#lib/utils/env/parseEnvInt.ts';
import { parseEnvString } from '#lib/utils/env/parseEnvString.ts';
import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

// The image is built with no environment, and the server starts only with a full one.
const RequiredSchema = building
  ? z.string().default('')
  : z.string().trim().min(1);

export const variables = defineEnvVars({
  ORIGIN: { schema: RequiredSchema },
  PUBLIC_TRAKT_CLIENT_ID: { public: true, schema: RequiredSchema },
  IMAGE_ORIGIN: {
    schema: (value) =>
      parseEnvString({ value, fallback: 'https://media.trakt.tv/images' }),
  },
  IMAGE_CACHE_DIR: {
    schema: (value) => parseEnvString({ value, fallback: '.cache/images' }),
  },
  IMAGE_CACHE_MAX_BYTES: {
    schema: (value) =>
      parseEnvInt({ value, fallback: 5_368_709_120, minimum: 0 }),
  },
  IMAGE_FETCH_CONCURRENCY: {
    schema: (value) => parseEnvInt({ value, fallback: 6, minimum: 1 }),
  },
});
