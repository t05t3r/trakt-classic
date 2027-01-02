import type { NeverEmptyStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { PersonalListRef } from '#lib/requests/models/ListRef.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import { combineLatest, map, type Observable, of } from 'rxjs';
import {
  type ListMembershipStoreProps,
  useListMembership,
} from './useListMembership.ts';

type ListMembershipsProps = Omit<ListMembershipStoreProps, 'list'> & {
  lists: ReadonlyArray<PersonalListRef>;
};

export type ListMembership = Readonly<{
  // A pending write's value over the read's; undefined while neither is known.
  isListed: boolean | undefined;
  // The read's own state, whatever write is pending.
  status: NeverEmptyStatus<unknown>;
  add: () => Promise<boolean>;
  remove: () => Promise<boolean>;
}>;

export function useListMemberships(
  { lists, type, id }: ListMembershipsProps,
): Observable<ReadonlyMap<string, ListMembership>> {
  // combineLatest over no Lists would complete without a value.
  if (isEmpty(lists)) return of(new Map());

  const memberships = lists.map((list) => {
    const { isListed, status, add, remove } = useListMembership({
      list,
      type,
      id,
    });

    return combineLatest({ isListed, status }).pipe(
      map((read) => [list.slug, { ...read, add, remove }] as const),
    );
  });

  return combineLatest(memberships).pipe(map((entries) => new Map(entries)));
}
