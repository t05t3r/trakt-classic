import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import { z } from 'zod';

type ProbeQueryProps = {
  key: string;
  path: string;
  ttl: number | null;
  invalidations: ReadonlyArray<InvalidateActionOptions>;
};

export function probeQuery({ key, path, ttl, invalidations }: ProbeQueryProps) {
  return defineQuery({
    key,
    invalidations,
    dependencies: [],
    request: async ({ fetch }: ApiParams) => {
      const response = await rawApiFetch({ fetch, path });
      return { status: response.status, body: await response.json() };
    },
    mapper: (response: { body: string }) => response.body,
    schema: z.string(),
    ttl,
  });
}
