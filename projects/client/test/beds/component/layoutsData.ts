import type { AuthData } from '$lib/features/auth/models/AuthData.ts';
import { mapToAuthData } from '$lib/features/auth/mapToAuthData.ts';
import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import type { QueryClient } from '@tanstack/query-core';

export type LayoutsData = { auth: AuthData; queryClient: QueryClient };

// The data the layouts hand down to a route, signed out.
export const layoutsData = (): LayoutsData => ({
  auth: mapToAuthData(null),
  queryClient: createQueryClient(),
});
