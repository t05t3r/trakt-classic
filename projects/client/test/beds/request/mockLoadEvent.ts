import { createQueryClient } from '$lib/features/query/createQueryClient.ts';
import {
  type MockRequestEvent,
  mockRequestEvent,
} from '$test/beds/request/mockRequestEvent.ts';

type MockLoadEventProps<E> = {
  load: (event: E) => unknown;
  params: Record<string, string | undefined>;
  url?: string;
  // The event's `route.id`, for a load that picks its props by route.
  routeId?: string;
};

export function mockLoadEvent<E>(
  { load, params, url = 'http://localhost', routeId }: MockLoadEventProps<E>,
) {
  const queryClient = createQueryClient({ retryDelay: 0 });
  const event = {
    ...mockRequestEvent({ url }),
    params,
    route: { id: routeId ?? null },
    parent: () => Promise.resolve({ queryClient }),
  } as unknown as E & Pick<MockRequestEvent, 'trackedUrlReads'>;
  const run = () => Promise.resolve(load(event)).then(() => queryClient);

  return { event, queryClient, run };
}
