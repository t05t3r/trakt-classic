import type { ListsType } from './ListsType.ts';

export type PersonalListRef = Readonly<{
  kind: Extract<ListsType, 'personal'>;
  user: string;
  // The List's slug, or its numeric id as text.
  slug: string;
}>;

type OfficialListRef<TId> = Readonly<{
  kind: Extract<ListsType, 'official'>;
  id: TId;
}>;

export type ListRef = PersonalListRef | OfficialListRef<number>;

export type ListSummaryRef = PersonalListRef | OfficialListRef<number | string>;
