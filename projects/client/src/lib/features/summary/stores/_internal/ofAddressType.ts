import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { filter, type Observable } from 'rxjs';

export type AddressOf<T extends TitleAddress['type']> = Extract<
  TitleAddress,
  { type: T }
>;

// The addresses of one type, for a query that reads that type alone.
export const ofAddressType = <T extends TitleAddress['type']>(
  address$: Observable<TitleAddress>,
  type: T,
): Observable<AddressOf<T>> =>
  address$.pipe(
    filter((address): address is AddressOf<T> => address.type === type),
  );
